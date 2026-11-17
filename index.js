/**
 * Servidor Principal - Sistema de Información de Salud Comunitaria
 * Arquitectura MVC en Node.js + Express
 */
require('dotenv').config();
const app = require('./server/app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 Servidor Express activo en el puerto ${PORT}`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`🏛️ Arquitectura: MVC (Model-View-Controller)`);
  console.log(`====================================================`);
});
