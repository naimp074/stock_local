/**
 * EJEMPLO DE INTEGRACIÓN DE RUTAS DE ARCA EN EL SERVIDOR PRINCIPAL
 * 
 * Este archivo muestra cómo integrar las rutas de Arca en tu servidor Express.
 * Copia el código relevante a tu archivo server.js o app.js principal.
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

// ⬇️ AGREGAR ESTA LÍNEA PARA INTEGRAR ARCA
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


