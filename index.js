/**
 * Servidor Principal - Sistema de Información de Salud Comunitaria
 * Arquitectura MVC en Node.js + Express
 */
require('dotenv').config();
const fs = require('fs');
const https = require('https');
const app = require('./server/app');

const PORT = process.env.PORT || 5000;
const sslKeyPath = process.env.SSL_KEY_PATH;
const sslCertPath = process.env.SSL_CERT_PATH;

const logStartup = (protocol) => {
  console.log(`====================================================`);
  console.log(`🚀 Servidor Express activo en el puerto ${PORT}`);
  console.log(`📍 URL: ${protocol}://localhost:${PORT}`);
  console.log(`🏛️ Arquitectura: MVC (Model-View-Controller)`);
  console.log(`====================================================`);
};

if (sslKeyPath && sslCertPath) {
  const sslOptions = {
    key: fs.readFileSync(sslKeyPath),
    cert: fs.readFileSync(sslCertPath),
    minVersion: 'TLSv1.2'
  };
  https.createServer(sslOptions, app).listen(PORT, () => logStartup('https'));
} else {
  app.listen(PORT, () => logStartup('http'));
}
