# 🚀 Guía de Integración con AFIP SDK

Esta guía explica cómo integrar **AFIP SDK** (`@afipsdk/afip.js`) en tu sistema para generar facturas electrónicas válidas en Argentina directamente con AFIP.

## 📋 Requisitos Previos

1. **CUIT activo**: Debes tener un CUIT activo en AFIP
2. **Certificado digital**: Certificado clase 2 o 3 de AFIP
3. **Clave privada**: Clave privada correspondiente al certificado
4. **Punto de venta**: Punto de venta habilitado en AFIP

---

## Paso 1: Obtener Certificados de AFIP

### 1.1. Registrarse en AFIP

1. Ve a: https://www.afip.gob.ar/fe/
2. Inicia sesión con tu CUIT y clave fiscal
3. Solicita un certificado digital (clase 2 o 3)

### 1.2. Exportar Certificado y Clave Privada

1. Instala el certificado en tu navegador/sistema
2. Exporta el certificado en formato **PEM** (.pem o .crt)
3. Exporta la clave privada en formato **PEM** (.pem o .key)
4. Guarda ambos archivos de forma segura

**⚠️ IMPORTANTE**: 
- Nunca compartas tu clave privada
- Mantén los certificados seguros
- No subas estos archivos a Git

---

## Paso 2: Configurar el Backend

### 2.1. Instalar Dependencias

```bash
cd backend
npm install
```

Esto instalará `@afipsdk/afip.js` y otras dependencias necesarias.

### 2.2. Configurar Variables de Entorno

Crea o edita el archivo `.env` en la carpeta `backend/`:

```env
# Configuración del servidor
PORT=3000
MONGODB_URI=mongodb://localhost:27017/stock-db
JWT_SECRET=tu_secreto_super_seguro_aqui
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# Configuración de AFIP SDK
AFIP_CUIT=20111111112
AFIP_CERT_PATH=./cert.pem
AFIP_KEY_PATH=./key.pem
AFIP_PRODUCTION=false  # false = Homologación, true = Producción
```

**Explicación de variables:**
- `AFIP_CUIT`: Tu CUIT sin guiones (11 dígitos)
- `AFIP_CERT_PATH`: Ruta al archivo del certificado (.pem)
- `AFIP_KEY_PATH`: Ruta al archivo de la clave privada (.pem)
- `AFIP_PRODUCTION`: `false` para pruebas (homologación), `true` para producción

### 2.3. Colocar Certificados

Coloca los archivos `cert.pem` y `key.pem` en la carpeta `backend/`, o especifica las rutas en las variables de entorno.

**Estructura sugerida:**
```
backend/
├── cert.pem          ← Certificado AFIP
├── key.pem           ← Clave privada
├── .env              ← Variables de entorno
├── arcaController.js
├── arcaRoutes.js
└── package.json
```

---

## Paso 3: Integrar Rutas en el Servidor

En tu archivo principal del servidor (`server.js` o `app.js`):

```javascript
const express = require('express');
const cors = require('cors');
const arcaRoutes = require('./routes/arcaRoutes'); // Ajusta la ruta según tu estructura

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas de AFIP
app.use('/api/arca', arcaRoutes);

// ... otras rutas ...

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});
```

---

## Paso 4: Probar la Integración

### 4.1. Verificar Configuración

```bash
curl http://localhost:3000/api/arca/config
```

Deberías recibir:
```json
{
  "success": true,
  "data": {
    "configurado": true,
    "tieneCuit": true,
    "tieneCertificado": true,
    "tieneClavePrivada": true,
    "cuit": "20111111112",
    "ambiente": "HOMOLOGACIÓN",
    "certPath": "./cert.pem",
    "keyPath": "./key.pem"
  }
}
```

### 4.2. Crear una Factura de Prueba

Desde el frontend, ve a la página "🧪 Prueba Arca" y crea una factura de prueba.

O usando curl:

```bash
curl -X POST http://localhost:3000/api/arca/comprobantes \
  -H "Content-Type: application/json" \
  -d '{
    "cliente": "Cliente de Prueba",
    "cuit": "20111111111",
    "items": [
      {
        "descripcion": "Producto de prueba",
        "cantidad": 1,
        "precio_unitario": 100,
        "alicuota_iva": 21
      }
    ],
    "tipoComprobante": "FACTURA_B",
    "puntoVenta": 1
  }'
```

---

## 📚 Tipos de Comprobantes Soportados

| Tipo Interno | Código AFIP | Descripción |
|--------------|-------------|-------------|
| `FACTURA_A` | 1 | Factura A |
| `FACTURA_B` | 6 | Factura B |
| `FACTURA_C` | 11 | Factura C |
| `NOTA_CREDITO_A` | 3 | Nota de Crédito A |
| `NOTA_CREDITO_B` | 8 | Nota de Crédito B |
| `NOTA_CREDITO_C` | 13 | Nota de Crédito C |
| `NOTA_DEBITO_A` | 2 | Nota de Débito A |
| `NOTA_DEBITO_B` | 7 | Nota de Débito B |
| `NOTA_DEBITO_C` | 12 | Nota de Débito C |

---

## 🔒 Seguridad

1. **Nunca subas certificados a Git**: Agrega `*.pem`, `*.key`, `*.crt` a `.gitignore`
2. **Usa variables de entorno**: No hardcodees credenciales
3. **Ambiente de homologación**: Prueba primero en homologación (`AFIP_PRODUCTION=false`)
4. **Rotación de certificados**: Renueva certificados antes de que expiren

---

## 🐛 Solución de Problemas

### Error: "Certificado no encontrado"
- Verifica que los archivos `cert.pem` y `key.pem` existan
- Verifica las rutas en `AFIP_CERT_PATH` y `AFIP_KEY_PATH`

### Error: "CUIT no configurado"
- Verifica que `AFIP_CUIT` esté en el archivo `.env`
- El CUIT debe tener 11 dígitos sin guiones

### Error: "CAE rechazado"
- Verifica que el punto de venta esté habilitado en AFIP
- Verifica que estés usando el ambiente correcto (homologación vs producción)
- Revisa los datos del comprobante (totales, IVA, etc.)

---

## 📖 Recursos Adicionales

- **Documentación AFIP SDK**: https://afipsdk.com
- **Web Services AFIP**: https://www.afip.gob.ar/fe/
- **Ambiente de Homologación**: https://www.afip.gob.ar/fe/documentos/manual_desarrollador_COMPG_v2_10.pdf

---

## ✅ Checklist de Instalación

- [ ] Certificado AFIP obtenido y exportado
- [ ] Clave privada exportada
- [ ] Archivos `.pem` colocados en `backend/`
- [ ] Variables de entorno configuradas en `.env`
- [ ] Dependencias instaladas (`npm install`)
- [ ] Rutas integradas en el servidor
- [ ] Configuración verificada (`/api/arca/config`)
- [ ] Factura de prueba creada exitosamente

---

## 🎯 Diferencias con TusFacturasAPP

| Característica | TusFacturasAPP | AFIP SDK |
|----------------|----------------|----------|
| **Tipo de servicio** | API externa | SDK directo con AFIP |
| **Certificados** | No necesarios | Requeridos |
| **Costo** | Suscripción mensual | Gratis (solo certificado) |
| **Control** | Limitado | Completo |
| **PDF** | URL directa | Generar localmente |
| **Configuración** | API Key/Token | Certificados + CUIT |

---

¡Listo! Ya tienes integrado AFIP SDK en tu sistema. 🎉
