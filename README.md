# Inventario API

API REST para gestión de inventario con múltiples ubicaciones, movimientos y reportes.

## Características

- Autenticación JWT
- Gestión de productos en múltiples ubicaciones
- Movimientos de inventario (entrada, salida, ajuste, transferencia)
- Reportes (stock bajo, historial, valor inventario)
- Documentación Swagger/OpenAPI
- Validación de datos con Zod
- Manejo robusto de errores

## Tecnologías

- Node.js + Express + TypeScript
- PostgreSQL + Prisma ORM
- JWT Authentication
- Zod Validation
- Swagger/OpenAPI
- Jest para testing

## Instalación

```bash
# Clonar repositorio
git clone <repo>
cd investario-backend

# Instalar dependencias
npm install

# Configurar base de datos
cp .env.example .env
# Editar .env con tus credenciales de PostgreSQL

# Crear tablas
npm run db:push

# Seed datos iniciales
npm run db:seed
```

## Configuración (.env)

```
DATABASE_URL="postgresql://user:password@localhost:5432/inventario"
JWT_SECRET="your-secret-key-here"
PORT=3000
NODE_ENV=development
```

## Comandos Disponibles

- `npm run dev` - Servidor desarrollo con hot reload
- `npm run build` - Compilar TypeScript a JavaScript
- `npm start` - Servidor producción
- `npm test` - Ejecutar tests
- `npm run db:push` - Crear/actualizar tablas en base de datos
- `npm run db:seed` - Cargar datos iniciales

## Endpoints

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión

### Usuarios (Admin)
- `GET /api/users` - Listar usuarios
- `GET /api/users/me` - Obtener usuario actual
- `POST /api/users` - Crear usuario (admin)
- `PUT /api/users/:id` - Actualizar usuario (admin)
- `DELETE /api/users/:id` - Eliminar usuario (admin)

### Categorías
- `GET /api/categories` - Listar categorías
- `GET /api/categories/:id` - Obtener categoría
- `POST /api/categories` - Crear categoría (admin)
- `PUT /api/categories/:id` - Actualizar categoría (admin)
- `DELETE /api/categories/:id` - Eliminar categoría (admin)

### Ubicaciones
- `GET /api/locations` - Listar ubicaciones
- `GET /api/locations/:id` - Obtener ubicación
- `POST /api/locations` - Crear ubicación (admin)
- `PUT /api/locations/:id` - Actualizar ubicación (admin)
- `DELETE /api/locations/:id` - Eliminar ubicación (admin)

### Proveedores
- `GET /api/suppliers` - Listar proveedores
- `GET /api/suppliers/:id` - Obtener proveedor
- `POST /api/suppliers` - Crear proveedor (admin)
- `PUT /api/suppliers/:id` - Actualizar proveedor (admin)
- `DELETE /api/suppliers/:id` - Eliminar proveedor (admin)

### Productos
- `GET /api/products?categoryId=&supplierId=&search=` - Listar productos con filtros
- `GET /api/products/:id` - Obtener producto
- `POST /api/products` - Crear producto (admin)
- `PUT /api/products/:id` - Actualizar producto (admin)
- `DELETE /api/products/:id` - Eliminar producto (admin)

### Stock por Ubicación
- `GET /api/product-locations?productId=&locationId=&lowStock=` - Listar stock con filtros
- `GET /api/product-locations/:id` - Obtener stock específico
- `POST /api/product-locations` - Asignar producto a ubicación (admin)
- `PUT /api/product-locations/:id` - Actualizar stock (admin)
- `DELETE /api/product-locations/:id` - Eliminar asignación (admin)

### Movimientos
- `GET /api/movements?type=&fromDate=&toDate=` - Historial de movimientos
- `GET /api/movements/:id` - Obtener movimiento
- `POST /api/movements` - Crear movimiento (tipos: ENTRY, EXIT, ADJUSTMENT, TRANSFER)

### Reportes
- `GET /api/reports/low-stock` - Productos bajo stock mínimo
- `GET /api/reports/movements` - Historial de movimientos con filtros
- `GET /api/reports/inventory-value` - Valor total del inventario

## Documentación

Swagger UI: http://localhost:3000/api-docs

Especificación OpenAPI: http://localhost:3000/swagger.json

## Credenciales por Defecto

Email: `admin@inventory.com`  
Password: `Admin123!`

## Arquitectura

```
src/
├── routes/        # Definición de rutas
├── controllers/   # Handlers de request/response
├── services/      # Lógica de negocio
├── middleware/    # Autenticación, validación
├── schemas/       # Zod schemas de validación
├── utils/         # Utilidades (Prisma, AppError)
├── types/         # TypeScript types
├── swagger.ts     # Configuración Swagger
└── app.ts         # Configuración Express
```

## Manejo de Errores

La API retorna respuestas consistentes:

### Respuesta Exitosa
```json
{
  "success": true,
  "data": { ... }
}
```

### Respuesta de Error
```json
{
  "success": false,
  "error": {
    "message": "Descripción del error",
    "code": "ERROR_CODE",
    "details": { ... }
  }
}
```

### Códigos de Error Comunes

- `400 Bad Request` - Validación fallida (Zod)
- `401 Unauthorized` - Token inválido o expirado
- `404 Not Found` - Recurso no encontrado
- `409 Conflict` - Entrada duplicada
- `500 Internal Server Error` - Error del servidor

## Desarrollo

```bash
# Iniciar servidor en modo desarrollo
npm run dev

# Ejecutar tests
npm test

# Compilar TypeScript
npm run build

# Ejecutar servidor compilado
npm start
```

## Licencia

MIT
