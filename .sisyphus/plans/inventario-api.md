# Inventario API - Backend Completo

## TL;DR

> **Quick Summary**: API REST completa para gestión de inventario con productos en múltiples ubicaciones, movimientos (entrada/salida/ajuste/transferencia), alertas de stock bajo, y reportes. Stack: Node.js + Express + TypeScript + PostgreSQL + Prisma.
> 
> **Deliverables**:
> - API REST funcional con autenticación JWT
> - CRUD completo: Usuarios, Categorías, Ubicaciones, Proveedores, Productos, ProductLocations, Movimientos
> - 3 reportes: stock bajo, historial movimientos, valor inventario
> - Documentación Swagger
> - Tests con Jest
> 
> **Estimated Effort**: Large (3-5 días de trabajo)
> **Parallel Execution**: YES - 3 waves principales
> **Critical Path**: Setup → Auth → CRUD simple → Productos/Stock → Movimientos → Reportes → Tests

---

## Context

### Original Request
Usuario necesita un aplicativo de inventario completo para un equipo pequeño (2-5 personas). Inventario de productos/mercancía con historial de movimientos, alertas de stock, y múltiples ubicaciones.

### Interview Summary
**Key Discussions**:
- Tipo de inventario: Productos/Mercancía (tienda, almacén, bodega)
- Usuarios: Equipo pequeño con roles admin/usuario
- CRUD: Completo con historial, alertas, SKU
- Movimientos: Entrada, Salida, Ajuste, Transferencia
- Stock: Mínimo configurable POR producto POR ubicación
- Producto-Ubicación: Un producto puede estar en MÚLTIPLES ubicaciones (complejidad añadida)
- Imágenes: No por ahora
- Frontend: No, solo API (probar con Postman/curl)

**Decisiones Críticas**:
- Stock negativo: PREVENIR (error si insuficiente)
- Eliminación: PREVENIR si hay relaciones
- Movimientos: INMUTABLES (no editar/eliminar)
- Roles: Admin=todo, Usuario=solo crear movimientos

### Metis Review
**Gaps Identificados y Resueltos**:
- Data seeding: Incluido script seed con admin inicial
- Stock calculation: Campo `currentStock` en ProductLocation, actualizado por triggers/transacciones
- Transfer mechanics: Dos movimientos atómicos (salida origen + entrada destino)
- Deletion behavior: Prevenir si hay relaciones dependientes
- SKU: User-provided, alfanumérico, único globalmente

---

## Work Objectives

### Core Objective
Construir una API REST completa para gestión de inventario que soporte productos en múltiples ubicaciones, con trazabilidad de movimientos y alertas de stock bajo.

### Concrete Deliverables
- `src/` - Código fuente TypeScript
- `prisma/schema.prisma` - Esquema de base de datos
- `prisma/seed.ts` - Script de datos iniciales
- API endpoints para todas las entidades
- Middleware de autenticación JWT
- Documentación Swagger en `/api-docs`
- Tests Jest en `src/__tests__/`

### Definition of Done
- [x] `npm run dev` inicia servidor sin errores
- [x] `npm run build` compila sin errores TypeScript
- [x] `npm test` pasa todos los tests
- [x] Todos los endpoints responden según especificación
- [x] Swagger documenta todos los endpoints

### Must Have
- Autenticación JWT con roles (admin/user)
- CRUD completo de todas las entidades
- Validación de inputs con Zod
- Transacciones para movimientos de stock
- Prevención de stock negativo
- Alertas de stock mínimo por ProductLocation
- Los 3 reportes especificados

### Must NOT Have (Guardrails)
- ❌ NO frontend (solo API REST)
- ❌ NO facturación/ventas
- ❌ NO integración contable
- ❌ NO multi-tenant (solo una organización)
- ❌ NO notificaciones email/push
- ❌ NO imágenes de productos
- ❌ NO workflow de aprobación para movimientos
- ❌ NO jerarquía de ubicaciones (lista plana)
- ❌ NO variantes de productos (cada variante = producto separado)
- ❌ NO edición/eliminación de movimientos (inmutables)
- ❌ NO WebSockets/tiempo real
- ❌ NO microservicios (monolito)

---

## Verification Strategy

> **UNIVERSAL RULE: ZERO HUMAN INTERVENTION**
>
> ALL tasks are verified by executing curl commands. No "verify manually" or "check in browser".

### Test Decision
- **Infrastructure exists**: NO (proyecto nuevo)
- **Automated tests**: YES (tests después de implementación)
- **Framework**: Jest con supertest para tests de integración

### Agent-Executed QA (ALL tasks)
Cada endpoint se verifica con comandos curl que el agente ejecuta directamente.

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Start Immediately):
├── Task 1: Project setup (package.json, tsconfig, etc.)
└── Task 2: Prisma schema (todas las entidades)

Wave 2 (After Wave 1):
├── Task 3: Database connection + seed
├── Task 4: Express app structure
└── Task 5: Zod schemas (validación)

Wave 3 (After Wave 2):
├── Task 6: Auth (register, login, middleware)
└── Task 7: CRUD Categorías

Wave 4 (After Wave 3 - parallelizable):
├── Task 8: CRUD Ubicaciones
├── Task 9: CRUD Proveedores
└── Task 10: CRUD Usuarios (admin only)

Wave 5 (After Wave 4):
├── Task 11: CRUD Productos
└── Task 12: CRUD ProductLocations

Wave 6 (After Wave 5):
└── Task 13: Movimientos (entrada, salida, ajuste, transferencia)

Wave 7 (After Wave 6 - parallelizable):
├── Task 14: Reporte stock bajo
├── Task 15: Reporte historial movimientos
└── Task 16: Reporte valor inventario

Wave 8 (After Wave 7):
├── Task 17: Swagger documentation
└── Task 18: Jest tests

Wave 9 (Final):
└── Task 19: Error handling y polish
```

### Dependency Matrix

| Task | Depends On | Blocks | Can Parallelize With |
|------|------------|--------|---------------------|
| 1 | None | 3,4,5 | 2 |
| 2 | None | 3 | 1 |
| 3 | 1,2 | 6,7,8,9,10,11,12,13 | 4,5 |
| 4 | 1 | 6,7,8,9,10,11,12,13 | 3,5 |
| 5 | 1 | 6,7,8,9,10,11,12,13 | 3,4 |
| 6 | 3,4,5 | 7,8,9,10,11,12,13 | 7 |
| 7 | 6 | 11 | 8,9,10 |
| 8 | 6 | 12 | 7,9,10 |
| 9 | 6 | 11 | 7,8,10 |
| 10 | 6 | None | 7,8,9 |
| 11 | 7,9 | 12 | None |
| 12 | 8,11 | 13 | None |
| 13 | 12 | 14,15,16 | None |
| 14 | 13 | 17 | 15,16 |
| 15 | 13 | 17 | 14,16 |
| 16 | 13 | 17 | 14,15 |
| 17 | 14,15,16 | 19 | 18 |
| 18 | 14,15,16 | 19 | 17 |
| 19 | 17,18 | None | None |

---

## TODOs

### Foundation Phase

- [x] 1. Project Setup - Inicializar proyecto Node.js con TypeScript

  **What to do**:
  - Crear `package.json` con scripts: dev, build, start, test, db:push, db:seed
  - Crear `tsconfig.json` configurado para Node.js
  - Instalar dependencias:
    - Producción: express, @prisma/client, jsonwebtoken, bcryptjs, zod, cors, swagger-ui-express, swagger-jsdoc
    - Desarrollo: typescript, ts-node-dev, @types/*, prisma, jest, ts-jest, supertest, @types/supertest
  - Crear estructura de carpetas: src/{routes,controllers,services,middleware,schemas,utils}
  - Crear archivo .env.example con DATABASE_URL y JWT_SECRET
  - Crear .gitignore (node_modules, dist, .env)

  **Must NOT do**:
  - NO instalar paquetes de frontend
  - NO configurar Docker (usar PostgreSQL local)
  - NO crear configuraciones de CI/CD

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
    - Tarea simple de inicialización sin habilidades especiales necesarias

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Task 2)
  - **Blocks**: Tasks 3, 4, 5
  - **Blocked By**: None

  **References**:
  - Ninguna (proyecto vacío)

  **Acceptance Criteria**:

  ```
  Scenario: Project structure created
    Tool: Bash
    Steps:
      1. ls -la → package.json, tsconfig.json exist
      2. ls src/ → routes/, controllers/, services/, middleware/, schemas/, utils/ exist
      3. cat package.json | grep "ts-node-dev" → found
      4. npm install → exit code 0
    Expected Result: All files exist, dependencies install without error
    Evidence: Terminal output

  Scenario: TypeScript compiles
    Tool: Bash
    Steps:
      1. Create src/app.ts with: export const test = 'hello';
      2. npx tsc --noEmit → exit code 0
    Expected Result: No TypeScript errors
    Evidence: Terminal output (empty = success)
  ```

  **Commit**: YES
  - Message: `chore: initialize project with TypeScript and Express dependencies`
  - Files: `package.json, tsconfig.json, .gitignore, .env.example, src/**`

---

- [x] 2. Prisma Schema - Definir todas las entidades de la base de datos

  **What to do**:
  - Crear `prisma/schema.prisma` con las siguientes entidades:
  
  ```prisma
  // User: id, email (unique), password, name, role (ADMIN/USER), createdAt, updatedAt
  // Category: id, name (unique), description?, createdAt, updatedAt
  // Location: id, name (unique), address?, createdAt, updatedAt
  // Supplier: id, name, contactName?, phone?, email?, createdAt, updatedAt
  // Product: id, sku (unique), name, description?, price, categoryId, supplierId?, createdAt, updatedAt
  // ProductLocation: id, productId, locationId, currentStock, minimumStock, createdAt, updatedAt
  //   - UNIQUE constraint on (productId, locationId)
  // Movement: id, type (ENTRY/EXIT/ADJUSTMENT/TRANSFER), quantity, productLocationId, 
  //   targetProductLocationId? (for transfers), userId, notes?, createdAt
  ```

  - Definir enums: Role (ADMIN, USER), MovementType (ENTRY, EXIT, ADJUSTMENT, TRANSFER)
  - Definir relaciones con onDelete: Restrict (prevenir eliminación con relaciones)
  - Índices para queries frecuentes

  **Must NOT do**:
  - NO crear migraciones todavía (solo schema)
  - NO añadir campos de imágenes
  - NO crear soft delete (deletedAt)

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
    - Schema definition es straightforward

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Task 1)
  - **Blocks**: Task 3
  - **Blocked By**: None

  **References**:
  - Prisma docs: https://www.prisma.io/docs/concepts/components/prisma-schema

  **Acceptance Criteria**:

  ```
  Scenario: Schema is valid
    Tool: Bash
    Steps:
      1. npx prisma validate → exit code 0
      2. cat prisma/schema.prisma | grep "model User" → found
      3. cat prisma/schema.prisma | grep "model ProductLocation" → found
      4. cat prisma/schema.prisma | grep "enum MovementType" → found
    Expected Result: Schema validates, all models present
    Evidence: Terminal output
  ```

  **Commit**: YES
  - Message: `feat(db): add Prisma schema with all inventory entities`
  - Files: `prisma/schema.prisma`

---

- [x] 3. Database Connection + Seed - Conectar BD y crear datos iniciales

  **What to do**:
  - Crear archivo `.env` (copiado de .env.example) con DATABASE_URL real
  - Ejecutar `npx prisma db push` para crear tablas
  - Ejecutar `npx prisma generate` para generar cliente
  - Crear `prisma/seed.ts`:
    - Admin user: admin@inventory.com / Admin123!
    - 3 categorías de ejemplo: Electrónicos, Mobiliario, Insumos
    - 2 ubicaciones: Almacén Principal, Almacén Secundario
    - 2 proveedores de ejemplo
    - 3 productos de ejemplo con ProductLocation en ambas ubicaciones
  - Configurar seed script en package.json

  **Must NOT do**:
  - NO hardcodear credenciales en código (usar .env)
  - NO crear más de 10 registros de ejemplo (solo seed básico)

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
    - Configuración estándar de Prisma

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 4, 5)
  - **Blocks**: Tasks 6-13
  - **Blocked By**: Tasks 1, 2

  **References**:
  - Prisma seeding: https://www.prisma.io/docs/guides/database/seed-database

  **Acceptance Criteria**:

  ```
  Scenario: Database tables created
    Tool: Bash
    Steps:
      1. npx prisma db push → exit code 0, shows "Your database is now in sync"
      2. npx prisma studio → opens (Ctrl+C to close)
    Expected Result: Tables created in PostgreSQL
    Evidence: Terminal output

  Scenario: Seed creates initial data
    Tool: Bash
    Steps:
      1. npm run db:seed → exit code 0
      2. npx prisma studio (verify data exists via output)
    Expected Result: Admin user, categories, locations, suppliers, products created
    Evidence: Terminal output showing created records count
  ```

  **Commit**: YES
  - Message: `feat(db): add database connection and seed script`
  - Files: `prisma/seed.ts, package.json`

---

- [x] 4. Express App Structure - Crear estructura base de la aplicación

  **What to do**:
  - Crear `src/app.ts`:
    - Express app con cors, json middleware
    - Error handler global
    - Health check endpoint: GET /health → { status: 'ok' }
    - Placeholder para rutas: /api/auth, /api/users, /api/categories, etc.
  - Crear `src/server.ts`:
    - Importar app
    - Escuchar en PORT (env var, default 3000)
    - Log: "Server running on port X"
  - Crear `src/utils/prisma.ts`:
    - Singleton de PrismaClient
  - Crear `src/utils/AppError.ts`:
    - Custom error class con statusCode

  **Must NOT do**:
  - NO implementar rutas reales todavía (solo placeholders)
  - NO añadir logging library (console.log está bien)

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
    - Estructura Express estándar

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 3, 5)
  - **Blocks**: Tasks 6-13
  - **Blocked By**: Task 1

  **References**:
  - Express docs: https://expressjs.com/en/guide/routing.html

  **Acceptance Criteria**:

  ```
  Scenario: Server starts successfully
    Tool: Bash
    Steps:
      1. npm run dev (background)
      2. sleep 3
      3. curl http://localhost:3000/health → {"status":"ok"}
      4. kill server
    Expected Result: Server responds to health check
    Evidence: curl response

  Scenario: Unknown route returns 404
    Tool: Bash
    Steps:
      1. npm run dev (background)
      2. curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/unknown → 404
      3. kill server
    Expected Result: 404 for unknown routes
    Evidence: HTTP status code
  ```

  **Commit**: YES
  - Message: `feat: add Express app structure with health check`
  - Files: `src/app.ts, src/server.ts, src/utils/*.ts`

---

- [x] 5. Zod Schemas - Crear schemas de validación

  **What to do**:
  - Crear `src/schemas/auth.schema.ts`:
    - registerSchema: email (email format), password (min 6), name (min 2)
    - loginSchema: email, password
  - Crear `src/schemas/category.schema.ts`:
    - createCategorySchema: name (required), description (optional)
    - updateCategorySchema: name (optional), description (optional)
  - Similar para: location, supplier, product, productLocation, movement
  - Crear `src/middleware/validate.ts`:
    - Middleware que valida req.body con schema Zod
    - Retorna 400 con errores de validación formateados

  **Must NOT do**:
  - NO duplicar validación en controllers (solo en middleware)
  - NO crear schemas para query params todavía

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
    - Zod schemas son straightforward

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 3, 4)
  - **Blocks**: Tasks 6-13
  - **Blocked By**: Task 1

  **References**:
  - Zod docs: https://zod.dev/

  **Acceptance Criteria**:

  ```
  Scenario: Validation middleware rejects invalid data
    Tool: Bash
    Steps:
      1. Create test file that imports validate middleware
      2. Run validation with invalid email → returns error object
      3. Run validation with valid data → passes
    Expected Result: Invalid data rejected with clear error message
    Evidence: Test output
  ```

  **Commit**: YES
  - Message: `feat: add Zod validation schemas and middleware`
  - Files: `src/schemas/*.ts, src/middleware/validate.ts`

---

### Authentication Phase

- [x] 6. Authentication - Register, Login, y Middleware JWT

  **What to do**:
  - Crear `src/services/auth.service.ts`:
    - register(email, password, name): hash password con bcrypt, crear user, generar JWT
    - login(email, password): verificar credenciales, generar JWT
    - JWT payload: { userId, email, role }
    - JWT expira en 24h
  - Crear `src/controllers/auth.controller.ts`:
    - POST /register: crear usuario con rol USER por defecto
    - POST /login: retornar token y datos básicos del usuario
  - Crear `src/middleware/auth.middleware.ts`:
    - authenticate: verificar JWT, añadir user a req
    - authorize(roles): verificar que user.role está en roles permitidos
  - Crear `src/routes/auth.routes.ts`:
    - POST /api/auth/register
    - POST /api/auth/login
  - Registrar rutas en app.ts

  **Must NOT do**:
  - NO implementar refresh tokens (solo access token)
  - NO implementar password reset
  - NO verificación de email

  **Recommended Agent Profile**:
  - **Category**: `unspecified-low`
  - **Skills**: []
    - Auth es código estándar pero requiere cuidado

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 3 (with Task 7, but auth should complete first for middleware)
  - **Blocks**: Tasks 7-13
  - **Blocked By**: Tasks 3, 4, 5

  **References**:
  - JWT: https://jwt.io/introduction
  - bcrypt: https://www.npmjs.com/package/bcryptjs

  **Acceptance Criteria**:

  ```
  Scenario: Register new user successfully
    Tool: Bash
    Steps:
      1. npm run dev (background)
      2. curl -X POST http://localhost:3000/api/auth/register \
           -H "Content-Type: application/json" \
           -d '{"email":"test@test.com","password":"Test123!","name":"Test User"}'
      3. Assert: HTTP 201
      4. Assert: response has "token" and "user" (without password)
    Expected Result: User created, token returned
    Evidence: Response JSON

  Scenario: Register fails with duplicate email
    Tool: Bash
    Steps:
      1. Register same email again
      2. Assert: HTTP 400 or 409
      3. Assert: response has error message about duplicate
    Expected Result: Duplicate rejected with clear error
    Evidence: Response JSON

  Scenario: Login with valid credentials
    Tool: Bash
    Steps:
      1. curl -X POST http://localhost:3000/api/auth/login \
           -H "Content-Type: application/json" \
           -d '{"email":"test@test.com","password":"Test123!"}'
      2. Assert: HTTP 200
      3. Assert: response has "token"
    Expected Result: Token returned
    Evidence: Response JSON

  Scenario: Login fails with wrong password
    Tool: Bash
    Steps:
      1. curl -X POST http://localhost:3000/api/auth/login \
           -H "Content-Type: application/json" \
           -d '{"email":"test@test.com","password":"wrong"}'
      2. Assert: HTTP 401
    Expected Result: Unauthorized
    Evidence: HTTP status

  Scenario: Protected route requires token
    Tool: Bash
    Steps:
      1. curl http://localhost:3000/api/categories → HTTP 401
      2. curl http://localhost:3000/api/categories \
           -H "Authorization: Bearer <valid_token>" → HTTP 200
    Expected Result: Auth middleware works
    Evidence: HTTP status codes
  ```

  **Commit**: YES
  - Message: `feat(auth): add JWT authentication with register and login`
  - Files: `src/services/auth.service.ts, src/controllers/auth.controller.ts, src/middleware/auth.middleware.ts, src/routes/auth.routes.ts`

---

### CRUD Phase - Simple Entities

- [x] 7. CRUD Categorías - API completa para categorías

  **What to do**:
  - Crear `src/services/category.service.ts`:
    - findAll(): lista todas las categorías
    - findById(id): una categoría por ID
    - create(data): crear categoría
    - update(id, data): actualizar categoría
    - delete(id): eliminar (verificar que no tenga productos)
  - Crear `src/controllers/category.controller.ts`
  - Crear `src/routes/category.routes.ts`:
    - GET /api/categories (auth required)
    - GET /api/categories/:id (auth required)
    - POST /api/categories (admin only)
    - PUT /api/categories/:id (admin only)
    - DELETE /api/categories/:id (admin only)

  **Must NOT do**:
  - NO paginación compleja (simple limit/offset si se necesita)
  - NO cascade delete de productos

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
    - CRUD simple y repetitivo

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (can start as soon as Task 6 has middleware ready)
  - **Blocks**: Task 11
  - **Blocked By**: Task 6

  **References**:
  - Pattern: follow Express controller/service pattern established in Task 4

  **Acceptance Criteria**:

  ```
  Scenario: List all categories
    Tool: Bash
    Steps:
      1. curl http://localhost:3000/api/categories -H "Authorization: Bearer <token>"
      2. Assert: HTTP 200
      3. Assert: response is array with seeded categories
    Expected Result: Array of categories
    Evidence: Response JSON

  Scenario: Create category (admin)
    Tool: Bash
    Steps:
      1. Login as admin, get token
      2. curl -X POST http://localhost:3000/api/categories \
           -H "Authorization: Bearer <admin_token>" \
           -H "Content-Type: application/json" \
           -d '{"name":"Nueva Categoria","description":"Test"}'
      3. Assert: HTTP 201
      4. Assert: response has id, name, description
    Expected Result: Category created
    Evidence: Response JSON

  Scenario: Create category fails for user role
    Tool: Bash
    Steps:
      1. Login as regular user, get token
      2. POST /api/categories with user token
      3. Assert: HTTP 403
    Expected Result: Forbidden for non-admin
    Evidence: HTTP status

  Scenario: Delete category with products fails
    Tool: Bash
    Steps:
      1. Try to delete category that has products (from seed)
      2. Assert: HTTP 400 or 409
      3. Assert: error message mentions products
    Expected Result: Cannot delete category with products
    Evidence: Response JSON
  ```

  **Commit**: YES
  - Message: `feat(categories): add CRUD endpoints for categories`
  - Files: `src/services/category.service.ts, src/controllers/category.controller.ts, src/routes/category.routes.ts`

---

- [x] 8. CRUD Ubicaciones - API completa para ubicaciones/almacenes

  **What to do**:
  - Crear service, controller, routes para Location
  - Endpoints:
    - GET /api/locations
    - GET /api/locations/:id
    - POST /api/locations (admin)
    - PUT /api/locations/:id (admin)
    - DELETE /api/locations/:id (admin, verificar que no tenga ProductLocations)

  **Must NOT do**:
  - NO jerarquía de ubicaciones
  - NO coordenadas geográficas

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
    - Mismo patrón que categorías

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 9, 10)
  - **Blocks**: Task 12
  - **Blocked By**: Task 6

  **References**:
  - Pattern: copy structure from Task 7 (categories)

  **Acceptance Criteria**:

  ```
  Scenario: CRUD operations work
    Tool: Bash
    Steps:
      1. GET /api/locations → 200, array
      2. POST /api/locations → 201, created
      3. GET /api/locations/:id → 200, single
      4. PUT /api/locations/:id → 200, updated
      5. DELETE /api/locations/:id (empty) → 200
      6. DELETE /api/locations/:id (with products) → 400/409
    Expected Result: All CRUD operations behave correctly
    Evidence: Response JSON for each
  ```

  **Commit**: YES
  - Message: `feat(locations): add CRUD endpoints for locations`
  - Files: `src/services/location.service.ts, src/controllers/location.controller.ts, src/routes/location.routes.ts`

---

- [x] 9. CRUD Proveedores - API completa para proveedores

  **What to do**:
  - Crear service, controller, routes para Supplier
  - Endpoints:
    - GET /api/suppliers
    - GET /api/suppliers/:id
    - POST /api/suppliers (admin)
    - PUT /api/suppliers/:id (admin)
    - DELETE /api/suppliers/:id (admin, verificar que no tenga productos)

  **Must NOT do**:
  - NO gestión de órdenes de compra
  - NO historial de compras

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
    - Mismo patrón CRUD

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 8, 10)
  - **Blocks**: Task 11
  - **Blocked By**: Task 6

  **References**:
  - Pattern: copy structure from Task 7 (categories)

  **Acceptance Criteria**:

  ```
  Scenario: CRUD operations work
    Tool: Bash
    Steps:
      1. GET /api/suppliers → 200, array
      2. POST /api/suppliers with contactName, phone, email → 201
      3. PUT /api/suppliers/:id → 200
      4. DELETE /api/suppliers/:id (no products) → 200
      5. DELETE /api/suppliers/:id (with products) → 400/409
    Expected Result: All CRUD operations behave correctly
    Evidence: Response JSON
  ```

  **Commit**: YES
  - Message: `feat(suppliers): add CRUD endpoints for suppliers`
  - Files: `src/services/supplier.service.ts, src/controllers/supplier.controller.ts, src/routes/supplier.routes.ts`

---

- [x] 10. CRUD Usuarios - Gestión de usuarios (admin only)

  **What to do**:
  - Crear service, controller, routes para User
  - Endpoints (TODOS admin only):
    - GET /api/users - lista usuarios (sin passwords)
    - GET /api/users/:id
    - POST /api/users - crear usuario con rol específico
    - PUT /api/users/:id - actualizar nombre, email, rol (no password aquí)
    - DELETE /api/users/:id (verificar que no tenga movimientos)
  - Endpoint especial:
    - GET /api/users/me - datos del usuario autenticado

  **Must NOT do**:
  - NO devolver passwords en responses
  - NO permitir que usuarios modifiquen su propio rol

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 8, 9)
  - **Blocks**: None (informational entity)
  - **Blocked By**: Task 6

  **References**:
  - Pattern: Similar a otros CRUD pero con lógica de passwords

  **Acceptance Criteria**:

  ```
  Scenario: List users (admin only)
    Tool: Bash
    Steps:
      1. GET /api/users with admin token → 200, array without passwords
      2. GET /api/users with user token → 403
    Expected Result: Only admin can list users
    Evidence: Response JSON

  Scenario: Get current user
    Tool: Bash
    Steps:
      1. GET /api/users/me with any valid token → 200, current user data
    Expected Result: Returns authenticated user
    Evidence: Response JSON
  ```

  **Commit**: YES
  - Message: `feat(users): add user management endpoints (admin only)`
  - Files: `src/services/user.service.ts, src/controllers/user.controller.ts, src/routes/user.routes.ts`

---

### CRUD Phase - Complex Entities

- [x] 11. CRUD Productos - API completa para productos

  **What to do**:
  - Crear service, controller, routes para Product
  - Endpoints:
    - GET /api/products - lista con filtros opcionales (?categoryId, ?supplierId, ?search)
    - GET /api/products/:id - incluir productLocations con stock
    - POST /api/products (admin) - crear producto con SKU único
    - PUT /api/products/:id (admin)
    - DELETE /api/products/:id (admin, solo si no tiene ProductLocations con stock)
  - Validaciones:
    - SKU único globalmente
    - Price >= 0
    - categoryId debe existir
    - supplierId opcional pero si existe, debe ser válido

  **Must NOT do**:
  - NO manejar stock aquí (eso es ProductLocation)
  - NO imágenes

  **Recommended Agent Profile**:
  - **Category**: `unspecified-low`
  - **Skills**: []
    - Más complejo que CRUDs simples por las relaciones

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 5
  - **Blocks**: Task 12
  - **Blocked By**: Tasks 7, 9

  **References**:
  - Pattern: Similar pero con más relaciones y validaciones

  **Acceptance Criteria**:

  ```
  Scenario: Create product with unique SKU
    Tool: Bash
    Steps:
      1. POST /api/products with valid categoryId, unique SKU → 201
      2. POST /api/products with same SKU → 400/409 (duplicate)
    Expected Result: SKU uniqueness enforced
    Evidence: Response JSON

  Scenario: Get product includes locations
    Tool: Bash
    Steps:
      1. GET /api/products/:id
      2. Assert: response includes productLocations array with stock info
    Expected Result: Nested data returned
    Evidence: Response JSON

  Scenario: Filter products by category
    Tool: Bash
    Steps:
      1. GET /api/products?categoryId=<id> → only products in that category
    Expected Result: Filtered results
    Evidence: Response JSON
  ```

  **Commit**: YES
  - Message: `feat(products): add CRUD endpoints for products`
  - Files: `src/services/product.service.ts, src/controllers/product.controller.ts, src/routes/product.routes.ts`

---

- [x] 12. CRUD ProductLocations - Stock de productos por ubicación

  **What to do**:
  - Crear service, controller, routes para ProductLocation
  - Endpoints:
    - GET /api/product-locations - lista (con filtros ?productId, ?locationId, ?lowStock)
    - GET /api/product-locations/:id
    - POST /api/product-locations (admin) - asignar producto a ubicación
      - Validar: combinación (productId, locationId) única
      - currentStock default 0
      - minimumStock default 0
    - PUT /api/product-locations/:id (admin) - solo minimumStock editable
      - currentStock se modifica solo via movimientos
    - DELETE /api/product-locations/:id (admin, solo si currentStock = 0)

  **Must NOT do**:
  - NO permitir edición directa de currentStock (solo via movimientos)
  - NO eliminar si hay stock

  **Recommended Agent Profile**:
  - **Category**: `unspecified-low`
  - **Skills**: []
    - Entidad pivote con lógica de negocio

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 5 (after Task 11)
  - **Blocks**: Task 13
  - **Blocked By**: Tasks 8, 11

  **References**:
  - Esta es la entidad clave que conecta productos con ubicaciones y mantiene el stock

  **Acceptance Criteria**:

  ```
  Scenario: Assign product to location
    Tool: Bash
    Steps:
      1. POST /api/product-locations 
         { productId, locationId, minimumStock: 10 }
      2. Assert: 201, currentStock = 0
    Expected Result: ProductLocation created with 0 stock
    Evidence: Response JSON

  Scenario: Cannot assign duplicate
    Tool: Bash
    Steps:
      1. POST same productId + locationId again → 400/409
    Expected Result: Duplicate rejected
    Evidence: Response JSON

  Scenario: Cannot edit currentStock directly
    Tool: Bash
    Steps:
      1. PUT /api/product-locations/:id { currentStock: 100 }
      2. Assert: currentStock unchanged (or 400 if explicitly rejected)
    Expected Result: currentStock not editable
    Evidence: Response JSON

  Scenario: Filter low stock
    Tool: Bash
    Steps:
      1. GET /api/product-locations?lowStock=true
      2. Assert: only items where currentStock < minimumStock
    Expected Result: Filtered to low stock items
    Evidence: Response JSON
  ```

  **Commit**: YES
  - Message: `feat(product-locations): add stock management per location`
  - Files: `src/services/productLocation.service.ts, src/controllers/productLocation.controller.ts, src/routes/productLocation.routes.ts`

---

- [x] 13. Movimientos de Inventario - Entrada, Salida, Ajuste, Transferencia

  **What to do**:
  - Crear `src/services/movement.service.ts` con transacciones Prisma:
    - createEntry(productLocationId, quantity, userId, notes): 
      - Crear movimiento tipo ENTRY
      - Incrementar currentStock
    - createExit(productLocationId, quantity, userId, notes):
      - Validar: currentStock >= quantity (prevenir negativo)
      - Crear movimiento tipo EXIT
      - Decrementar currentStock
    - createAdjustment(productLocationId, quantity, userId, notes):
      - quantity puede ser positivo o negativo
      - Si negativo, validar que no resulte en stock negativo
      - Crear movimiento tipo ADJUSTMENT
      - Ajustar currentStock
    - createTransfer(sourceProductLocationId, targetProductLocationId, quantity, userId, notes):
      - Validar: source.currentStock >= quantity
      - En transacción:
        - Crear movimiento EXIT en source
        - Crear movimiento ENTRY en target (con referencia a source)
        - Actualizar ambos currentStock
  - Crear controller y routes:
    - GET /api/movements - lista con filtros (?productLocationId, ?type, ?fromDate, ?toDate)
    - GET /api/movements/:id
    - POST /api/movements - body incluye type y campos específicos
      - Tanto admin como user pueden crear movimientos

  **Must NOT do**:
  - NO permitir editar movimientos (inmutables)
  - NO permitir eliminar movimientos
  - NO permitir stock negativo
  - NO workflow de aprobación

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []
    - Lógica de negocio crítica con transacciones

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 6
  - **Blocks**: Tasks 14, 15, 16
  - **Blocked By**: Task 12

  **References**:
  - Prisma transactions: https://www.prisma.io/docs/concepts/components/prisma-client/transactions

  **Acceptance Criteria**:

  ```
  Scenario: Create entry movement
    Tool: Bash
    Steps:
      1. Get productLocation with currentStock = X
      2. POST /api/movements { type: "ENTRY", productLocationId, quantity: 10, notes: "Test" }
      3. Assert: 201
      4. GET /api/product-locations/:id → currentStock = X + 10
    Expected Result: Stock increased
    Evidence: Response JSON before/after

  Scenario: Create exit movement
    Tool: Bash
    Steps:
      1. productLocation has stock = 10
      2. POST /api/movements { type: "EXIT", productLocationId, quantity: 5 }
      3. Assert: 201
      4. GET productLocation → currentStock = 5
    Expected Result: Stock decreased
    Evidence: Response JSON

  Scenario: Exit fails when insufficient stock
    Tool: Bash
    Steps:
      1. productLocation has stock = 5
      2. POST /api/movements { type: "EXIT", quantity: 10 }
      3. Assert: HTTP 400
      4. Assert: error message about insufficient stock
      5. GET productLocation → currentStock still 5 (no change)
    Expected Result: Movement rejected, stock unchanged
    Evidence: Response JSON

  Scenario: Transfer between locations
    Tool: Bash
    Steps:
      1. Source has stock = 20, Target has stock = 5
      2. POST /api/movements { 
           type: "TRANSFER", 
           productLocationId: sourceId, 
           targetProductLocationId: targetId, 
           quantity: 10 
         }
      3. Assert: 201
      4. GET source → currentStock = 10
      5. GET target → currentStock = 15
    Expected Result: Stock moved atomically
    Evidence: Both responses

  Scenario: Adjustment (positive and negative)
    Tool: Bash
    Steps:
      1. Stock = 10
      2. POST adjustment quantity: 5 → stock = 15
      3. POST adjustment quantity: -3 → stock = 12
      4. POST adjustment quantity: -20 → 400 (would go negative)
    Expected Result: Adjustments work both ways, prevent negative
    Evidence: Response JSON

  Scenario: Movements are immutable
    Tool: Bash
    Steps:
      1. PUT /api/movements/:id → 404 or 405 (no update endpoint)
      2. DELETE /api/movements/:id → 404 or 405 (no delete endpoint)
    Expected Result: Cannot modify movements
    Evidence: HTTP status
  ```

  **Commit**: YES
  - Message: `feat(movements): add inventory movements with stock transactions`
  - Files: `src/services/movement.service.ts, src/controllers/movement.controller.ts, src/routes/movement.routes.ts`

---

### Reports Phase

- [x] 14. Reporte Stock Bajo - Lista de productos bajo su mínimo

  **What to do**:
  - Crear `src/services/report.service.ts`:
    - getLowStock(): ProductLocations donde currentStock < minimumStock
      - Incluir datos del producto y ubicación
      - Ordenar por diferencia (más crítico primero)
  - Crear `src/controllers/report.controller.ts`
  - Crear `src/routes/report.routes.ts`:
    - GET /api/reports/low-stock

  **Must NOT do**:
  - NO enviar notificaciones
  - NO exportar a PDF/Excel

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []
    - Query simple

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 7 (with Tasks 15, 16)
  - **Blocks**: Task 17
  - **Blocked By**: Task 13

  **References**:
  - Prisma where clause con comparación de campos

  **Acceptance Criteria**:

  ```
  Scenario: Low stock report
    Tool: Bash
    Steps:
      1. Ensure some productLocations have currentStock < minimumStock
      2. GET /api/reports/low-stock
      3. Assert: 200
      4. Assert: array of items with product, location, currentStock, minimumStock
      5. Assert: all items have currentStock < minimumStock
    Expected Result: Only low stock items returned
    Evidence: Response JSON
  ```

  **Commit**: YES (group with 15, 16)
  - Message: `feat(reports): add low stock, movement history, and inventory value reports`
  - Files: `src/services/report.service.ts, src/controllers/report.controller.ts, src/routes/report.routes.ts`

---

- [x] 15. Reporte Historial de Movimientos - Lista filtrable

  **What to do**:
  - Añadir a report.service.ts:
    - getMovementHistory(filters): 
      - Filtros: productId, locationId, type, fromDate, toDate, userId
      - Incluir datos del producto, ubicación, usuario
      - Ordenar por fecha descendente
      - Paginación: limit, offset
  - Añadir endpoint:
    - GET /api/reports/movements?productId=X&fromDate=Y&toDate=Z&limit=50&offset=0

  **Must NOT do**:
  - NO exportar a PDF/Excel
  - NO agregaciones complejas

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 7 (with Tasks 14, 16)
  - **Blocks**: Task 17
  - **Blocked By**: Task 13

  **References**:
  - Pattern: Similar a filtros de productos

  **Acceptance Criteria**:

  ```
  Scenario: Movement history with filters
    Tool: Bash
    Steps:
      1. GET /api/reports/movements → all movements
      2. GET /api/reports/movements?type=ENTRY → only entries
      3. GET /api/reports/movements?fromDate=2024-01-01&toDate=2024-12-31 → date range
      4. GET /api/reports/movements?limit=5&offset=0 → paginated
    Expected Result: Filters work correctly
    Evidence: Response JSON for each
  ```

  **Commit**: YES (group with 14, 16)

---

- [x] 16. Reporte Valor del Inventario - Suma total

  **What to do**:
  - Añadir a report.service.ts:
    - getInventoryValue():
      - SUM(productLocation.currentStock * product.price) agrupado por:
        - Total general
        - Por categoría
        - Por ubicación
  - Añadir endpoint:
    - GET /api/reports/inventory-value

  **Must NOT do**:
  - NO múltiples monedas
  - NO histórico de valor

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 7 (with Tasks 14, 15)
  - **Blocks**: Task 17
  - **Blocked By**: Task 13

  **References**:
  - Prisma aggregate: https://www.prisma.io/docs/concepts/components/prisma-client/aggregation-grouping-summarizing

  **Acceptance Criteria**:

  ```
  Scenario: Inventory value report
    Tool: Bash
    Steps:
      1. GET /api/reports/inventory-value
      2. Assert: 200
      3. Assert: response has:
         - total: number (sum of all stock * price)
         - byCategory: array of { categoryId, categoryName, value }
         - byLocation: array of { locationId, locationName, value }
    Expected Result: Aggregated values returned
    Evidence: Response JSON
  ```

  **Commit**: YES (group with 14, 15)

---

### Polish Phase

- [x] 17. Swagger Documentation - Documentar API

  **What to do**:
  - Configurar swagger-jsdoc y swagger-ui-express
  - Crear `src/swagger.ts` con configuración OpenAPI 3.0
  - Añadir anotaciones JSDoc a todos los endpoints
  - Montar en /api-docs
  - Incluir:
    - Todos los endpoints
    - Schemas de request/response
    - Ejemplos
    - Autenticación Bearer token

  **Must NOT do**:
  - NO generar código desde Swagger (docs solamente)

  **Recommended Agent Profile**:
  - **Category**: `writing`
  - **Skills**: []
    - Documentación

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 8 (with Task 18)
  - **Blocks**: Task 19
  - **Blocked By**: Tasks 14, 15, 16

  **References**:
  - swagger-jsdoc: https://www.npmjs.com/package/swagger-jsdoc

  **Acceptance Criteria**:

  ```
  Scenario: Swagger UI accessible
    Tool: Bash
    Steps:
      1. npm run dev
      2. curl http://localhost:3000/api-docs/ → 200, HTML
      3. curl http://localhost:3000/api-docs/swagger.json → 200, JSON with all endpoints
    Expected Result: Swagger UI works
    Evidence: Response content
  ```

  **Commit**: YES
  - Message: `docs: add Swagger/OpenAPI documentation`
  - Files: `src/swagger.ts, updated route files with JSDoc`

---

- [x] 18. Jest Tests - Tests de integración

  **What to do**:
  - Configurar Jest con ts-jest
  - Crear `jest.config.js`
  - Crear `src/__tests__/setup.ts` para:
    - Conectar a base de datos de test
    - Limpiar datos entre tests
    - Helper para crear tokens de test
  - Crear tests:
    - `auth.test.ts`: register, login, protected routes
    - `categories.test.ts`: CRUD completo
    - `movements.test.ts`: entrada, salida, transferencia, validaciones
  - Usar supertest para HTTP requests

  **Must NOT do**:
  - NO 100% coverage (enfocar en casos críticos)
  - NO tests de UI (no hay UI)

  **Recommended Agent Profile**:
  - **Category**: `unspecified-low`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 8 (with Task 17)
  - **Blocks**: Task 19
  - **Blocked By**: Tasks 14, 15, 16

  **References**:
  - Jest: https://jestjs.io/docs/getting-started
  - supertest: https://www.npmjs.com/package/supertest

  **Acceptance Criteria**:

  ```
  Scenario: Tests pass
    Tool: Bash
    Steps:
      1. npm test
      2. Assert: exit code 0
      3. Assert: output shows test count, all passed
    Expected Result: All tests pass
    Evidence: Terminal output
  ```

  **Commit**: YES
  - Message: `test: add integration tests for auth, categories, and movements`
  - Files: `jest.config.js, src/__tests__/**`

---

- [x] 19. Error Handling y Polish - Finalizar y pulir

  **What to do**:
  - Revisar error handling global en app.ts:
    - Prisma errors (P2002 unique, P2025 not found, etc.)
    - Zod validation errors
    - JWT errors
    - Generic 500 errors
  - Estandarizar formato de respuesta de error:
    - { success: false, error: { message, code?, details? } }
  - Estandarizar formato de respuesta exitosa:
    - { success: true, data: ... }
  - Verificar que todos los endpoints siguen el formato
  - README.md básico:
    - Instalación
    - Configuración
    - Comandos disponibles
    - Endpoints overview

  **Must NOT do**:
  - NO logging elaborado
  - NO monitoring/metrics

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 9 (final)
  - **Blocks**: None
  - **Blocked By**: Tasks 17, 18

  **References**:
  - Review all existing controllers for consistency

  **Acceptance Criteria**:

  ```
  Scenario: Error responses are consistent
    Tool: Bash
    Steps:
      1. Trigger validation error → { success: false, error: { message, details } }
      2. Trigger not found → { success: false, error: { message } }
      3. Trigger duplicate → { success: false, error: { message } }
    Expected Result: Consistent error format
    Evidence: Response JSON

  Scenario: Success responses are consistent
    Tool: Bash
    Steps:
      1. GET /api/categories → { success: true, data: [...] }
      2. POST /api/categories → { success: true, data: {...} }
    Expected Result: Consistent success format
    Evidence: Response JSON

  Scenario: README exists and is helpful
    Tool: Bash
    Steps:
      1. cat README.md → shows installation, config, commands
    Expected Result: README with basic info
    Evidence: File content
  ```

  **Commit**: YES
  - Message: `chore: standardize error handling and add README`
  - Files: `src/app.ts (error handler), README.md`

---

## Commit Strategy

| After Task | Message | Files | Verification |
|------------|---------|-------|--------------|
| 1 | `chore: initialize project with TypeScript and Express` | package.json, tsconfig.json, etc. | npm install |
| 2 | `feat(db): add Prisma schema` | prisma/schema.prisma | npx prisma validate |
| 3 | `feat(db): add seed script` | prisma/seed.ts | npm run db:seed |
| 4 | `feat: add Express app structure` | src/app.ts, src/server.ts | npm run dev |
| 5 | `feat: add Zod validation schemas` | src/schemas/*, src/middleware/validate.ts | - |
| 6 | `feat(auth): add JWT authentication` | src/**/auth.* | curl tests |
| 7 | `feat(categories): add CRUD` | src/**/category.* | curl tests |
| 8 | `feat(locations): add CRUD` | src/**/location.* | curl tests |
| 9 | `feat(suppliers): add CRUD` | src/**/supplier.* | curl tests |
| 10 | `feat(users): add management` | src/**/user.* | curl tests |
| 11 | `feat(products): add CRUD` | src/**/product.* | curl tests |
| 12 | `feat(product-locations): add stock management` | src/**/productLocation.* | curl tests |
| 13 | `feat(movements): add inventory movements` | src/**/movement.* | curl tests |
| 14-16 | `feat(reports): add all reports` | src/**/report.* | curl tests |
| 17 | `docs: add Swagger` | src/swagger.ts | /api-docs |
| 18 | `test: add integration tests` | jest.config.js, src/__tests__/* | npm test |
| 19 | `chore: standardize errors and add README` | src/app.ts, README.md | - |

---

## Success Criteria

### Verification Commands
```bash
# Server starts
npm run dev  # Expected: "Server running on port 3000"

# Build succeeds
npm run build  # Expected: exit code 0, dist/ created

# Tests pass
npm test  # Expected: all tests pass

# Auth works
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@inventory.com","password":"Admin123!"}'
# Expected: { token: "...", user: {...} }

# Protected route works
curl http://localhost:3000/api/products \
  -H "Authorization: Bearer <token>"
# Expected: array of products

# Movement creates and updates stock
# (sequence of curls as described in Task 13)

# Reports work
curl http://localhost:3000/api/reports/low-stock \
  -H "Authorization: Bearer <token>"
# Expected: array of low stock items
```

### Final Checklist
- [x] All "Must Have" items implemented and working
- [x] All "Must NOT Have" items confirmed absent
- [x] All 19 tasks completed
- [x] npm run dev starts without errors
- [x] npm run build compiles without errors
- [x] npm test passes all tests
- [x] Swagger UI accessible at /api-docs
- [x] README.md exists with setup instructions
