// Permite elegir la variante desde la línea de comandos (funciona igual en Windows):
//   node src/server.js premium 3001   ->  variante premium en el puerto 3001
// En Render se usa la variable de entorno VARIANTE y el puerto lo asigna Render (PORT).
if (process.argv[2]) process.env.VARIANTE = process.argv[2];

const app = require('./app');
const { config } = require('./config');

const PORT = process.env.PORT || process.argv[3] || 3000;

app.listen(PORT, () => {
  console.log(`${config.nombre} (variante "${config.variante}") escuchando en http://localhost:${PORT}`);
});
