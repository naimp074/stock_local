# Guía Paso a Paso: Integración con Arca (Facturación Electrónica)

Esta guía te explica cómo integrar Arca (TusFacturasAPP) en tu sistema para generar facturas electrónicas válidas en Argentina.

## 📋 Requisitos Previos

1. **Cuenta en TusFacturasAPP**: Necesitas registrarte en [TusFacturasAPP](https://tusfacturas.app)
2. **Punto de Venta configurado**: Debes tener al menos un punto de venta creado
3. **Credenciales de API**: API Key, API Token y User Token

---

## Paso 1: Crear Cuenta y Obtener Credenciales

### 1.1. Registrarte en TusFacturasAPP

1. Ve a [TusFacturasAPP](https://tusfacturas.app/quiero-probar-api-factura-electronica.html)
2. Crea una cuenta (puedes probar gratis por 30 días)
3. Completa tu información fiscal

### 1.2. Obtener las Credenciales de API

1. Inicia sesión en tu cuenta
2. Ve a **"Mi espacio de trabajo"** > **"Puntos de venta"**
3. Crea un nuevo punto de venta o selecciona uno existente
4. En la sección **"API"**, encontrarás:
   - **API Key**: Clave pública de identificación
   - **API Token**: Token de autenticación
   - **User Token**: Token de usuario

### 1.3. Configurar IP Autorizada

1. En la misma sección de **"Puntos de venta"**
2. Edita tu punto de venta
3. En **"API"** > **"Dirección IP autorizada"**:
   - Para desarrollo: usa `*` (permite cualquier IP)
   - Para producción: especifica la IP exacta de tu servidor

---

## Paso 2: Configurar Variables de Entorno

Crea un archivo `.env` en la raíz de tu proyecto con las siguientes variables:

```env
VITE_ARCA_API_URL=https://api.tusfacturas.app/v1
VITE_ARCA_API_KEY=tu_api_key_aqui
VITE_ARCA_API_TOKEN=tu_api_token_aqui
VITE_ARCA_USER_TOKEN=tu_user_token_aqui
```

**⚠️ IMPORTANTE**: 
- Nunca subas el archivo `.env` a Git
- Agrega `.env` a tu `.gitignore`
- En producción, configura estas variables en tu plataforma de hosting

---

## Paso 3: Instalar Dependencias (si es necesario)

El proyecto ya tiene `fetch` nativo, pero si necesitas manejar mejor las peticiones HTTP, puedes instalar `axios`:

```bash
npm install axios
```

---

## Paso 4: Usar el Servicio de Arca

### 4.1. Ejemplo Básico: Crear una Factura

```javascript
import { crearFacturaArca, convertirVentaAArca } from './services/arcaService';

// Opción 1: Crear factura directamente
async function ejemploCrearFactura() {
  try {
    const resultado = await crearFacturaArca({
      cliente: 'Juan Pérez',
      cuit: '20123456789',
      direccion: 'Av. Corrientes 1234, CABA',
      email: 'juan@example.com',
      items: [
        {
          descripcion: 'Producto A',
          cantidad: 2,
          precio_unitario: 1000,
          alicuota_iva: 21
        },
        {
          descripcion: 'Producto B',
          cantidad: 1,
          precio_unitario: 500,
          alicuota_iva: 21
        }
      ],
      numeroFactura: 123,
      tipoComprobante: 'FACTURA_B', // B para consumidor final
      puntoVenta: 1
    });

    console.log('Factura creada:', resultado);
    console.log('CAE:', resultado.cae);
    console.log('PDF:', resultado.pdf_url);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

// Opción 2: Convertir una venta existente
async function ejemploConvertirVenta(venta) {
  const datosArca = convertirVentaAArca(venta, {
    cuit: '20123456789',
    tipoComprobante: 'FACTURA_B',
    alicuotaIva: 21
  });

  const resultado = await crearFacturaArca(datosArca);
  return resultado;
}
```

### 4.2. Integrar en VentasPage.jsx

Modifica la función `confirmarVenta` en `src/features/ventas/VentasPage.jsx`:

```javascript
import { crearFacturaArca, convertirVentaAArca } from '../../services/arcaService';

async function confirmarVenta() {
  try {
    // ... código existente de validación ...

    // Crear venta local
    const venta = await crearVenta({ cliente, items: carrito, numeroFactura });

    // 🆕 Crear factura electrónica en Arca
    try {
      const datosArca = convertirVentaAArca(
        { ...venta, cliente, items: carrito, numeroFactura },
        {
          cuit: cuitCliente || '20111111111', // CUIT del cliente o genérico
          tipoComprobante: 'FACTURA_B',
          alicuotaIva: 21
        }
      );

      const resultadoArca = await crearFacturaArca(datosArca);
      
      // Guardar información de Arca en la venta
      venta.arca_cae = resultadoArca.cae;
      venta.arca_numero = resultadoArca.numero_comprobante;
      venta.arca_pdf_url = resultadoArca.pdf_url;
      
      console.log('✅ Factura electrónica creada en Arca:', resultadoArca);
    } catch (errorArca) {
      console.warn('⚠️ No se pudo crear factura en Arca:', errorArca);
      // Continuar con la venta local aunque falle Arca
    }

    // ... resto del código existente ...
  } catch (e) {
    // ... manejo de errores ...
  }
}
```

---

## Paso 5: Tipos de Comprobantes

Arca soporta diferentes tipos de comprobantes según el cliente:

| Tipo | Descripción | CUIT Requerido |
|------|-------------|----------------|
| `FACTURA_A` | Factura A (Responsable Inscripto) | Sí |
| `FACTURA_B` | Factura B (Consumidor Final) | No (usa genérico) |
| `FACTURA_C` | Factura C (Exento) | No |
| `NOTA_CREDITO_A` | Nota de Crédito A | Sí |
| `NOTA_CREDITO_B` | Nota de Crédito B | No |
| `NOTA_CREDITO_C` | Nota de Crédito C | No |

---

## Paso 6: Manejo de Errores Comunes

### Error: "Credenciales no configuradas"
- Verifica que las variables de entorno estén correctamente configuradas
- Reinicia el servidor de desarrollo después de agregar variables

### Error: "IP no autorizada"
- Verifica que tu IP esté autorizada en el punto de venta
- En desarrollo, usa `*` para permitir cualquier IP

### Error: "CUIT inválido"
- El CUIT debe tener 11 dígitos sin guiones
- Para consumidor final, usa `20111111111`

### Error: "Tipo de comprobante no válido"
- Verifica que el tipo de comprobante sea correcto según la documentación
- Para consumidor final, usa `FACTURA_B`

---

## Paso 7: Probar la Integración

### 7.1. Prueba Básica

Crea un archivo de prueba `test-arca.js`:

```javascript
import { crearFacturaArca } from './src/services/arcaService.js';

async function test() {
  try {
    const resultado = await crearFacturaArca({
      cliente: 'Test Cliente',
      cuit: '20111111111',
      items: [{
        descripcion: 'Producto Test',
        cantidad: 1,
        precio_unitario: 100,
        alicuota_iva: 21
      }],
      numeroFactura: 999,
      tipoComprobante: 'FACTURA_B'
    });
    
    console.log('✅ Test exitoso:', resultado);
  } catch (error) {
    console.error('❌ Test fallido:', error.message);
  }
}

test();
```

### 7.2. Verificar en el Panel de Arca

1. Ve a tu panel de TusFacturasAPP
2. Revisa la sección **"Comprobantes"**
3. Deberías ver la factura creada con su CAE asignado

---

## Paso 8: Producción

### 8.1. Configurar Variables en Producción

Dependiendo de tu plataforma de hosting:

**Vercel/Netlify:**
- Ve a Settings > Environment Variables
- Agrega las variables `VITE_ARCA_*`

**Otros servicios:**
- Consulta la documentación de tu plataforma para variables de entorno

### 8.2. Consideraciones de Seguridad

- ✅ Nunca expongas las credenciales en el código frontend
- ✅ Usa variables de entorno siempre
- ✅ Limita las IPs autorizadas en producción
- ✅ Implementa rate limiting para evitar abusos
- ✅ Guarda los CAE y números de comprobante en tu base de datos

---

## 📚 Recursos Adicionales

- **Documentación API**: https://developers.tusfacturas.app
- **Ayuda TusFacturasAPP**: https://ayuda.tusfacturas.app
- **Tipos de Comprobantes**: Consulta la documentación oficial para todos los tipos disponibles

---

## ❓ Preguntas Frecuentes

**P: ¿Puedo usar Arca sin conexión a internet?**
R: No, Arca requiere conexión a internet para generar los comprobantes electrónicos.

**P: ¿Cuánto cuesta usar Arca?**
R: Consulta los planes en [TusFacturasAPP](https://tusfacturas.app). Hay un período de prueba gratuito de 30 días.

**P: ¿Qué pasa si falla la conexión con Arca?**
R: El sistema debería manejar el error y continuar con la venta local. Puedes reintentar la creación de la factura electrónica más tarde.

**P: ¿Puedo generar facturas en lote?**
R: Sí, puedes hacer múltiples llamadas a la API. Consulta la documentación para límites de rate.

---

## 🎯 Próximos Pasos

1. ✅ Configurar credenciales
2. ✅ Probar con una factura de prueba
3. ✅ Integrar en el flujo de ventas
4. ✅ Agregar manejo de errores robusto
5. ✅ Implementar reintentos automáticos
6. ✅ Guardar CAE y PDF en base de datos
7. ✅ Agregar UI para mostrar estado de facturación electrónica













