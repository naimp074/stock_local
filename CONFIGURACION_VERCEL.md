# 🚀 Configuración para Vercel - Frontend y Backend

## ✅ Cambios Realizados

### Frontend (.env)
El archivo `.env` del frontend ya está configurado con:
```
VITE_API_URL=https://stock-back-laly-icqz9qmx4-naims-projects-cc483b16.vercel.app/api
```

## 🔧 Pasos Necesarios

### 1. Reiniciar el Servidor de Desarrollo del Frontend

**IMPORTANTE:** Después de cambiar el `.env`, debes reiniciar el servidor:

```bash
# Detener el servidor (Ctrl+C en la terminal donde está corriendo)
# Luego iniciar de nuevo:
npm run dev
```

### 2. Configurar CORS en Vercel (Backend)

El backend en Vercel necesita permitir peticiones desde tu frontend. Debes configurar la variable de entorno `CORS_ORIGINS` en Vercel:

1. Ve a tu proyecto en Vercel: https://vercel.com/dashboard
2. Selecciona el proyecto del backend (`stock-back-laly`)
3. Ve a **Settings** → **Environment Variables**
4. Agrega o actualiza la variable:
   - **Nombre:** `CORS_ORIGINS`
   - **Valor:** `https://tu-frontend.vercel.app,http://localhost:5173`
     - Reemplaza `tu-frontend.vercel.app` con la URL real de tu frontend en Vercel
     - O si solo pruebas localmente: `http://localhost:5173`
     - Para permitir todos los orígenes (solo desarrollo): `*`

5. **Re-despliega** el backend después de agregar la variable

### 3. Verificar que el Backend Responda

Prueba la URL del backend directamente en el navegador:
```
https://stock-back-laly-icqz9qmx4-naims-projects-cc483b16.vercel.app/api/health
```

Deberías ver una respuesta JSON como:
```json
{
  "success": true,
  "message": "API funcionando correctamente"
}
```

### 4. Verificar Variables de Entorno en Vercel

Asegúrate de que el backend en Vercel tenga todas las variables necesarias:

- `MONGODB_URI` - URL de conexión a MongoDB Atlas
- `JWT_SECRET` - Secreto para firmar tokens JWT
- `CORS_ORIGINS` - Orígenes permitidos (ver paso 2)
- `PORT` - Puerto (Vercel lo maneja automáticamente, pero puedes poner `3000`)

## 🐛 Solución de Problemas

### Error: "Failed to fetch" o "NetworkError"

**Causa:** Problema de CORS o el backend no responde.

**Solución:**
1. Verifica que el backend responda en: `https://stock-back-laly-icqz9qmx4-naims-projects-cc483b16.vercel.app/api/health`
2. Verifica que `CORS_ORIGINS` esté configurado en Vercel
3. Abre la consola del navegador (F12) y revisa los errores de red
4. Verifica que el servidor de desarrollo del frontend se haya reiniciado

### Error: "Credenciales inválidas. El backend no está disponible"

**Causa:** El frontend no puede conectarse al backend.

**Solución:**
1. Verifica que la URL en `.env` sea correcta (sin espacios, con `https://`)
2. Reinicia el servidor de desarrollo del frontend
3. Verifica CORS en Vercel
4. Revisa los logs del backend en Vercel (Dashboard → Deployments → Logs)

### Error 404 en `/auth/login`

**Causa:** El endpoint no existe en el backend.

**Solución:**
1. Verifica que el backend tenga las rutas de autenticación configuradas
2. Revisa la estructura del proyecto backend
3. Verifica que el backend esté desplegado correctamente

## 📝 Notas Importantes

- **Variables de entorno:** En Vercel, las variables de entorno se configuran en Settings → Environment Variables
- **Re-despliegue:** Después de cambiar variables de entorno, Vercel puede requerir un nuevo despliegue
- **Logs:** Siempre revisa los logs en Vercel para ver errores del backend
- **CORS:** En producción, NO uses `*` en CORS_ORIGINS, especifica los dominios exactos

## 🔍 Verificación Final

1. ✅ `.env` del frontend configurado con URL de Vercel
2. ✅ Servidor de desarrollo del frontend reiniciado
3. ✅ `CORS_ORIGINS` configurado en Vercel
4. ✅ Backend responde en `/api/health`
5. ✅ Variables de entorno del backend configuradas en Vercel
