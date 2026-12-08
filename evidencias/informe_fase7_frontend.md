# INFORME DE EJECUCIÓN — FASE 7: FRONTEND REACT + VITE (T33–T39)

**Proyecto:** UniHelp — Sistema Centralizado de Reportes e Incidencias  
**Fase:** 7 — Desarrollo Frontend en React (T33–T39)  
**Rama:** `develop`  
**Fecha:** 08/12/2026  
**Backend consumido:** `http://localhost:3000/api` (MySQL `unihelp`)  
**Estado:** Completada ✅ — build sin errores y app sirviendo sin errores de consola

---

## 1. RESUMEN DE TAREAS

| ID | Tarea | Estado |
|----|-------|--------|
| T33 | Estructura de rutas, navegación por rol y layout | ✅ |
| T34 | Cliente HTTP, contexto de sesión y pantallas de acceso | ✅ |
| T35 | Login con accesos demo, registro público y rutas protegidas | ✅ |
| T36 | Dashboard de métricas por rol | ✅ |
| T37 | Listado con filtros en tiempo real y autoasignación | ✅ |
| T38 | Formulario de reporte y bandeja operativa | ✅ |
| T39 | Detalle con asignación, estados, comentarios e historial | ✅ |

---

## 2. DEPENDENCIAS Y CONFIGURACIÓN

- `react-router-dom@6` ya estaba instalado; se agregó `lucide-react` (`^1.89.0`) para iconografía.
- Sin Tailwind: se usó CSS propio con variables (`frontend/src/index.css`), diseño institucional azul marino/blanco, tarjetas, insignias por estado/prioridad y layout responsivo (sidebar colapsable en móvil).
- `frontend/.env` y `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:3000/api
```

- `vite.config.js` mantiene el proxy `/api → http://localhost:3000` y el puerto 5173.

---

## 3. ESTRUCTURA DEL FRONTEND

```text
frontend/src/
├── api/client.js                  # fetch centralizado + token + manejo de 401
├── context/AuthContext.jsx        # login, register, logout, sesión persistida
├── components/
│   ├── Badge.jsx                  # StatusBadge, PriorityBadge, RoleBadge
│   ├── MainLayout.jsx             # sidebar + topbar + outlet
│   ├── ProtectedRoute.jsx         # ProtectedRoute y RoleRoute
│   └── StatCard.jsx
├── pages/
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Dashboard.jsx
│   ├── Incidences.jsx
│   ├── NewIncidence.jsx
│   ├── IncidenceDetail.jsx
│   └── Assignments.jsx
├── utils/labels.js                # etiquetas, transiciones visibles y formato de fechas
├── App.jsx                        # rutas
├── main.jsx
└── index.css
```

---

## 4. RUTAS Y CONTROL DE ACCESO

| Ruta | Componente | Acceso |
|------|------------|--------|
| `/login` | Login | Público (redirige a `/dashboard` si ya hay sesión) |
| `/register` | Register | Público (crea siempre ALUMNO) |
| `/dashboard` | Dashboard | Autenticado |
| `/incidences` | Incidences | Autenticado (visibilidad la aplica el backend) |
| `/incidences/new` | NewIncidence | Autenticado |
| `/incidences/:id` | IncidenceDetail | Autenticado con permisos sobre la incidencia |
| `/assignments` | Assignments | `SOPORTE`, `COORDINADOR`, `ADMINISTRADOR` (`RoleRoute`) |
| `/` y `*` | — | Redirigen a `/dashboard` |

`ProtectedRoute` valida la sesión contra `GET /api/auth/me`; `RoleRoute` redirige a `/dashboard` si el rol no está permitido.

### Navegación por rol (sidebar)

| Ítem | ALUMNO | DOCENTE | SOPORTE | COORDINADOR | ADMINISTRADOR |
|------|--------|---------|---------|-------------|---------------|
| Panel | ✅ | ✅ | ✅ | ✅ | ✅ |
| Incidencias | ✅ | ✅ | ✅ | ✅ | ✅ |
| Reportar incidencia | ✅ | ✅ | ✅ | ✅ | ✅ |
| Mi bandeja | — | — | ✅ | ✅ | ✅ |

El pie del sidebar muestra nombre, rol y botón **Cerrar sesión**.

---

## 5. CLIENTE API Y SESIÓN

`frontend/src/api/client.js`:

- `BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'`.
- Adjunta `Authorization: Bearer <token>` desde `localStorage` (`unihelp_token`).
- En `401` con token presente: borra token/usuario y emite `unihelp:unauthorized`; `AuthContext` limpia el estado y `ProtectedRoute` redirige a `/login`.
- Los errores se normalizan en `ApiError` con el mensaje del backend (p. ej. `El correo ya está registrado`).
- Si el backend no responde, muestra un mensaje explícito de conexión.

`AuthContext`:

- Persiste `token` y `user` en `localStorage`.
- Al montar valida el token con `GET /auth/me` y refresca el perfil.
- Expone `login(email, password)`, `register(payload)`, `logout()` y `isAuthenticated`.

---

## 6. VISTAS IMPLEMENTADAS

### `/login`
Formulario de correo/contraseña y **accesos rápidos de demostración** para los 5 roles con la contraseña `Admin123!`:

| Botón | Correo |
|-------|--------|
| Alumno | `alumno@unihelp.edu` |
| Docente | `docente@unihelp.edu` |
| Personal de soporte | `soporte@unihelp.edu` |
| Coordinador | `coordinador@unihelp.edu` |
| Administrador | `admin@unihelp.edu` |

### `/register`
Registro público con nombre, correo, contraseña y confirmación; valida longitud mínima (8) y coincidencia; al crear la cuenta redirige a `/login` con mensaje de éxito.

### `/dashboard`
Consume `GET /api/incidences/stats` y adapta las tarjetas:

- **ALUMNO / DOCENTE:** total propio, pendientes, en proceso y resueltas + barras por estado y prioridad.
- **SOPORTE:** asignadas a mí, disponibles sin asignar, resueltas por mí + barras de sus asignadas y acceso directo a la bandeja.
- **COORDINADOR / ADMINISTRADOR:** total global, pendientes, en proceso, resueltas + desglose por estado, prioridad y categoría.

Incluye accesos rápidos a "Ver incidencias" y "Reportar incidencia".

### `/incidences`
- Filtros en tiempo real (`search` con debounce de 300 ms, `status`, `priority`, `categoryId`) contra `GET /api/incidences`.
- Tabla responsiva con insignias de prioridad/estado, categoría, solicitante, técnico y fecha.
- Botón **"Tomar incidencia"** visible solo para `SOPORTE` cuando la incidencia está `PENDIENTE` y sin `assigneeId`; ejecuta `PATCH /api/incidences/:id/self-assign` y refresca el listado.
- Contador de resultados, estado vacío y limpieza de filtros.

### `/incidences/new`
Carga `GET /api/categories`, valida ubicación obligatoria en cliente y envía `POST /api/incidences` con `title`, `description`, `location`, `categoryId` y `priority`; redirige a `/incidences/:id` al crear.

### `/assignments`
Bandeja desde `GET /api/assignments/my-incidences` con pestañas **Activas** (`ASIGNADA`, `EN_PROCESO`), **Resueltas** y **Todas**, contadores por pestaña, tarjetas con prioridad, estado, categoría, solicitante, número de registros de historial y fecha.

### `/incidences/:id`
- Información completa: descripción, categoría, ubicación, prioridad, estado, solicitante, técnico asignado, fechas.
- **Asignación de técnico** (`COORDINADOR`/`ADMINISTRADOR`, incidencia no cerrada): carga `GET /api/users/support` y ejecuta `PATCH /api/incidences/:id/assign`.
- **Cambio de estado** según rol:
  - ALUMNO/DOCENTE: `CANCELADA` solo si es su incidencia y está `PENDIENTE`.
  - SOPORTE: `EN_PROCESO` / `RESUELTA` / `CANCELADA` solo en asignadas.
  - COORDINADOR: transiciones válidas del flujo.
  - ADMINISTRADOR: cualquier estado (excepción del backend).
  - El comentario es obligatorio en UI cuando el destino es `RESUELTA` o `CANCELADA`.
- **Comentarios de seguimiento** (`POST /api/incidences/:id/comments`) mientras la incidencia no esté cerrada.
- **Línea de tiempo inmutable**: cada entrada muestra fecha, actor, rol, transición (`Pendiente → Asignada`) o "Comentario de seguimiento", y el texto del comentario.

---

## 7. VERIFICACIÓN DE COMPILACIÓN Y EJECUCIÓN

### 7.1 Build de producción

```text
> frontend@1.0.0 build
> vite build

vite v5.4.21 building for production...
✓ 2243 modules transformed.
dist/index.html                   0.50 kB │ gzip:  0.32 kB
dist/assets/index-D5j8HNDZ.css   16.00 kB │ gzip:  4.11 kB
dist/assets/index-ClfH_iLl.js   209.17 kB │ gzip: 65.76 kB
✓ built in 5.42s
```

`BUILD_EXIT=0` — 0 errores, 0 imports rotos.

### 7.2 Servidores en ejecución

| Servicio | Comando | Resultado |
|----------|---------|-----------|
| Backend | `PORT=3000 node src/index.js` | `UniHelp API escuchando en http://localhost:3000` · `GET /api/health → 200` |
| Frontend | `npm run dev -- --host 127.0.0.1` | `VITE v5.4.21 ready` · `http://127.0.0.1:5173` → `200` |

Ambos quedaron corriendo en segundo plano y la vista previa se registró en el panel del navegador (`http://127.0.0.1:5173`).

### 7.3 Prueba funcional de la app en el navegador

| Acción | Resultado |
|--------|-----------|
| Carga de `/login` | Formulario y botones demo renderizados |
| Clic en acceso demo **Alumno** | `POST /api/auth/login → 200`, redirección a `/dashboard` |
| Dashboard ALUMNO | `GET /api/incidences/stats → 200` y tarjetas renderizadas |
| Navegación a `/incidences` | `GET /api/auth/me → 200`, `GET /api/categories → 200`, `GET /api/incidences → 200` |

Peticiones fallidas: **ninguna** (sin 4xx/5xx). Consola: sin errores; solo dos avisos informativos de React Router sobre flags futuros de la v7 (`v7_startTransition`, `v7_relativeSplatPath`).

> Alcance de la verificación: se comprobó compilación, arranque de ambos servidores, render de login, login real con el seed, dashboard y listado, además de las llamadas a la API. No se recorrieron clic a clic todos los flujos de asignación/estado desde la interfaz; esos endpoints ya fueron verificados con pruebas HTTP reales en las fases 4–6.

---

## 8. CÓMO EJECUTAR

```bash
# Terminal 1 — backend
cd backend
npx prisma generate
npm run dev

# Terminal 2 — frontend
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:5173` e iniciar sesión con cualquiera de los perfiles demo (`Admin123!`).

---

## 9. ARCHIVOS CREADOS / MODIFICADOS

| Archivo | Acción |
|---------|--------|
| `frontend/package.json` / `package-lock.json` | Modificado — `lucide-react` agregado |
| `frontend/.env`, `frontend/.env.example` | Creado/actualizado — `VITE_API_URL` |
| `frontend/src/api/client.js` | Creado |
| `frontend/src/context/AuthContext.jsx` | Creado |
| `frontend/src/components/Badge.jsx`, `MainLayout.jsx`, `ProtectedRoute.jsx`, `StatCard.jsx` | Creados |
| `frontend/src/pages/Login.jsx`, `Register.jsx`, `Dashboard.jsx` | Creados |
| `frontend/src/pages/Incidences.jsx`, `NewIncidence.jsx`, `Assignments.jsx`, `IncidenceDetail.jsx` | Creados |
| `frontend/src/utils/labels.js` | Creado |
| `frontend/src/App.jsx`, `frontend/src/main.jsx`, `frontend/src/index.css` | Modificados/creados |
| `evidencias/informe_fase7_frontend.md` | Creado — este informe |

---

## 10. PRÓXIMOS PASOS (PENDIENTE DE CONFIRMACIÓN)

**Fase 8 — Integración y cierre:** validación CORS definitiva, pruebas end-to-end del flujo completo desde la interfaz y actualización del `README.md` con la guía de instalación. Al finalizar se hará el merge a `main`.

> No se avanzará a la Fase 8 sin confirmación del responsable del proyecto.
