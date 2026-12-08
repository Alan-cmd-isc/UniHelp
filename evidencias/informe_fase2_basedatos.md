# INFORME DE EJECUCIÓN — FASE 2: BASE DE DATOS (MySQL)

**Proyecto:** UniHelp — Sistema Centralizado de Reportes e Incidencias  
**Fase:** 2 — Base de datos (tareas T06 – T12)  
**Rama:** `develop`  
**Fecha:** 08/12/2026  
**Base de datos:** MySQL local — base `unihelp` en `127.0.0.1:3306` (usuario `root`, sin contraseña)  
**Estado:** Completada ✅

---

## 1. RESUMEN DE TAREAS EJECUTADAS

| ID | Tarea | Estado | Entregable |
|----|-------|--------|------------|
| T06 | Configurar Prisma con MySQL | ✅ | `backend/prisma/schema.prisma` con `provider = "mysql"` |
| T07 | Modelo de Usuarios y Roles (5 actores) | ✅ | `enum Role` + modelo `User` |
| T08 | Modelo de Categorías e Incidencias (ubicación obligatoria) | ✅ | Modelos `Category` e `Incidence` |
| T09 | Modelo de Historial inmutable | ✅ | Modelo `IncidenceHistory` (1:N con `Incidence`) |
| T10 | `prisma db push` contra MySQL | ✅ | Tablas creadas en `unihelp` (1.91 s) |
| T11 | Seed inicial (categorías + 5 usuarios) | ✅ | `backend/prisma/seed.js` ejecutado |
| T12 | Prisma Client y verificación de conexión | ✅ | `prisma generate` + consulta `prisma.user.findMany()` |

**Motor de base de datos:** MySQL (no MongoDB). Se abandonó el intento con MongoDB por el error `Server selection timeout: No available servers` (replica set `rs0` inexistente) documentado en `evidencias/fase2_push.txt` y `evidencias/fase2_seed.txt`.

---

## 2. CONFIGURACIÓN DE ENTORNO

`backend/.env` (no versionado) y `backend/.env.example`:

```env
PORT=3000
JWT_SECRET=unihelp_secret_dev_2026
DATABASE_URL="mysql://root@127.0.0.1:3306/unihelp"
```

La base `unihelp` fue creada previamente en el MySQL local, por lo que no se requiere contraseña ni Docker para el entorno de desarrollo.

---

## 3. DISEÑO DEL ESQUEMA (`backend/prisma/schema.prisma`)

### Enums

| Enum | Valores |
|------|---------|
| `Role` | ALUMNO, DOCENTE, SOPORTE, COORDINADOR, ADMINISTRADOR |
| `Priority` | BAJA, MEDIA, ALTA, CRITICA |
| `Status` | PENDIENTE, ASIGNADA, EN_PROCESO, RESUELTA, CANCELADA |

### Modelos y tablas físicas

| Modelo | Tabla MySQL | Campos principales |
|--------|-------------|--------------------|
| `User` | `users` | `id` (INT AI), `name`, `email` (único), `password`, `role` (enum), `area` (opcional, para Coordinador), `active`, `createdAt`, `updatedAt` |
| `Category` | `categories` | `id` (INT AI), `name` (único), `description`, `active` |
| `Incidence` | `incidences` | `id` (INT AI), `title`, `description`, `location` (**obligatorio**), `priority`, `status`, `categoryId`, `reporterId`, `assigneeId` (opcional), `createdAt`, `updatedAt` |
| `IncidenceHistory` | `incidence_histories` | `id` (INT AI), `incidenceId`, `userId`, `previousStatus`, `newStatus`, `comment`, `createdAt` |

**Relaciones:**
- `Category 1 ── N Incidence`
- `User 1 ── N Incidence` (relación `Reporter`, campo `reporterId`)
- `User 1 ── N Incidence` (relación `Assignee`, campo `assigneeId` opcional)
- `Incidence 1 ── N IncidenceHistory`
- `User 1 ── N IncidenceHistory`

**Índices** declarados en `Incidence` (`status`, `priority`, `categoryId`, `reporterId`, `assigneeId`) y en `IncidenceHistory` (`incidenceId`, `userId`).

Todas las claves primarias son enteras autoincrementales (`@id @default(autoincrement())`), requisito de MySQL, en lugar de los `ObjectId` de MongoDB.

---

## 4. COMANDOS EJECUTADOS

Ejecutados en `backend/`:

```bash
npx prisma validate
npx prisma generate
npx prisma db push
npx prisma db seed
```

### 4.1 `npx prisma validate`

```text
Environment variables loaded from .env
Prisma schema loaded from prisma\schema.prisma
The schema at prisma\schema.prisma is valid 🚀
```

### 4.2 `npx prisma generate`

```text
✔ Generated Prisma Client (v6.19.3) to .\node_modules\@prisma\client in 87ms
```

### 4.3 `npx prisma db push`

```text
Datasource "db": MySQL database "unihelp" at "127.0.0.1:3306"

Your database is now in sync with your Prisma schema. Done in 1.91s

Running generate... - Prisma Client
✔ Generated Prisma Client (v6.19.3) to .\node_modules\@prisma\client in 100ms
```

### 4.4 `npx prisma db seed`

```text
Running seed command `node prisma/seed.js` ...
Categoría lista: Equipos de cómputo (id 1)
Categoría lista: Internet/Red (id 2)
Categoría lista: Proyectores/Audiovisual (id 3)
Categoría lista: Mobiliario (id 4)
Categoría lista: Infraestructura (id 5)
Usuario listo: admin@unihelp.edu — rol ADMINISTRADOR (id 1)
Usuario listo: coordinador@unihelp.edu — rol COORDINADOR (id 2)
Usuario listo: soporte@unihelp.edu — rol SOPORTE (id 3)
Usuario listo: docente@unihelp.edu — rol DOCENTE (id 4)
Usuario listo: alumno@unihelp.edu — rol ALUMNO (id 5)
---------------------------------------------
Categorías en base de datos: 5
Usuarios en base de datos:  5
Contraseña de los usuarios de prueba: Admin123!
Seed completado exitosamente.

The seed command has been executed.
```

---

## 5. SEED INICIAL

`backend/prisma/seed.js` es idempotente (`upsert` por `name` de categoría y por `email` de usuario), por lo que puede ejecutarse varias veces sin duplicar datos.

### Categorías creadas

| id | Nombre |
|----|--------|
| 1 | Equipos de cómputo |
| 2 | Internet/Red |
| 3 | Proyectores/Audiovisual |
| 4 | Mobiliario |
| 5 | Infraestructura |

### Usuarios de prueba (contraseña común `Admin123!`)

| id | Correo | Rol | Área |
|----|--------|-----|------|
| 1 | admin@unihelp.edu | ADMINISTRADOR | — |
| 2 | coordinador@unihelp.edu | COORDINADOR | Académica |
| 3 | soporte@unihelp.edu | SOPORTE | — |
| 4 | docente@unihelp.edu | DOCENTE | — |
| 5 | alumno@unihelp.edu | ALUMNO | — |

Las contraseñas se almacenan cifradas con `bcryptjs` (10 rondas); ninguna se guarda en texto plano.

---

## 6. VERIFICACIÓN DE CONEXIÓN (T12)

Script temporal con `PrismaClient` consultando `prisma.user.findMany()` y `prisma.category.findMany()`:

```text
PrismaClient OK — usuarios encontrados: 5
1 | admin@unihelp.edu | ADMINISTRADOR | area=null | activo=true | hashValido=true
2 | coordinador@unihelp.edu | COORDINADOR | area=Académica | activo=true | hashValido=true
3 | soporte@unihelp.edu | SOPORTE | area=null | activo=true | hashValido=true
4 | docente@unihelp.edu | DOCENTE | area=null | activo=true | hashValido=true
5 | alumno@unihelp.edu | ALUMNO | area=null | activo=true | hashValido=true
Categorías: 1:Equipos de cómputo | 2:Internet/Red | 3:Proyectores/Audiovisual | 4:Mobiliario | 5:Infraestructura
```

`hashValido=true` confirma que todos los registros tienen hash bcrypt (`$2b$...`). El script temporal se eliminó después de la comprobación.

---

## 7. ARCHIVOS MODIFICADOS

| Archivo | Cambio |
|---------|--------|
| `backend/.env` | `DATABASE_URL` apunta a MySQL local (`mysql://root@127.0.0.1:3306/unihelp`). No versionado. |
| `backend/.env.example` | `DATABASE_URL` de ejemplo con MySQL. |
| `backend/prisma/schema.prisma` | `provider = "mysql"`, enums `Role`/`Priority`/`Status`, IDs `Int @id @default(autoincrement())`, `@@map` a tablas en minúsculas. |
| `backend/prisma/seed.js` | Sin tabla `Role`: usa el enum; 5 categorías y 5 usuarios (uno por rol) con bcrypt e idempotencia por `upsert`. |
| `PLAN_DESARROLLO.md` | Fase 2 y stack actualizados a MySQL. |
| `PROPUESTA_STACK.MD` | Nota de actualización indicando que la implementación usa MySQL. |
| `evidencias/informe_fase1_configuracion.md` | Nota sobre la migración de MongoDB a MySQL. |

---

## 8. CRITERIOS DE ACEPTACIÓN

- [x] `prisma validate` sin errores.
- [x] `prisma generate` genera el cliente v6.19.3.
- [x] `prisma db push` sincroniza MySQL (`unihelp`) sin errores.
- [x] Tablas `users`, `categories`, `incidences`, `incidence_histories` creadas.
- [x] 5 roles disponibles como enum (MySQL `ENUM`).
- [x] `location` obligatorio en `Incidence`.
- [x] Historial relacionado 1:N con `Incidence` (sin endpoints de edición/borrado: inmutabilidad en Fase 6).
- [x] Seed con 5 categorías y 5 usuarios (uno por rol) con contraseña cifrada.
- [x] Conexión verificada consultando datos reales desde Prisma Client.

---

## 9. PRÓXIMOS PASOS (PENDIENTE DE CONFIRMACIÓN)

**Fase 3 — Módulo de Usuarios y Autenticación (T13–T18):** utilidades bcrypt, `POST /auth/register`, `POST /auth/login` con JWT, middlewares de autenticación y RBAC por rol, y endpoints `GET/PUT /auth/me`.

> No se avanzará a la Fase 3 sin confirmación del responsable del proyecto.
