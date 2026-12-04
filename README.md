# Sistema de Información de Salud Comunitaria y Censo Familiar

Plataforma integral para el levantamiento de censos familiares, monitoreo epidemiológico, evaluación somatométrica y análisis geoestadístico de determinantes sociales de la salud en la comunidad.

---

## 🏛️ Arquitectura del Sistema (MVC)

El proyecto ha sido implementado bajo una arquitectura limpia **Modelo-Vista-Controlador (MVC)**, incorporando autenticación segura mediante **JWT (JSON Web Tokens)** y contraseñas cifradas con **bcrypt**:

```text
Proyecto/
├── client/                     # CAPA VISTA: Frontend SPA moderno en React + Tailwind
│   ├── src/
│   │   ├── components/         # Navbar con sesión, notificaciones, UI común
│   │   ├── context/            # AuthContext (Estado global de sesión y JWT)
│   │   ├── data/               # Catálogos de estados y municipios dinámicos
│   │   ├── pages/
│   │   │   ├── Home.jsx        # Portal de inicio y menú institucional
│   │   │   ├── Login.jsx       # Acceso seguro y registro de usuarios
│   │   │   ├── UsuariosAdmin.jsx # Padrón de usuarios registrados y roles
│   │   │   ├── forms/          # Asistente por pasos (Secciones 1 a 5)
│   │   │   └── consultas/      # 8 Módulos de Inteligencia Epidemiológica
│   │   └── utils/              # Configuración y registro de Chart.js
│   ├── vite.config.js          # Configuración de Vite con Proxy API
│   └── package.json            # React 19 + Tailwind CSS v4 + Chart.js
│
├── server/                     # BACKEND EN NODE.JS + EXPRESS
│   ├── config/
│   │   └── db.js               # Conexión resiliente a MySQL con pool
│   ├── middlewares/            # Middleware de validación de JWT y roles
│   │   └── authMiddleware.js
│   ├── models/                 # CAPA MODELO: Consultas SQL parametrizadas
│   │   ├── usuarioModel.js     # Modelo de Usuarios (login, roles, timestamp)
│   │   ├── datosFamiliaresModel.js
│   │   ├── hogarModel.js
│   │   ├── serviciosBasicosModel.js
│   │   ├── animalesMascotasModel.js
│   │   ├── mortalidadModel.js
│   │   ├── morbilidadModel.js
│   │   ├── habitosAlimenticiosModel.js
│   │   ├── familiaresModel.js
│   │   └── vacunasModel.js
│   ├── controllers/            # CAPA CONTROLADOR: Lógica de negocio y req/res
│   │   ├── authController.js       # Registro, Login seguro, Token JWT y perfil
│   │   ├── censoController.js      # Procesamiento de formularios y vinculación de IDs
│   │   └── consultasController.js  # Procesamiento de reportes y tabulaciones cruzadas
│   ├── routes/                 # Enrutamiento modular Express
│   │   ├── authRoutes.js           # Rutas de autenticación (/auth/login, etc.)
│   │   ├── censoRoutes.js          # Rutas de guardado (/submit-form, etc.)
│   │   ├── consultasRoutes.js      # Rutas de análisis (/datos-mortalidad, etc.)
│   │   └── index.js
│   └── app.js                  # Instancia de Express, CORS y servicio de SPA
│
├── index.js                    # Punto de entrada del servidor
├── .env.example                # Plantilla de variables de entorno (copiar a .env)
└── package.json                # Configuración de scripts y dependencias raíz
```

---

## 🔐 Seguridad y Tabla de Usuarios (`usuarios`)

Se integró una capa de seguridad con encriptación unidireccional y tokens JWT con vencimiento configurable.

### Estructura de la Tabla `usuarios`:
| Campo | Tipo de Dato | Descripción |
| :--- | :--- | :--- |
| `id` | `INT AUTO_INCREMENT PRIMARY KEY` | Identificador único del usuario |
| `nombre` | `VARCHAR(150) NOT NULL` | Nombre completo del usuario |
| `email` | `VARCHAR(150) NOT NULL UNIQUE` | Correo institucional / usuario único |
| `password` | `VARCHAR(255) NOT NULL` | Contraseña cifrada con hash seguro **bcrypt** (salt = 10) |
| `rol` | `ENUM('alumno', 'profesor', 'admin') NOT NULL` | Rol asignado para control de acceso |
| `created_at` | `TIMESTAMP DEFAULT CURRENT_TIMESTAMP` | Fecha y hora exacta de registro |

### Cuentas Iniciales (Opcional):
Si la tabla `usuarios` está vacía y defines `SEED_DEFAULT_PASSWORD` en tu archivo `.env`, el servidor creará automáticamente tres cuentas iniciales (`admin@salud.uaa.mx`, `profesor@salud.uaa.mx` y `alumno@salud.uaa.mx`) usando esa contraseña.

---

## 🎨 Paleta de Colores y Diseño Formal

- **Azul Marino Profundo (`#1a3b5d`)**: Encabezados institucionales, títulos jerárquicos y botones principales.
- **Teal / Azul Pizarra (`#74a1a8` / `#085a8d`)**: Botones interactivos, acentos y bordes.
- **Dorado / Ámbar (`#f0c483` / `#ffb546`)**: Estados *hover*, insignias de advertencia e indicadores de atención.
- **Verde Salud (`#4caf50` / `#388e3c`)**: Tablas de datos consolidadas, confirmaciones de éxito y badges de Alumnos.
- **Morado Institucional (`#7e22ce`)**: Badge y privilegios de Administrador.
- **Fondo Degradado Suave (`#f4f9fc` ➔ `#d8f1fc` ➔ `#c2ebfd`)**: Atmósfera limpia y moderna.

---

## 🚀 Puesta en Marcha

### 1. Iniciar el Servidor
```bash
npm start
```
Acceso en el navegador: **http://localhost:5000**

### 2. Modo Desarrollo Frontend
```bash
npm run client
```
Disponible en: **http://localhost:3000** (con proxy al backend en el puerto 5000).

### 3. Recompilar Cambios
```bash
npm run build
```
