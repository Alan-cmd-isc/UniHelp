# INFORME DE EJECUCIÓN — FASE 3: AUTENTICACIÓN Y RBAC (T13–T18)

**Proyecto:** UniHelp — Sistema Centralizado de Reportes e Incidencias  
**Fase:** 3 — Módulo de Usuarios y Autenticación (T13–T18)  
**Rama:** `develop`  
**Fecha:** 08/12/2026  
**Base de datos:** MySQL local (`unihelp`)  
**Estado:** Completada ✅ — 15/15 comprobaciones en PASS

---

## 1. RESUMEN DE TAREAS

| ID | Tarea | Estado | Archivos |
|----|-------|--------|----------|
| T13 | Cifrado bcrypt y dependencias | ✅ | `backend/package.json`, `backend/.env`, `backend/.env.example`, `src/services/auth.service.js` |
| T14 | `POST /api/auth/register` | ✅ | `src/routes/auth.routes.js`, `src/controllers/auth.controller.js`, `src/services/auth.service.js` |
| T15 | `POST /api/auth/login` + JWT | ✅ | `src/utils/jwt.js`, `src/controllers/auth.controller.js`, `src/services/auth.service.js` |
| T16 | Middleware de autenticación | ✅ | `src/middlewares/auth.middleware.js` |
| T17 | Middleware de autorización por rol | ✅ | `src/middlewares/role.middleware.js` |
| T18 | `GET /api/auth/me` + servidor | ✅ | `src/index.js`, `src/server.js`, `src/config/prisma.js` |

---

## 2. DEPENDENCIAS Y VARIABLES DE ENTORNO (T13)

Dependencias ya presentes en `backend/package.json` (no fue necesario instalar nada):

```json
{
  "bcryptjs": "^3.0.3",
  "cors": "^2.8.6",
  "dotenv": "^18.0.10",
  "express": "^5.3.0",
  "jsonwebtoken": "^9.0.3",
  "helmet": "^8.3.0",
  "morgan": "^1.12.1"
}
```

`backend/.env` (no versionado) y `backend/.env.example`:

```env
PORT=3000
JWT_SECRET=unihelp_secret_dev_2026
DATABASE_URL="mysql://root@127.0.0.1:3306/unihelp"
JWT_EXPIRES_IN="8h"
```

Cifrado: `bcryptjs` con 10 rondas de sal (`SALT_ROUNDS = 10`).

---

## 3. ESTRUCTURA DEL MÓDULO

```text
backend/src/
├── config/prisma.js              # Cliente Prisma único (MySQL)
├── controllers/auth.controller.js
├── index.js                      # Servidor Express + prefijo /api/auth
├── middlewares/
│   ├── auth.middleware.js        # authMiddleware y optionalAuth
│   └── role.middleware.js        # roleMiddleware(...allowedRoles)
├── routes/auth.routes.js
├── server.js                     # Alias compatible del entrypoint
├── services/auth.service.js
└── utils/jwt.js                  # signToken / verifyToken
```

`package.json` actualizado: `dev` → `nodemon src/index.js`, `start` → `node src/index.js`.

### Endpoints

| Método | Ruta | Protección | Descripción |
|--------|------|-----------|-------------|
| POST | `/api/auth/register` | pública (token opcional) | Registra usuario; rol forzado a `ALUMNO` salvo que lo cree un `ADMINISTRADOR` |
| POST | `/api/auth/login` | pública | Valida credenciales y devuelve `{ token, user }` |
| GET | `/api/auth/me` | `authMiddleware` | Perfil actualizado desde MySQL |

---

## 4. RESULTADOS REALES DE LAS PRUEBAS

Servidor levantado con `PORT=3000 node src/index.js` y pruebas ejecutadas con `fetch` de Node.js contra `http://127.0.0.1:3000`.

### 4.1 Registro público intentando rol ADMINISTRADOR — el rol se fuerza a ALUMNO

```http
POST /api/auth/register
Content-Type: application/json

{ "name": "Prueba Publica", "email": "prueba.publica.<ts>@unihelp.edu", "password": "Prueba123!", "role": "ADMINISTRADOR" }

HTTP/1.1 201 Created
{
  "message": "Usuario registrado correctamente",
  "user": {
    "id": 6,
    "name": "Prueba Publica",
    "email": "prueba.publica.1796749880073@unihelp.edu",
    "role": "ALUMNO",
    "area": null,
    "active": true,
    "createdAt": "2026-12-08T17:11:20.221Z",
    "updatedAt": "2026-12-08T17:11:20.221Z"
  }
}
```

### 4.2 Login del administrador del seed

```http
POST /api/auth/login

{ "email": "admin@unihelp.edu", "password": "Admin123!" }

HTTP/1.1 200 OK
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5c...(truncado en el informe)",
  "user": {
    "id": 1,
    "name": "Admin Sistema",
    "email": "admin@unihelp.edu",
    "role": "ADMINISTRADOR",
    "area": null,
    "active": true,
    "createdAt": "2026-12-08T17:01:54.182Z",
    "updatedAt": "2026-12-08T17:01:54.182Z"
  }
}
```

### 4.3 Registro con token de ADMINISTRADOR y rol DOCENTE

```http
POST /api/auth/register
Authorization: Bearer <token admin>

{ "name": "Docente Creado Por Admin", "email": "prueba.docente.<ts>@unihelp.edu", "password": "Docente123!", "role": "DOCENTE" }

HTTP/1.1 201 Created
{
  "message": "Usuario registrado correctamente",
  "user": {
    "id": 7,
    "name": "Docente Creado Por Admin",
    "email": "prueba.docente.1796749880073@unihelp.edu",
    "role": "DOCENTE",
    "area": null,
    "active": true,
    "createdAt": "2026-12-08T17:11:20.356Z",
    "updatedAt": "2026-12-08T17:11:20.356Z"
  }
}
```

### 4.4 Login del alumno del seed y payload del JWT

```http
POST /api/auth/login

{ "email": "alumno@unihelp.edu", "password": "Admin123!" }

HTTP/1.1 200 OK
{ "token": "eyJhbGciOiJIUzI1NiIsInR5c...(truncado)", "user": { "id": 5, "name": "Alumno Prueba", "email": "alumno@unihelp.edu", "role": "ALUMNO", "area": null, "active": true } }
```

Payload decodificado (`{ id, email, role }` + `iat`/`exp`):

```json
{
  "id": 5,
  "email": "alumno@unihelp.edu",
  "role": "ALUMNO",
  "iat": 1796749880,
  "exp": 1796778680
}
```

La diferencia `exp - iat = 28800 s` confirma la expiración de **8 horas** (`JWT_EXPIRES_IN="8h"`).

### 4.5 Perfil con token válido

```http
GET /api/auth/me
Authorization: Bearer <token alumno>

HTTP/1.1 200 OK
{
  "user": {
    "id": 5,
    "name": "Alumno Prueba",
    "email": "alumno@unihelp.edu",
    "role": "ALUMNO",
    "area": null,
    "active": true,
    "createdAt": "2026-12-08T17:01:54.201Z",
    "updatedAt": "2026-12-08T17:01:54.201Z"
  }
}
```

### 4.6 Perfil sin token

```http
GET /api/auth/me

HTTP/1.1 401 Unauthorized
{ "error": "Token no proporcionado" }
```

### 4.7 Perfil con token inválido

```http
GET /api/auth/me
Authorization: Bearer esto.no.es.un.jwt

HTTP/1.1 401 Unauthorized
{ "error": "Token inválido o expirado" }
```

### 4.8 Login con contraseña incorrecta

```http
POST /api/auth/login

{ "email": "alumno@unihelp.edu", "password": "Incorrecta123!" }

HTTP/1.1 401 Unauthorized
{ "error": "Credenciales inválidas" }
```

### 4.9 Login de usuario inexistente

```http
POST /api/auth/login

{ "email": "nadie@unihelp.edu", "password": "Admin123!" }

HTTP/1.1 401 Unauthorized
{ "error": "Credenciales inválidas" }
```

### 4.10 Registro con correo duplicado

```http
POST /api/auth/register

{ "name": "Duplicado", "email": "alumno@unihelp.edu", "password": "Prueba123!" }

HTTP/1.1 409 Conflict
{ "error": "El correo ya está registrado" }
```

### 4.11 Registro con datos incompletos

```http
POST /api/auth/register

{ "email": "sin.datos@unihelp.edu" }

HTTP/1.1 400 Bad Request
{ "error": "El nombre es obligatorio. La contraseña es obligatoria" }
```

### 4.12 Login de usuario con `active: false`

```http
POST /api/auth/login

{ "email": "prueba.inactivo.<ts>@unihelp.edu", "password": "Inactivo123!" }

HTTP/1.1 403 Forbidden
{ "error": "El usuario está inactivo. Contacte al administrador" }
```

### 4.13 RBAC con `roleMiddleware('ADMINISTRADOR')` (T17)

Ruta de prueba montada en una app Express temporal (puerto 3101) con `authMiddleware` + `roleMiddleware('ADMINISTRADOR')`:

| Token usado | Resultado |
|-------------|-----------|
| ALUMNO | `403 { "error": "Acceso denegado: su rol no tiene permisos para esta acción", "rolesPermitidos": ["ADMINISTRADOR"] }` |
| ADMINISTRADOR | `200 { "message": "Acceso permitido como ADMINISTRADOR", "user": {...} }` |
| Sin token | `401 { "error": "Token no proporcionado" }` |

---

## 5. RESUMEN DE LA EJECUCIÓN

| # | Petición | Esperado | Obtenido | Resultado |
|---|----------|----------|----------|-----------|
| 1 | Registro público (rol ADMINISTRADOR pedido) | 201 + rol ALUMNO | 201 + ALUMNO | PASS |
| 2 | Registro: respuesta sin `password` | `undefined` | `undefined` | PASS |
| 3 | Login admin | 200 + token | 200 + token | PASS |
| 4 | Login: respuesta sin `password` | `undefined` | `undefined` | PASS |
| 5 | Registro con token admin, rol DOCENTE | 201 + DOCENTE | 201 + DOCENTE | PASS |
| 6 | Login alumno | 200 + token | 200 + token | PASS |
| 7 | Payload JWT `{ id, email, role }` | id/email/role | id/email/role | PASS |
| 8 | `GET /me` con token válido | 200 | 200 | PASS |
| 9 | `GET /me` sin token | 401 | 401 | PASS |
| 10 | `GET /me` con token inválido | 401 | 401 | PASS |
| 11 | Login contraseña incorrecta | 401 | 401 | PASS |
| 12 | Login usuario inexistente | 401 | 401 | PASS |
| 13 | Registro correo duplicado | 409 | 409 | PASS |
| 14 | Registro datos incompletos | 400 | 400 | PASS |
| 15 | Login usuario inactivo | 403 | 403 | PASS |
| 16 | RBAC token ALUMNO en ruta admin | 403 | 403 | PASS |
| 17 | RBAC token ADMINISTRADOR | 200 | 200 | PASS |
| 18 | RBAC sin token | 401 | 401 | PASS |

**Resultado:** 18 comprobaciones en PASS, 0 fallos (`TEST_EXIT=0`).

### Log del servidor durante la prueba

```text
UniHelp API escuchando en http://localhost:3000
GET /api/health 200 2.161 ms - 39
POST /api/auth/register 201 103.631 ms - 257
POST /api/auth/login 200 61.000 ms - 411
POST /api/auth/register 201 65.433 ms - 268
POST /api/auth/login 200 59.908 ms - 397
GET /api/auth/me 200 2.031 ms - 189
GET /api/auth/me 401 0.161 ms - 34
GET /api/auth/me 401 0.285 ms - 38
POST /api/auth/login 401 56.998 ms - 35
POST /api/auth/login 401 2.173 ms - 35
POST /api/auth/register 409 1.424 ms - 41
POST /api/auth/register 400 0.990 ms - 67
POST /api/auth/login 403 57.351 ms - 64
```

---

## 6. REGLAS DE NEGOCIO Y SEGURIDAD APLICADAS

- Contraseñas siempre cifradas con bcrypt (10 rondas); nunca se devuelven en las respuestas (`select` explícito y `toPublicUser`).
- Correo normalizado a minúsculas y validado con expresión regular; unicidad reforzada por el índice `@unique` de MySQL (P2002 → 409).
- El rol enviado por un cliente anónimo se ignora: todo registro público queda como `ALUMNO`.
- Solo un `ADMINISTRADOR` autenticado puede crear usuarios con otro rol (token opcional en `register`).
- `area` es obligatoria cuando el rol es `COORDINADOR` (matriz de actores).
- JWT firmado con `JWT_SECRET` y expiración `8h`, con payload mínimo `{ id, email, role }`.
- Usuario inactivo no puede iniciar sesión (403) ni acceder a su perfil con un token previo.
- Claim inválido o expirado → 401; rol no permitido → 403.

---

## 7. ARCHIVOS CREADOS / MODIFICADOS

| Archivo | Acción |
|---------|--------|
| `backend/src/index.js` | Creado — servidor Express, `/api/health`, `/api/auth`, manejo de errores |
| `backend/src/server.js` | Modificado — alias que delega en `src/index.js` |
| `backend/src/config/prisma.js` | Creado — cliente Prisma compartido |
| `backend/src/utils/jwt.js` | Creado — `signToken` / `verifyToken` |
| `backend/src/services/auth.service.js` | Creado — registro, login, perfil |
| `backend/src/controllers/auth.controller.js` | Creado — capa HTTP |
| `backend/src/middlewares/auth.middleware.js` | Creado — `authMiddleware`, `optionalAuth` |
| `backend/src/middlewares/role.middleware.js` | Creado — `roleMiddleware(...allowedRoles)` |
| `backend/src/routes/auth.routes.js` | Creado — rutas `/register`, `/login`, `/me` |
| `backend/package.json` | Modificado — scripts `dev`/`start` apuntan a `src/index.js` |
| `backend/.env`, `backend/.env.example` | Añadido `JWT_EXPIRES_IN="8h"` |
| `evidencias/informe_fase3_auth.md` | Creado — este informe |

También se eliminaron los 17 archivos temporales del intento con MongoDB (commit `chore: limpiar archivos temporales de depuracion MongoDB`).

---

## 8. OBSERVACIONES

- Los usuarios de prueba creados durante la verificación (`prueba.*@unihelp.edu`) se eliminaron al finalizar el script, por lo que la base conserva solo los 5 usuarios del seed.
- En el entorno de terminal usado para la prueba, la variable `PORT` venía predefinida en `0` y `dotenv` no sobreescribe variables existentes; el servidor se lanzó con `PORT=3000` explícito. En una consola normal, `npm run dev` toma `PORT=3000` del `.env` sin necesidad de nada adicional.
- `backend/src/server.js` se mantiene como alias para no romper comandos anteriores; el entrypoint oficial es `src/index.js`.

---

## 9. PRÓXIMOS PASOS (PENDIENTE DE CONFIRMACIÓN)

**Fase 4 — Módulo de Incidencias (T19–T24):** listado filtrado por rol, creación con ubicación obligatoria, detalle con historial, edición/cancelación solo en estado `PENDIENTE`, y filtros por categoría/prioridad/estado.

> No se avanzará a la Fase 4 sin confirmación del responsable del proyecto.
