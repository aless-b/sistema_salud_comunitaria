/**
 * Inicialización automática del esquema completo (12 tablas) al arrancar.
 * Lee las sentencias CREATE TABLE IF NOT EXISTS desde server/sql/schema.sql
 * para que cualquier base de datos MySQL vacía quede lista sin pasos manuales.
 */
const fs = require('fs');
const path = require('path');
const db = require('./db');

async function initSchema() {
  const schemaPath = path.join(__dirname, '../sql/schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  // Separar por ';' ignorando comentarios de línea
  const statements = sql
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.replace(/--.*$/gm, '').trim())
    .filter(Boolean);

  const p = db.promise();
  for (const stmt of statements) {
    await p.query(stmt);
  }
  console.log(`✅ [BD] Esquema completo verificado (${statements.length} tablas).`);
}

module.exports = { initSchema };
