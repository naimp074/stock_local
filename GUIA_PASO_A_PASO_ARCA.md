# 📘 Guía Paso a Paso: Adaptar la API de Arca

Esta guía te explica **paso a paso** cómo adaptar y configurar la integración con Arca (TusFacturasAPP) para generar facturas electrónicas válidas en Argentina.

---

## 📋 Índice

1. [Requisitos Previos](#requisitos-previos)
2. [Paso 1: Crear Cuenta en TusFacturasAPP](#paso-1-crear-cuenta-en-tusfacturasapp)
3. [Paso 2: Obtener Credenciales de API](#paso-2-obtener-credenciales-de-api)
4. [Paso 3: Configurar el Backend](#paso-3-configurar-el-backend)
5. [Paso 4: Configurar el Frontend](#paso-4-configurar-el-frontend)
6. [Paso 5: Probar la Integración](#paso-5-probar-la-integración)
7. [Paso 6: Integrar en el Flujo de Ventas](#paso-6-integrar-en-el-flujo-de-ventas)
8. [Solución de Problemas](#solución-de-problemas)

---

## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener:

- ✅ **Cuenta en TusFacturasAPP** (puedes registrarte gratis con prueba de 30 días)
- ✅ **Backend configurado** y funcionando (Node.js + Express)
- ✅ **Frontend configurado** (React + Vite)
- ✅ **MongoDB** funcionando (local o Atlas)

---

## Paso 1: Crear Cuenta en TusFacturasAPP

### 1.1. Registrarse

1. Ve a: [https://tusfacturas.app/quiero-probar-api-factura-electronica.html](https://tusfacturas.app/quiero-probar-api-factura-electronica.html)
2. Haz clic en **"Registrarse"** o **"Probar Gratis"**
3. Completa el formulario con tus datos:
   - Email
   - Contraseña
   - Datos fiscales (CUIT, razón social, etc.)
4. Confirma tu email

### 1.2. Completar Perfil Fiscal

1. Inicia sesión en tu cuenta
2. Ve a **"Mi Perfil"** o **"Configuración"**
3. Completa toda la información fiscal requerida:
   - CUIT
   - Razón Social
   - Domicilio Fiscal
   - Condición ante IVA
   - Actividad Principal

---

## Paso 2: Obtener Credenciales de API

### 2.1. Crear o Seleccionar Punto de Venta

1. En el panel de TusFacturasAPP, ve a **"Mi espacio de trabajo"**
2. Haz clic en **"Puntos de venta"**
3. Si no tienes uno, haz clic en **"Crear nuevo punto de venta"**
4. Completa los datos:
   - Nombre del punto de venta
   - Número de punto de venta (ej: 1, 2, 3...)
   - Tipo de actividad

### 2.2. Obtener las Credenciales

1. En la lista de puntos de venta, haz clic en el que quieres usar
2. Ve a la sección **"API"** o **"Integración API"**
3. Ahí encontrarás **3 credenciales importantes**:

   ```
   API Key:     xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
   API Token:   yyyyyyyy-yyyy-yyyy-yyyy-yyyyyyyyyyyy
   User Token:  zzzzzzzz-zzzz-zzzz-zzzz-zzzzzzzzzzzz
   ```

4. **Copia estas 3 credenciales** y guárdalas en un lugar seguro (las necesitarás en el siguiente paso)

### 2.3. Configurar IP Autorizada

1. En la misma sección de **"API"**, busca **"Dirección IP autorizada"**
2. Para **desarrollo local**:
   - Ingresa: `*` (asterisco)
   - Esto permite cualquier IP (solo para desarrollo)
3. Para **producción**:
   - Ingresa la IP exacta de tu servidor
   - Ejemplo: `200.123.45.67`
4. Guarda los cambios

---

## Paso 3: Configurar el Backend

### 3.1. Ubicar el Backend

El backend debe estar en una carpeta separada. Según tu configuración, debería estar en:

```
c:\Users\Usuario\Desktop\copia\back-stock\server
```

### 3.2. Agregar Variables de Entorno al Backend

1. Abre o crea el archivo `.env` en la carpeta `server/`
2. Agrega las siguientes variables:

```env
# Configuración del servidor
PORT=3000
MONGODB_URI=mongodb://localhost:27017/stock-db
JWT_SECRET=tu_secreto_super_seguro_aqui
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# ⬇️ CREDENCIALES DE ARCA (agregar estas líneas)
ARCA_API_URL=https://api.tusfacturas.app/v1
ARCA_API_KEY=tu_api_key_aqui
ARCA_API_TOKEN=tu_api_token_aqui
ARCA_USER_TOKEN=tu_user_token_aqui
```

3. **Reemplaza** `tu_api_key_aqui`, `tu_api_token_aqui` y `tu_user_token_aqui` con las credenciales que copiaste en el Paso 2.2

### 3.3. Instalar Dependencias (si es necesario)

Si el backend aún no tiene las dependencias instaladas:

```bash
cd c:\Users\Usuario\Desktop\copia\back-stock\server
npm install
```

### 3.4. Crear Endpoints de Arca en el Backend

El backend necesita tener estos endpoints implementados:

#### Endpoint 1: Crear Comprobante
```
POST /api/arca/comprobantes
```

#### Endpoint 2: Obtener Estado de Comprobante
```
GET /api/arca/comprobantes/:puntoVenta/:numeroComprobante/:tipoComprobante
```

#### Endpoint 3: Verificar Configuración
```
GET /api/arca/config
```

**Nota:** Si tu backend aún no tiene estos endpoints, necesitarás implementarlos. Aquí tienes un ejemplo básico:

```javascript
// Ejemplo de ruta en Express (routes/arca.js)
const express = require('express');
const router = express.Router();

router.post('/comprobantes', async (req, res) => {
  try {
    const { cliente, cuit, items, tipoComprobante, puntoVenta } = req.body;
    
    // Llamar a la API de Arca
    const response = await fetch(`${process.env.ARCA_API_URL}/comprobantes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': process.env.ARCA_API_KEY,
        'X-API-TOKEN': process.env.ARCA_API_TOKEN,
        'X-USER-TOKEN': process.env.ARCA_USER_TOKEN
      },
      body: JSON.stringify({
        cliente,
        cuit,
        items,
        tipo_comprobante: tipoComprobante,
        punto_venta: puntoVenta
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      return res.status(400).json({
        success: false,
        message: data.message || 'Error al crear comprobante'
      });
    }

    res.json({
      success: true,
      data: {
        cae: data.cae,
        numero_comprobante: data.numero_comprobante,
        punto_venta: data.punto_venta,
        fecha_vencimiento_cae: data.fecha_vencimiento_cae,
        pdf_url: data.pdf_url,
        qr_url: data.qr_url,
        comprobante: data
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/config', async (req, res) => {
  res.json({
    success: true,
    data: {
      configurado: !!(
        process.env.ARCA_API_KEY &&
        process.env.ARCA_API_TOKEN &&
        process.env.ARCA_USER_TOKEN
      )
    }
  });
});

module.exports = router;
```

### 3.5. Iniciar el Backend

```bash
cd c:\Users\Usuario\Desktop\copia\back-stock\server
npm run dev
```

Verifica que funcione visitando: `http://localhost:3000/api/health`

---

## Paso 4: Configurar el Frontend

### 4.1. Crear Archivo `.env` en el Frontend

1. En la raíz del proyecto `stock1-main`, crea o edita el archivo `.env`
2. Agrega la siguiente variable:

```env
# URL del backend (donde están los endpoints de Arca)
VITE_API_URL=http://localhost:3000/api
```

**⚠️ IMPORTANTE:** 
- **NO** agregues las credenciales de Arca aquí
- Las credenciales deben estar **solo en el backend** por seguridad
- El frontend se comunica con el backend, y el backend se comunica con Arca

### 4.2. Verificar que el Servicio de Arca Esté Configurado

El archivo `src/services/arcaService.js` ya está configurado para usar el backend. Verifica que tenga este contenido:

```javascript
import api from '../lib/apiClient';

export async function crearFacturaArca(datosFactura) {
  // Envía los datos al backend
  const response = await api.post('/arca/comprobantes', datosParaBackend);
  // ...
}
```

### 4.3. Reiniciar el Servidor de Desarrollo

Si ya tenías el frontend corriendo, **detenlo** (Ctrl+C) y **reinícialo**:

```bash
cd c:\Users\Usuario\Desktop\copia\stock1-main
npm run dev
```

Esto es necesario para que las nuevas variables de entorno se carguen.

---

## Paso 5: Probar la Integración

### 5.1. Usar la Página de Prueba

El proyecto ya incluye una página de prueba. Sigue estos pasos:

1. Inicia el frontend: `npm run dev`
2. Inicia sesión en la aplicación
3. En el menú de navegación, busca y haz clic en **"🧪 Prueba Arca"**
4. Completa el formulario con datos de prueba:
   - **Cliente**: Cliente de Prueba
   - **CUIT**: `20111111111` (genérico para consumidor final)
   - **Tipo**: `FACTURA_B` (Consumidor Final)
   - **Items**: Agrega al menos un producto con precio y cantidad
5. Haz clic en **"🚀 Crear Factura en Arca"**

### 5.2. Verificar el Resultado

Si todo está bien configurado, deberías ver:

- ✅ Un mensaje de éxito
- ✅ **CAE** (Código de Autorización Electrónico)
- ✅ **Número de Comprobante**
- ✅ Botón para descargar el PDF

### 5.3. Verificar en el Panel de Arca

1. Ve a tu panel de TusFacturasAPP
2. Navega a **"Comprobantes"** o **"Facturas"**
3. Deberías ver la factura que acabas de crear
4. Verifica que tenga el CAE asignado

---

## Paso 6: Integrar en el Flujo de Ventas

Una vez que la prueba funcione, puedes integrar Arca en tu flujo de ventas normal.

### 6.1. Modificar VentasPage.jsx

Abre `src/features/ventas/VentasPage.jsx` y busca la función `confirmarVenta` (o similar).

Agrega este código después de crear la venta local:

```javascript
import { crearFacturaArca, convertirVentaAArca } from '../../services/arcaService';

async function confirmarVenta() {
  try {
    // ... código existente de validación ...

    // 1. Crear venta local (como siempre)
    const venta = await crearVenta({ cliente, items: carrito, numeroFactura });

    // 2. 🆕 Crear factura electrónica en Arca (OPCIONAL)
    let resultadoArca = null;
    try {
      const datosArca = convertirVentaAArca(
        { ...venta, cliente, items: carrito, numeroFactura },
        {
          cuit: cuitCliente || '20111111111', // CUIT del cliente o genérico
          tipoComprobante: 'FACTURA_B',
          alicuotaIva: 21,
          puntoVenta: 1
        }
      );

      resultadoArca = await crearFacturaArca(datosArca);
      
      // Guardar información de Arca en la venta
      venta.arca_cae = resultadoArca.cae;
      venta.arca_numero = resultadoArca.numero_comprobante;
      venta.arca_pdf_url = resultadoArca.pdf_url;
      
      console.log('✅ Factura electrónica creada:', resultadoArca);
    } catch (errorArca) {
      console.warn('⚠️ No se pudo crear factura en Arca:', errorArca);
      // Continuar con la venta aunque falle Arca
    }

    // 3. Mostrar mensaje con información de Arca
    Swal.fire({
      title: '✅ Venta realizada',
      html: `
        <div class="text-center">
          <p><strong>Factura Nº ${numeroFactura}</strong></p>
          ${resultadoArca ? `
            <div class="mt-3 p-2 bg-light rounded">
              <small><strong>Factura Electrónica:</strong></small><br>
              <small>CAE: ${resultadoArca.cae}</small><br>
              <small>Nº: ${resultadoArca.numero_comprobante}</small>
            </div>
          ` : ''}
        </div>
      `,
      icon: 'success'
    });

  } catch (e) {
    console.error(e);
    Swal.fire('❌ Error', e.message || 'No se pudo registrar la venta', 'error');
  }
}
```

### 6.2. Agregar Campo CUIT (Opcional)

Si quieres permitir que el usuario ingrese el CUIT del cliente:

1. Agrega un estado:
```javascript
const [cuitCliente, setCuitCliente] = useState('');
```

2. Agrega un campo en el formulario:
```jsx
<Form.Group className="mb-3">
  <Form.Label>CUIT del Cliente (opcional)</Form.Label>
  <Form.Control
    type="text"
    placeholder="20123456789"
    value={cuitCliente}
    onChange={(e) => setCuitCliente(e.target.value.replace(/\D/g, '').slice(0, 11))}
    maxLength={11}
  />
  <Form.Text className="text-muted">
    Si no se ingresa, se usará CUIT genérico para consumidor final
  </Form.Text>
</Form.Group>
```

---

## Solución de Problemas

### ❌ Error: "Credenciales no configuradas"

**Causa:** Las variables de entorno no están configuradas en el backend.

**Solución:**
1. Verifica que el archivo `.env` del backend tenga las variables `ARCA_API_KEY`, `ARCA_API_TOKEN` y `ARCA_USER_TOKEN`
2. Reinicia el backend después de agregar las variables
3. Verifica que no haya espacios extra en las credenciales

### ❌ Error: "IP no autorizada"

**Causa:** Tu IP no está autorizada en el punto de venta de Arca.

**Solución:**
1. Ve a tu punto de venta en TusFacturasAPP
2. En la sección API, configura la IP autorizada como `*` (para desarrollo)
3. En producción, agrega la IP exacta de tu servidor

### ❌ Error: "Cannot connect to backend"

**Causa:** El backend no está corriendo o la URL es incorrecta.

**Solución:**
1. Verifica que el backend esté corriendo: `http://localhost:3000/api/health`
2. Verifica la variable `VITE_API_URL` en el `.env` del frontend
3. Reinicia el servidor de desarrollo del frontend

### ❌ Error: "CUIT inválido"

**Causa:** El CUIT no tiene el formato correcto.

**Solución:**
- El CUIT debe tener exactamente 11 dígitos
- No debe tener guiones ni espacios
- Para consumidor final, usa: `20111111111`

### ❌ Error: "Tipo de comprobante no válido"

**Causa:** El tipo de comprobante no es correcto.

**Solución:**
- Verifica que el tipo sea uno de estos: `FACTURA_A`, `FACTURA_B`, `FACTURA_C`
- Para consumidor final, usa: `FACTURA_B`

### ❌ La factura se crea pero no aparece en Arca

**Causa:** Puede haber un error silencioso o la factura está en estado pendiente.

**Solución:**
1. Revisa los logs del backend para ver si hay errores
2. Verifica en el panel de Arca si hay facturas pendientes
3. Revisa que tengas créditos/suscripción activa en TusFacturasAPP

---

## 📚 Tipos de Comprobantes Disponibles

| Tipo | Descripción | CUIT Requerido | Uso |
|------|-------------|----------------|-----|
| `FACTURA_A` | Factura A (Responsable Inscripto) | Sí | Clientes con CUIT |
| `FACTURA_B` | Factura B (Consumidor Final) | No | Consumidor final |
| `FACTURA_C` | Factura C (Exento) | No | Clientes exentos |
| `NOTA_CREDITO_A` | Nota de Crédito A | Sí | Anular Factura A |
| `NOTA_CREDITO_B` | Nota de Crédito B | No | Anular Factura B |
| `NOTA_CREDITO_C` | Nota de Crédito C | No | Anular Factura C |

---

## ✅ Checklist de Configuración

Usa este checklist para asegurarte de que todo esté configurado:

- [ ] Cuenta creada en TusFacturasAPP
- [ ] Punto de venta creado
- [ ] Credenciales de API obtenidas (API Key, API Token, User Token)
- [ ] IP autorizada configurada (`*` para desarrollo)
- [ ] Variables de entorno agregadas al backend (`.env` en `server/`)
- [ ] Backend iniciado y funcionando
- [ ] Endpoints de Arca implementados en el backend
- [ ] Variable `VITE_API_URL` configurada en el frontend
- [ ] Frontend reiniciado después de agregar variables
- [ ] Prueba exitosa en la página "🧪 Prueba Arca"
- [ ] Factura verificada en el panel de TusFacturasAPP

---

## 🎯 Próximos Pasos

Una vez que todo funcione:

1. ✅ Integrar Arca en el flujo de ventas normal
2. ✅ Agregar campos de CUIT y email en el formulario de ventas
3. ✅ Guardar el CAE y número de comprobante en la base de datos
4. ✅ Implementar manejo de errores robusto
5. ✅ Agregar UI para mostrar estado de facturación electrónica
6. ✅ Implementar descarga automática de PDF
7. ✅ Agregar funcionalidad para generar facturas electrónicas de ventas existentes

---

## 📖 Recursos Adicionales

- **Documentación API de Arca**: https://developers.tusfacturas.app
- **Ayuda TusFacturasAPP**: https://ayuda.tusfacturas.app
- **Panel de TusFacturasAPP**: https://tusfacturas.app

---

## 💡 Consejos Finales

1. **Seguridad**: Nunca expongas las credenciales de Arca en el frontend. Siempre úsalas en el backend.

2. **Manejo de Errores**: Implementa manejo de errores robusto. Si Arca falla, la venta local debería continuar funcionando.

3. **Testing**: Prueba primero con facturas de prueba antes de usar en producción.

4. **Backup**: Guarda siempre el CAE y número de comprobante en tu base de datos.

5. **Producción**: En producción, configura la IP autorizada con la IP exacta de tu servidor, no uses `*`.

---

¡Listo! 🎉 Ahora deberías tener Arca completamente integrado en tu sistema.



