const mysql = require('mysql2');
const fs = require('fs');
require('dotenv').config();

// Extraer host y puerto en caso de que DB_HOST incluya el puerto (ej: localhost:3306)
let dbHost = process.env.DB_HOST || 'localhost';
let dbPort = 3306;

if (dbHost.includes(':')) {
  const parts = dbHost.split(':');
  dbHost = parts[0];
  dbPort = parseInt(parts[1], 10) || 3306;
}

// Cifrado en tránsito hacia MySQL (TLS 1.2+) cuando DB_SSL=true
let sslConfig;
if (process.env.DB_SSL === 'true') {
  sslConfig = {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
  };
  if (process.env.DB_SSL_CA) {
    sslConfig.ca = fs.readFileSync(process.env.DB_SSL_CA, 'utf8');
  }
}

const pool = mysql.createPool({
  host: dbHost,
  port: dbPort,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'comunidad',
  ...(sslConfig ? { ssl: sslConfig } : {}),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Prueba de conexión inicial sin interrumpir la ejecución del servidor
pool.getConnection((err, connection) => {
  if (err) {
    console.error('⚠️ [BD] Error al conectar a la base de datos:', err.message);
  } else {
    console.log('✅ [BD] Conexión establecida con éxito con el ID:', connection.threadId);
    connection.release();
  }
});

module.exports = pool;
