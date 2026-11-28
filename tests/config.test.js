// Validación automatizada de la configuración de variantes (config/*.json).
const fs = require('fs');
const path = require('path');
const { validarConfig } = require('../src/config/validar');

const leer = (nombre) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config', `${nombre}.json`), 'utf8'));
const copia = (obj) => JSON.parse(JSON.stringify(obj));

describe('Validación de la configuración de variantes', () => {

  test.each(['basica', 'premium'])('config/%s.json es válida', (nombre) => {
    const config = leer(nombre);
    expect(validarConfig(config)).toEqual([]);
    expect(config.variante).toBe(nombre);
  });

  test('las dos variantes tienen las mismas claves (solo cambian los valores)', () => {
    const basica = leer('basica');
    const premium = leer('premium');
    expect(Object.keys(premium.funcionalidades).sort()).toEqual(Object.keys(basica.funcionalidades).sort());
    expect(Object.keys(premium).sort()).toEqual(Object.keys(basica).sort());
  });

  test('detecta un campo obligatorio faltante', () => {
    const config = copia(leer('basica'));
    delete config.tema;
    expect(validarConfig(config)).toContain('Falta el campo obligatorio "tema"');
  });

  test('detecta un valor de tema que no pertenece al grupo alternativo', () => {
    const config = copia(leer('basica'));
    config.tema = 'oscuro';
    expect(validarConfig(config).join()).toMatch(/tema/);
  });

  test('detecta un feature flag que no es booleano o que no existe', () => {
    const config = copia(leer('premium'));
    config.funcionalidades.reportes = 'si';
    config.funcionalidades.chatbot = true;
    const errores = validarConfig(config);
    expect(errores).toContain('"funcionalidades.reportes" debe ser true o false');
    expect(errores).toContain('Funcionalidad desconocida "chatbot"');
  });

  test('detecta exportarCsv activo sin reportes (restricción del modelo)', () => {
    const config = copia(leer('premium'));
    config.funcionalidades.reportes = false;
    expect(validarConfig(config)).toContain('"exportarCsv" requiere que "reportes" esté activo');
  });

  test('detecta descuentos activos sin un límite válido', () => {
    const config = copia(leer('premium'));
    config.limites.descuentoMaximo = 0;
    expect(validarConfig(config).join()).toMatch(/descuentoMaximo/);
  });

});
