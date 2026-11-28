// Carga la configuración de la variante activa.
// La variante se elige con la variable de entorno VARIANTE (basica | premium).
// Si no se indica, se usa "basica". El código es el mismo para las dos variantes:
// lo único que cambia es el archivo config/<variante>.json que se lee.
const fs = require('fs');
const path = require('path');
const { validarConfig } = require('./validar');

const CARPETA_CONFIG = path.join(__dirname, '..', '..', 'config');

function variantesDisponibles() {
  return fs.readdirSync(CARPETA_CONFIG)
    .filter((archivo) => archivo.endsWith('.json'))
    .map((archivo) => path.basename(archivo, '.json'));
}

function cargarVariante(nombre) {
  const disponibles = variantesDisponibles();
  if (!disponibles.includes(nombre)) {
    throw new Error(`Variante desconocida "${nombre}". Disponibles: ${disponibles.join(', ')}`);
  }
  const config = JSON.parse(fs.readFileSync(path.join(CARPETA_CONFIG, `${nombre}.json`), 'utf8'));
  const errores = validarConfig(config);
  if (config.variante !== nombre) errores.push(`"variante" debe coincidir con el nombre del archivo (${nombre})`);
  if (errores.length) {
    throw new Error(`Configuración inválida en config/${nombre}.json:\n - ${errores.join('\n - ')}`);
  }
  return Object.freeze(config);
}

const config = cargarVariante((process.env.VARIANTE || 'basica').trim().toLowerCase());

// Devuelve true si la funcionalidad opcional está activa en la variante actual.
function estaActiva(funcionalidad) {
  return config.funcionalidades[funcionalidad] === true;
}

module.exports = { config, estaActiva, cargarVariante, variantesDisponibles };
