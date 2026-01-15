# 🧪 Instrucciones para Probar Arca

## Pasos Rápidos

### 1. Configurar Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con:

```env
VITE_ARCA_API_URL=https://api.tusfacturas.app/v1
VITE_ARCA_API_KEY=tu_api_key_aqui
VITE_ARCA_API_TOKEN=tu_api_token_aqui
VITE_ARCA_USER_TOKEN=tu_user_token_aqui
```

### 2. Obtener las Credenciales

1. Ve a [TusFacturasAPP](https://tusfacturas.app)
2. Regístrate o inicia sesión
3. Ve a **"Mi espacio de trabajo"** > **"Puntos de venta"**
4. Crea o selecciona un punto de venta
5. En la sección **"API"**, copia:
   - API Key
   - API Token
   - User Token

### 3. Usar la Página de Prueba

1. Inicia la aplicación: `npm run dev`
2. Inicia sesión en la aplicación
3. Haz clic en **"🧪 Prueba Arca"** en el menú de navegación
4. Completa el formulario con datos de prueba
5. Haz clic en **"🚀 Crear Factura en Arca"**
6. Si todo está bien, verás el CAE y podrás descargar el PDF

### 4. Verificar Resultado

- Revisa tu panel de TusFacturasAPP para confirmar que la factura se creó
- Descarga el PDF desde la página de prueba
- Verifica el estado del comprobante

## Datos de Prueba Recomendados

- **Cliente**: Cliente de Prueba
- **CUIT**: 20111111111 (genérico para consumidor final)
- **Tipo**: FACTURA_B (Consumidor Final)
- **Items**: Agrega productos con precios y cantidades

## Solución de Problemas

### Error: "Credenciales no configuradas"
- Verifica que el archivo `.env` existe y tiene las variables correctas
- Reinicia el servidor de desarrollo después de crear/modificar `.env`

### Error: "IP no autorizada"
- Ve a tu punto de venta en TusFacturasAPP
- En la sección API, configura la IP autorizada como `*` (para desarrollo)

### Error al crear factura
- Verifica que todos los campos estén completos
- Revisa la consola del navegador para más detalles
- Asegúrate de tener créditos/suscripción activa en TusFacturasAPP

## Próximos Pasos

Una vez que la prueba funcione correctamente:

1. Integra Arca en el flujo de ventas normal
2. Agrega campos de CUIT y email en el formulario de ventas
3. Guarda el CAE y número de comprobante en tu base de datos
4. Implementa manejo de errores robusto













