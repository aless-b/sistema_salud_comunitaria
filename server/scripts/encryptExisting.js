/**
 * Cifra los registros históricos que aún están en texto plano.
 * Uso:  npm run encrypt-existing
 * Haga un respaldo de la base de datos antes de ejecutarlo.
 */
require('dotenv').config();
const { getKey } = require('../utils/crypto');
const { ensureEncryptedColumns, encryptLegacyRows } = require('../config/encryptionMigration');
const db = require('../config/db');

(async () => {
  try {
    getKey(); // valida ENCRYPTION_KEY
    await ensureEncryptedColumns();
    const n = await encryptLegacyRows();
    console.log(`✅ Registros cifrados: ${n}`);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exitCode = 1;
  } finally {
    db.end();
  }
})();
