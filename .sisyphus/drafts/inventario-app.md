# Draft: Aplicativo de Inventario

## Estado del Proyecto
- **Tipo**: Greenfield (proyecto desde cero)
- **Directorio**: investario-backend
- **Contexto**: Proyecto universitario

## Requisitos (confirmados)
- **Tipo de inventario**: Productos/Mercancía (tienda, almacén, bodega)
- **Usuarios**: Equipo pequeño (2-5 personas) con roles básicos (admin/usuario)
- **Complejidad CRUD**: COMPLETO
  - Datos básicos: nombre, cantidad, precio
  - Categorías y ubicación
  - Proveedores
  - Imágenes de productos
  - Historial de movimientos (entradas/salidas)
  - Alertas de stock bajo
  - Códigos de barras/SKU

## Decisiones Técnicas
- **Backend**: Node.js + Express
- **Lenguaje**: TypeScript
- **Base de datos**: PostgreSQL
- **ORM**: Prisma (recomendado para TypeScript)
- **Autenticación**: JWT básico (email + password)
- **Validación**: Zod (validación de schemas)
- **Testing**: Jest (tests después de implementación, no TDD)
- **Documentación**: Swagger/OpenAPI

## Test Strategy Decision
- **Infrastructure exists**: NO (proyecto vacío)
- **Automated tests**: YES (tests después)
- **Framework**: Jest
- **Agent-Executed QA**: Siempre (curl para probar endpoints)

## Alcance CRUD

### Entidades Principales
1. **Usuarios** - CRUD básico + autenticación JWT
2. **Productos** - CRUD completo con:
   - Nombre, descripción, precio
   - SKU (código interno único)
   - Categoría
   - Ubicación/almacén
   - Proveedor
   - Imagen (URL o upload)
   - Stock actual
   - Stock mínimo (alerta configurable por producto)

3. **Categorías** - CRUD simple (nombre, descripción)

4. **Proveedores** - CRUD (nombre, contacto, teléfono, email)

5. **Ubicaciones/Almacenes** - CRUD (nombre, dirección)

6. **Movimientos de Inventario**:
   - Entrada (compra/recepción)
   - Salida (venta/consumo)
   - Ajuste manual (pérdida, daño, corrección)
   - Transferencia (entre ubicaciones)
   - Cada movimiento: fecha, cantidad, tipo, producto, usuario, notas

## Preguntas Abiertas
- ✅ ¿Qué tan complejo será el CRUD? → COMPLETO
- ✅ ¿Tech stack preferido? → Node.js + Express + TypeScript
- ✅ ¿Base de datos? → PostgreSQL con Prisma
- ✅ ¿Autenticación necesaria? → JWT básico

## Decisiones Críticas (Metis Review)
- **Stock negativo**: PREVENIR (error si stock insuficiente)
- **Eliminación**: PREVENIR si hay relaciones (no cascade)
- **Movimientos**: INMUTABLES (no editar/eliminar)
- **Producto-Ubicación**: MÚLTIPLES (stock por ubicación)
- **Roles**: Admin=todo, Usuario=solo movimientos

## Implicaciones de Diseño
- Necesita tabla intermedia `ProductLocation` con stock por ubicación
- Movimientos referencian ProductLocation, no solo Product
- Las alertas de stock mínimo son por ProductLocation
- Transferencias mueven entre ProductLocations

## Scope Boundaries

### INCLUDE (en alcance):
- API REST completa para inventario
- CRUD de: Usuarios, Productos, Categorías, Proveedores, Ubicaciones
- Sistema de movimientos: entrada, salida, ajuste, transferencia
- Autenticación JWT (login/registro)
- Alertas de stock mínimo por producto
- Reportes:
  - Productos bajo stock
  - Historial de movimientos (filtrable)
  - Valor total del inventario
- Documentación API (Swagger/OpenAPI)

### EXCLUDE (fuera de alcance):
- ❌ Frontend (solo API REST, probar con Postman)
- ❌ Facturación/Ventas
- ❌ Integración contable
- ❌ Multi-empresa (solo una organización)
- ❌ Notificaciones email/push
- ❌ Códigos de barras físicos (solo SKU texto)
