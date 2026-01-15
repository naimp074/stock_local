# 🔧 Configuración del Backend - Integración Completa

Este documento explica cómo configurar el frontend para que funcione con el backend de MongoDB.

## 📋 Requisitos Previos

1. **MongoDB** instalado y corriendo (local o Atlas)
2. **Node.js** (v18 o superior)
3. El backend configurado y funcionando en `c:\Users\Usuario\Desktop\copia\back-stock\server`

## 🚀 Pasos de Configuración

### 1. Configurar el Backend

Si aún no lo has hecho, configura el backend primero:

```bash
cd c:\Users\Usuario\Desktop\copia\back-stock\server
npm install
```

Crea el archivo `server/.env`:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/stock-db
JWT_SECRET=tu_secreto_super_seguro_aqui
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

Inicia el backend:
```bash
npm run dev
```

Verifica que funcione: http://localhost:3000/api/health

### 2. Configurar el Frontend

#### 2.1. Crear archivo `.env`

En la raíz del proyecto `stock1-main`, crea un archivo `.env` con:

```env
VITE_API_URL=http://localhost:3000/api
```

**Nota:** Si el archivo `.env` está bloqueado por `.gitignore`, créalo manualmente.

#### 2.2. Instalar dependencias (si es necesario)

```bash
cd c:\Users\Usuario\Desktop\copia\stock1-main
npm install
```

### 3. Iniciar el Frontend

```bash
npm run dev
```

El frontend debería iniciar en `http://localhost:5173`

## ✅ Verificación

1. **Backend funcionando**: http://localhost:3000/api/health
2. **Frontend funcionando**: http://localhost:5173
3. **Login**: Ingresa cualquier email/contraseña (se creará automáticamente)
4. **Productos**: Agrega un producto → Debe guardarse en MongoDB
5. **Ventas**: Crea una venta → Debe guardarse y descontar stock automáticamente

## 🔍 Cómo Funciona la Integración

### Autenticación (JWT)
- Al hacer login, el backend devuelve un token JWT
- El token se guarda automáticamente en `localStorage`
- Todas las peticiones incluyen el token en el header `Authorization: Bearer <token>`

### Servicios con Fallback
Todos los servicios están configurados para:
1. **Intentar conectarse al backend** primero
2. **Usar localStorage como fallback** si el backend no está disponible

Esto permite que la aplicación funcione incluso si el backend está caído (útil para desarrollo).

### Servicios Integrados
- ✅ `productosService.js` - Productos y stock
- ✅ `ventasService.js` - Ventas y facturas
- ✅ `cuentasService.js` - Cuentas corrientes
- ✅ `notasCreditoService.js` - Notas de crédito
- ✅ `presupuestosService.js` - Presupuestos
- ✅ `AuthContext.jsx` - Autenticación con JWT

## 🐛 Solución de Problemas

### Error: "Cannot connect to backend"

**Causa**: El backend no está corriendo o la URL es incorrecta.

**Solución**:
1. Verifica que el backend esté corriendo: `http://localhost:3000/api/health`
2. Verifica la variable `VITE_API_URL` en `.env`
3. Reinicia el servidor de desarrollo del frontend

### Error: "Token no válido"

**Causa**: El token expiró o es inválido.

**Solución**:
1. Cierra sesión y vuelve a iniciar sesión
2. Verifica que el token se esté guardando en localStorage
3. Verifica que el header `Authorization` se esté enviando correctamente

### Los datos no se guardan en MongoDB

**Causa**: El backend no está disponible y está usando localStorage.

**Solución**:
1. Verifica que el backend esté corriendo
2. Revisa la consola del navegador para ver errores
3. Verifica los logs del backend

### Error de CORS

**Causa**: El frontend está intentando conectarse desde un puerto diferente.

**Solución**:
1. Verifica que `CORS_ORIGINS` en el `.env` del backend incluya el puerto del frontend
2. Si el frontend corre en un puerto diferente a 5173, agrégalo a `CORS_ORIGINS`

## 📝 Notas Importantes

1. **Datos existentes**: Los datos en localStorage NO se migran automáticamente a MongoDB. Necesitarás importarlos manualmente o crear un script de migración.

2. **Primera vez**: Al iniciar sesión por primera vez, se creará automáticamente un usuario en el backend.

3. **CORS**: El backend está configurado para aceptar peticiones desde `http://localhost:5173`. Si cambias el puerto del frontend, actualiza `CORS_ORIGINS` en el `.env` del backend.

4. **MongoDB**: Asegúrate de que MongoDB esté corriendo antes de iniciar el backend.

5. **Fallback**: Si el backend no está disponible, la aplicación seguirá funcionando con localStorage. Esto es útil para desarrollo pero en producción deberías asegurarte de que el backend siempre esté disponible.

## 🎯 Próximos Pasos

1. ✅ Backend configurado y funcionando
2. ✅ Frontend conectado al backend
3. ✅ Autenticación JWT implementada
4. ✅ Todos los servicios integrados
5. ⏳ Probar todas las funcionalidades
6. ⏳ Migrar datos de localStorage a MongoDB (si es necesario)

---

¡Todo listo! 🎉





