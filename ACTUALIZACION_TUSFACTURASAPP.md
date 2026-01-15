# ✅ Actualización a TusFacturasAPP API AFIP Oficial

## 🔄 Cambios Realizados

Se ha actualizado la integración para usar el **endpoint oficial** de TusFacturasAPP API AFIP según la documentación oficial.

### Endpoint Actualizado

**Antes:**
```
https://api.tusfacturas.app/v1/comprobantes
```

**Ahora (Oficial):**
```
https://www.tusfacturas.app/app/api/v2/facturacion/nuevo
```

### Variables de Entorno Actualizadas

El código ahora soporta ambas nomenclaturas para compatibilidad:

**Nuevas variables (recomendadas):**
```env
TUSFACTURAS_API_URL=https://www.tusfacturas.app/app/api/v2
TUSFACTURAS_API_KEY=tu_api_key_aqui
TUSFACTURAS_API_TOKEN=tu_api_token_aqui
TUSFACTURAS_USER_TOKEN=tu_user_token_aqui
```

**Variables antiguas (compatibilidad):**
```env
ARCA_API_KEY=tu_api_key_aqui
ARCA_API_TOKEN=tu_api_token_aqui
ARCA_USER_TOKEN=tu_user_token_aqui
```

El código acepta ambas, pero se recomienda usar las nuevas variables `TUSFACTURAS_*`.

---

## 📝 Archivos Modificados

### Backend

1. **`backend/arcaController.js`**
   - ✅ Actualizado endpoint a `/facturacion/nuevo`
   - ✅ Actualizado endpoint de consulta a `/facturacion/consultar`
   - ✅ Soporte para variables `TUSFACTURAS_*` y `ARCA_*` (compatibilidad)
   - ✅ Mensajes de error actualizados

2. **`backend/env.example`**
   - ✅ Agregadas nuevas variables `TUSFACTURAS_*`
   - ✅ Mantiene variables antiguas para compatibilidad

---

## 🚀 Cómo Actualizar

### Opción 1: Usar Nuevas Variables (Recomendado)

1. Edita tu archivo `.env` del backend:
```env
TUSFACTURAS_API_URL=https://www.tusfacturas.app/app/api/v2
TUSFACTURAS_API_KEY=tu_api_key_real
TUSFACTURAS_API_TOKEN=tu_api_token_real
TUSFACTURAS_USER_TOKEN=tu_user_token_real
```

2. Reinicia el backend

### Opción 2: Mantener Variables Antiguas (Compatibilidad)

Si ya tienes configuradas las variables `ARCA_*`, puedes seguir usándolas. El código las aceptará automáticamente.

---

## ✅ Verificación

Para verificar que todo funciona:

1. **Verificar configuración:**
```bash
curl http://localhost:3000/api/arca/config
```

Deberías ver:
```json
{
  "success": true,
  "data": {
    "configurado": true,
    "apiUrl": "https://www.tusfacturas.app/app/api/v2",
    "endpoint": "https://www.tusfacturas.app/app/api/v2/facturacion/nuevo"
  }
}
```

2. **Probar creación de factura:**
   - Ve a "🧪 Prueba Arca" en el frontend
   - Crea una factura de prueba
   - Verifica que se genere correctamente

---

## 📚 Documentación Oficial

- **Documentación API**: https://developers.tusfacturas.app
- **Centro de Ayuda**: https://ayuda.tusfacturas.app
- **Panel de TusFacturasAPP**: https://tusfacturas.app

---

## 🔍 Endpoints Disponibles

### Crear Comprobante
```
POST /api/arca/comprobantes
```

### Consultar Estado
```
GET /api/arca/comprobantes/:puntoVenta/:numeroComprobante/:tipoComprobante
```

### Verificar Configuración
```
GET /api/arca/config
```

---

## ⚠️ Notas Importantes

1. **Compatibilidad**: El código mantiene compatibilidad con las variables antiguas `ARCA_*`, pero se recomienda migrar a `TUSFACTURAS_*`.

2. **Endpoint**: El nuevo endpoint es el oficial según la documentación de TusFacturasAPP.

3. **Pruebas**: Durante el período de prueba (30 días), los comprobantes no tienen validez legal y no se registran en AFIP.

4. **Producción**: Una vez finalizado el período de prueba, puedes seleccionar un plan y comenzar a emitir facturas con validez legal.

---

¡Todo actualizado y listo para usar! 🎉



