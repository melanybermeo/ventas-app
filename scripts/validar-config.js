// Valida todos los archivos de configuración de variantes (config/*.json).
// Uso: npm run validar:config
// Termina con código 1 si algún archivo es inválido, así el pipeline de CI se detiene.
const fs = require('fs');
const path = require('path');
const { validarConfig } = require('../src/config/validar');

const carpeta = path.join(__dirname, '..', 'config');
const archivos = fs.readdirSync(carpeta).filter((a) => a.endsWith('.json'));
let hayErrores = false;

console.log(`Validando ${archivos.length} archivo(s) de configuración en config/\n`);

if (archivos.length === 0) {
  console.error('✖ No hay archivos de configuración');
  process.exit(1);
}

for (const archivo of archivos) {
  let errores;
  try {
    const config = JSON.parse(fs.readFileSync(path.join(carpeta, archivo), 'utf8'));
    errores = validarConfig(config);
    const esperado = path.basename(archivo, '.json');
    if (config.variante !== esperado) errores.push(`"variante" debe ser "${esperado}" (igual al nombre del archivo)`);
    if (!errores.length) {
      const activas = Object.keys(config.funcionalidades).filter((f) => config.funcionalidades[f]);
      console.log(`✔ ${archivo} es válido · tema: ${config.tema} · opcionales activas: ${activas.join(', ') || 'ninguna'}`);
      continue;
    }
  } catch (e) {
    errores = [`JSON mal formado: ${e.message}`];
  }
  hayErrores = true;
  console.error(`✖ ${archivo} tiene errores:`);
  errores.forEach((err) => console.error(`   - ${err}`));
}

console.log(hayErrores ? '\nValidación FALLIDA' : '\nValidación exitosa: todas las variantes son válidas');
process.exit(hayErrores ? 1 : 0);
