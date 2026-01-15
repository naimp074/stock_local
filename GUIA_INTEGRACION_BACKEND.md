# 🔗 Guía de Integración Backend-Frontend

Esta guía explica cómo conectar el frontend (`stock1-main`) con el backend (`back-stock`).

## 📋 Requisitos Previos

1. **Backend funcionando**: El servidor debe estar corriendo en `http://localhost:3000`
2. **MongoDB configurado**: El backend debe estar conectado a MongoDB
3. **Variables de entorno**: Configurar las variables necesarias

---

## 🚀 Paso 1: Configurar el Backend

### 1.1. Navegar a la carpeta del backend

```bash
cd c:\Users\Usuario\Desktop\copia\back-stock\server
```

### 1.2. Instalar dependencias

```bash
npm install
```

### 1.3. Crear archivo `.env` en `server/`

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/stock-db
# O si usas MongoDB Atlas:
# MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/stock-db

JWT_SECRET=tu_secreto_super_seguro_aqui
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

### 1.4. Iniciar el backend

```bash
npm run dev
```

El servidor debería iniciar en `http://localhost:3000`

### 1.5. Verificar que funciona

Abre tu navegador y visita: `http://localhost:3000/api/health`

Deberías ver:
```json
{
  "success": true,
  "message": "API funcionando correctamente",
  "timestamp": "..."
}
```

---

## 🎨 Paso 2: Configurar el Frontend

### 2.1. Agregar variable de entorno en el frontend

Edita o crea el archivo `.env` en la raíz del proyecto `stock1-main`:

```env
# URL del backend
VITE_API_URL=http://localhost:3000/api

# Variables de Supabase (si las sigues usando)
VITE_SUPABASE_URL=tu_url_de_supabase
VITE_SUPABASE_ANON_KEY=tu_clave_anonima_de_supabase

# Variables de Arca (si las usas)
VITE_ARCA_API_URL=https://api.tusfacturas.app/v1
VITE_ARCA_API_KEY=tu_api_key_aqui
VITE_ARCA_API_TOKEN=tu_api_token_aqui
VITE_ARCA_USER_TOKEN=tu_user_token_aqui
```

### 2.2. Reiniciar el servidor de desarrollo

Si ya tienes el frontend corriendo, reinícialo:

```bash
# Detener el servidor (Ctrl+C)
# Luego iniciar de nuevo
npm run dev
```

---

## 🔄 Paso 3: Cómo Funciona la Integración

### 3.1. Servicio de API (`src/lib/apiClient.js`)

Este servicio maneja todas las peticiones al backend:
- Obtiene automáticamente el `user_id` del usuario actual
- Agrega `user_id` a todas las peticiones
- Maneja errores y fallbacks

### 3.2. Servicios Modificados

Los siguientes servicios ahora usan el backend con fallback a localStorage:

- ✅ `productosService.js` - Productos
- ✅ `ventasService.js` - Ventas
- ⏳ `cuentasService.js` - Cuentas corrientes (pendiente)
- ⏳ `notasCreditoService.js` - Notas de crédito (pendiente)

### 3.3. Modo de Funcionamiento

Los servicios intentan usar el backend primero. Si el backend no está disponible o hay un error, automáticamente usan localStorage como respaldo.

**Para cambiar el comportamiento**, edita la constante `USE_BACKEND` en cada servicio:

```javascript
const USE_BACKEND = true;  // Usar backend
const USE_BACKEND = false; // Usar solo localStorage
```

---

## 🧪 Paso 4: Probar la Integración

### 4.1. Verificar Conexión

1. Abre la consola del navegador (F12)
2. Deberías ver mensajes de conexión al backend
3. Si el backend no está disponible, verás warnings pero la app seguirá funcionando

### 4.2. Probar Funcionalidades

1. **Productos**: 
   - Agregar un producto → Debe guardarse en MongoDB
   - Ver productos → Debe cargar desde MongoDB

2. **Ventas**:
   - Crear una venta → Debe guardarse en MongoDB y descontar stock automáticamente
   - Ver historial → Debe cargar desde MongoDB

---

## 🔧 Solución de Problemas

### Error: "Cannot connect to backend"

**Causa**: El backend no está corriendo o la URL es incorrecta.

**Solución**:
1. Verifica que el backend esté corriendo: `http://localhost:3000/api/health`
2. Verifica la variable `VITE_API_URL` en `.env`
3. Reinicia el servidor de desarrollo del frontend

### Error: "user_id es requerido"

**Causa**: El usuario no está autenticado.

**Solución**:
1. Inicia sesión en la aplicación
2. Verifica que `AuthContext` esté funcionando correctamente

### Error: "MongoDB connection failed"

**Causa**: MongoDB no está corriendo o la URI es incorrecta.

**Solución**:
1. Verifica que MongoDB esté corriendo
2. Verifica la variable `MONGODB_URI` en el `.env` del backend
3. Si usas Atlas, verifica que tu IP esté en la whitelist

### Los datos no se guardan en MongoDB

**Causa**: El backend no está disponible y está usando localStorage.

**Solución**:
1. Verifica que el backend esté corriendo
2. Revisa la consola del navegador para ver errores
3. Verifica los logs del backend

---

## 📊 Estructura de Datos

### Producto

**Frontend (localStorage)**:
```javascript
{
  id: "abc123",
  nombre: "Producto",
  precio_costo: 100,
  precio_venta: 150,
  cantidad: 10,
  // ...
}
```

**Backend (MongoDB)**:
```javascript
{
  _id: "507f1f77bcf86cd799439011",
  nombre: "Producto",
  precio_costo: 100,
  precio_venta: 150,
  cantidad: 10,
  user_id: "user-123",
  // ...
}
```

El servicio `apiClient.js` convierte automáticamente `_id` a `id` para mantener compatibilidad.

---

## 🎯 Próximos Pasos

1. ✅ Backend configurado y funcionando
2. ✅ Frontend conectado al backend
3. ⏳ Completar integración de cuentas corrientes
4. ⏳ Completar integración de notas de crédito
5. ⏳ Implementar autenticación JWT (opcional)
6. ⏳ Agregar sincronización de datos offline

---

## 📝 Notas Importantes

- **Datos existentes**: Los datos en localStorage NO se migran automáticamente a MongoDB. Necesitarás importarlos manualmente o crear un script de migración.

- **user_id**: Actualmente se usa el ID del usuario del AuthContext. En el futuro se puede implementar JWT.

- **Fallback**: Si el backend no está disponible, la aplicación seguirá funcionando con localStorage. Esto es útil para desarrollo pero en producción deberías asegurarte de que el backend siempre esté disponible.

- **CORS**: El backend está configurado para aceptar peticiones desde `http://localhost:5173`. Si cambias el puerto del frontend, actualiza `CORS_ORIGINS` en el `.env` del backend.












