# INFORME DE EJECUCIÓN — FASE 4: INCIDENCIAS, CATÁLOGOS Y FLUJO DE ESTADOS (T19–T24)

**Proyecto:** UniHelp — Sistema Centralizado de Reportes e Incidencias  
**Fase:** 4 — Módulo de Incidencias (T19–T24)  
**Rama:** `develop`  
**Fecha:** 08/12/2026  
**Base de datos:** MySQL local (`unihelp`)  
**Estado:** Completada ✅ — todas las comprobaciones en PASS, 0 fallos

---

## 1. RESUMEN DE TAREAS

| ID | Tarea | Estado |
|----|-------|--------|
| T19 | Catálogos: `GET /api/categories` y `GET /api/users/support` | ✅ |
| T20 | `POST /api/incidences` (ubicación obligatoria, historial inicial) | ✅ |
| T20 | `GET /api/incidences` con visibilidad por rol y filtros | ✅ |
| T21 | Detalle con historial y control de acceso | ✅ |
| T22 | `GET /api/incidences/:id` con historial cronológico e inmutable | ✅ |
| T23 | `PATCH /api/incidences/:id/assign` transaccional | ✅ |
| T24 | `PATCH /api/incidences/:id/status` con permisos y transacciones | ✅ |

---

## 2. ENDPOINTS IMPLEMENTADOS

| Método | Ruta | Protección | Descripción |
|--------|------|-----------|-------------|
| GET | `/api/categories` | `authMiddleware` | Categorías activas ordenadas por nombre |
| GET | `/api/users/support` | `authMiddleware` + `roleMiddleware('COORDINADOR','ADMINISTRADOR')` | Técnicos activos con rol `SOPORTE` (`id`, `name`, `email`) |
| POST | `/api/incidences` | `authMiddleware` (cualquier rol) | Crea incidencia en `PENDIENTE` + entrada inicial de historial |
| GET | `/api/incidences` | `authMiddleware` | Listado filtrado por rol (`status`, `priority`, `categoryId`, `search`) |
| GET | `/api/incidences/:id` | `authMiddleware` | Detalle + `histories` ordenado cronológicamente |
| PATCH | `/api/incidences/:id/assign` | `authMiddleware` + `roleMiddleware('COORDINADOR','ADMINISTRADOR')` | Asigna técnico `SOPORTE` activo y registra historial en transacción |
| PATCH | `/api/incidences/:id/status` | `authMiddleware` | Cambia estado con permisos por rol y transacción |

---

## 3. REGLAS DE VISIBILIDAD (matriz_actores.md)

| Rol | Listado `GET /api/incidences` | Detalle `GET /api/incidences/:id` |
|-----|-------------------------------|------------------------------------|
| ALUMNO / DOCENTE | Solo `reporterId === req.user.id` | Solo propias, si no → **403** |
| SOPORTE | `assigneeId === req.user.id` **o** estado `PENDIENTE` | Asignadas a él o pendientes; si no → **403** |
| COORDINADOR / ADMINISTRADOR | Todas | Todas |

Los `include` de `category`, `reporter` y `assignee` usan una lista blanca de campos (`PUBLIC_USER_SELECT`), por lo que `password` nunca se devuelve.

---

## 4. FLUJO DE ESTADOS Y PERMISOS

Transiciones permitidas (validada en `PATCH /status`):

```text
PENDIENTE  → ASIGNADA | CANCELADA
ASIGNADA   → EN_PROCESO | CANCELADA
EN_PROCESO → RESUELTA | CANCELADA
RESUELTA   → (final)
CANCELADA  → (final)
```

| Rol | Regla aplicada |
|-----|----------------|
| ALUMNO / DOCENTE | Solo sus propias incidencias y solo si siguen en `PENDIENTE`; el único estado destino permitido es `CANCELADA` |
| SOPORTE | Solo incidencias con `assigneeId === req.user.id`; destinos `EN_PROCESO`, `RESUELTA`, `CANCELADA` |
| COORDINADOR | Cualquier incidencia, respetando el flujo de transiciones |
| ADMINISTRADOR | Cualquier incidencia y puede forzar transiciones (excepción del plan) |

`comment` es **obligatorio** al pasar a `RESUELTA` o `CANCELADA`. Cada movimiento (creación, asignación, cambio de estado) crea una fila en `IncidenceHistory` dentro de `prisma.$transaction`, junto con la actualización de la incidencia.

---

## 5. PRUEBAS REALES

Servidor levantado con `PORT=3000 node src/index.js` y pruebas ejecutadas con `fetch` de Node.js contra `http://127.0.0.1:3000`.

### 5.1 Catálogo de categorías

```http
GET /api/categories
Authorization: Bearer <token ALUMNO>

HTTP/1.1 200 OK
{
  "total": 5,
  "categories": [
    { "id": 1, "name": "Equipos de cómputo", "description": "Computadoras, laptops, impresoras, escáneres, etc.", "active": true },
    { "id": 5, "name": "Infraestructura", "description": "Iluminación, aires acondicionados, puertas, baños, eléctrico, plomería.", "active": true },
    { "id": 2, "name": "Internet/Red", "description": "Conectividad a internet, Wi-Fi, cableado, routers.", "active": true },
    { "id": 4, "name": "Mobiliario", "description": "Sillas, mesas, pizarras, estanterías.", "active": true },
    { "id": 3, "name": "Proyectores/Audiovisual", "description": "Proyectores, pantallas, sistemas de sonido.", "active": true }
  ]
}
```

### 5.2 Técnicos de soporte

```http
GET /api/users/support
Authorization: Bearer <token COORDINADOR>

HTTP/1.1 200 OK
{ "total": 1, "users": [ { "id": 3, "name": "Soporte Técnico", "email": "soporte@unihelp.edu" } ] }

GET /api/users/support   (token ALUMNO)
HTTP/1.1 403 Forbidden
{ "error": "Acceso denegado: su rol no tiene permisos para esta acción", "rolesPermitidos": ["COORDINADOR", "ADMINISTRADOR"] }
```

### 5.3 Creación de incidencia (T20)

```http
POST /api/incidences
Authorization: Bearer <token ALUMNO>

{
  "title": "Proyector del aula A-101 no enciende",
  "description": "El proyector no muestra imagen al conectarlo por HDMI",
  "location": "Aula A-101",
  "categoryId": 3,
  "priority": "ALTA"
}

HTTP/1.1 201 Created
{
  "message": "Incidencia registrada correctamente",
  "incidence": {
    "id": 1,
    "title": "Proyector del aula A-101 no enciende",
    "description": "El proyector no muestra imagen al conectarlo por HDMI",
    "location": "Aula A-101",
    "priority": "ALTA",
    "status": "PENDIENTE",
    "categoryId": 3,
    "reporterId": 5,
    "assigneeId": null,
    "createdAt": "2026-12-08T17:17:00.226Z",
    "updatedAt": "2026-12-08T17:17:00.226Z",
    "category": { "id": 3, "name": "Proyectores/Audiovisual", "description": "Proyectores, pantallas, sistemas de sonido.", "active": true },
    "reporter": { "id": 5, "name": "Alumno Prueba", "email": "alumno@unihelp.edu", "role": "ALUMNO", "area": null, "active": true, "createdAt": "2026-12-08T17:01:54.201Z", "updatedAt": "2026-12-08T17:01:54.201Z" },
    "assignee": null
  }
}
```

Validaciones (todas rechazadas con 400):

| Caso | Respuesta |
|------|-----------|
| Sin `location` | `{ "error": "La ubicación (aula/laboratorio) es obligatoria" }` |
| `categoryId: 9999` | `{ "error": "La categoría no existe o está inactiva" }` |
| `priority: "URGENTE"` | `{ "error": "Prioridad inválida. Valores permitidos: BAJA, MEDIA, ALTA, CRITICA" }` |

Sin `priority` el valor por defecto es `MEDIA` (verificado creando la incidencia del docente).

### 5.4 Listado con visibilidad por rol (T20)

Se crearon 4 incidencias: A (alumno, ALTA), B (docente, MEDIA por defecto), C (alumno, CRITICA), D (soporte, BAJA).

```http
GET /api/incidences   (ALUMNO)     → HTTP 200  { "total": 2, "incidences": [3, 1] }
GET /api/incidences   (DOCENTE)    → HTTP 200  { "total": 1, "incidences": [2] }
GET /api/incidences   (SOPORTE)    → HTTP 200  { "total": 4, "incidences": [4, 3, 2, 1] }   # todas estaban PENDIENTE
GET /api/incidences   (COORDINADOR)→ HTTP 200  { "total": 4 }
GET /api/incidences   (ADMIN)      → HTTP 200  { "total": 4 }
```

Filtros (token ADMINISTRADOR):

| Consulta | Resultado |
|----------|-----------|
| `?status=PENDIENTE&priority=ALTA` | 1 incidencia (id 1) |
| `?categoryId=4` | 1 incidencia (id 2, Mobiliario) |
| `?search=biblioteca` | 1 incidencia (id 3, coincide con título y ubicación) |
| `?status=VOLANDO` | `400 { "error": "Estado inválido. Valores permitidos: PENDIENTE, ASIGNADA, EN_PROCESO, RESUELTA, CANCELADA" }` |

### 5.5 Detalle con historial (T21–T22)

```http
GET /api/incidences/1
Authorization: Bearer <token ALUMNO>

HTTP/1.1 200 OK
{
  "incidence": {
    "id": 1,
    "status": "PENDIENTE",
    "...": "...",
    "histories": [
      {
        "id": 1,
        "incidenceId": 1,
        "userId": 5,
        "previousStatus": null,
        "newStatus": "PENDIENTE",
        "comment": "Incidencia registrada con estado inicial PENDIENTE",
        "createdAt": "2026-12-08T17:17:00.231Z",
        "user": { "id": 5, "name": "Alumno Prueba", "email": "alumno@unihelp.edu", "role": "ALUMNO", "area": null, "active": true }
      }
    ]
  }
}
```

```http
GET /api/incidences/1   (DOCENTE, incidencia ajena) → HTTP 403 { "error": "No tiene permisos para ver esta incidencia" }
GET /api/incidences/3   (SOPORTE, pendiente)        → HTTP 200 { "id": 3, "status": "PENDIENTE" }
GET /api/incidences/999999 (ADMIN)                   → HTTP 404 { "error": "Incidencia no encontrada" }
```

### 5.6 Asignación de técnico (T23)

```http
PATCH /api/incidences/1/assign
Authorization: Bearer <token COORDINADOR>

{ "assigneeId": 3 }

HTTP/1.1 200 OK
{
  "message": "Incidencia asignada correctamente",
  "incidence": {
    "id": 1,
    "status": "ASIGNADA",
    "assigneeId": 3,
    "assignee": { "id": 3, "name": "Soporte Técnico", "email": "soporte@unihelp.edu", "role": "SOPORTE", "active": true }
  }
}
```

| Caso | Respuesta |
|------|-----------|
| `assigneeId` de un ALUMNO | `400 { "error": "El técnico asignado debe ser un usuario con rol SOPORTE" }` |
| PATCH con token ALUMNO | `403 { "error": "Acceso denegado: su rol no tiene permisos para esta acción", "rolesPermitidos": ["COORDINADOR","ADMINISTRADOR"] }` |

### 5.7 Cambio de estado (T24)

```http
PATCH /api/incidences/1/status
Authorization: Bearer <token SOPORTE>

{ "status": "EN_PROCESO", "comment": "Revisando el cable HDMI y la lámpara del proyector" }

HTTP/1.1 200 OK
{ "message": "Estado actualizado a EN_PROCESO", "incidence": { "id": 1, "status": "EN_PROCESO", "assignee": { "email": "soporte@unihelp.edu" }, "...": "..." } }
```

```http
PATCH /api/incidences/1/status   { "status": "RESUELTA" }   (sin comment)
HTTP/1.1 400 Bad Request
{ "error": "Debe registrar un comentario al pasar la incidencia a RESUELTA" }

PATCH /api/incidences/1/status
{ "status": "RESUELTA", "comment": "Se reemplazó el cable HDMI y la lámpara; proyector operativo" }
HTTP/1.1 200 OK
{ "message": "Estado actualizado a RESUELTA", "incidence": { "id": 1, "status": "RESUELTA" } }
```

Bloqueos verificados:

| Caso | Respuesta |
|------|-----------|
| ALUMNO cancela incidencia **ajena** | `403 { "error": "Solo puede gestionar sus propias incidencias" }` |
| ALUMNO cancela la **propia** en `PENDIENTE` | `200 { "message": "Estado actualizado a CANCELADA", ... }` |
| COORDINADOR intenta `RESUELTA → EN_PROCESO` | `400 { "error": "Transición no permitida: RESUELTA → EN_PROCESO" }` |

### 5.8 Historial final de la incidencia 1 (inmutable, orden cronológico)

```json
{
  "id": 1,
  "status": "RESUELTA",
  "histories": [
    { "previousStatus": null,          "newStatus": "PENDIENTE",  "comment": "Incidencia registrada con estado inicial PENDIENTE",              "user": "alumno@unihelp.edu" },
    { "previousStatus": "PENDIENTE",   "newStatus": "ASIGNADA",   "comment": "Asignada al técnico Soporte Técnico (soporte@unihelp.edu)",         "user": "coordinador@unihelp.edu" },
    { "previousStatus": "ASIGNADA",    "newStatus": "EN_PROCESO", "comment": "Revisando el cable HDMI y la lámpara del proyector",                  "user": "soporte@unihelp.edu" },
    { "previousStatus": "EN_PROCESO",  "newStatus": "RESUELTA",   "comment": "Se reemplazó el cable HDMI y la lámpara; proyector operativo",         "user": "soporte@unihelp.edu" }
  ]
}
```

---

## 6. RESUMEN DE COMPROBACIONES

| Área | Comprobaciones | Resultado |
|------|----------------|-----------|
| Catálogo de categorías (200, 5 activas, orden alfabético, sin password) | 4 | PASS |
| Técnicos de soporte (200, 1 técnico, campos mínimos, 403 a ALUMNO) | 5 | PASS |
| Creación de incidencias (4 roles, PENDIENTE, reporter, prioridad por defecto, 3 validaciones 400) | 12 | PASS |
| Visibilidad del listado por rol y filtros (5 roles + 4 filtros + 400) | 10 | PASS |
| Detalle e historial (200 propio, 1 entrada inicial, 403 ajeno, 200 soporte, 404) | 8 | PASS |
| Asignación (200, ASIGNADA, técnico inválido 400, ALUMNO 403) | 5 | PASS |
| Cambios de estado (EN_PROCESO, CANCELADA propia, 403 ajena, 400 sin comentario, RESUELTA, 400 retroceso) | 10 | PASS |
| Historial completo (4 entradas y secuencia de estados) | 2 | PASS |

**Total:** todas las comprobaciones en PASS, `0` fallos (`TEST_EXIT=0`).

### Log del servidor (extracto)

```text
GET /api/categories 200 6.186 ms - 612
GET /api/users/support 200 4.862 ms - 86
GET /api/users/support 403 1.133 ms - 121
POST /api/incidences 201 17.063 ms - 711
POST /api/incidences 400 1.621 ms - 59
GET /api/incidences 200 6.845 ms - 1328
GET /api/incidences?search=biblioteca 200 4.880 ms - 678
GET /api/incidences/1 200 5.649 ms - 1049
GET /api/incidences/1 403 3.686 ms - 54
GET /api/incidences/999999 404 2.804 ms - 36
PATCH /api/incidences/1/assign 200 17.875 ms - 886
PATCH /api/incidences/1/status 200 13.499 ms - 886
PATCH /api/incidences/1/status 400 2.362 ms - 74
PATCH /api/incidences/1/status 200 14.287 ms - 882
PATCH /api/incidences/1/status 400 2.770 ms - 61
```

---

## 7. LIMPIEZA Y ESTADO FINAL DE LA BASE

Al finalizar el script se eliminaron las 4 incidencias de prueba y sus entradas de historial. No se dejaron incidencias demo.

```text
=== Estado final de la base de datos ===
{ usuarios: 5, categorias: 5, incidencias: 0, historial: 0 }
```

La base `unihelp` conserva los 5 usuarios del seed (`admin`, `coordinador`, `soporte`, `docente`, `alumno`) y las 5 categorías iniciales.

---

## 8. ARCHIVOS CREADOS / MODIFICADOS

| Archivo | Acción |
|---------|--------|
| `backend/src/services/incidence.service.js` | Creado — creación, listado, detalle, asignación, estados, transacciones |
| `backend/src/controllers/incidence.controller.js` | Creado |
| `backend/src/routes/incidence.routes.js` | Creado |
| `backend/src/controllers/category.controller.js` | Creado |
| `backend/src/routes/category.routes.js` | Creado |
| `backend/src/controllers/user.controller.js` | Creado |
| `backend/src/routes/user.routes.js` | Creado |
| `backend/src/utils/httpError.js` | Creado — error HTTP reutilizable |
| `backend/src/utils/selects.js` | Creado — `PUBLIC_USER_SELECT` compartido |
| `backend/src/services/auth.service.js` | Modificado — usa los utilitarios compartidos |
| `backend/src/index.js` | Modificado — monta `/api/categories`, `/api/users`, `/api/incidences` |
| `evidencias/informe_fase4_incidencias.md` | Creado — este informe |

---

## 9. PRÓXIMOS PASOS (PENDIENTE DE CONFIRMACIÓN)

**Fase 5 — Módulo de Asignaciones (T25–T28):** autoasignación por parte del personal de soporte y consulta de sus incidencias asignadas (`GET /assignments/my-incidences`).

> No se avanzará a la Fase 5 sin confirmación del responsable del proyecto.
