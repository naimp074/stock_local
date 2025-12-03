// src/services/productosService.js
import { getData, saveData, createItem, updateItemById, deleteItemById, generarId } from './localStorageService';

const STORAGE_KEY = 'productos';

/** LISTAR productos */
export async function listarProductos() {
  const productos = getData(STORAGE_KEY);
  // Ordenar por fecha de creación descendente
  return productos.sort((a, b) => {
    const fechaA = new Date(a.created_at || 0);
    const fechaB = new Date(b.created_at || 0);
    return fechaB - fechaA;
  });
}

/** CREAR producto */
export async function crearProducto(producto) {
  const nuevoProducto = {
    ...producto,
    unidad: producto.unidad || 'unidad',
    created_at: new Date().toISOString()
  };
  return createItem(STORAGE_KEY, nuevoProducto);
}

/** ACTUALIZAR producto */
export async function actualizarProducto(id, producto) {
  const toUpdate = { ...producto };
  delete toUpdate.id; // No actualizar el ID
  return updateItemById(STORAGE_KEY, id, toUpdate);
}

/** ELIMINAR producto por id */
export async function eliminarProducto(id) {
  return deleteItemById(STORAGE_KEY, id);
}

/** IMPORTACIÓN MASIVA desde Excel */
export async function guardarProductosMasivo(productos) {
  const productosData = getData(STORAGE_KEY);
  
  const aInsertar = productos.map((p) => ({
    nombre: (p.nombre || '').trim(),
    precio_costo: Number(p.precio_costo ?? p.costo ?? 0),
    precio_venta: Number(p.precio_venta ?? p.venta ?? 0),
    cantidad: Number(p.cantidad ?? 0),
    unidad: p.unidad || 'unidad',
    proveedor: p.proveedor || null,
    telefono: p.telefono || null,
    imagen: p.imagen || null,
    created_at: new Date().toISOString()
  }));

  if (aInsertar.length === 0) return [];

  // Agregar IDs a cada producto
  const productosConId = aInsertar.map(p => ({
    ...p,
    id: generarId()
  }));

  const nuevosProductos = [...productosData, ...productosConId];
  saveData(STORAGE_KEY, nuevosProductos);
  
  return productosConId;
}

/* Alias opcional para compatibilidad si en algún lado importabas guardarProducto */
export { crearProducto as guardarProducto };
