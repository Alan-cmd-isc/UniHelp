# INFORME DE EJECUCIÓN — FASE 5: AUTOASIGNACIÓN, BANDEJA OPERATIVA Y MÉTRICAS (T25–T28)

**Proyecto:** UniHelp — Sistema Centralizado de Reportes e Incidencias  
**Fase:** 5 — Módulo de Asignaciones (T25–T28)  
**Rama:** `develop`  
**Fecha:** 08/12/2026  
**Base de datos:** MySQL local (`unihelp`)  
**Estado:** Completada ✅ — todas las comprobaciones en PASS, 0 fallos

---

## 1. RESUMEN DE TAREAS

| ID | Tarea | Estado |
|----|-------|--------|
| T25 | `PATCH /api/incidences/:id/self-assign` (solo `SOPORTE`) | ✅ |
| T26 | `GET /api/assignments/my-incidences` (bandeja operativa) | ✅ |
| T27 | `GET /api/incidences/stats` (métricas RBAC) | ✅ |
| T28 | Pruebas reales, informe y commit | ✅ |

---

## 2. ENDPOINTS IMPLEMENTADOS

| Método | Ruta | Protección | Descripción |
|--------|------|-----------|-------------|
| PATCH | `/api/incidences/:id/self-assign` | `authMiddleware` + `roleMiddleware('SOPORTE')` | El técnico toma una incidencia `PENDIENTE` sin asignar |
| GET | `/api/assignments/my-incidences` | `authMiddleware` + `roleMiddleware('SOPORTE','COORDINADOR','ADMINISTRADOR')` | Incidencias donde `assigneeId === req.user.id`, con filtro `status` |
| GET | `/api/incidences/stats` | `authMiddleware` | Métricas por rol según `matriz_actores.md` |

### Orden de rutas en `incidence.routes.js`

```js
router.post('/', create);
router.get('/', list);
router.get('/stats', stats);   // antes de /:id para evitar colisión
router.get('/:id', detail);
router.patch('/:id/assign', roleMiddleware('COORDINADOR', 'ADMINISTRADOR'), assign);
router.patch('/:id/self-assign', roleMiddleware('SOPORTE'), selfAssign);
router.patch('/:id/status', updateStatus);
```

---

## 3. REGLAS DE NEGOCIO

### 3.1 Autoasignación (T25)

- Requiere rol `SOPORTE` (ALUMNO, DOCENTE, COORDINADOR y ADMINISTRADOR reciben **403**).
- Incidencia inexistente → **404**.
- Solo si `status === 'PENDIENTE'` **y** `assigneeId === null`; en cualquier otro caso → **409** con mensaje claro.
- Dentro de `prisma.$transaction`:
  1. `updateMany` condicional (`status: 'PENDIENTE'`, `assigneeId: null`) para evitar que dos técnicos tomen la misma incidencia; si `count === 0` → 409 y rollback.
  2. `assigneeId = req.user.id` y `status = 'ASIGNADA'`.
  3. Entrada inmutable en `IncidenceHistory`: `previousStatus: 'PENDIENTE'`, `newStatus: 'ASIGNADA'`, `userId: req.user.id`, comentario `Autoasignación: el técnico <email> tomó la incidencia`.

### 3.2 Bandeja operativa (T26)

- Solo devuelve `assigneeId === req.user.id`; nunca incidencias de otros técnicos.
- Filtro opcional `?status=` validado contra el enum (valor inválido → 400).
- Orden: `priority DESC` (el enum de MySQL declara `BAJA → MEDIA → ALTA → CRITICA`, por lo que `DESC` deja críticas y altas primero) y luego `createdAt DESC`.
- Incluye `category`, `reporter` (sin `password`) y `historyCount` (conteo de entradas de historial).

### 3.3 Métricas por rol (T27)

| Rol | `scope` | Contenido |
|-----|---------|-----------|
| ALUMNO / DOCENTE | `own` | `totals.total` / `reportedByMe`, `byStatus`, `byPriority` de sus propias incidencias |
| SOPORTE | `assigned` | `assignedToMe`, `availablePending` (`PENDIENTE` sin asignar), `resolvedByMe`, `byStatus`, `byPriority` de lo asignado |
| COORDINADOR / ADMINISTRADOR | `global` | `totals.total`, `byStatus`, `byPriority`, `byCategory` (con las 5 categorías, incluidas las que están en 0) |

Todos los desgloses incluyen las 5 claves del enum aunque el conteo sea 0, para que el dashboard pueda dibujar series completas.

---

## 4. PRUEBAS REALES

Servidor levantado con `PORT=3000 node src/index.js`. Se creó un segundo técnico temporal (`soporte2.<ts>@unihelp.edu`) para probar la carrera de autoasignación y se eliminó al finalizar.

### 4.1 Bloqueos de `self-assign`

```http
PATCH /api/incidences/7/self-assign   (token ALUMNO)
HTTP/1.1 403 Forbidden
{ "error": "Acceso denegado: su rol no tiene permisos para esta acción", "rolesPermitidos": ["SOPORTE"] }

PATCH /api/incidences/7/self-assign   (token COORDINADOR)
HTTP/1.1 403 Forbidden
{ "error": "Acceso denegado: su rol no tiene permisos para esta acción", "rolesPermitidos": ["SOPORTE"] }

PATCH /api/incidences/999999/self-assign   (token SOPORTE)
HTTP/1.1 404 Not Found
{ "error": "Incidencia no encontrada" }
```

### 4.2 Autoasignación exitosa

```http
PATCH /api/incidences/5/self-assign
Authorization: Bearer <token SOPORTE>

HTTP/1.1 200 OK
{
  "message": "Incidencia autoasignada correctamente",
  "incidence": {
    "id": 5,
    "title": "Mouse sin funcionar en aula 201",
    "location": "Aula 201",
    "priority": "BAJA",
    "status": "ASIGNADA",
    "reporterId": 5,
    "assigneeId": 3,
    "category": { "id": 1, "name": "Equipos de cómputo", "active": true },
    "reporter": { "id": 5, "name": "Alumno Prueba", "email": "alumno@unihelp.edu", "role": "ALUMNO", "active": true },
    "assignee": { "id": 3, "name": "Soporte Técnico", "email": "soporte@unihelp.edu", "role": "SOPORTE", "active": true }
  }
}
```

### 4.3 Rechazo cuando la incidencia ya fue tomada

```http
PATCH /api/incidences/5/self-assign   (token del segundo SOPORTE)
HTTP/1.1 409 Conflict
{ "error": "La incidencia ya no está disponible: solo se pueden tomar incidencias en estado PENDIENTE y sin técnico asignado" }

PATCH /api/incidences/5/self-assign   (token del mismo SOPORTE, ya asignada)
HTTP/1.1 409 Conflict
{ "error": "La incidencia ya no está disponible: solo se pueden tomar incidencias en estado PENDIENTE y sin técnico asignado" }
```

### 4.4 Historial generado por la autoasignación

```json
{
  "histories": [
    { "previousStatus": null,        "newStatus": "PENDIENTE", "comment": "Incidencia registrada con estado inicial PENDIENTE", "user": "alumno@unihelp.edu" },
    { "previousStatus": "PENDIENTE", "newStatus": "ASIGNADA",  "comment": "Autoasignación: el técnico soporte@unihelp.edu tomó la incidencia", "user": "soporte@unihelp.edu" }
  ]
}
```

### 4.5 Bandeja operativa (T26)

```http
GET /api/assignments/my-incidences
Authorization: Bearer <token SOPORTE>

HTTP/1.1 200 OK
{
  "total": 2,
  "incidences": [
    { "id": 6, "priority": "CRITICA", "status": "ASIGNADA", "category": { "name": "Internet/Red" }, "reporter": { "email": "alumno@unihelp.edu" }, "historyCount": 2, "...": "..." },
    { "id": 5, "priority": "BAJA",    "status": "ASIGNADA", "category": { "name": "Equipos de cómputo" }, "reporter": { "email": "alumno@unihelp.edu" }, "historyCount": 2, "...": "..." }
  ]
}
```

Verificaciones asociadas:

| Consulta | Resultado |
|----------|-----------|
| Bandeja del SOPORTE | 2 incidencias, orden `[6 CRITICA, 5 BAJA]` |
| `?status=ASIGNADA` | 2 |
| `?status=RESUELTA` (antes de resolver) | 0 |
| Bandeja de un SOPORTE sin asignaciones | 0 |
| Bandeja con token ALUMNO | `403 { "rolesPermitidos": ["SOPORTE","COORDINADOR","ADMINISTRADOR"] }` |
| `reporter` en la respuesta | sin campo `password` |

Tras resolver la incidencia 6, `?status=RESUELTA` devolvió `{ "total": 1, "ids": [6] }`.

### 4.6 Métricas (T27)

**SOPORTE** (antes y después de resolver):

```json
{
  "metrics": {
    "role": "SOPORTE",
    "scope": "assigned",
    "totals": { "assignedToMe": 2, "availablePending": 1, "resolvedByMe": 0 },
    "byStatus": [ { "status": "PENDIENTE", "count": 0 }, { "status": "ASIGNADA", "count": 2 }, { "status": "EN_PROCESO", "count": 0 }, { "status": "RESUELTA", "count": 0 }, { "status": "CANCELADA", "count": 0 } ],
    "byPriority": [ { "priority": "BAJA", "count": 1 }, { "priority": "MEDIA", "count": 0 }, { "priority": "ALTA", "count": 0 }, { "priority": "CRITICA", "count": 1 } ]
  }
}
```

Después de resolver la incidencia 6: `resolvedByMe: 1`, `byStatus` con `RESUELTA: 1` y `ASIGNADA: 1`, y `availablePending` sigue en 1 (la tercera incidencia continúa pendiente sin asignar).

**ALUMNO** (solo sus 3 incidencias):

```json
{
  "metrics": {
    "role": "ALUMNO",
    "scope": "own",
    "totals": { "total": 3, "reportedByMe": 3 },
    "byStatus": [ { "status": "PENDIENTE", "count": 1 }, { "status": "ASIGNADA", "count": 1 }, { "status": "EN_PROCESO", "count": 0 }, { "status": "RESUELTA", "count": 1 }, { "status": "CANCELADA", "count": 0 } ],
    "byPriority": [ { "priority": "BAJA", "count": 1 }, { "priority": "MEDIA", "count": 1 }, { "priority": "ALTA", "count": 0 }, { "priority": "CRITICA", "count": 1 } ]
  }
}
```

Sin `byCategory` (no aplica a su alcance). **DOCENTE** sin incidencias: `{ "total": 0, "reportedByMe": 0 }`.

**COORDINADOR / ADMINISTRADOR** (global):

```json
{
  "metrics": {
    "role": "COORDINADOR",
    "scope": "global",
    "totals": { "total": 3 },
    "byStatus": [ { "status": "PENDIENTE", "count": 1 }, { "status": "ASIGNADA", "count": 1 }, { "status": "EN_PROCESO", "count": 0 }, { "status": "RESUELTA", "count": 1 }, { "status": "CANCELADA", "count": 0 } ],
    "byPriority": [ { "priority": "BAJA", "count": 1 }, { "priority": "MEDIA", "count": 1 }, { "priority": "ALTA", "count": 0 }, { "priority": "CRITICA", "count": 1 } ],
    "byCategory": [
      { "categoryId": 1, "name": "Equipos de cómputo", "count": 1 },
      { "categoryId": 5, "name": "Infraestructura", "count": 0 },
      { "categoryId": 2, "name": "Internet/Red", "count": 1 },
      { "categoryId": 4, "name": "Mobiliario", "count": 0 },
      { "categoryId": 3, "name": "Proyectores/Audiovisual", "count": 1 }
    ]
  }
}
```

La suma de `byCategory` es 3, igual al total global.

---

## 5. RESUMEN DE COMPROBACIONES

| Área | Comprobaciones | Resultado |
|------|----------------|-----------|
| Autoasignación: 403 ALUMNO, 403 COORDINADOR, 404 inexistente, 200 técnico, ASIGNADA, assignee correcto, 409 otro técnico, 409 repetida, segunda autoasignación 200 | 9 | PASS |
| Historial de autoasignación: entrada con comentario, `PENDIENTE → ASIGNADA`, usuario correcto | 2 | PASS |
| Bandeja: 200, solo asignadas (2), orden críticas primero, categoría, reporter, `historyCount`, sin password, filtros ASIGNADA/RESUELTA, 403 ALUMNO, técnico vacío | 11 | PASS |
| Métricas SOPORTE: assignedToMe, availablePending, resolvedByMe (antes y después), 5 claves de estado | 6 | PASS |
| Métricas ALUMNO: total propio, byStatus, ausencia de byCategory | 6 | PASS |
| Métricas DOCENTE: total 0 | 1 | PASS |
| Métricas COORDINADOR/ADMIN: total global, 5 categorías, suma correcta, prioridad CRITICA | 6 | PASS |

**Total:** todas las comprobaciones en PASS, `0` fallos (`TEST_EXIT=0`).

### Log del servidor (extracto)

```text
PATCH /api/incidences/7/self-assign 403 0.945 ms - 101
PATCH /api/incidences/999999/self-assign 404 2.697 ms - 36
PATCH /api/incidences/5/self-assign 200 11.607 ms - 854
PATCH /api/incidences/5/self-assign 409 1.505 ms - 126
PATCH /api/incidences/6/self-assign 200 9.299 ms - 869
GET /api/assignments/my-incidences 200 6.936 ms - 1263
GET /api/assignments/my-incidences?status=RESUELTA 200 2.826 ms - 652
GET /api/incidences/stats 200 5.021 ms - 431
GET /api/incidences/stats 200 2.351 ms - 667
```

---

## 6. LIMPIEZA Y ESTADO FINAL

Se eliminaron las 3 incidencias de prueba, sus entradas de historial y el usuario técnico temporal.

```text
=== Estado final de la base de datos ===
{ usuarios: 5, categorias: 5, incidencias: 0, historial: 0 }
```

No quedaron incidencias demo: la base conserva únicamente los 5 usuarios del seed y las 5 categorías iniciales.

> Nota: los ids de las incidencias de esta prueba fueron 5, 6 y 7 porque el contador autoincremental de MySQL continúa desde las pruebas de la Fase 4; los registros fueron eliminados, no los ids.

---

## 7. ARCHIVOS CREADOS / MODIFICADOS

| Archivo | Acción |
|---------|--------|
| `backend/src/services/incidence.service.js` | Modificado — `selfAssign` transaccional y `stats` por rol |
| `backend/src/controllers/incidence.controller.js` | Modificado — handlers `selfAssign` y `stats` |
| `backend/src/routes/incidence.routes.js` | Modificado — `/stats` antes de `/:id` y `/:id/self-assign` con RBAC |
| `backend/src/services/assignment.service.js` | Creado — bandeja operativa |
| `backend/src/controllers/assignment.controller.js` | Creado |
| `backend/src/routes/assignment.routes.js` | Creado |
| `backend/src/index.js` | Modificado — monta `/api/assignments` |
| `evidencias/informe_fase5_asignaciones.md` | Creado — este informe |

---

## 8. PRÓXIMOS PASOS (PENDIENTE DE CONFIRMACIÓN)

El plan original contempla como **Fase 6 — Seguimiento e Historial (T29–T32)**: máquina de estados formal, cierre obligatorio con comentario e inmutabilidad del historial. Parte de estas reglas ya quedó implementada en la Fase 4 (`ALLOWED_TRANSITIONS`, comentario obligatorio al resolver/cancelar, historial solo de escritura).

> No se avanzará a la siguiente fase sin confirmación del responsable del proyecto.
