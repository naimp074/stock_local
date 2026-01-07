# 🚀 Instalación Completa de Arca - Paso a Paso

Esta guía te lleva paso a paso para instalar y configurar completamente la integración con Arca.

---

## 📋 Paso 1: Obtener Credenciales de Arca

### 1.1. Crear cuenta en TusFacturasAPP

1. Ve a: https://tusfacturas.app/quiero-probar-api-factura-electronica.html
2. Regístrate (prueba gratis 30 días)
3. Completa tu información fiscal

### 1.2. Obtener credenciales

1. Inicia sesión en tu cuenta
2. Ve a **"Mi espacio de trabajo"** > **"Puntos de venta"**
3. Crea o selecciona un punto de venta
4. En la sección **"API"**, copia:
   - **API Key**
   - **API Token**
   - **User Token**
5. Configura **IP autorizada** como `*` (para desarrollo)

---

## 📋 Paso 2: Configurar el Backend

### 2.1. Copiar archivos al backend

Copia estos archivos a tu carpeta del backend (`c:\Users\Usuario\Desktop\copia\back-stock\server`):

```
backend/
├── arcaController.js      → server/controllers/arcaController.js
├── arcaRoutes.js          → server/routes/arcaRoutes.js
└── ejemplo-integracion-servidor.js  → (referencia)
```

**Estructura sugerida:**
```
server/
├── controllers/
│   └── arcaController.js
├── routes/
│   └── arcaRoutes.js
├── server.js (o app.js)
└── .env
```

### 2.2. Instalar dependencias (si es necesario)

```bash
cd c:\Users\Usuario\Desktop\copia\back-stock\server
npm install
```

### 2.3. Configurar variables de entorno

Crea o edita el archivo `.env` en `server/`:

```env
# Configuración del servidor
PORT=3000
MONGODB_URI=mongodb://localhost:27017/stock-db
JWT_SECRET=tu_secreto_super_seguro_aqui
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# ⬇️ CREDENCIALES DE ARCA (REEMPLAZA CON TUS VALORES REALES)
ARCA_API_URL=https://api.tusfacturas.app/v1
ARCA_API_KEY=tu_api_key_aqui
ARCA_API_TOKEN=tu_api_token_aqui
ARCA_USER_TOKEN=tu_user_token_aqui
```

**⚠️ IMPORTANTE:** Reemplaza `tu_api_key_aqui`, `tu_api_token_aqui` y `tu_user_token_aqui` con tus credenciales reales.

### 2.4. Integrar rutas en el servidor

Abre tu archivo `server.js` (o `app.js`) y agrega:

```javascript
const express = require('express');
const cors = require('cors');
const arcaRoutes = require('./routes/arcaRoutes'); // ⬅️ AGREGAR ESTA LÍNEA

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// ... otras rutas existentes ...

// ⬇️ AGREGAR ESTA LÍNEA PARA INTEGRAR ARCA
app.use('/api/arca', arcaRoutes);

// ... resto del código ...
```

### 2.5. Iniciar el backend

```bash
cd c:\Users\Usuario\Desktop\copia\back-stock\server
npm run dev
```

Verifica que funcione: http://localhost:3000/api/health

---

## 📋 Paso 3: Configurar el Frontend

### 3.1. Verificar archivo .env

En la raíz del proyecto `stock1-main`, crea o edita el archivo `.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

**⚠️ IMPORTANTE:** NO agregues las credenciales de Arca aquí. Van solo en el backend.

### 3.2. Verificar que el servicio esté configurado

El archivo `src/services/arcaService.js` ya está configurado correctamente. No necesitas cambiarlo.

### 3.3. Verificar que Arca NO está en VentasPage

El archivo `src/features/ventas/VentasPage.jsx` NO incluye integración automática de Arca. Las ventas normales solo generan facturas PDF locales. Para crear facturas electrónicas, usa la página "🧪 Prueba Arca".

### 3.4. Reiniciar el frontend

```bash
cd c:\Users\Usuario\Desktop\copia\stock1-main
npm run dev
```

---

## 📋 Paso 4: Probar la Integración

### 4.1. Probar con la página de prueba

1. Abre http://localhost:5173
2. Inicia sesión
3. Ve a **"🧪 Prueba Arca"** en el menú
4. Completa el formulario:
   - Cliente: Cliente de Prueba
   - CUIT: `20111111111`
   - Tipo: `FACTURA_B`
   - Agrega al menos un item
5. Haz clic en **"🚀 Crear Factura en Arca"**
6. Deberías ver el CAE y poder descargar el PDF

### 4.2. Nota sobre Ventas

Las ventas normales en **"Ventas"** NO generan facturas electrónicas automáticamente. Solo generan facturas PDF locales. Para crear facturas electrónicas con Arca, usa la página **"🧪 Prueba Arca"**.

---

## ✅ Verificación Final

### Checklist

- [ ] Backend corriendo en http://localhost:3000
- [ ] Frontend corriendo en http://localhost:5173
- [ ] Variables de entorno configuradas en el backend
- [ ] Rutas de Arca integradas en el servidor
- [ ] Prueba exitosa en "🧪 Prueba Arca"
- [ ] Factura creada aparece en el panel de TusFacturasAPP

### Verificar endpoints del backend

Puedes probar los endpoints directamente:

```bash
# Verificar configuración
curl http://localhost:3000/api/arca/config

# Debería responder:
# {
#   "success": true,
#   "data": {
#     "configurado": true,
#     ...
#   }
# }
```

---

## 🐛 Solución de Problemas

### Error: "Arca no está configurado"

**Causa:** Las variables de entorno no están en el backend.

**Solución:**
1. Verifica que el archivo `.env` del backend tenga las variables `ARCA_API_KEY`, `ARCA_API_TOKEN` y `ARCA_USER_TOKEN`
2. Reinicia el backend después de agregar las variables
3. Verifica que no haya espacios extra en las credenciales

### Error: "Cannot connect to backend"

**Causa:** El backend no está corriendo o la URL es incorrecta.

**Solución:**
1. Verifica que el backend esté corriendo: `http://localhost:3000/api/health`
2. Verifica la variable `VITE_API_URL` en el `.env` del frontend
3. Reinicia el servidor de desarrollo del frontend

### Error: "IP no autorizada"

**Causa:** Tu IP no está autorizada en el punto de venta.

**Solución:**
1. Ve a tu punto de venta en TusFacturasAPP
2. En la sección API, configura la IP autorizada como `*` (para desarrollo)

### La factura se crea pero no aparece en Arca

**Causa:** Puede haber un error silencioso.

**Solución:**
1. Revisa los logs del backend en la consola
2. Verifica en el panel de Arca si hay facturas pendientes
3. Revisa que tengas créditos/suscripción activa en TusFacturasAPP

---

## 📚 Archivos Creados/Modificados

### Backend (copiar a `back-stock/server/`)

- ✅ `controllers/arcaController.js` - Controlador con la lógica de Arca
- ✅ `routes/arcaRoutes.js` - Rutas de la API
- ✅ `.env` - Variables de entorno (agregar credenciales)

### Frontend (ya actualizado)

- ✅ `src/services/arcaService.js` - Servicio de Arca (ya estaba bien)
- ✅ `src/features/ventas/VentasPage.jsx` - Integración de Arca en ventas
- ✅ `src/features/arca/PruebaArcaPage.jsx` - Página de prueba (ya existía)

---

## 🎯 Próximos Pasos

Una vez que todo funcione:

1. ✅ Probar con diferentes tipos de comprobantes (Factura A, B, C)
2. ✅ Agregar funcionalidad para generar facturas electrónicas de ventas existentes
3. ✅ Implementar descarga automática de PDF
4. ✅ Guardar CAE y número de comprobante en la base de datos
5. ✅ Agregar UI para mostrar estado de facturación electrónica en el historial de ventas

---

## 📞 Soporte

- **Documentación API de Arca**: https://developers.tusfacturas.app
- **Ayuda TusFacturasAPP**: https://ayuda.tusfacturas.app
- **Panel de TusFacturasAPP**: https://tusfacturas.app

---

¡Listo! 🎉 Ahora tienes Arca completamente integrado en tu sistema.

