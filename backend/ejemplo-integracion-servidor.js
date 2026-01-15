/**
 * EJEMPLO DE INTEGRACIÓN DE RUTAS DE AFIP SDK EN EL SERVIDOR PRINCIPAL
 * 
 * Este archivo muestra cómo integrar las rutas de AFIP SDK en tu servidor Express.
 * Copia el código relevante a tu archivo server.js o app.js principal.
 * 
 * Requisitos:
 * - Certificados AFIP (cert.pem y key.pem) en la carpeta del backend
 * - Variables de entorno configuradas (AFIP_CUIT, AFIP_CERT_PATH, AFIP_KEY_PATH)
 */

const express = require('express');
const cors = require('cors');
const arcaRoutes = require('./routes/arcaRoutes'); // Ajusta la ruta según tu estructura

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// ... otras rutas existentes ...
// app.use('/api/productos', productosRoutes);
// app.use('/api/ventas', ventasRoutes);
// etc.

// ⬇️ AGREGAR ESTA LÍNEA PARA INTEGRAR AFIP SDK
app.use('/api/arca', arcaRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API funcionando correctamente',
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});



