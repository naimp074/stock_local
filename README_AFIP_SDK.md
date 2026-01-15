# 🎯 Integración con AFIP SDK

## ✅ Lo que se ha implementado

### Backend
- ✅ **Controlador de AFIP** (`backend/arcaController.js`)
  - Crear comprobantes electrónicos usando AFIP SDK
  - Obtener estado de comprobantes
  - Verificar configuración

- ✅ **Rutas de AFIP** (`backend/arcaRoutes.js`)
  - `POST /api/arca/comprobantes` - Crear factura
  - `GET /api/arca/comprobantes/:puntoVenta/:numero/:tipo` - Estado
  - `GET /api/arca/config` - Verificar configuración

- ✅ **Package.json** (`backend/package.json`)
  - Dependencia `@afipsdk/afip.js` configurada

### Frontend
- ✅ **Servicio de AFIP** (`src/services/arcaService.js`) - Actualizado para AFIP SDK
- ✅ **Página de Prueba** (`src/features/arca/PruebaArcaPage.jsx`) - Compatible con AFIP SDK

### Documentación
- ✅ **Guía completa** (`GUIA_INTEGRACION_AFIP_SDK.md`)
- ✅ **Variables de entorno** (`backend/env.example`)

---

## 🚀 Pasos Rápidos para Usar

### 1. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 2. Configurar variables de entorno

Crea `backend/.env`:

```env
AFIP_CUIT=tu_cuit_aqui
AFIP_CERT_PATH=./cert.pem
AFIP_KEY_PATH=./key.pem
AFIP_PRODUCTION=false
```

### 3. Colocar certificados

Coloca `cert.pem` y `key.pem` en la carpeta `backend/`.

### 4. Integrar rutas en el servidor

```javascript
const arcaRoutes = require('./routes/arcaRoutes');
app.use('/api/arca', arcaRoutes);
```

### 5. Probar

1. Ve a "🧪 Prueba Arca" en el frontend
2. Crea una factura de prueba
3. Verifica que recibas el CAE de AFIP

---

## 📁 Estructura de Archivos

```
stock1-main/
├── backend/                          ← Archivos del backend
│   ├── arcaController.js            ← Controlador AFIP SDK
│   ├── arcaRoutes.js                ← Rutas
│   ├── package.json                 ← Dependencias
│   ├── env.example                  ← Ejemplo de variables
│   ├── cert.pem                     ← Certificado AFIP (no subir a Git)
│   └── key.pem                      ← Clave privada (no subir a Git)
├── src/
│   ├── services/
│   │   └── arcaService.js           ← Servicio frontend
│   └── features/
│       └── arca/
│           └── PruebaArcaPage.jsx   ← Página de prueba
└── Documentación/
    ├── GUIA_INTEGRACION_AFIP_SDK.md  ← Guía completa
    └── README_AFIP_SDK.md            ← Este archivo
```

---

## 🔄 Flujo de Datos

```
Usuario en Frontend
    ↓ (completa formulario de venta)
PruebaArcaPage.jsx
    ↓ (llama a crearFacturaArca)
arcaService.js
    ↓ (POST /api/arca/comprobantes)
Backend (Express)
    ↓ (usa @afipsdk/afip.js con certificados)
AFIP Web Services
    ↓ (respuesta con CAE)
Backend
    ↓ (devuelve datos)
Frontend
    ↓ (muestra CAE y número)
Usuario
```

---

## ✨ Características Implementadas

1. **Creación de comprobantes** - Facturas A, B, C, Notas de Crédito/Débito
2. **Consulta de estado** - Verificar estado de comprobantes existentes
3. **Cálculo automático** - Totales e IVA calculados automáticamente
4. **Números automáticos** - Obtiene último número autorizado si no se especifica
5. **Ambiente configurable** - Homologación o Producción
6. **Verificación de configuración** - Endpoint para verificar que todo esté bien configurado

---

## 🔒 Seguridad

- ✅ Certificados nunca se suben a Git
- ✅ Variables de entorno para configuración
- ✅ Clave privada protegida en el servidor
- ✅ Validación de datos antes de enviar a AFIP

---

## 📚 Documentación Adicional

- **Guía completa**: `GUIA_INTEGRACION_AFIP_SDK.md`
- **Documentación AFIP SDK**: https://afipsdk.com
- **Web Services AFIP**: https://www.afip.gob.ar/fe/

---

## ⚠️ Notas Importantes

- **Ambiente de homologación**: Usa `AFIP_PRODUCTION=false` para pruebas
- **Certificados**: Deben estar en formato PEM
- **PDF**: AFIP SDK no proporciona URLs de PDF, debes generarlo localmente
- **Punto de venta**: Debe estar habilitado en AFIP antes de usar

---

¡Integración completa con AFIP SDK! 🎉
