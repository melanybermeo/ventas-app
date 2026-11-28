// Pruebas de las variantes Básica y Premium: el mismo código se carga con
// distinta configuración (variable de entorno VARIANTE) y se comprueba qué
// funcionalidades quedan activas en cada una.
const request = require('supertest');

function cargarApp(variante) {
  const anterior = process.env.VARIANTE;
  process.env.VARIANTE = variante;
  let app;
  jest.isolateModules(() => { app = require('../src/app'); }); // módulos y datos nuevos para cada variante
  if (anterior === undefined) delete process.env.VARIANTE; else process.env.VARIANTE = anterior;
  return app;
}

const venta = (descuento) => ({ clienteId: 1, items: [{ productoId: 2, cantidad: 2 }], ...(descuento !== undefined && { descuento }) });

describe('Base común: funcionalidades obligatorias en ambas variantes', () => {
  test.each(['basica', 'premium'])('variante %s: login, productos y ventas funcionan', async (variante) => {
    const app = cargarApp(variante);
    expect((await request(app).post('/api/auth/login').send({ usuario: 'admin', clave: 'admin123' })).statusCode).toBe(200);
    expect((await request(app).get('/api/productos')).statusCode).toBe(200);
    expect((await request(app).post('/api/ventas').send(venta())).statusCode).toBe(201);
    expect((await request(app).get('/api/health')).body.variante).toBe(variante);
  });

  test('una variante inexistente no arranca', () => {
    expect(() => cargarApp('gold')).toThrow(/Variante desconocida/);
  });
});

describe('Variante Básica', () => {
  const app = cargarApp('basica');

  test('expone su configuración con las opcionales desactivadas', async () => {
    const res = await request(app).get('/api/config');
    expect(res.body.nombre).toBe('VentasPro Básica');
    expect(res.body.funcionalidades).toEqual({ reportes: false, exportarCsv: false, descuentos: false });
  });

  test('bloquea los reportes con 403', async () => {
    expect((await request(app).get('/api/reportes')).statusCode).toBe(403);
    expect((await request(app).get('/api/reportes/ventas.csv')).statusCode).toBe(403);
  });

  test('rechaza ventas con descuento', async () => {
    const res = await request(app).post('/api/ventas').send(venta(10));
    expect(res.statusCode).toBe(400);
    expect(res.body.errores[0]).toMatch(/no están disponibles/);
  });
});

describe('Variante Premium', () => {
  const app = cargarApp('premium');

  test('aplica el descuento antes del IVA', async () => {
    const res = await request(app).post('/api/ventas').send(venta(10));
    expect(res.statusCode).toBe(201);
    expect(res.body.subtotal).toBe(31);
    expect(res.body.descuento).toBe(3.1);
    expect(res.body.total).toBeCloseTo(27.9 * 1.15, 1);
  });

  test('rechaza un descuento mayor al máximo configurado (20 %)', async () => {
    expect((await request(app).post('/api/ventas').send(venta(30))).statusCode).toBe(400);
  });

  test('entrega el reporte de ventas', async () => {
    const res = await request(app).get('/api/reportes');
    expect(res.statusCode).toBe(200);
    expect(res.body.cantidadVentas).toBeGreaterThanOrEqual(1);
    expect(res.body.productosMasVendidos[0].nombre).toBe('Mouse');
  });

  test('exporta las ventas en CSV', async () => {
    const res = await request(app).get('/api/reportes/ventas.csv');
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.text).toMatch(/Mouse/);
  });
});
