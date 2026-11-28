// Reglas que debe cumplir cualquier archivo de configuración de variante (config/*.json).
// Se usan en tres lugares: al arrancar el servidor, en el script `npm run validar:config`
// (que corre en el pipeline de CI) y en las pruebas de Jest.

// Funcionalidades opcionales del modelo de características (las obligatorias no se pueden apagar).
const FUNCIONALIDADES_OPCIONALES = ['reportes', 'exportarCsv', 'descuentos'];

// Grupo alternativo del modelo: la interfaz usa exactamente uno de estos temas.
const TEMAS = ['estandar', 'premium'];

const DESCUENTO_MAXIMO_PERMITIDO = 50; // %

function validarConfig(config) {
  const errores = [];

  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    return ['La configuración debe ser un objeto JSON'];
  }

  // 1. Campos obligatorios
  for (const campo of ['variante', 'nombre', 'tema', 'funcionalidades', 'limites']) {
    if (config[campo] === undefined) errores.push(`Falta el campo obligatorio "${campo}"`);
  }
  if (errores.length) return errores;

  // 2. Tipos y valores válidos
  if (typeof config.variante !== 'string' || !/^[a-z]+$/.test(config.variante)) {
    errores.push('"variante" debe ser un texto en minúsculas sin espacios (ej. "basica")');
  }
  if (typeof config.nombre !== 'string' || !config.nombre.trim()) {
    errores.push('"nombre" debe ser un texto no vacío');
  }
  if (!TEMAS.includes(config.tema)) {
    errores.push(`"tema" debe ser uno de: ${TEMAS.join(', ')} (grupo alternativo)`);
  }

  // 3. Feature flags: todas las opcionales presentes, booleanas y sin nombres desconocidos
  const f = config.funcionalidades;
  if (typeof f !== 'object' || f === null || Array.isArray(f)) {
    errores.push('"funcionalidades" debe ser un objeto');
  } else {
    for (const nombre of FUNCIONALIDADES_OPCIONALES) {
      if (typeof f[nombre] !== 'boolean') errores.push(`"funcionalidades.${nombre}" debe ser true o false`);
    }
    for (const nombre of Object.keys(f)) {
      if (!FUNCIONALIDADES_OPCIONALES.includes(nombre)) errores.push(`Funcionalidad desconocida "${nombre}"`);
    }
    // 4. Restricción del modelo: Exportar CSV es hija de Reportes (no puede existir sin ella)
    if (f.exportarCsv === true && f.reportes !== true) {
      errores.push('"exportarCsv" requiere que "reportes" esté activo');
    }
  }

  // 5. Límites coherentes con las funcionalidades
  const max = config.limites && config.limites.descuentoMaximo;
  if (typeof max !== 'number' || max < 0 || max > DESCUENTO_MAXIMO_PERMITIDO) {
    errores.push(`"limites.descuentoMaximo" debe ser un número entre 0 y ${DESCUENTO_MAXIMO_PERMITIDO}`);
  } else if (f && f.descuentos === true && max === 0) {
    errores.push('Si "descuentos" está activo, "limites.descuentoMaximo" debe ser mayor a 0');
  } else if (f && f.descuentos === false && max !== 0) {
    errores.push('Si "descuentos" está desactivado, "limites.descuentoMaximo" debe ser 0');
  }

  return errores;
}

module.exports = { validarConfig, FUNCIONALIDADES_OPCIONALES, TEMAS };
