# INFORME DE EJECUCIÓN — FASE 6: SEGUIMIENTO E HISTORIAL (T29–T32)

**Proyecto:** UniHelp — Sistema Centralizado de Reportes e Incidencias  
**Fase:** 6 — Módulo de Seguimiento e Historial (T29–T32)  
**Rama:** `develop`  
**Fecha:** 08/12/2026  
**Base de datos:** MySQL local (`unihelp`)  
**Estado:** Completada ✅ — 39 comprobaciones en PASS, 0 fallos

---

## 1. RESUMEN DE TAREAS

| ID | Tarea | Estado |
|----|-------|--------|
| T29 | Máquina de estados formal centralizada (`src/utils/stateMachine.js`) | ✅ |
| T30 | `POST /api/incidences/:id/comments` (seguimiento sin cambio de estado) | ✅ |
| T31 | `GET /api/incidences/:id/history` + inmutabilidad estricta | ✅ |
| T32 | Pruebas reales, informe y commit | ✅ |

---

## 2. MÁQUINA DE ESTADOS (T29)

Nuevo módulo `backend/src/utils/stateMachine.js`:

```js
const STATUSES = ['PENDIENTE', 'ASIGNADA', 'EN_PROCESO', 'RESUELTA', 'CANCELADA'];

const TRANSITIONS = {
  PENDIENTE:  ['ASIGNADA', 'CANCELADA'],
  ASIGNADA:   ['EN_PROCESO', 'CANCELADA'],
  EN_PROCESO: ['RESUELTA', 'CANCELADA'],
  RESUELTA:   [],
  CANCELADA:  [],
};

const TRANSITION_ROLES = {
  'PENDIENTE->ASIGNADA':  ['COORDINADOR', 'ADMINISTRADOR'],
  'PENDIENTE->CANCELADA': ['ALUMNO', 'DOCENTE', 'COORDINADOR', 'ADMINISTRADOR'],
  'ASIGNADA->EN_PROCESO': ['SOPORTE', 'COORDINADOR', 'ADMINISTRADOR'],
  'ASIGNADA->CANCELADA':  ['SOPORTE', 'COORDINADOR', 'ADMINISTRADOR'],
  'EN_PROCESO->RESUELTA': ['SOPORTE', 'COORDINADOR', 'ADMINISTRADOR'],
  'EN_PROCESO->CANCELADA':['SOPORTE', 'COORDINADOR', 'ADMINISTRADOR'],
};

const COMMENT_REQUIRED_FOR = ['RESUELTA', 'CANCELADA'];
```

API del módulo:

| Función | Uso |
|---------|-----|
| `canTransition(from, to)` | ¿La transición existe en el flujo? |
| `isRoleAllowed(from, to, role)` | ¿El rol puede ejecutar esa transición? |
| `requiresComment(status)` | ¿El estado destino exige comentario? |
| `assertStatusChange({ from, to, role, comment })` | Valida todo y lanza 400/403 con el mensaje correspondiente |

Reglas:
- `from === to` → **400** `La incidencia ya se encuentra en estado X`.
- Transición fuera del flujo → **400** `Transición no permitida: X → Y`.
- Rol no autorizado → **403** `Su rol no puede realizar la transición X → Y`.
- Destino `RESUELTA` o `CANCELADA` sin comentario → **400** `Debe registrar un comentario al pasar la incidencia a X`.
- **Excepción controlada:** `ADMINISTRADOR` omite las validaciones de flujo y de rol (puede forzar cualquier transición), pero sigue obligado a comentar al resolver o cancelar.

`incidence.service.js` dejó de tener su tabla de transiciones local y ahora consume `assertStatusChange`. La validación de propiedad/asignación sigue en el servicio (dueño para ALUMNO/DOCENTE, técnico asignado para SOPORTE). `assignment.service.js` también importa `STATUSES` desde el módulo central.

---

## 3. ENDPOINTS NUEVOS

| Método | Ruta | Protección | Descripción |
|--------|------|-----------|-------------|
| POST | `/api/incidences/:id/comments` | `authMiddleware` | Nota de seguimiento con `previousStatus === newStatus === status actual` (201) |
| GET | `/api/incidences/:id/history` | `authMiddleware` | Línea de tiempo cronológica ascendente con actor (`id`, `name`, `role`) |

### Autorización de comentarios (T30)

| Actor | Condición |
|-------|-----------|
| ALUMNO / DOCENTE | `reporterId === req.user.id` |
| SOPORTE | `assigneeId === req.user.id` |
| COORDINADOR / ADMINISTRADOR | Cualquier incidencia |
| Otro caso | **403** por visibilidad o autoría |
| Incidencia `RESUELTA` o `CANCELADA` | **400** |
| `comment` vacío o ausente | **400** |

### Inmutabilidad (T31)

No existe ninguna ruta `PUT`, `PATCH` ni `DELETE` sobre `IncidenceHistory`. Los intentos caen en el manejador de rutas no encontradas (`404 { "error": "Ruta no encontrada" }`) y el historial permanece intacto. Las entradas solo se crean desde: creación de incidencia, asignación, autoasignación, cambio de estado y comentario operativo.

---

## 4. PRUEBAS REALES

Servidor levantado con `PORT=3000 node src/index.js`; 5 incidencias de prueba creadas y eliminadas al final.

### 4.1 Transiciones válidas e inválidas

```http
PATCH /api/incidences/9/status   (COORDINADOR)
{ "status": "RESUELTA", "comment": "Intento de salto directo Pendiente -> Resuelta" }

HTTP/1.1 400 Bad Request
{ "error": "Transición no permitida: PENDIENTE → RESUELTA" }
```

```http
PATCH /api/incidences/9/status   (ALUMNO dueño)
{ "status": "CANCELADA", "comment": "El mantenimiento ya tenía registrada la puerta" }

HTTP/1.1 200 OK
{ "message": "Estado actualizado a CANCELADA", "incidence": { "id": 9, "status": "CANCELADA", "...": "..." } }
```

```http
PATCH /api/incidences/8/status   (SOPORTE asignado)
{ "status": "EN_PROCESO", "comment": "Revisando el cable de video" }      → HTTP 200

PATCH /api/incidences/8/status   (SOPORTE asignado)
{ "status": "RESUELTA", "comment": "Se cambió el cable de video; monitor estable" } → HTTP 200
```

```http
PATCH /api/incidences/8/status   (COORDINADOR)
{ "status": "EN_PROCESO", "comment": "Intento de retroceso por coordinador" }

HTTP/1.1 400 Bad Request
{ "error": "Transición no permitida: RESUELTA → EN_PROCESO" }
```

```http
PATCH /api/incidences/8/status   (ADMINISTRADOR, excepción controlada)
{ "status": "EN_PROCESO", "comment": "Reapertura controlada por el administrador" }

HTTP/1.1 200 OK
{ "message": "Estado actualizado a EN_PROCESO", "incidence": { "id": 8, "status": "EN_PROCESO", "...": "..." } }
```

```http
PATCH /api/incidences/12/status  (SOPORTE, incidencia EN_PROCESO)
{ "status": "RESUELTA", "comment": "   " }

HTTP/1.1 400 Bad Request
{ "error": "Debe registrar un comentario al pasar la incidencia a RESUELTA" }
```

### 4.2 Comentarios operativos (T30)

```http
POST /api/incidences/11/comments
Authorization: Bearer <token SOPORTE asignado>

{ "comment": "Se revisó la silla y se solicitó el repuesto al almacén" }

HTTP/1.1 201 Created
{
  "message": "Comentario registrado correctamente",
  "entry": {
    "id": 26,
    "incidenceId": 11,
    "userId": 3,
    "previousStatus": "ASIGNADA",
    "newStatus": "ASIGNADA",
    "comment": "Se revisó la silla y se solicitó el repuesto al almacén",
    "createdAt": "2026-12-08T17:26:19.935Z",
    "user": { "id": 3, "name": "Soporte Técnico", "role": "SOPORTE" }
  }
}
```

El estado no cambia: `previousStatus` y `newStatus` quedan ambos en `ASIGNADA`.

```http
POST /api/incidences/11/comments   (ALUMNO reporter)        → HTTP 201
POST /api/incidences/11/comments   (COORDINADOR)            → HTTP 201

POST /api/incidences/10/comments   (ALUMNO sobre incidencia de DOCENTE)
HTTP/1.1 403 Forbidden
{ "error": "No tiene permisos para comentar esta incidencia" }

POST /api/incidences/11/comments   { "comment": "   " }
HTTP/1.1 400 Bad Request
{ "error": "El comentario es obligatorio" }

POST /api/incidences/9/comments    (incidencia CANCELADA)
HTTP/1.1 400 Bad Request
{ "error": "No se pueden agregar comentarios a una incidencia resuelta o cancelada" }
```

### 4.3 Historial cronológico (T31)

```http
GET /api/incidences/11/history
Authorization: Bearer <token ALUMNO dueño>

HTTP/1.1 200 OK
{
  "total": 5,
  "histories": [
    { "previousStatus": null,        "newStatus": "PENDIENTE", "comment": "Incidencia registrada con estado inicial PENDIENTE",              "user": { "id": 5, "name": "Alumno Prueba", "role": "ALUMNO" } },
    { "previousStatus": "PENDIENTE", "newStatus": "ASIGNADA",  "comment": "Asignada al técnico Soporte Técnico (soporte@unihelp.edu)",         "user": { "id": 2, "name": "Coordinador Académico", "role": "COORDINADOR" } },
    { "previousStatus": "ASIGNADA",  "newStatus": "ASIGNADA",  "comment": "Se revisó la silla y se solicitó el repuesto al almacén",            "user": { "id": 3, "name": "Soporte Técnico", "role": "SOPORTE" } },
    { "previousStatus": "ASIGNADA",  "newStatus": "ASIGNADA",  "comment": "Gracias, avisaré si la silla sigue igual",                          "user": { "id": 5, "name": "Alumno Prueba", "role": "ALUMNO" } },
    { "previousStatus": "ASIGNADA",  "newStatus": "ASIGNADA",  "comment": "Se prioriza la reposición del mobiliario esta semana",              "user": { "id": 2, "name": "Coordinador Académico", "role": "COORDINADOR" } }
  ]
}
```

- Orden ascendente por `createdAt` verificado.
- El actor se devuelve con `id`, `name` y `role` (sin email ni password).
- Los comentarios conservan `previousStatus === newStatus`.

```http
GET /api/incidences/11/history   (DOCENTE ajeno)          → HTTP 403 { "error": "No tiene permisos para ver el historial de esta incidencia" }
GET /api/incidences/999999/history (ADMIN)                 → HTTP 404 { "error": "Incidencia no encontrada" }
```

Historial de la incidencia con reapertura administrativa (`PENDIENTE → ASIGNADA → EN_PROCESO → RESUELTA → EN_PROCESO`), lo que demuestra que la excepción también queda auditada.

### 4.4 Inmutabilidad estricta

```http
PUT    /api/incidences/11/history     (ADMIN) → HTTP 404 { "error": "Ruta no encontrada" }
PATCH  /api/incidences/11/history     (ADMIN) → HTTP 404 { "error": "Ruta no encontrada" }
DELETE /api/incidences/11/history/1   (ADMIN) → HTTP 404 { "error": "Ruta no encontrada" }
```

Tras los tres intentos, `GET /api/incidences/11/history` siguió devolviendo `total: 5`, es decir, ninguna entrada fue alterada ni eliminada.

---

## 5. RESUMEN DE COMPROBACIONES

| Área | Comprobaciones | Resultado |
|------|----------------|-----------|
| Creación y asignación de incidencias base | 8 | PASS |
| Máquina de estados: transición inválida, cancelación válida, EN_PROCESO, RESUELTA, retroceso bloqueado, excepción admin | 6 | PASS |
| Comentario obligatorio al resolver (mensaje exacto) | 2 | PASS |
| Comentarios: técnico 201, reporter 201, coordinador 201, ajeno 403, vacío 400, cerrada 400 | 8 | PASS |
| Historial: 200, 5 entradas, orden asc, estados sin cambio, actor id/name/role, fechas ascendentes | 6 | PASS |
| Historial: ajeno 403, inexistente 404 | 2 | PASS |
| Inmutabilidad: PUT 404, PATCH 404, DELETE 404, historial intacto | 4 | PASS |
| Secuencia con reapertura por ADMIN | 1 | PASS |

**Total:** 39 comprobaciones en PASS, `0` fallos (`TEST_EXIT=0`).

### Log del servidor (extracto)

```text
PATCH /api/incidences/9/status 400 4.389 ms - 60
PATCH /api/incidences/8/status 200 8.346 ms - 858
PATCH /api/incidences/8/status 400 2.256 ms - 61
PATCH /api/incidences/8/status 200 15.609 ms - 858
PATCH /api/incidences/12/status 400 2.275 ms - 59
POST /api/incidences/11/comments 201 8.357 ms - 315
POST /api/incidences/10/comments 403 3.454 ms - 59
POST /api/incidences/11/comments 400 2.651 ms - 40
GET /api/incidences/11/history 200 3.825 ms - 1294
GET /api/incidences/999999/history 404 1.313 ms - 36
PUT /api/incidences/11/history 404 1.033 ms - 30
PATCH /api/incidences/11/history 404 0.517 ms - 30
DELETE /api/incidences/11/history/1 404 0.714 ms - 30
```

---

## 6. LIMPIEZA Y ESTADO FINAL

Se eliminaron las 5 incidencias de prueba y todas sus entradas de historial.

```text
=== Estado final de la base de datos ===
{ usuarios: 5, categorias: 5, incidencias: 0, historial: 0 }
```

La base conserva únicamente los 5 usuarios y 5 categorías del seed. Los ids mostrados en el informe corresponden a la ejecución registrada (el contador autoincremental continúa desde pruebas anteriores).

---

## 7. ARCHIVOS CREADOS / MODIFICADOS

| Archivo | Acción |
|---------|--------|
| `backend/src/utils/stateMachine.js` | Creado — transiciones, roles por transición, comentario obligatorio y excepción admin |
| `backend/src/services/incidence.service.js` | Modificado — usa `assertStatusChange`; nuevos `addComment` y `getHistory` |
| `backend/src/services/assignment.service.js` | Modificado — `STATUSES` desde la máquina de estados |
| `backend/src/controllers/incidence.controller.js` | Modificado — handlers `addComment` y `history` |
| `backend/src/routes/incidence.routes.js` | Modificado — `POST /:id/comments` y `GET /:id/history` |
| `evidencias/informe_fase6_historial.md` | Creado — este informe |

---

## 8. PRÓXIMOS PASOS (PENDIENTE DE CONFIRMACIÓN)

Según `PLAN_DESARROLLO.md` el backend funcional queda completo con T29–T32. La **Fase 7 (T33–T39)** corresponde al desarrollo del frontend en React: rutas por rol, login/registro, formulario de incidencias con ubicación obligatoria, listado/detalle, panel de indicadores, asignaciones y administración.

> No se avanzará a la Fase 7 sin confirmación del responsable del proyecto.
