const { ventas, productos, clientes } = require('../data/store');
const { config, estaActiva } = require('../config');

const IVA = 0.15; // IVA vigente en Ecuador

function redondear(valor) {
  return Math.round(valor * 100) / 100;
}

// Calcula subtotal, descuento, IVA y total a partir de items [{ precio, cantidad }].
// El descuento (en %) se aplica antes del IVA. Sin descuento el resultado es igual al de la v1.0.0.
function calcularTotales(items, porcentajeDescuento = 0) {
  const subtotal = redondear(items.reduce((suma, i) => suma + i.precio * i.cantidad, 0));
  const descuento = redondear(subtotal * porcentajeDescuento / 100);
  const base = redondear(subtotal - descuento);
  const iva = redondear(base * IVA);
  const total = redondear(base + iva);
  return { subtotal, descuento, iva, total };
}

// Valida el descuento según la variante activa (funcionalidad opcional "descuentos").
function validarDescuento(descuento) {
  if (descuento === undefined || descuento === null || Number(descuento) === 0) return null;
  if (!estaActiva('descuentos')) return `Los descuentos no están disponibles en ${config.nombre}`;
  const valor = Number(descuento);
  const max = config.limites.descuentoMaximo;
  if (!Number.isFinite(valor) || valor < 0 || valor > max) return `El descuento debe estar entre 0 y ${max} %`;
  return null;
}

// Registra una venta: valida cliente, productos, stock y descuento; descuenta el stock.
// items de entrada: [{ productoId, cantidad }], descuento opcional en % (solo Premium)
function registrar({ clienteId, items, descuento }) {
  const cliente = clientes.find((c) => c.id === Number(clienteId));
  if (!cliente) return { errores: ['El cliente no existe'] };
  if (!Array.isArray(items) || items.length === 0) return { errores: ['La venta debe tener al menos un producto'] };
  const errorDescuento = validarDescuento(descuento);
  if (errorDescuento) return { errores: [errorDescuento] };
  const porcentajeDescuento = Number(descuento) || 0;

  const detalle = [];
  for (const item of items) {
    const producto = productos.find((p) => p.id === Number(item.productoId));
    const cantidad = Number(item.cantidad);
    if (!producto) return { errores: [`El producto ${item.productoId} no existe`] };
    if (!Number.isInteger(cantidad) || cantidad <= 0) return { errores: ['La cantidad debe ser un entero mayor a 0'] };
    if (producto.stock < cantidad) return { errores: [`Stock insuficiente para ${producto.nombre}`] };
    detalle.push({ productoId: producto.id, nombre: producto.nombre, precio: producto.precio, cantidad });
  }

  // Solo se descuenta el stock cuando todos los items son válidos.
  detalle.forEach((d) => {
    productos.find((p) => p.id === d.productoId).stock -= d.cantidad;
  });

  const venta = {
    id: ventas.length + 1,
    fecha: new Date().toISOString(),
    cliente: { id: cliente.id, nombre: cliente.nombre },
    detalle,
    porcentajeDescuento,
    ...calcularTotales(detalle, porcentajeDescuento)
  };
  ventas.push(venta);
  return { venta };
}

function listar() {
  return ventas;
}

module.exports = { calcularTotales, registrar, listar, IVA };
