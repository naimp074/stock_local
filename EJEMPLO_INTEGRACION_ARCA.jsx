/**
 * EJEMPLO DE INTEGRACIÓN CON ARCA
 * 
 * Este archivo muestra cómo integrar Arca en VentasPage.jsx
 * NO es un archivo funcional, solo un ejemplo de referencia
 * 
 * Para usar: Copia el código relevante a src/features/ventas/VentasPage.jsx
 */

import { crearFacturaArca, convertirVentaAArca } from '../services/arcaService';
import { crearVenta } from '../services/ventasService';

// ============================================
// EJEMPLO 1: Integración básica en confirmarVenta
// ============================================

async function confirmarVentaConArca() {
  try {
    // ... validaciones existentes ...

    // 1. Crear venta local (como siempre)
    const venta = await crearVenta({ cliente, items: carrito, numeroFactura });

    // 2. 🆕 Crear factura electrónica en Arca (OPCIONAL)
    let resultadoArca = null;
    let errorArca = null;

    try {
      // Convertir venta a formato Arca
      const datosArca = convertirVentaAArca(
        {
          ...venta,
          cliente,
          items: carrito,
          numeroFactura,
          direccionCliente
        },
        {
          // Opciones de configuración
          cuit: cuitCliente || '20111111111', // CUIT del cliente o genérico
          tipoComprobante: 'FACTURA_B', // B para consumidor final
          alicuotaIva: 21, // IVA 21%
          puntoVenta: 1,
          email: emailCliente || '',
          telefono: telefonoCliente || ''
        }
      );

      // Crear factura en Arca
      resultadoArca = await crearFacturaArca(datosArca);

      console.log('✅ Factura electrónica creada:', {
        cae: resultadoArca.cae,
        numero: resultadoArca.numero_comprobante,
        pdf: resultadoArca.pdf_url
      });

    } catch (error) {
      errorArca = error;
      console.warn('⚠️ No se pudo crear factura en Arca:', error.message);
      // Continuar con la venta aunque falle Arca
    }

    // 3. Actualizar venta con información de Arca (si se creó exitosamente)
    const nuevaVenta = {
      ...venta,
      numeroFactura,
      // Información de Arca (opcional)
      arca_cae: resultadoArca?.cae || null,
      arca_numero: resultadoArca?.numero_comprobante || null,
      arca_pdf_url: resultadoArca?.pdf_url || null,
      arca_error: errorArca?.message || null
    };

    // ... resto del código existente ...

    // 4. Mostrar mensaje con información de Arca
    Swal.fire({
      title: '✅ Venta realizada',
      html: `
        <div class="text-center">
          <p><strong>Factura Nº ${numeroFactura}</strong></p>
          <p>Cliente: ${cliente || 'Consumidor Final'}</p>
          <p class="h4 text-success">Dinero ingresado: $${total.toFixed(2)}</p>
          ${resultadoArca ? `
            <div class="mt-3 p-2 bg-light rounded">
              <small><strong>Factura Electrónica:</strong></small><br>
              <small>CAE: ${resultadoArca.cae}</small><br>
              <small>Nº: ${resultadoArca.numero_comprobante}</small>
            </div>
          ` : ''}
          ${errorArca ? `
            <div class="mt-3 p-2 bg-warning rounded">
              <small>⚠️ La factura electrónica no se pudo generar</small>
            </div>
          ` : ''}
        </div>
      `,
      icon: 'success',
      confirmButtonText: 'Continuar'
    });

  } catch (e) {
    console.error(e);
    Swal.fire('❌ Error', e.message || 'No se pudo registrar la venta', 'error');
  }
}

// ============================================
// EJEMPLO 2: Crear factura electrónica después de la venta
// ============================================

async function crearFacturaElectronicaPostVenta(venta) {
  try {
    // Mostrar loading
    Swal.fire({
      title: 'Generando factura electrónica...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    // Convertir y crear en Arca
    const datosArca = convertirVentaAArca(venta, {
      cuit: venta.cuit || '20111111111',
      tipoComprobante: 'FACTURA_B',
      alicuotaIva: 21
    });

    const resultado = await crearFacturaArca(datosArca);

    // Descargar PDF automáticamente
    if (resultado.pdf_url) {
      const link = document.createElement('a');
      link.href = resultado.pdf_url;
      link.download = `factura_electronica_${resultado.numero_comprobante}.pdf`;
      link.click();
    }

    Swal.fire({
      title: '✅ Factura electrónica creada',
      html: `
        <div class="text-center">
          <p><strong>CAE:</strong> ${resultado.cae}</p>
          <p><strong>Número:</strong> ${resultado.numero_comprobante}</p>
          <p><strong>Vencimiento CAE:</strong> ${resultado.fecha_vencimiento_cae}</p>
        </div>
      `,
      icon: 'success'
    });

    return resultado;

  } catch (error) {
    Swal.fire({
      title: '❌ Error',
      text: error.message || 'No se pudo crear la factura electrónica',
      icon: 'error'
    });
    throw error;
  }
}

// ============================================
// EJEMPLO 3: Agregar campo CUIT en el formulario
// ============================================

// En el JSX de VentasPage.jsx, agregar:
/*
<Form.Group className="mb-3">
  <Form.Label>CUIT del Cliente (opcional)</Form.Label>
  <Form.Control
    type="text"
    placeholder="20123456789"
    value={cuitCliente}
    onChange={(e) => setCuitCliente(e.target.value)}
    maxLength={11}
  />
  <Form.Text className="text-muted">
    Si no se ingresa, se usará CUIT genérico para consumidor final
  </Form.Text>
</Form.Group>
*/

// Y agregar el estado:
// const [cuitCliente, setCuitCliente] = useState('');

// ============================================
// EJEMPLO 4: Botón para generar factura electrónica de venta existente
// ============================================

function BotonGenerarFacturaElectronica({ venta }) {
  const [generando, setGenerando] = useState(false);

  async function handleGenerar() {
    if (!venta) return;

    setGenerando(true);
    try {
      await crearFacturaElectronicaPostVenta(venta);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setGenerando(false);
    }
  }

  return (
    <Button
      variant="info"
      onClick={handleGenerar}
      disabled={generando || venta.arca_cae}
      size="sm"
    >
      {generando ? 'Generando...' : venta.arca_cae ? '✅ Facturado' : '📄 Factura Electrónica'}
    </Button>
  );
}

// ============================================
// EJEMPLO 5: Verificar estado de factura electrónica
// ============================================

import { obtenerEstadoComprobante } from '../services/arcaService';

async function verificarEstadoFactura(venta) {
  if (!venta.arca_numero) {
    Swal.fire('Info', 'Esta venta no tiene factura electrónica', 'info');
    return;
  }

  try {
    const estado = await obtenerEstadoComprobante(
      venta.arca_punto_venta || 1,
      venta.arca_numero,
      venta.arca_tipo_comprobante || 'FACTURA_B'
    );

    Swal.fire({
      title: 'Estado de Factura',
      html: `
        <div class="text-left">
          <p><strong>CAE:</strong> ${estado.cae}</p>
          <p><strong>Estado:</strong> ${estado.estado}</p>
          <p><strong>Fecha Emisión:</strong> ${estado.fecha_emision}</p>
        </div>
      `,
      icon: 'info'
    });

  } catch (error) {
    Swal.fire('Error', 'No se pudo verificar el estado', 'error');
  }
}













