# 🔧 Solución: Productos Visibles para Todos los Usuarios

## 🐛 Problema Actual

Cuando un empleado carga productos, el admin no los ve. Esto ocurre porque el backend está filtrando los productos por `user_id`, mostrando solo los productos creados por cada usuario.

## ✅ Solución Requerida

**Todos los usuarios deben poder:**
- ✅ Ver TODOS los productos (sin importar quién los creó)
- ✅ Crear productos
- ✅ Editar productos (de cualquier usuario)
- ✅ Eliminar productos (de cualquier usuario)

**Solo el admin puede:**
- Ver Reportes

## 🔍 Cambios Necesarios en el Backend

El backend está en el repositorio `back-stock`. Necesitas modificar las rutas de productos para que:

### 1. **Listar Productos** (`GET /api/productos`)

**Cambio necesario:** Eliminar el filtro por `user_id` y devolver TODOS los productos.

**Código actual (ejemplo):**
```javascript
// ❌ INCORRECTO - Filtra por usuario
router.get('/productos', async (req, res) => {
  const userId = req.user.id; // O como obtengas el usuario
  const productos = await Producto.find({ user_id: userId });
  res.json({ success: true, data: productos });
});
```

**Código correcto:**
```javascript
// ✅ CORRECTO - Devuelve todos los productos
router.get('/productos', async (req, res) => {
  const productos = await Producto.find({}); // Sin filtro de usuario
  res.json({ success: true, data: productos });
});
```

### 2. **Crear Producto** (`POST /api/productos`)

**Cambio necesario:** Opcionalmente guardar el `user_id` para auditoría, pero no filtrar por él.

**Código correcto:**
```javascript
router.post('/productos', async (req, res) => {
  const producto = new Producto({
    ...req.body,
    // user_id: req.user.id, // Opcional: guardar para auditoría
  });
  await producto.save();
  res.json({ success: true, data: producto });
});
```

### 3. **Actualizar Producto** (`PUT /api/productos/:id`)

**Cambio necesario:** Permitir actualizar cualquier producto, sin verificar el `user_id`.

**Código correcto:**
```javascript
router.put('/productos/:id', async (req, res) => {
  const producto = await Producto.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json({ success: true, data: producto });
});
```

### 4. **Eliminar Producto** (`DELETE /api/productos/:id`)

**Cambio necesario:** Permitir eliminar cualquier producto, sin verificar el `user_id`.

**Código correcto:**
```javascript
router.delete('/productos/:id', async (req, res) => {
  await Producto.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});
```

### 5. **Importar Productos** (`POST /api/productos/importar`)

**Cambio necesario:** Permitir importar productos sin filtrar por usuario.

**Código correcto:**
```javascript
router.post('/productos/importar', async (req, res) => {
  const productos = req.body.productos.map(p => ({
    ...p,
    // user_id: req.user.id, // Opcional: para auditoría
  }));
  const productosCreados = await Producto.insertMany(productos);
  res.json({ success: true, data: productosCreados });
});
```

## 📋 Checklist de Cambios

- [ ] Modificar `GET /api/productos` para devolver todos los productos
- [ ] Modificar `POST /api/productos` para crear productos sin restricción de usuario
- [ ] Modificar `PUT /api/productos/:id` para permitir actualizar cualquier producto
- [ ] Modificar `DELETE /api/productos/:id` para permitir eliminar cualquier producto
- [ ] Modificar `POST /api/productos/importar` para importar sin restricción de usuario
- [ ] Probar que un empleado puede crear productos
- [ ] Probar que el admin ve los productos del empleado
- [ ] Probar que el empleado ve los productos del admin
- [ ] Probar que todos pueden editar productos de otros usuarios
- [ ] Probar que todos pueden eliminar productos de otros usuarios

## 🔄 Aplicar los Mismos Cambios a Otras Entidades

Si quieres que **Ventas**, **Presupuestos**, **Cuenta Corriente**, y **Notas de Crédito** también sean visibles para todos:

- [ ] Modificar rutas de Ventas
- [ ] Modificar rutas de Presupuestos
- [ ] Modificar rutas de Cuenta Corriente
- [ ] Modificar rutas de Notas de Crédito

## 📝 Nota sobre Auditoría

Si quieres mantener un registro de quién creó cada producto (para auditoría), puedes:

1. **Guardar el `user_id`** al crear el producto (opcional)
2. **NO filtrar** por `user_id` al listar productos
3. **Mostrar el creador** en el frontend si lo necesitas

Esto te permite tener trazabilidad sin restringir la visibilidad.

## 🚀 Después de los Cambios

1. Reinicia el backend
2. Limpia el caché del frontend (o espera 2 minutos para que expire)
3. Prueba creando productos con diferentes usuarios
4. Verifica que todos los usuarios ven todos los productos
