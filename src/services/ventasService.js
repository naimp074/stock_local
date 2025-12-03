import { getData, saveData, createItem, generarId } from './localStorageService';
import { listarProductos, actualizarProducto } from './productosService';

const STORAGE_KEY = 'ventas';

/** Listar ventas (últimas primero) */
export async function listarVentas(limit = 50) {
  const ventas = getData(STORAGE_KEY);
  // Ordenar por fecha descendente y limitar
  return ventas
    .sort((a, b) => {
      const fechaA = new Date(a.fecha || 0);
      const fechaB = new Date(b.fecha || 0);
      return fechaB - fechaA;
    })
    .slice(0, limit);
}

/** Crear venta y descontar stock en productos */
export async function crearVenta({ cliente, items, numeroFactura }) {
  // items: [{ id, nombre, precio_venta, cantidad }]
  const total = (items || []).reduce(
    (acc, it) => acc + Number(it.precio_venta || 0) * Number(it.cantidad || 0),
    0
  );

  // 1) Crear venta
  const venta = createItem(STORAGE_KEY, {
    cliente: cliente || null,
    total,
    items,
    numero_factura: numeroFactura,
    fecha: new Date().toISOString()
  });

  // 2) Descontar stock para cada producto
  const productos = await listarProductos();
  for (const it of items) {
    const producto = productos.find(p => p.id === it.id);
    if (!producto) continue;

    const cantVendida = Number(it.cantidad || 0);
    const nuevaCantidad = Math.max(0, Number(producto.cantidad || 0) - cantVendida);
    
    await actualizarProducto(producto.id, {
      ...producto,
      cantidad: nuevaCantidad
    });
  }

  return venta;
}
