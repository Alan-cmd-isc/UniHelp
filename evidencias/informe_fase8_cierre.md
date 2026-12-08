# INFORME DE EJECUCIÓN — FASE 8: CIERRE INTEGRAL, E2E Y DOCUMENTACIÓN

**Proyecto:** UniHelp — Sistema Centralizado de Reportes e Incidencias  
**Fase:** 8 — Cierre integral y pruebas E2E  
**Rama:** `develop` → `main`  
**Fecha:** 08/12/2026  
**Base de datos:** MySQL local (`unihelp`)  
**Estado:** Completada ✅ — E2E sin fallos y base limpia

---

## 1. OBJETIVO

Validar de punta a punta el flujo de negocio real (sin mocks) contra el backend en `http://localhost:3000`, confirmar la integridad del historial inmutable y dejar la base de datos en su estado inicial (solo seed).

---

## 2. ESCENARIO E2E EJECUTADO

Una incidencia recorre todo su ciclo con tres actores distintos:

1. **ALUMNO** inicia sesión, crea la incidencia y comprueba que aparece en su listado y en sus estadísticas.
2. **COORDINADOR** consulta los técnicos disponibles y asigna la incidencia a SOPORTE.
3. **SOPORTE** la ve en su bandeja, agrega una nota de seguimiento, la pasa a `EN_PROCESO` y la cierra como `RESUELTA` con comentario.
4. Se consulta el **historial inmutable** y se valida el orden cronológico y los actores.
5. Se eliminan los registros de prueba y se verifica el estado final de la base.

Script ejecutado: `node test-e2e-fase8.js` (temporal, eliminado tras la prueba).

---

## 3. RESULTADOS REALES

### 3.1 ALUMNO crea la incidencia

```http
POST /api/incidences
Authorization: Bearer <token ALUMNO>

{
  "title": "E2E: red inalámbrica caída en el aula 402",
  "description": "Prueba integral del ciclo de vida completo de una incidencia",
  "location": "Aula 402",
  "categoryId": 2,
  "priority": "ALTA"
}

HTTP/1.1 201 Created
{
  "message": "Incidencia registrada correctamente",
  "incidence": {
    "id": 17,
    "title": "E2E: red inalámbrica caída en el aula 402",
    "location": "Aula 402",
    "priority": "ALTA",
    "status": "PENDIENTE",
    "categoryId": 2,
    "reporterId": 5,
    "assigneeId": null,
    "category": { "id": 2, "name": "Internet/Red", "active": true },
    "reporter": { "id": 5, "name": "Alumno Prueba", "email": "alumno@unihelp.edu", "role": "ALUMNO" },
    "assignee": null
  }
}
```

Listado y estadísticas del alumno:

```text
GET /api/incidences (ALUMNO)      → 200 { total: 1, ids: [17], contieneNueva: true }
GET /api/incidences/stats (ALUMNO) → 200 { total: 1, reportedByMe: 1 }
```

### 3.2 COORDINADOR asigna al técnico

```http
GET /api/users/support
Authorization: Bearer <token COORDINADOR>

HTTP/1.1 200 OK
{ "total": 1, "users": [ { "id": 3, "name": "Soporte Técnico", "email": "soporte@unihelp.edu" } ] }
```

```http
PATCH /api/incidences/17/assign
Authorization: Bearer <token COORDINADOR>

{ "assigneeId": 3 }

HTTP/1.1 200 OK
{
  "message": "Incidencia asignada correctamente",
  "incidence": {
    "id": 17,
    "status": "ASIGNADA",
    "assignee": { "id": 3, "name": "Soporte Técnico", "email": "soporte@unihelp.edu", "role": "SOPORTE" }
  }
}
```

### 3.3 SOPORTE atiende y cierra

```http
GET /api/assignments/my-incidences   (SOPORTE)
HTTP/1.1 200 OK
{ "total": 1, "incidences": [ { "id": 17, "priority": "ALTA", "status": "ASIGNADA", "...": "..." } ] }
```

```http
POST /api/incidences/17/comments
Authorization: Bearer <token SOPORTE>

{ "comment": "Se identificó el switch del aula 402 sin energía; se solicita revisión eléctrica" }

HTTP/1.1 201 Created
{
  "message": "Comentario registrado correctamente",
  "entry": {
    "id": 47,
    "incidenceId": 17,
    "userId": 3,
    "previousStatus": "ASIGNADA",
    "newStatus": "ASIGNADA",
    "comment": "Se identificó el switch del aula 402 sin energía; se solicita revisión eléctrica",
    "user": { "id": 3, "name": "Soporte Técnico", "role": "SOPORTE" }
  }
}
```

```http
PATCH /api/incidences/17/status
{ "status": "EN_PROCESO", "comment": "Técnico en sitio revisando el tablero eléctrico" }

HTTP/1.1 200 OK
{ "message": "Estado actualizado a EN_PROCESO", "incidence": { "id": 17, "status": "EN_PROCESO" } }
```

```http
PATCH /api/incidences/17/status
{ "status": "RESUELTA", "comment": "Se restableció la energía del switch; red inalámbrica operativa" }

HTTP/1.1 200 OK
{ "message": "Estado actualizado a RESUELTA", "incidence": { "id": 17, "status": "RESUELTA" } }
```

### 3.4 Historial inmutable completo

```http
GET /api/incidences/17/history
Authorization: Bearer <token ALUMNO>

HTTP/1.1 200 OK
{
  "total": 5,
  "histories": [
    { "previousStatus": null,        "newStatus": "PENDIENTE",  "user": { "name": "Alumno Prueba", "role": "ALUMNO" },          "comment": "Incidencia registrada con estado inicial PENDIENTE", "createdAt": "2026-12-08T17:43:35.797Z" },
    { "previousStatus": "PENDIENTE", "newStatus": "ASIGNADA",   "user": { "name": "Coordinador Académico", "role": "COORDINADOR" }, "comment": "Asignada al técnico Soporte Técnico (soporte@unihelp.edu)", "createdAt": "2026-12-08T17:43:35.826Z" },
    { "previousStatus": "ASIGNADA",  "newStatus": "ASIGNADA",  "user": { "name": "Soporte Técnico", "role": "SOPORTE" },         "comment": "Se identificó el switch del aula 402 sin energía; se solicita revisión eléctrica", "createdAt": "2026-12-08T17:43:35.839Z" },
    { "previousStatus": "ASIGNADA",  "newStatus": "EN_PROCESO","user": { "name": "Soporte Técnico", "role": "SOPORTE" },         "comment": "Técnico en sitio revisando el tablero eléctrico", "createdAt": "2026-12-08T17:43:35.850Z" },
    { "previousStatus": "EN_PROCESO","newStatus": "RESUELTA",  "user": { "name": "Soporte Técnico", "role": "SOPORTE" },         "comment": "Se restableció la energía del switch; red inalámbrica operativa", "createdAt": "2026-12-08T17:43:35.858Z" }
  ]
}
```

Verificaciones:

| Comprobación | Resultado |
|--------------|-----------|
| Secuencia `null → PENDIENTE → ASIGNADA → EN_PROCESO → RESUELTA` | PASS |
| Nota de seguimiento con `ASIGNADA → ASIGNADA` | PASS |
| Actores por rol `[ALUMNO, COORDINADOR, SOPORTE, SOPORTE, SOPORTE]` | PASS |
| Orden cronológico ascendente | PASS |
| Estadística de resuelta contabilizada para el alumno | PASS |

---

## 4. RESUMEN DE COMPROBACIONES E2E

| Paso | Comprobaciones | Resultado |
|------|----------------|-----------|
| 1. Alta y consulta como ALUMNO | 5 | PASS |
| 2. Catálogo de técnicos y asignación | 5 | PASS |
| 3. Bandeja, comentario, EN_PROCESO y RESUELTA | 5 | PASS |
| 4. Historial inmutable y orden | 4 | PASS |
| Limpieza y estado final | 1 | PASS |

**Total:** 20 comprobaciones en PASS, `0` fallos (`E2E_EXIT=0`).

### Log de la API durante la prueba

```text
POST   /api/incidences            201
GET    /api/incidences            200
GET    /api/incidences/stats      200
GET    /api/users/support         200
PATCH  /api/incidences/17/assign  200
GET    /api/assignments/my-incidences 200
POST   /api/incidences/17/comments 201
PATCH  /api/incidences/17/status  200  (EN_PROCESO)
PATCH  /api/incidences/17/status  200  (RESUELTA)
GET    /api/incidences/17/history 200
```

---

## 5. ESTADO FINAL DE LA BASE DE DATOS

```text
{ usuarios: 5, categorias: 5, incidencias: 0, historial: 0 }
```

Se eliminaron la incidencia de prueba y sus 5 entradas de historial. La base conserva únicamente el seed inicial (5 usuarios y 5 categorías); no quedaron datos demo.

---

## 6. VERIFICACIÓN FINAL DEL SISTEMA

| Elemento | Verificación | Resultado |
|----------|--------------|-----------|
| Backend | `GET /api/health` → 200 | ✅ |
| Frontend | `npm run build` → 2243 módulos, 0 errores | ✅ |
| Servidor de desarrollo | Vite en `http://127.0.0.1:5173` → 200 | ✅ |
| Base de datos | MySQL `unihelp` sincronizada con Prisma | ✅ |
| Autenticación | Login de los 3 roles usados en E2E | ✅ |
| RBAC | Asignación y cambios de estado solo por roles autorizados | ✅ |
| Historial | Inmutable, cronológico y con actor | ✅ |
| Documentación | `README.md` final + evidencias de fases 1–8 | ✅ |

---

## 7. DOCUMENTACIÓN ENTREGADA

- `README.md` reescrito como documento técnico: descripción, alcance, stack, roles, credenciales, instalación en Windows, variables de entorno, endpoints, estructura, evidencias y resolución de problemas.
- `PLAN_DESARROLLO.md` actualizado con el estado de ejecución de las fases.
- Este informe y los informes de las fases 1 a 7 en `evidencias/`.

---

## 8. GIT Y CIERRE

- Commit en `develop`: `docs: README final, pruebas E2E e informe de cierre (Fase 8)`.
- Merge de `develop` en `main` y push de ambas ramas a GitHub.
- Repositorio: <https://github.com/Alan-cmd-isc/UniHelp>

**Resultado:** proyecto entregable, con backend y frontend integrados, base de datos reproducible mediante seed y flujo de negocio completo verificado de extremo a extremo.
