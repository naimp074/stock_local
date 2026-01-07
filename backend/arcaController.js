/**
 * Controlador para integración con TusFacturasAPP API AFIP
 * API de Facturación Electrónica Argentina
 * 
 * Documentación oficial: https://developers.tusfacturas.app
 * Endpoint: https://www.tusfacturas.app/app/api/v2/facturacion/nuevo
 */

// URL base de la API de TusFacturasAPP
const TUSFACTURAS_API_URL = process.env.TUSFACTURAS_API_URL || 'https://www.tusfacturas.app/app/api/v2';
const TUSFACTURAS_API_KEY = process.env.TUSFACTURAS_API_KEY || process.env.ARCA_API_KEY;
const TUSFACTURAS_API_TOKEN = process.env.TUSFACTURAS_API_TOKEN || process.env.ARCA_API_TOKEN;
const TUSFACTURAS_USER_TOKEN = process.env.TUSFACTURAS_USER_TOKEN || process.env.ARCA_USER_TOKEN;

/**
 * Verificar si TusFacturasAPP está configurado
 */
function verificarConfiguracion() {
  if (!TUSFACTURAS_API_KEY || !TUSFACTURAS_API_TOKEN || !TUSFACTURAS_USER_TOKEN) {
    throw new Error('TusFacturasAPP no está configurado. Verifica las variables de entorno TUSFACTURAS_API_KEY, TUSFACTURAS_API_TOKEN y TUSFACTURAS_USER_TOKEN (o ARCA_* para compatibilidad)');
  }
}

/**
 * Crear headers para las peticiones a TusFacturasAPP API
 */
function getTusFacturasHeaders() {
  verificarConfiguracion();
  return {
    'Content-Type': 'application/json',
    'X-API-KEY': TUSFACTURAS_API_KEY,
    'X-API-TOKEN': TUSFACTURAS_API_TOKEN,
    'X-USER-TOKEN': TUSFACTURAS_USER_TOKEN
  };
}

/**
 * Crear un comprobante en Arca
 * POST /api/arca/comprobantes
 */
async function crearComprobante(req, res) {
  try {
    verificarConfiguracion();

    const {
      cliente,
      cuit,
      direccion,
      email,
      telefono,
      items,
      numeroFactura,
      tipoComprobante,
      puntoVenta,
      fecha,
      fechaVencimiento,
      observaciones,
      condicionIva
    } = req.body;

    // Validaciones básicas
    if (!cliente) {
      return res.status(400).json({
        success: false,
        message: 'El nombre del cliente es requerido'
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Debe haber al menos un item en la factura'
      });
    }

    // Validar formato de CUIT
    const cuitLimpio = (cuit || '20111111111').replace(/\D/g, '');
    if (cuitLimpio.length !== 11) {
      return res.status(400).json({
        success: false,
        message: 'El CUIT debe tener 11 dígitos'
      });
    }

    // Preparar datos para Arca según su API
    const datosArca = {
      cliente: cliente || 'Consumidor Final',
      cuit: cuitLimpio,
      direccion: direccion || '',
      email: email || '',
      telefono: telefono || '',
      items: items.map(item => ({
        descripcion: item.descripcion || item.nombre || 'Producto sin descripción',
        cantidad: Number(item.cantidad) || 1,
        precio_unitario: Number(item.precio_unitario || item.precio_venta || 0),
        alicuota_iva: Number(item.alicuota_iva || 21),
        unidad_medida: item.unidad_medida || 'UNIDAD'
      })),
      tipo_comprobante: tipoComprobante || 'FACTURA_B',
      punto_venta: puntoVenta || 1,
      fecha: fecha || new Date().toISOString().split('T')[0],
      condicion_iva: condicionIva || 'CONSUMIDOR_FINAL'
    };

    // Agregar campos opcionales si existen
    if (fechaVencimiento) {
      datosArca.fecha_vencimiento = fechaVencimiento;
    }
    if (observaciones) {
      datosArca.observaciones = observaciones;
    }
    if (numeroFactura) {
      datosArca.numero_factura = numeroFactura;
    }

    // Llamar a la API de TusFacturasAPP
    const endpoint = `${TUSFACTURAS_API_URL}/facturacion/nuevo`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: getTusFacturasHeaders(),
      body: JSON.stringify(datosArca)
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Error de TusFacturasAPP:', data);
      return res.status(response.status || 500).json({
        success: false,
        message: data.message || data.error || 'Error al crear comprobante en TusFacturasAPP',
        detalles: data
      });
    }

    // Retornar respuesta exitosa
    res.json({
      success: true,
      data: {
        cae: data.cae,
        numero_comprobante: data.numero_comprobante || data.numero,
        punto_venta: data.punto_venta || puntoVenta || 1,
        fecha_vencimiento_cae: data.fecha_vencimiento_cae || data.vencimiento_cae,
        pdf_url: data.pdf_url || data.pdf,
        qr_url: data.qr_url || data.qr,
        comprobante: data
      }
    });

  } catch (error) {
    console.error('Error al crear comprobante en TusFacturasAPP:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error interno al crear comprobante',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

/**
 * Obtener el estado de un comprobante
 * GET /api/arca/comprobantes/:puntoVenta/:numeroComprobante/:tipoComprobante
 */
async function obtenerEstadoComprobante(req, res) {
  try {
    verificarConfiguracion();

    const { puntoVenta, numeroComprobante, tipoComprobante } = req.params;

    if (!puntoVenta || !numeroComprobante || !tipoComprobante) {
      return res.status(400).json({
        success: false,
        message: 'Punto de venta, número de comprobante y tipo son requeridos'
      });
    }

    // Llamar a la API de TusFacturasAPP
    const endpoint = `${TUSFACTURAS_API_URL}/facturacion/consultar/${puntoVenta}/${numeroComprobante}/${tipoComprobante}`;
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: getTusFacturasHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status || 500).json({
        success: false,
        message: data.message || data.error || 'Error al obtener estado del comprobante',
        detalles: data
      });
    }

    res.json({
      success: true,
      data: data
    });

  } catch (error) {
    console.error('Error al obtener estado del comprobante:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error interno al obtener estado del comprobante',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

/**
 * Verificar configuración de TusFacturasAPP
 * GET /api/arca/config
 */
async function verificarConfig(req, res) {
  try {
    const configurado = !!(TUSFACTURAS_API_KEY && TUSFACTURAS_API_TOKEN && TUSFACTURAS_USER_TOKEN);

    res.json({
      success: true,
      data: {
        configurado,
        tieneApiKey: !!TUSFACTURAS_API_KEY,
        tieneApiToken: !!TUSFACTURAS_API_TOKEN,
        tieneUserToken: !!TUSFACTURAS_USER_TOKEN,
        apiUrl: TUSFACTURAS_API_URL,
        endpoint: `${TUSFACTURAS_API_URL}/facturacion/nuevo`
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error al verificar configuración'
    });
  }
}

module.exports = {
  crearComprobante,
  obtenerEstadoComprobante,
  verificarConfig
};

