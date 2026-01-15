# ⚡ Resumen Rápido: Configuración de Arca

## 🎯 Pasos Esenciales (5 minutos)

### 1️⃣ Obtener Credenciales (2 min)
```
1. Ve a tusfacturas.app
2. Crea cuenta / Inicia sesión
3. Ve a "Puntos de venta" > Selecciona uno
4. Copia: API Key, API Token, User Token
5. Configura IP autorizada: * (para desarrollo)
```

### 2️⃣ Configurar Backend (1 min)
```env
# En server/.env
ARCA_API_URL=https://api.tusfacturas.app/v1
ARCA_API_KEY=tu_api_key_aqui
ARCA_API_TOKEN=tu_api_token_aqui
ARCA_USER_TOKEN=tu_user_token_aqui
```

### 3️⃣ Configurar Frontend (30 seg)
```env
# En stock1-main/.env
VITE_API_URL=http://localhost:3000/api
```

### 4️⃣ Reiniciar Servidores (30 seg)
```bash
# Terminal 1: Backend
cd back-stock/server
npm run dev

# Terminal 2: Frontend
cd stock1-main
npm run dev
```

### 5️⃣ Probar (1 min)
```
1. Abre http://localhost:5173
2. Ve a "🧪 Prueba Arca"
3. Completa el formulario
4. Haz clic en "Crear Factura"
5. ✅ Deberías ver el CAE
```

---

## 🔄 Flujo de Datos

```
Frontend (React)
    ↓ (POST /api/arca/comprobantes)
Backend (Node.js)
    ↓ (con credenciales ARCA_*)
API de Arca (TusFacturasAPP)
    ↓ (respuesta con CAE)
Backend
    ↓ (devuelve datos)
Frontend
    ↓ (muestra CAE y PDF)
Usuario
```

---

## 📝 Estructura de Archivos

```
stock1-main/
├── .env                    ← VITE_API_URL
├── src/
│   ├── services/
│   │   └── arcaService.js  ← Ya configurado ✅
│   └── features/
│       └── arca/
│           └── PruebaArcaPage.jsx  ← Página de prueba ✅

back-stock/server/
├── .env                    ← ARCA_API_KEY, ARCA_API_TOKEN, ARCA_USER_TOKEN
└── routes/
    └── arca.js             ← Endpoints de Arca (crear si no existe)
```

---

## ✅ Verificación Rápida

```bash
# 1. Backend funcionando?
curl http://localhost:3000/api/health

# 2. Frontend funcionando?
# Abre http://localhost:5173

# 3. Arca configurado?
# Ve a "🧪 Prueba Arca" y crea una factura de prueba
```

---

## 🚨 Errores Comunes

| Error | Solución |
|-------|----------|
| "Credenciales no configuradas" | Agrega variables ARCA_* en server/.env |
| "IP no autorizada" | Configura IP como `*` en punto de venta |
| "Cannot connect to backend" | Verifica que backend esté corriendo |
| "CUIT inválido" | Usa 11 dígitos sin guiones: `20111111111` |

---

## 📞 Datos de Prueba

```
Cliente: Cliente de Prueba
CUIT: 20111111111
Tipo: FACTURA_B
Items: Producto Test - Cantidad: 1 - Precio: 100
```

---

**¿Necesitas más detalles?** Lee `GUIA_PASO_A_PASO_ARCA.md` 📘



