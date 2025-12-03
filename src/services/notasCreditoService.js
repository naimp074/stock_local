import { getData, saveData, createItem, updateItemById, deleteItemById, generarId } from './localStorageService';
import { listarProductos, actualizarProducto } from './productosService';
import { listarVentas } from './ventasService';

const STORAGE_KEY = 'notas_credito';

/** Listar notas de crédito (últimas primero) */
export async function listarNotasCredito(limit = 50) {
  try {
    const notas = getData(STORAGE_KEY);
    return notas
      .sort((a, b) => {
        const fechaA = new Date(a.fecha || 0);
        const fechaB = new Date(b.fecha || 0);
        return fechaB - fechaA;
      })
      .slice(0, limit);
  } catch (error) {
    console.error('Error en listarNotasCredito:', error);
    return [];
  }
}

/** Crear nota de crédito */
export async function crearNotaCredito({ 
  cliente, 
  motivo, 
  items, 
  total, 
  numero_factura_original,
  observaciones,
  venta_original_id = null
}) {
  try {
    // Generar número de nota de crédito
    const numeroNota = await generarNumeroNotaCredito();

    // Preparar datos para insertar
    const notaData = {
      cliente: cliente || 'Consumidor Final',
      motivo,
      items: items || [],
      total: Number(total || 0),
      numero_factura_original: numero_factura_original || null,
      numero_nota: numeroNota,
      observaciones: observaciones || null,
      venta_original_id: venta_original_id || null,
      fecha: new Date().toISOString()
    };

    // Crear la nota de crédito
    const nota = createItem(STORAGE_KEY, notaData);

    // Si hay items, devolver el stock
    if (items && items.length > 0) {
      await devolverStock(items);
    }

    return nota;
  } catch (error) {
    console.error('Error en crearNotaCredito:', error);
    throw error;
  }
}

/** Devolver stock de productos */
async function devolverStock(items) {
  try {
    const productos = await listarProductos();
    
    for (const item of items) {
      if (!item.id || !item.cantidad) continue;
      
      const producto = productos.find(p => p.id === item.id);
      if (!producto) continue;
      
      // Calcular nuevo stock
      const stockActual = Number(producto.cantidad || 0);
      const cantidadDevolver = Number(item.cantidad || 0);
      const nuevoStock = stockActual + cantidadDevolver;
      
      // Actualizar el stock
      await actualizarProducto(producto.id, {
        ...producto,
        cantidad: nuevoStock
      });
    }
  } catch (error) {
    console.error('Error en devolverStock:', error);
    throw error;
  }
}

/** Generar número de nota de crédito */
async function generarNumeroNotaCredito() {
  try {
    const notas = getData(STORAGE_KEY);
    const ultimoNumero = notas.length > 0 
      ? Math.max(...notas.map(n => Number(n.numero_nota || 0)))
      : 0;
    return ultimoNumero + 1;
  } catch (error) {
    console.error('Error generando número de nota de crédito:', error);
    // Fallback con timestamp
    return Date.now();
  }
}

/** Obtener nota de crédito por ID */
export async function obtenerNotaCredito(id) {
  const notas = getData(STORAGE_KEY);
  return notas.find(n => n.id === id) || null;
}

/** Actualizar nota de crédito */
export async function actualizarNotaCredito(id, datos) {
  return updateItemById(STORAGE_KEY, id, datos);
}

/** Eliminar nota de crédito */
export async function eliminarNotaCredito(id) {
  return deleteItemById(STORAGE_KEY, id);
}

/** Obtener ventas disponibles para nota de crédito */
export async function obtenerVentasParaNotaCredito(limit = 100) {
  try {
    // Obtener todas las ventas
    const todasLasVentas = await listarVentas(limit);
    
    // Obtener notas de crédito existentes para filtrar ventas ya procesadas
    const notasCredito = getData(STORAGE_KEY);
    const ventasConNotaCredito = new Set(
      notasCredito
        .map(nota => nota.venta_original_id)
        .filter(id => id != null)
    );
    
    // Filtrar solo ventas que no tengan nota de crédito
    const ventasFiltradas = todasLasVentas.filter(venta => {
      return !ventasConNotaCredito.has(venta.id);
    });
    
    return ventasFiltradas;
  } catch (error) {
    console.error('Error obteniendo ventas para nota de crédito:', error);
    return [];
  }
}

/** Obtener estadísticas de notas de crédito */
export async function obtenerEstadisticasNotasCredito() {
  try {
    const notas = getData(STORAGE_KEY);
    
    const hoy = new Date();
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    const hace7 = new Date(hoy);
    hace7.setDate(hace7.getDate() - 7);
    
    let totalHoy = 0;
    let totalSemana = 0;
    let totalMes = 0;
    let totalGeneral = 0;
    
    for (const nota of notas || []) {
      const fecha = new Date(nota.fecha);
      const monto = Number(nota.total || 0);
      
      totalGeneral += monto;
      
      if (fecha.toDateString() === hoy.toDateString()) {
        totalHoy += monto;
      }
      
      if (fecha >= hace7) {
        totalSemana += monto;
      }
      
      if (fecha >= inicioMes) {
        totalMes += monto;
      }
    }
    
    return {
      totalHoy,
      totalSemana,
      totalMes,
      totalGeneral,
      cantidad: notas?.length || 0
    };
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    return {
      totalHoy: 0,
      totalSemana: 0,
      totalMes: 0,
      totalGeneral: 0,
      cantidad: 0
    };
  }
}
