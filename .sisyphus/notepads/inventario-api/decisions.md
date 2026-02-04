# Decisions - inventario-api

## Architectural Choices
<!-- Append key technical decisions made during implementation -->

---

## [2026-02-04] Core Decisions from Planning

### Database Design
- **Stock negativo**: PREVENIR (error si insuficiente)
- **Eliminación**: PREVENIR si hay relaciones
- **Movimientos**: INMUTABLES (no editar/eliminar)
- **Producto-Ubicación**: MÚLTIPLES (tabla ProductLocation con stock por ubicación)

### Authentication
- JWT básico, expira en 24h
- Roles: ADMIN (todo), USER (solo crear movimientos)

### Stack Choices
- Node.js + Express + TypeScript
- PostgreSQL + Prisma ORM
- Zod para validación
- Jest + supertest para tests
- Swagger para docs

---
