/**
 * Cifrado en reposo a nivel de campo con AES-256-GCM (cifrado autenticado).
 *
 * Formato almacenado:  enc:v1:<base64( iv[12] | authTag[16] | ciphertext )>
 *  - IV aleatorio de 96 bits por cada valor (nunca se reutiliza).
 *  - authTag de 128 bits: detecta cualquier alteración del dato cifrado.
 *  - La clave (32 bytes) se toma de ENCRYPTION_KEY (64 caracteres hex) y nunca se guarda en la BD.
 *
 * Los valores sin el prefijo "enc:v1:" se consideran texto plano heredado
 * y se devuelven tal cual, lo que permite migrar registros antiguos sin romper la lectura.
 */
const crypto = require('crypto');
require('dotenv').config();

const PREFIX = 'enc:v1:';
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

let cachedKey = null;

function getKey() {
  if (cachedKey) return cachedKey;
  const hex = process.env.ENCRYPTION_KEY;
  if (!hex || !/^[0-9a-fA-F]{64}$/.test(hex)) {
    throw new Error(
      'ENCRYPTION_KEY no definida o inválida. Debe ser una cadena hexadecimal de 64 caracteres (32 bytes). ' +
      'Genere una con: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"'
    );
  }
  cachedKey = Buffer.from(hex, 'hex');
  return cachedKey;
}

function isEncrypted(value) {
  return typeof value === 'string' && value.startsWith(PREFIX);
}

function encrypt(value) {
  if (value === null || value === undefined || value === '') return value;
  if (isEncrypted(value)) return value;
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv, { authTagLength: TAG_LENGTH });
  const ct = Buffer.concat([cipher.update(String(value), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return PREFIX + Buffer.concat([iv, tag, ct]).toString('base64');
}

function decrypt(value) {
  if (!isEncrypted(value)) return value;
  const raw = Buffer.from(value.slice(PREFIX.length), 'base64');
  const iv = raw.subarray(0, IV_LENGTH);
  const tag = raw.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
  const ct = raw.subarray(IV_LENGTH + TAG_LENGTH);
  const decipher = crypto.createDecipheriv('aes-256-gcm', getKey(), iv, { authTagLength: TAG_LENGTH });
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8');
}

/** Devuelve una copia del objeto con los campos indicados cifrados. */
function encryptFields(obj, fields) {
  const out = { ...obj };
  fields.forEach((f) => { if (f in out) out[f] = encrypt(out[f]); });
  return out;
}

/** Descifra in situ los campos indicados de una fila (o arreglo de filas). */
function decryptRows(rows, fields) {
  if (!Array.isArray(rows)) return rows;
  return rows.map((row) => {
    const out = { ...row };
    fields.forEach((f) => { if (f in out) out[f] = decrypt(out[f]); });
    return out;
  });
}

module.exports = { encrypt, decrypt, encryptFields, decryptRows, isEncrypted, getKey };
