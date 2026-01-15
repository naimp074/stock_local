/**
 * Rutas para integración con AFIP SDK
 * 
 * Endpoints:
 * - POST /api/arca/comprobantes - Crear un comprobante electrónico usando AFIP SDK
 * - GET /api/arca/comprobantes/:puntoVenta/:numeroComprobante/:tipoComprobante - Obtener estado de un comprobante
 * - GET /api/arca/config - Verificar configuración de AFIP SDK
 */

const express = require('express');
const router = express.Router();
const arcaController = require('./arcaController');

// Middleware de autenticación (si lo tienes)
// const authMiddleware = require('../middleware/auth');

// Aplicar autenticación a todas las rutas (descomenta si tienes auth)
// router.use(authMiddleware);

/**
 * POST /api/arca/comprobantes
 * Crear un comprobante electrónico usando AFIP SDK
 */
router.post('/comprobantes', arcaController.crearComprobante);

/**
 * GET /api/arca/comprobantes/:puntoVenta/:numeroComprobante/:tipoComprobante
 * Obtener el estado de un comprobante
 */
router.get('/comprobantes/:puntoVenta/:numeroComprobante/:tipoComprobante', arcaController.obtenerEstadoComprobante);

/**
 * GET /api/arca/config
 * Verificar si AFIP SDK está configurado (CUIT, certificados, ambiente)
 */
router.get('/config', arcaController.verificarConfig);

module.exports = router;



