/**
 * Migración de cifrado en reposo.
 *  1) ensureEncryptedColumns(): ensancha a TEXT las columnas que almacenan texto cifrado
 *     (el cifrado AES-GCM + base64 es más largo que el dato original).
 *  2) encryptLegacyRows(): cifra los registros que aún estén en texto plano.
 * Ambas operaciones son idempotentes.
 */
const db = require('./db');
const { encrypt, isEncrypted } = require('../utils/crypto');

const p = db.promise();

const ENCRYPTED_COLUMNS = {
  datos_familiares: { key: ['id'], cols: ['responsable', 'calle', 'exterior', 'manzana', 'religion', 'lugar_emigrados', 'motivo'] },
  familiares: { key: ['id_familiares'], cols: ['nombre', 'ocupacion', 'otraAdiccion', 'lugarAccidente', 'lugarViolencia'] },
  mortalidad: { key: ['id', 'edadFallecido', 'sexoFallecido', 'causaFallecido'], cols: ['causaFallecido'] },
  visitas_seguimiento: { key: ['id'], cols: ['hallazgos', 'acciones_realizadas'] }
};

async function ensureEncryptedColumns() {
  for (const [table, { cols }] of Object.entries(ENCRYPTED_COLUMNS)) {
    for (const col of cols) {
      const [rows] = await p.query(
        `SELECT DATA_TYPE FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
        [table, col]
      );
      if (rows.length && !['text', 'mediumtext', 'longtext'].includes(String(rows[0].DATA_TYPE).toLowerCase())) {
        await p.query(`ALTER TABLE \`${table}\` MODIFY \`${col}\` TEXT NULL`);
        console.log(`🔐 [BD] Columna ${table}.${col} ampliada a TEXT para almacenar datos cifrados`);
      }
    }
  }
}

async function encryptLegacyRows() {
  let total = 0;
  for (const [table, { key, cols }] of Object.entries(ENCRYPTED_COLUMNS)) {
    const [rows] = await p.query(`SELECT ${[...new Set([...key, ...cols])].map((c) => `\`${c}\``).join(', ')} FROM \`${table}\``);
    for (const row of rows) {
      const pending = cols.filter((c) => row[c] !== null && row[c] !== '' && !isEncrypted(row[c]));
      if (!pending.length) continue;
      const where = key.map((k) => `\`${k}\` <=> ?`).join(' AND ');
      const sets = pending.map((c) => `\`${c}\` = ?`).join(', ');
      await p.query(
        `UPDATE \`${table}\` SET ${sets} WHERE ${where}`,
        [...pending.map((c) => encrypt(String(row[c]))), ...key.map((k) => row[k])]
      );
      total += 1;
    }
  }
  return total;
}

module.exports = { ensureEncryptedColumns, encryptLegacyRows };
