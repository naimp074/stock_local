# Migración de Supabase a MongoDB - Resumen

## Cambios realizados

### Backend (c:\Users\Usuario\Desktop\copia\back-stock\server)

1. **Modelo de Presupuesto** (`models/Presupuesto.js`)
   - Creado modelo para almacenar presupuestos en MongoDB
   - Campos: numero_presupuesto, fecha, cliente, direccion_cliente, total, items, tipo, user_id

2. **Controlador de Presupuestos** (`controllers/presupuestosController.js`)
   - `obtenerPresupuestos`: Lista todos los presupuestos del usuario
   - `obtenerPresupuesto`: Obtiene un presupuesto por ID
   - `crearPresupuesto`: Crea un presupuesto **SIN descontar stock**
   - `actualizarPresupuesto`: Actualiza un presupuesto
   - `eliminarPresupuesto`: Elimina un presupuesto
   - `obtenerSiguienteNumeroPresupuesto`: Obtiene el siguiente número de presupuesto

3. **Rutas de Presupuestos** (`routes/presupuestosRoutes.js`)
   - GET `/api/presupuestos` - Listar presupuestos
   - GET `/api/presupuestos/siguiente-numero` - Siguiente número
   - GET `/api/presupuestos/:id` - Obtener presupuesto
   - POST `/api/presupuestos` - Crear presupuesto
   - PUT `/api/presupuestos/:id` - Actualizar presupuesto
   - DELETE `/api/presupuestos/:id` - Eliminar presupuesto

4. **Servidor** (`server.js`)
   - Agregada ruta `/api/presupuestos` al servidor

5. **Configuración MongoDB**
   - Credenciales configuradas en el archivo `.env` del servidor:
     ```
     MONGODB_URI=mongodb+srv://naimpaz274_db_user:xsjmqJw4s0tT2mDA@cluster0.c4xqe3a.mongodb.net/?appName=Cluster0
     ```

### Frontend (stock1-main)

1. **Servicio de Presupuestos** (`src/services/presupuestosService.js`)
   - Actualizado para usar el backend de MongoDB
   - Mantiene fallback a localStorage si el backend no está disponible
   - Normaliza los datos del backend (_id -> id)

2. **Página de Presupuestos** (`src/features/presupuestos/PresupuestosPage.jsx`)
   - Ya estaba creada y funcionando correctamente
   - Se conecta automáticamente al backend cuando está disponible

## Configuración necesaria

### Backend

1. Crear archivo `.env` en `back-stock/server/` con:
```env
PORT=3000
MONGODB_URI=mongodb+srv://naimpaz274_db_user:xsjmqJw4s0tT2mDA@cluster0.c4xqe3a.mongodb.net/?appName=Cluster0
JWT_SECRET=tu_secreto_super_seguro_aqui_cambiar_en_produccion
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

2. Instalar dependencias e iniciar el servidor:
```bash
cd back-stock/server
npm install
npm start
```

### Frontend

1. Crear archivo `.env` en la raíz del proyecto con:
```env
VITE_API_URL=http://localhost:3000/api
```

2. El frontend ya está configurado para usar el backend automáticamente.

## Notas importantes

- **Presupuestos NO descuentan stock**: A diferencia de las ventas, los presupuestos solo guardan la información sin afectar el inventario.
- **Autenticación JWT**: El sistema usa tokens JWT para autenticación. El token se guarda en `localStorage` como `auth_token`.
- **Fallback a localStorage**: Si el backend no está disponible, el frontend usa localStorage como respaldo.
- **Supabase**: El archivo `supabaseClient.js` ya no se usa, pero se mantiene por compatibilidad.

## Endpoints disponibles

- `/api/presupuestos` - CRUD completo de presupuestos
- `/api/ventas` - CRUD completo de ventas (descuenta stock)
- `/api/productos` - CRUD completo de productos
- `/api/auth` - Autenticación de usuarios
- `/api/cuentas-corrientes` - Gestión de cuentas corrientes
- `/api/notas-credito` - Gestión de notas de crédito
- `/api/reportes` - Reportes y estadísticas









