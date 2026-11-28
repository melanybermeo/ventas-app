// Funcionalidad opcional "reportes" (solo variante Premium).
const { ventas } = require('../data/store');

function redondear(valor) {
  return Math.round(valor * 100) / 100;
}

function resumen() {
  const totalVendido = redondear(ventas.reduce((s, v) => s + v.total, 0));
  const descuentos = redondear(ventas.reduce((s, v) => s + (v.descuento || 0), 0));

  const porProducto = {};
  const porCliente = {};
  for (const v of ventas) {
    for (const d of v.detalle) {
      const p = porProducto[d.productoId] || (porProducto[d.productoId] = { nombre: d.nombre, unidades: 0, ingresos: 0 });
      p.unidades += d.cantidad;
      p.ingresos = redondear(p.ingresos + d.precio * d.cantidad);
    }
    const c = porCliente[v.cliente.id] || (porCliente[v.cliente.id] = { nombre: v.cliente.nombre, compras: 0, total: 0 });
    c.compras += 1;
    c.total = redondear(c.total + v.total);
  }

  return {
    totalVendido,
    cantidadVentas: ventas.length,
    ticketPromedio: ventas.length ? redondear(totalVendido / ventas.length) : 0,
    descuentosOtorgados: descuentos,
    productosMasVendidos: Object.values(porProducto).sort((a, b) => b.unidades - a.unidades),
    ventasPorCliente: Object.values(porCliente).sort((a, b) => b.total - a.total)
  };
}

// Funcionalidad opcional "exportarCsv" (hija de "reportes").
function ventasCsv() {
  const csv = (t) => `"${String(t).replace(/"/g, '""')}"`;
  const filas = [['id', 'fecha', 'cliente', 'productos', 'subtotal', 'descuento', 'iva', 'total']];
  for (const v of ventas) {
    filas.push([
      v.id, v.fecha, v.cliente.nombre,
      v.detalle.map((d) => `${d.cantidad} x ${d.nombre}`).join('; '),
      v.subtotal, v.descuento || 0, v.iva, v.total
    ]);
  }
  return filas.map((f) => f.map(csv).join(',')).join('\n');
}

module.exports = { resumen, ventasCsv };
