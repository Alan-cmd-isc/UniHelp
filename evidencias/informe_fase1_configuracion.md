# INFORME DE EJECUCIÓN — FASE 1: CONFIGURACIÓN DEL PROYECTO Y DEPENDENCIAS

**Proyecto:** UniHelp — Sistema Centralizado de Reportes e Incidencias  
**Fase:** 1 — Configuración del proyecto y dependencias  
**Rama:** `develop`  
**Fecha:** 03/12/2026  
**Estado:** Completada ✅

---

## 1. RESUMEN DE TAREAS EJECUTADAS

| ID | Tarea | Estado | Archivos creados/modificados |
|----|-------|--------|------------------------------|
| T01 | Inicializar repositorio y estructura de carpetas | ✅ | `.gitignore` (raíz), `backend/`, `frontend/` |
| T02 | Configurar backend con Express y dependencias | ✅ | `backend/package.json`, `backend/src/server.js` |
| T03 | Configurar frontend con Vite + React | ✅ | `frontend/package.json`, `frontend/vite.config.js`, `frontend/index.html`, `frontend/src/main.jsx`, `frontend/src/App.jsx` |
| T04 | Crear archivos de entorno (.env) | ✅ | `backend/.env`, `backend/.env.example`, `frontend/.env`, `frontend/.env.example` |
| T05 | Configurar scripts de inicio y verificar integración | ✅ | Scripts `dev` y `start` en `backend/package.json` |

---

## 2. ARCHIVOS CREADOS O MODIFICADOS

### Raíz del proyecto
- `.gitignore` — Ignora `node_modules/`, `.env`, `dist/`, logs, archivos temporales, `.vscode/`, `.idea/`, `.DS_Store`, `Thumbs.db`, `coverage/`, `prisma/migrations/`

### Backend (`backend/`)
- `package.json` — Dependencias: `express`, `cors`, `dotenv`, `helmet`, `morgan`, `bcryptjs`, `jsonwebtoken`; devDependency: `nodemon`. Scripts: `dev` (nodemon), `start` (node).
- `package-lock.json` — Archivo de bloqueo de dependencias.
- `src/server.js` — Servidor Express con middlewares (helmet, cors, morgan, express.json) y endpoint `GET /api/health` que responde `{ status: "ok", service: "UniHelp API" }`.
- `.env` — Variables de entorno: `PORT=3000`, `JWT_SECRET=unihelp_secret_dev_2026`, `DATABASE_URL="mongodb://127.0.0.1:27017/unihelp?replicaSet=rs0"` (valor histórico de la Fase 1; en la Fase 2 se migró a MySQL: `DATABASE_URL="mysql://root@127.0.0.1:3306/unihelp"`).
- `.env.example` — Ejemplo de variables de entorno.

### Frontend (`frontend/`)
- `package.json` — Dependencias: `react`, `react-dom`, `react-router-dom`, `axios`; devDependencies: `vite`, `@vitejs/plugin-react`.
- `vite.config.js` — Configuración de Vite en puerto 5173 con proxy `/api` a `http://localhost:3000`.
- `index.html` — Punto de entrada HTML con div `#root`.
- `src/main.jsx` — Punto de entrada de React.
- `src/App.jsx` — Componente raíz con mensaje de bienvenida.
- `.env` — `VITE_API_URL=http://localhost:3000/api`.
- `.env.example` — Ejemplo de variable de entorno.

---

## 3. VERIFICACIÓN DE SERVIDORES

### Backend (puerto 3000)
- Comando: `node src/server.js`
- Endpoint probado: `GET http://localhost:3000/api/health`
- Respuesta: `{ "status":"ok","service":"UniHelp API" }` (HTTP 200) ✅

### Frontend (puerto 5173)
- Comando: `npm run dev`
- Endpoint probado: `GET http://localhost:5173`
- Respuesta: HTML de Vite + React (HTTP 200) ✅

---

## 4. RAMA GIT

- Rama actual: `develop` (creada a partir de `main`)
- Último commit en `main`: `0fc35bc` (docs: completar analisis, matriz de actores, arquitectura, stack y plan de desarrollo)

---

## 5. PRÓXIMOS PASOS (PENDIENTE DE AUTORIZACIÓN)

Una vez autorizado, se procederá con la **FASE 2 — BASE DE DATOS** que incluirá:
- Instalación y configuración de Prisma con MySQL (ejecutado ✅)
- Diseño de `schema.prisma` con los 5 roles, categorías, incidencias (ubicación obligatoria) e historial inmutable (ejecutado ✅)
- Ejecución de `npx prisma db push` contra MySQL local, base de datos `unihelp` (ejecutado ✅)
- Seed inicial de datos (ejecutado ✅)

> **Nota:** la Fase 2 se ejecutó finalmente sobre **MySQL**; el detalle está en `evidencias/informe_fase2_basedatos.md`.

---

## 6. COMMIT PENDIENTE

Se debe realizar el commit en la rama `develop` con todos los archivos de la Fase 1.
