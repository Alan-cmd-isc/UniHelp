# UniHelp

**Sistema Centralizado de Reportes e Incidencias**

UniHelp es una aplicación web institucional para registrar, asignar, dar seguimiento y resolver incidencias de infraestructura y servicios (equipos de cómputo, red, audiovisual, mobiliario e infraestructura), con control de acceso basado en roles (RBAC), historial inmutable de atención y métricas en pantalla por rol.

**Versión:** 1.1 · **Rama estable:** `main` · **Última actualización:** 08/12/2026

---

## 1. Descripción y alcance funcional

El sistema cubre el ciclo de vida completo de una incidencia:

```text
PENDIENTE → ASIGNADA → EN_PROCESO → RESUELTA
        ↘ CANCELADA
```

Funcionalidades incluidas:

- Autenticación con JWT y contraseñas cifradas con bcrypt.
- Registro público de alumnos y alta de usuarios por el administrador.
- 5 roles institucionales con permisos diferenciados.
- Catálogo de categorías administrable desde la base de datos.
- Registro de incidencias con **ubicación (aula/laboratorio) obligatoria**.
- Visibilidad de incidencias filtrada estrictamente por rol y propiedad.
- Asignación y reasignación de técnicos; autoasignación por parte de soporte.
- Bandeja operativa del técnico y panel de métricas por rol.
- Comentarios de seguimiento sin cambiar el estado.
- Historial inmutable de cada cambio (quién, cuándo, estado anterior, estado nuevo y comentario).

**Fuera de alcance en esta versión:** archivos adjuntos, exportación a PDF y notificaciones por correo.

---

## 2. Stack tecnológico

| Capa | Tecnología |
|------|------------|
| Frontend | React 18 + Vite 5, React Router 6, Lucide Icons, CSS propio |
| Backend | Node.js + Express 5 |
| ORM | Prisma 6 |
| Base de datos | MySQL 8 (`unihelp`) |
| Seguridad | JWT (`jsonwebtoken`) + bcrypt (`bcryptjs`) + RBAC por middleware |
| Pruebas | Scripts de integración/E2E con `fetch` de Node.js y evidencia HTTP real |

---

## 3. Roles y permisos

| Rol | Alcance | Puede hacer |
|-----|---------|-------------|
| **ALUMNO** | Sus propias incidencias | Crear incidencias, ver y comentar las propias, cancelarlas solo en estado `PENDIENTE`, ver sus métricas |
| **DOCENTE** | Sus propias incidencias | Igual que el alumno |
| **SOPORTE** | Incidencias asignadas | Ver pendientes disponibles, autoasignarse, pasar a `EN_PROCESO`/`RESUELTA`, comentar y cerrar con comentario de solución |
| **COORDINADOR** | Todas las incidencias del sistema | Asignar y reasignar técnicos, gestionar estados según el flujo, ver métricas globales y por categoría |
| **ADMINISTRADOR** | Gestión total | Todo lo anterior, más forzar transiciones excepcionales y administrar usuarios/categorías |

Reglas transversales:

- La visibilidad de listados y el detalle se aplican en el backend, no solo en la interfaz.
- `RESUELTA` y `CANCELADA` exigen comentario obligatorio.
- El historial solo se escribe; no existen endpoints para editarlo ni eliminarlo.
- Solo el `ADMINISTRADOR` puede forzar transiciones fuera del flujo (queda auditado).

---

## 4. Credenciales de prueba (seed)

Contraseña para todos los perfiles: **`Admin123!`**

| Rol | Correo | Área |
|-----|--------|------|
| ADMINISTRADOR | `admin@unihelp.edu` | — |
| COORDINADOR | `coordinador@unihelp.edu` | Académica |
| SOPORTE | `soporte@unihelp.edu` | — |
| DOCENTE | `docente@unihelp.edu` | — |
| ALUMNO | `alumno@unihelp.edu` | — |

El seed también crea las 5 categorías iniciales: Equipos de cómputo, Internet/Red, Proyectores/Audiovisual, Mobiliario e Infraestructura.

---

## 5. Requisitos previos (Windows)

- Node.js 18 o superior (probado con Node 24) y npm.
- MySQL 8 en ejecución local en `127.0.0.1:3306`.
- Git.
- No se requiere Docker.

Crear la base de datos (una sola vez), por ejemplo con MySQL Workbench o la consola:

```sql
CREATE DATABASE IF NOT EXISTS unihelp
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

## 6. Instalación y ejecución local

### 6.1 Clonar el repositorio

```cmd
git clone https://github.com/Alan-cmd-isc/UniHelp.git
cd UniHelp
```

### 6.2 Backend

```cmd
cd backend
npm install
```

Crear `backend\.env` (puede copiarse de `backend\.env.example`):

```env
PORT=3000
DATABASE_URL="mysql://root@127.0.0.1:3306/unihelp"
JWT_SECRET=unihelp_secret_dev_2026
JWT_EXPIRES_IN="8h"
```

> Ajustar `root@127.0.0.1:3306` si el usuario o la contraseña de MySQL son distintos.

Preparar la base y los datos iniciales:

```cmd
npx prisma generate
npx prisma db push
npx prisma db seed
```

Levantar la API:

```cmd
npm run dev
```

La API queda en `http://localhost:3000` y el healthcheck en `http://localhost:3000/api/health`.

### 6.3 Frontend

En otra terminal:

```cmd
cd frontend
npm install
```

Crear `frontend\.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

Levantar la aplicación:

```cmd
npm run dev
```

Abrir `http://localhost:5173` e iniciar sesión con cualquiera de los perfiles del seed. La pantalla de login incluye botones de acceso rápido para los 5 roles.

### 6.4 Build de producción

```cmd
cd frontend
npm run build
cd ..\backend
npm start
```

---

## 7. Variables de entorno

| Archivo | Variable | Descripción |
|---------|----------|-------------|
| `backend/.env` | `PORT` | Puerto de la API (3000 por defecto) |
| `backend/.env` | `DATABASE_URL` | Cadena de conexión MySQL |
| `backend/.env` | `JWT_SECRET` | Secreto de firma del token |
| `backend/.env` | `JWT_EXPIRES_IN` | Vigencia del token (por defecto `8h`) |
| `frontend/.env` | `VITE_API_URL` | URL base de la API consumida por React |

Los archivos `.env` no se versionan; los `.env.example` sí.

---

## 8. Endpoints principales de la API

Todas las rutas (salvo registro y login) requieren `Authorization: Bearer <token>`.

### Autenticación

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/register` | Registro público (rol forzado a `ALUMNO`) |
| POST | `/api/auth/login` | Devuelve `{ token, user }` |
| GET | `/api/auth/me` | Perfil del usuario autenticado |

### Catálogos y usuarios

| Método | Ruta | Acceso |
|--------|------|--------|
| GET | `/api/categories` | Autenticado |
| GET | `/api/users/support` | COORDINADOR, ADMINISTRADOR |

### Incidencias

| Método | Ruta | Acceso |
|--------|------|--------|
| GET | `/api/incidences` | Autenticado (filtros `status`, `priority`, `categoryId`, `search`) |
| POST | `/api/incidences` | Autenticado (ubicación obligatoria) |
| GET | `/api/incidences/stats` | Autenticado (métricas por rol) |
| GET | `/api/incidences/:id` | Autenticado con visibilidad |
| GET | `/api/incidences/:id/history` | Autenticado con visibilidad |
| POST | `/api/incidences/:id/comments` | Reporter, técnico asignado o COORDINADOR/ADMIN |
| PATCH | `/api/incidences/:id/assign` | COORDINADOR, ADMINISTRADOR |
| PATCH | `/api/incidences/:id/self-assign` | SOPORTE |
| PATCH | `/api/incidences/:id/status` | Según rol y transición válida |

### Asignaciones

| Método | Ruta | Acceso |
|--------|------|--------|
| GET | `/api/assignments/my-incidences` | SOPORTE, COORDINADOR, ADMINISTRADOR |

### Salud

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/health` | Comprobación de disponibilidad |

---

## 9. Estructura del proyecto

```text
UniHelp/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Modelos MySQL, enums e índices
│   │   └── seed.js                # 5 categorías + 5 usuarios de prueba
│   └── src/
│       ├── config/prisma.js
│       ├── controllers/
│       ├── middlewares/           # auth y RBAC
│       ├── routes/
│       ├── services/              # reglas de negocio
│       ├── utils/                 # HTTP, JWT, selects y máquina de estados
│       ├── index.js               # servidor Express
│       └── server.js              # alias del entrypoint
├── frontend/
│   └── src/
│       ├── api/client.js          # cliente HTTP con JWT
│       ├── components/            # layout, guardias, badges, tarjetas
│       ├── context/AuthContext.jsx
│       ├── pages/                 # login, registro, dashboard, incidencias, bandeja, detalle
│       └── utils/labels.js
├── evidencias/                    # informes de ejecución por fase
├── matriz_actores.md
└── PLAN_DESARROLLO.md
```

---

## 10. Índice de evidencias

| Fase | Documento |
|------|-----------|
| 1 — Configuración del proyecto | [`evidencias/informe_fase1_configuracion.md`](evidencias/informe_fase1_configuracion.md) |
| 2 — Base de datos MySQL, Prisma y seed | [`evidencias/informe_fase2_basedatos.md`](evidencias/informe_fase2_basedatos.md) |
| 3 — Autenticación JWT y RBAC | [`evidencias/informe_fase3_auth.md`](evidencias/informe_fase3_auth.md) |
| 4 — Incidencias, filtros, asignación e historial | [`evidencias/informe_fase4_incidencias.md`](evidencias/informe_fase4_incidencias.md) |
| 5 — Autoasignación, bandeja y métricas | [`evidencias/informe_fase5_asignaciones.md`](evidencias/informe_fase5_asignaciones.md) |
| 6 — Máquina de estados, comentarios e historial inmutable | [`evidencias/informe_fase6_historial.md`](evidencias/informe_fase6_historial.md) |
| 7 — Frontend React + Vite | [`evidencias/informe_fase7_frontend.md`](evidencias/informe_fase7_frontend.md) |
| 8 — Cierre, E2E y verificación final | [`evidencias/informe_fase8_cierre.md`](evidencias/informe_fase8_cierre.md) |
| Manual visual con capturas | [`evidencias/manual_visual_unihelp.md`](evidencias/manual_visual_unihelp.md) |

---

## 11. Scripts disponibles

### Backend (`backend/package.json`)

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor con `nodemon` en `src/index.js` |
| `npm start` | Servidor en modo normal |
| `npx prisma db seed` | Carga categorías y usuarios de prueba (idempotente) |

### Frontend (`frontend/package.json`)

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo Vite (5173) |
| `npm run build` | Build de producción |
| `npm run preview` | Sirve el build generado |

---

## 12. Solución de problemas

| Síntoma | Causa probable | Solución |
|---------|----------------|----------|
| `Can't reach database server` | MySQL detenido o credenciales incorrectas | Verificar servicio MySQL y `DATABASE_URL` |
| `Unknown database 'unihelp'` | Base no creada | Ejecutar `CREATE DATABASE unihelp` |
| `EADDRINUSE` en 3000 o 5173 | Puerto ocupado | Cerrar el proceso anterior o cambiar `PORT` |
| El frontend no conecta con la API | `VITE_API_URL` incorrecta o backend caído | Revisar `frontend/.env` y `GET /api/health` |
| Sesión cerrada inesperadamente | Token expirado (8 h) | Volver a iniciar sesión |
| `prisma generate` falla | `node_modules` desactualizado | `npm install` en `backend` |

---

## 13. Estado del proyecto

- Backend: autenticación, incidencias, asignaciones, seguimiento, métricas y RBAC implementados y verificados con pruebas HTTP reales.
- Frontend: vistas por rol, dashboard, listado con filtros, reporte, bandeja y detalle con historial.
- Base de datos: MySQL con enums, relaciones e historial inmutable; seed idempotente.
- Prueba E2E del ciclo completo (crear → asignar → comentar → en proceso → resuelta → auditar historial) aprobada.

**Repositorio:** <https://github.com/Alan-cmd-isc/UniHelp>
