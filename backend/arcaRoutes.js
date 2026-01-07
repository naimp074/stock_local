/**
 * Rutas para integración con Arca (TusFacturasAPP)
 * 
 * Endpoints:
 * - POST /api/arca/comprobantes - Crear un comprobante
 * - GET /api/arca/comprobantes/:puntoVenta/:numeroComprobante/:tipoComprobante - Obtener estado
 * - GET /api/arca/config - Verificar configuración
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
 * Crear un comprobante electrónico en Arca
 */
router.post('/comprobantes', arcaController.crearComprobante);

/**
 * GET /api/arca/comprobantes/:puntoVenta/:numeroComprobante/:tipoComprobante
 * Obtener el estado de un comprobante
 */
router.get('/comprobantes/:puntoVenta/:numeroComprobante/:tipoComprobante', arcaController.obtenerEstadoComprobante);

/**
 * GET /api/arca/config
 * Verificar si Arca está configurado
 */
router.get('/config', arcaController.verificarConfig);

module.exports = router;


