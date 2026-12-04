# Plan de Respaldo Automático y Procedimiento de Recuperación

## 1. Estrategia de Respaldo Automático

El sistema contempla dos modalidades según el entorno:

### A. Capa Gratuita (Implementada en `.github/workflows/backup-db.yml`)
* **Frecuencia:** Diaria a las `03:00 UTC` (`21:00` hora centro de México) + ejecución manual (`workflow_dispatch`).
* **Consistencia:** Usa `mysqldump --single-transaction` para no bloquear las capturas en InnoDB.
* **Tránsito cifrado:** Usa `--ssl-mode=REQUIRED` (TLS).
* **Reposo cifrado:** Comprime con `gzip -9` y cifra el archivo con **AES-256-CBC + PBKDF2 (100,000 iteraciones)** antes de almacenarlo.
* **Retención:** 30 días en artefactos privados del repositorio.

#### Secretos requeridos en GitHub (`Settings → Secrets and variables → Actions`):
| Secreto | Descripción |
| :--- | :--- |
| `DB_HOST` | Host del servidor MySQL (sin puerto) |
| `DB_PORT` | Puerto MySQL (por defecto `3306`) |
| `DB_BACKUP_USER` | Usuario dedicado de solo lectura para respaldo (`SELECT, LOCK TABLES, SHOW VIEW, TRIGGER`) |
| `DB_BACKUP_PASS` | Contraseña del usuario de respaldo |
| `DB_NAME` | Nombre de la base de datos (`comunidad`) |
| `BACKUP_PASSPHRASE` | Frase secreta robusta para cifrar/descifrar los respaldos |

### B. Producción Administrada (Cloud SQL / Azure MySQL)
* Activar **Backups automáticos diarios** con retención de **7 a 30 días**.
* Habilitar **Point-in-Time Recovery (PITR)** mediante *binary logs* para restaurar al segundo exacto previo a un incidente.

---

## 2. Procedimiento de Recuperación ante Desastres (Runbook)

> [!CAUTION]
> **Requisito Crítico de Cifrado (`ENCRYPTION_KEY`)**  
> Los datos sensibles (`responsable`, `calle`, `nombre`, `causaFallecido`, `hallazgos`, etc.) están cifrados con **AES-256-GCM**. Al restaurar en un nuevo servidor, **debe configurarse exactamente la misma `ENCRYPTION_KEY`** que estaba en uso cuando se guardaron los registros; de lo contrario, el sistema no podrá descifrarlos.

### Paso 1: Obtener y descifrar el respaldo
1. Descargar el último archivo `.sql.gz.enc` desde **GitHub Actions → Artifacts** (o desde el bucket en la nube).
2. Descifrar y descomprimir en un equipo seguro:
   ```bash
   openssl enc -d -aes-256-cbc -pbkdf2 -iter 100000 \
     -in backup_comunidad_YYYYMMDD_HHMMSS.sql.gz.enc \
     -out backup.sql.gz
   gunzip backup.sql.gz
   ```

### Paso 2: Preparar la instancia MySQL destino
```sql
CREATE DATABASE IF NOT EXISTS comunidad CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Paso 3: Restaurar los datos
```bash
mysql --host=NUEVO_HOST --port=3306 --user=admin_db -p --ssl-mode=REQUIRED comunidad < backup.sql
```

### Paso 4: Verificar integridad y reconfigurar la aplicación
1. Verificar conteo de registros clave:
   ```sql
   SELECT COUNT(*) AS familias FROM comunidad.datos_familiares;
   SELECT COUNT(*) AS usuarios FROM comunidad.usuarios;
   SELECT COUNT(*) AS visitas FROM comunidad.visitas_seguimiento;
   ```
2. Verificar que en el servidor Node.js (Cloud Run / Azure / Render) estén cargadas las variables:
   - `DB_HOST`, `DB_USER`, `DB_PASS`, `DB_NAME`, `DB_SSL=true`
   - `JWT_SECRET`
   - `ENCRYPTION_KEY` *(la original)*
3. Ejecutar una prueba de inicio de sesión y consulta de un folio para confirmar que el descifrado AES-256-GCM responde correctamente.

### Paso 5: Simulacro periódico
Se recomienda realizar una prueba de restauración en una base temporal **al menos una vez por semestre** (antes del inicio de prácticas comunitarias) para validar RPO (24 horas) y RTO (< 30 minutos).
