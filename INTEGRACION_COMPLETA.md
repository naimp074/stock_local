# ✅ Integración Backend-Frontend Completada

## 🎉 Cambios Realizados

### 1. **Autenticación JWT**
- ✅ `apiClient.js` actualizado para usar tokens JWT en lugar de `user_id` manual
- ✅ `AuthContext.jsx` integrado con el backend para login/registro
- ✅ Tokens JWT se guardan automáticamente en localStorage
- ✅ Verificación automática de token al iniciar la aplicación

### 2. **Servicios Actualizados**
- ✅ `productosService.js` - Ya estaba integrado, verificado
- ✅ `ventasService.js` - Corregido formato de items (usa `id` en lugar de `producto_id`)
- ✅ `cuentasService.js` - **NUEVO**: Integrado completamente con el backend
- ✅ `notasCreditoService.js` - **NUEVO**: Integrado completamente con el backend

### 3. **Configuración**
- ✅ Archivo `.env.example` creado (copia a `.env` y configura)
- ✅ Todos los servicios tienen fallback a localStorage si el backend no está disponible

## 🚀 Cómo Usar

### Paso 1: Configurar el Backend

1. Navega a la carpeta del backend:
```bash
cd c:\Users\Usuario\Desktop\copia\back-stock\server
```

2. Crea el archivo `.env` (si no existe):
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/stock-db
# O si usas MongoDB Atlas:
# MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/stock-db

JWT_SECRET=tu_secreto_super_seguro_aqui
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

3. Inicia el backend:
```bash
npm run dev
```

### Paso 2: Configurar el Frontend

1. Navega a la carpeta del frontend:
```bash
cd c:\Users\Usuario\Desktop\copia\stock1-main
```

2. Crea el archivo `.env` (copia de `.env.example`):
```env
VITE_API_URL=http://localhost:3000/api
```

3. Instala dependencias (si no lo has hecho):
```bash
npm install
```

4. Inicia el frontend:
```bash
npm run dev
```

### Paso 3: Probar la Integración

1. Abre el navegador en `http://localhost:5173`
2. Inicia sesión con cualquier email y contraseña (se registrará automáticamente)
3. Verifica que los datos se guarden en MongoDB:
   - Agrega un producto → Debe guardarse en MongoDB
   - Crea una venta → Debe guardarse y descontar stock automáticamente
   - Crea una cuenta corriente → Debe guardarse en MongoDB
   - Crea una nota de crédito → Debe guardarse y devolver stock automáticamente

## 📋 Funcionalidades Integradas

### ✅ Productos
- Listar productos
- Crear producto
- Actualizar producto
- Eliminar producto
- Importación masiva desde Excel

### ✅ Ventas
- Listar ventas
- Crear venta (descuenta stock automáticamente)
- Obtener siguiente número de factura
- Actualizar/Eliminar venta

### ✅ Cuentas Corrientes
- Listar cuentas corrientes
- Crear cuenta corriente
- Registrar movimientos (cargos/pagos)
- Obtener saldos calculados
- Actualizar/Eliminar cuentas y movimientos

### ✅ Notas de Crédito
- Listar notas de crédito
- Crear nota de crédito (devuelve stock automáticamente)
- Obtener ventas disponibles para nota de crédito
- Obtener estadísticas
- Actualizar/Eliminar notas de crédito

## 🔧 Modo de Funcionamiento

Todos los servicios funcionan con **fallback automático**:

1. **Primero intentan usar el backend** (si está disponible)
2. **Si falla, usan localStorage** (modo offline)

Para cambiar este comportamiento, edita la constante `USE_BACKEND` en cada servicio:
```javascript
const USE_BACKEND = true;  // Usar backend
const USE_BACKEND = false; // Usar solo localStorage
```

## 🔐 Autenticación

El sistema ahora usa **JWT (JSON Web Tokens)**:

1. Al hacer login, el backend devuelve un token
2. El token se guarda automáticamente en localStorage
3. Todas las peticiones incluyen el token en el header `Authorization: Bearer <token>`
4. El backend valida el token y obtiene el `user_id` automáticamente

## ⚠️ Notas Importantes

1. **Datos existentes**: Los datos en localStorage NO se migran automáticamente a MongoDB. Necesitarás importarlos manualmente o crear un script de migración.

2. **Primera vez**: Al iniciar sesión por primera vez, se creará automáticamente un usuario en el backend.

3. **CORS**: El backend está configurado para aceptar peticiones desde `http://localhost:5173`. Si cambias el puerto del frontend, actualiza `CORS_ORIGINS` en el `.env` del backend.

4. **MongoDB**: Asegúrate de que MongoDB esté corriendo antes de iniciar el backend.

## 🐛 Solución de Problemas

### Error: "Cannot connect to backend"
- Verifica que el backend esté corriendo: `http://localhost:3000/api/health`
- Verifica la variable `VITE_API_URL` en `.env` del frontend
- Reinicia el servidor de desarrollo del frontend

### Error: "Token no válido"
- Cierra sesión y vuelve a iniciar sesión
- Verifica que el token se esté guardando en localStorage

### Los datos no se guardan en MongoDB
- Verifica que el backend esté corriendo
- Revisa la consola del navegador para ver errores
- Verifica los logs del backend

## 📝 Próximos Pasos (Opcional)

1. Implementar sincronización de datos offline
2. Agregar migración automática de datos de localStorage a MongoDB
3. Implementar refresh token para tokens JWT
4. Agregar manejo de errores más robusto






