# PLAN DE DESARROLLO — SISTEMA UNIHELP

**Documento:** Plan de actuación detallado e incremental  
**Aplicación:** UniHelp — Sistema Centralizado de Reportes e Incidencias  
**Versión:** 1.0 (Para revisión y aprobación)  
**Fecha:** 12/02/2026  
**Autor:** Equipo de Arquitectura de Software  
**Estado:** Borrador pendiente de aprobación  
**Arquitectura base:** Cliente-Servidor por capas (Frontend SPA + Backend API REST + Base de Datos Relacional)  
**Stack tecnológico aprobado:** Node.js + Express + Prisma + MySQL (local, sin Docker) + React + JWT + bcrypt + Postman + Git/GitHub  
**Fuentes:** ANALISIS_PROBLEMA.md (v1.0), matriz_actores.md (v1.1), PROPUESTA_ARQUITECTURA.MD (v1.0), PROPUESTA_STACK.MD (v1.0)

---

## 1. CONTEXTO Y OBJETIVO DEL PLAN

Este plan detalla la ejecución incremental del desarrollo de UniHelp versión 1.1, respetando la arquitectura Cliente-Servidor por capas aprobada y el stack tecnológico seleccionado. El desarrollo se organiza en **9 fases/módulos** que deben ejecutarse en el orden indicado, ya que cada fase depende de los entregables de la anterior.

El plan contempla el desarrollo de:
- 5 actores: Alumno, Docente, Personal de soporte, Coordinador, Administrador.
- 6 módulos funcionales: Autenticación, Incidencias, Asignaciones, Seguimiento/Historial, Reportes/Indicadores, Administración de Usuarios y Categorías.
- Estados de incidencia: Pendiente → Asignada → En Proceso → Resuelta.
- Ubicación/aula/laboratorio obligatoria al crear incidencias.
- Historial inmutable de cambios de estado y comentarios.
- Reglas de negocio RB01–RB10 definidas en matriz_actores.md.

**Nota:** Este documento es un plan de trabajo. No se ha escrito código fuente todavía. Queda pendiente de su revisión y aprobación antes de iniciar la implementación.

---

## 2. RESUMEN DE FASES Y TAREAS

| Fase | Nombre | Tareas | Descripción general |
|------|--------|--------|---------------------|
| F1 | Configuración del proyecto y dependencias | T01 – T05 | Estructura de carpetas, .gitignore, .env.example, inicialización de backend y frontend. |
| F2 | Base de datos | T06 – T12 | Diseño schema.prisma, usuarios con 5 roles, categorías, incidencias con ubicación obligatoria, historial inmutable, migraciones, seed inicial. |
| F3 | Módulo de Usuarios y Autenticación | T13 – T18 | Registro, login con JWT, cifrado bcrypt, middleware de autorización por 5 roles, perfil de usuario. |
| F4 | Módulo de Incidencias | T19 – T24 | CRUD completo, filtros por rol/propiedad, reglas de negocio RB01–RB10 aplicadas a incidencias. |
| F5 | Módulo de Asignaciones | T25 – T28 | Asignación manual por Coordinador/Administrador, autoasignación/gestión por Personal de soporte. |
| F6 | Módulo de Seguimiento e Historial | T29 – T32 | Transiciones válidas de estados, cierre obligatorio con comentario, historial inmutable. |
| F7 | Desarrollo Frontend en React | T33 – T39 | Vistas por rol, formularios con ubicación obligatoria, panel de seguimiento e indicadores en pantalla. |
| F8 | Integración Frontend-Backend | T40 – T44 | Consumo de API REST con Axios/Fetch, manejo de JWT, protección de rutas por rol. |
| F9 | Pruebas y validación | T45 – T49 | Colección Postman, pruebas de reglas de negocio, seguridad, README.md de instalación. |

**Total de tareas:** 49 tareas identificadas (T01 a T49).

### ESTADO DE EJECUCIÓN (actualizado 08/12/2026)

| Fase | Tareas | Estado | Evidencia |
|------|--------|--------|-----------|
| F1 — Configuración del proyecto | T01–T05 | ✅ Completada | `evidencias/informe_fase1_configuracion.md` |
| F2 — Base de datos (MySQL) | T06–T12 | ✅ Completada | `evidencias/informe_fase2_basedatos.md` |
| F3 — Usuarios y Autenticación | T13–T18 | ✅ Completada | `evidencias/informe_fase3_auth.md` |
| F4 — Incidencias | T19–T24 | ✅ Completada | `evidencias/informe_fase4_incidencias.md` |
| F5 — Asignaciones | T25–T28 | ✅ Completada | `evidencias/informe_fase5_asignaciones.md` |
| F6 — Seguimiento e Historial | T29–T32 | ✅ Completada | `evidencias/informe_fase6_historial.md` |
| F7 — Frontend React | T33–T39 | ✅ Completada | `evidencias/informe_fase7_frontend.md` |
| F8 — Integración y cierre | T40–T44 + T46–T49 | ✅ Completada | `evidencias/informe_fase8_cierre.md` |
| F9 — Pruebas de API | T45 | ⏳ Pendiente (colección Postman) | — |

> Las reglas de negocio RB01–RB10 y el flujo completo se validaron con pruebas HTTP reales y una prueba E2E; la colección de Postman (T45) queda como entregable opcional pendiente.

---

---

## 4. FASE 1 — CONFIGURACIÓN DEL PROYECTO Y DEPENDENCIAS

**Objetivo:** Establecer la estructura base del repositorio, configurar entornos de desarrollo, inicializar backend (Node.js + Express) y frontend (React), y preparar archivos de configuración compartidos (.env, .gitignore).

### T01 — Inicializar repositorio y estructura de carpetas

- **Descripción:** Crear el repositorio Git en GitHub, definir la estructura de directorios para backend y frontend, y configurar ramas principales (main, develop).
- **Archivos que deberán crearse o modificarse:** `.gitignore` (raíz), `README.md` (raíz, inicial), `backend/` (directorio), `frontend/` (directorio).
- **Dependencias:** Ninguna (tarea inicial).
- **Resultado esperado:** Repositorio remoto en GitHub con estructura de carpetas backend/ y frontend/ creada, rama develop creada a partir de main.
- **Criterios de terminación:** Repositorio accesible en GitHub, estructura de carpetas creada, rama develop activa.
- **Pruebas:** Verificar que `git clone` funcione, que existan las carpetas backend/ y frontend/, y que la rama develop esté presente.

### T02 — Configurar backend: package.json y dependencias Express

- **Descripción:** Inicializar el proyecto Node.js en backend/, instalar Express y dependencias base (cors, dotenv, helmet, morgan, etc.).
- **Archivos que deberán crearse o modificarse:** `backend/package.json`, `backend/package-lock.json`, `backend/server.js` (punto de entrada mínimo).
- **Dependencias:** T01.
- **Resultado esperado:** Backend inicializado con Express, servidor escuchando en puerto definido por variable de entorno.
- **Criterios de terminación:** `npm install` ejecutado sin errores, servidor inicia y responde en el puerto configurado.
- **Pruebas:** Ejecutar `node backend/server.js` y verificar que el servidor arranca en el puerto configurado.

### T03 — Configurar frontend: Vite + React y dependencias base

- **Descripción:** Crear el proyecto frontend con Vite + React, instalar dependencias base (react-router-dom, axios, etc.).
- **Archivos que deberán crearse o modificarse:** `frontend/package.json`, `frontend/package-lock.json`, `frontend/vite.config.js`, `frontend/index.html`, `frontend/src/main.jsx`, `frontend/src/App.jsx`.
- **Dependencias:** T01.
- **Resultado esperado:** Proyecto React funcional con Vite, servidor de desarrollo en puerto 5173 (o similar).
- **Criterios de terminación:** `npm install` ejecutado sin errores, `npm run dev` inicia la aplicación React y se visualiza en el navegador.
- **Pruebas:** Abrir `http://localhost:5173` y verificar que se renderiza la aplicación React por defecto de Vite.

### T04 — Crear archivos de entorno (.env.example y .env)

- **Descripción:** Definir variables de entorno para backend y frontend (puerto, URL de base de datos, secreto JWT, URL de la API).
- **Archivos que deberán crearse o modificarse:** `backend/.env.example`, `backend/.env` (local, no se sube a Git), `frontend/.env.example`, `frontend/.env` (local, no se sube a Git).
- **Dependencias:** T02, T03.
- **Resultado esperado:** Archivos de ejemplo con variables documentadas y archivos locales de entorno configurados para desarrollo.
- **Criterios de terminación:** Existen los archivos .env.example con todas las variables necesarias, y los archivos .env locales están cargando correctamente en backend y frontend.
- **Pruebas:** Verificar que el backend lea PORT y DATABASE_URL de .env, y que el frontend lea VITE_API_URL de .env.

### T05 — Configurar scripts de inicio y verificación de integración básica

- **Descripción:** Definir scripts en package.json (dev, start, build) para backend y frontend, y verificar que ambos entornos corran simultáneamente sin conflictos de puerto.
- **Archivos que deberán crearse o modificarse:** `backend/package.json` (scripts), `frontend/package.json` (scripts).
- **Dependencias:** T02, T03, T04.
- **Resultado esperado:** Scripts `npm run dev` en backend y frontend funcionando de forma independiente.
- **Criterios de terminación:** Backend y frontend pueden iniciarse en paralelo, cada uno en su puerto, sin errores de conflicto.
- **Pruebas:** Ejecutar ambos servidores en terminales separados y confirmar que responden en sus respectivos puertos.


## 3. CRITERIOS GENERALES DE ACEPTACIÓN

Antes de considerar una fase completada, debe cumplirse lo siguiente:
- Todo el código de la fase está versionado en Git (rama develop).
- Se han ejecutado las pruebas definidas para cada tarea.
- No hay errores críticos sin resolver en el entorno de desarrollo local.
- La documentación mínima (README actualizado si aplica) está presente.

---

**Nota:** Las siguientes secciones contienen el detalle de cada fase con sus tareas, identificadores, archivos, dependencias, resultados esperados, criterios de terminación y pruebas. Se insertan a continuación para completar el documento.

---

## 5. FASE 2 — BASE DE DATOS

**Objetivo:** Diseñar el modelo de datos completo con Prisma, definir los 5 roles, categorías, incidencias con ubicación obligatoria, historial inmutable, ejecutar `prisma db push` y poblar datos iniciales (seed) sobre MySQL local (base de datos `unihelp`, usuario `root` sin contraseña en `127.0.0.1:3306`).

### T06 — Instalar y configurar Prisma con MySQL

- **Descripción:** Instalar Prisma como dependencia de desarrollo y producción, inicializar prisma/schema.prisma y configurar el proveedor MySQL.
- **Archivos que deberán crearse o modificarse:** `backend/prisma/schema.prisma`, `backend/package.json` (prisma como dependencia).
- **Dependencias:** T02, T04.
- **Resultado esperado:** Prisma inicializado, archivo schema.prisma con configuración de MySQL (`provider = "mysql"`) y cliente generado.
- **Criterios de terminación:** `npx prisma init` ejecutado, schema.prisma apunta a MySQL mediante `DATABASE_URL="mysql://root@127.0.0.1:3306/unihelp"`.
- **Pruebas:** Ejecutar `npx prisma validate` y verificar que no haya errores de configuración.

### T07 — Definir modelo de Usuarios y Roles (5 actores)

- **Descripción:** Crear entidades en schema.prisma para usuarios y roles, incluyendo los 5 actores: Alumno, Docente, Personal de soporte, Coordinador, Administrador. Campo rol con restricción a los 5 valores permitidos.
- **Archivos que deberán crearse o modificarse:** `backend/prisma/schema.prisma` (modelos User, Role).
- **Dependencias:** T06.
- **Resultado esperado:** Modelo de datos con usuarios asociados a un rol, los 5 roles definidos como valores válidos o tabla de roles.
- **Criterios de terminación:** schema.prisma compila sin errores y contempla los 5 roles institucionales.
- **Pruebas:** `npx prisma validate` exitoso; revisión visual de que existan los 5 roles en el modelo.

### T08 — Definir modelo de Categorías e Incidencias (con ubicación obligatoria)

- **Descripción:** Crear entidades Categoría e Incidencia en schema.prisma. La incidencia debe tener campos obligatorios: título, descripción, categoríaId, prioridad, ubicación/aula/laboratorio, usuarioId (quien reporta), estado, responsableId (opcional hasta asignación).
- **Archivos que deberán crearse o modificarse:** `backend/prisma/schema.prisma` (modelos Category, Incidence).
- **Dependencias:** T06, T07.
- **Resultado esperado:** Modelo de datos con categorías predefinidas (Equipos de cómputo, Internet/Red, Proyectores/Audiovisual, Mobiliario, Infraestructura) e incidencia con ubicación obligatoria.
- **Criterios de terminación:** schema.prisma compila, campo ubicación marcado como obligatorio en el modelo Incidence.
- **Pruebas:** `npx prisma validate` exitoso; verificar que ubicación no sea opcional en el modelo.

### T09 — Definir modelo de Historial de atención (inmutable)

- **Descripción:** Crear entidad IncidenceHistory en schema.prisma para registrar cambios de estado, comentarios, fecha, hora y usuario que ejecutó la acción. Relación 1:N con Incidencia.
- **Archivos que deberán crearse o modificarse:** `backend/prisma/schema.prisma` (modelo IncidenceHistory).
- **Dependencias:** T06, T08.
- **Resultado esperado:** Modelo de historial vinculado a incidencia, con campos para estado anterior, estado nuevo, comentario, usuario y timestamp.
- **Criterios de terminación:** schema.prisma compila y la entidad historial está correctamente relacionada con Incidencia.
- **Pruebas:** `npx prisma validate` exitoso; revisar que exista relación entre Incidence e IncidenceHistory.

### T10 — Ejecutar prisma db push contra MySQL

- **Descripción:** Ejecutar `npx prisma db push` para crear las tablas en MySQL local según schema.prisma.
- **Archivos que deberán crearse o modificarse:** `backend/prisma/schema.prisma` (posibles ajustes tras el push).
- **Dependencias:** T06, T07, T08, T09.
- **Resultado esperado:** Tablas creadas en MySQL: `users`, `categories`, `incidences`, `incidence_histories` (los roles, prioridades y estados son enums de MySQL, no tablas).
- **Criterios de terminación:** `npx prisma db push` ejecutado sin errores; tablas visibles en la base de datos `unihelp`.
- **Pruebas:** Conectar a MySQL y listar tablas (`SHOW TABLES;`) para verificar su existencia.

### T11 — Crear seed inicial de datos (roles, categorías, usuario administrador)

- **Descripción:** Desarrollar script de seed (prisma/seed.js) que inserte los 5 roles, las 5 categorías iniciales y un usuario administrador por defecto para primeras pruebas.
- **Archivos que deberán crearse o modificarse:** `backend/prisma/seed.js`, `backend/package.json` (script prisma db seed).
- **Dependencias:** T06, T07, T08, T10.
- **Resultado esperado:** Base de datos poblada con roles, categorías y al menos un administrador para iniciar sesión y probar el sistema.
- **Criterios de terminación:** `npx prisma db seed` ejecutado sin errores; datos iniciales verificables en la base de datos.
- **Pruebas:** Consultar tablas roles, categories y users para confirmar presencia de datos iniciales.

### T12 — Generar cliente Prisma y verificar conexión

- **Descripción:** Ejecutar `npx prisma generate` para crear el cliente tipado y verificar que el backend puede consultar la base de datos mediante Prisma.
- **Archivos que deberán crearse o modificarse:** `backend/node_modules/.prisma/client` (generado automáticamente), `backend/prisma/schema.prisma` (si requiere ajustes).
- **Dependencias:** T06, T10.
- **Resultado esperado:** Prisma Client generado y listo para importarse en los servicios del backend.
- **Criterios de terminación:** `npx prisma generate` finalizado sin errores; se puede importar PrismaClient en un archivo de prueba.
- **Pruebas:** Crear un script temporal que consulte `prisma.user.findMany()` y retorne resultados sin errores.


---

## 6. FASE 3 — MÓDULO DE USUARIOS Y AUTENTICACIÓN

**Objetivo:** Implementar registro de usuarios, login con JWT, cifrado de contraseñas con bcrypt, middleware de autorización por los 5 roles y consulta/edición de perfil.

### T13 — Implementar cifrado de contraseñas con bcrypt

- **Descripción:** Crear servicio de utilidad para hashear contraseñas antes de almacenar y comparar contraseñas durante el login usando bcrypt.
- **Archivos que deberán crearse o modificarse:** `backend/src/utils/password.js` (o `backend/src/services/authService.js`).
- **Dependencias:** T02, T07, T12.
- **Resultado esperado:** Función `hashPassword(plainPassword)` y `comparePassword(plain, hashed)` disponibles y probadas.
- **Criterios de terminación:** Se puede hashear una contraseña y verificarla correctamente; el hash no es reversible a simple vista.
- **Pruebas:** Ejecutar script de prueba que hashee "contraseña123" y verifique que `comparePassword` retorne true con el mismo valor y false con uno diferente.

### T14 — Crear endpoint de registro de usuario (POST /auth/register)

- **Descripción:** Endpoint que recibe nombre, correo, contraseña y rol (uno de los 5 permitidos), hashea la contraseña y crea el usuario en la base de datos. Validar que el correo no exista previamente.
- **Archivos que deberán crearse o modificarse:** `backend/src/routes/authRoutes.js`, `backend/src/controllers/authController.js`, `backend/src/services/authService.js`.
- **Dependencias:** T13, T12.
- **Resultado esperado:** Endpoint funcional que crea usuarios y devuelve datos del usuario sin la contraseña.
- **Criterios de terminación:** POST /auth/register crea usuario, retorna 201, y rechaza duplicados de correo con 400/409.
- **Pruebas:** Probar con Postman: registro exitoso, intento de correo duplicado (debe fallar), rol inválido (debe fallar).

### T15 — Crear endpoint de login (POST /auth/login) y generación de JWT

- **Descripción:** Endpoint que recibe correo y contraseña, verifica credenciales, genera token JWT firmado con secreto y expiración, y lo retorna al cliente.
- **Archivos que deberán crearse o modificarse:** `backend/src/routes/authRoutes.js`, `backend/src/controllers/authController.js`, `backend/src/services/authService.js`, `backend/src/utils/jwt.js`.
- **Dependencias:** T13, T14.
- **Resultado esperado:** Endpoint de login que valida credenciales y devuelve token JWT válido.
- **Criterios de terminación:** Credenciales correctas retornan token JWT; credenciales incorrectas retornan 401.
- **Pruebas:** Probar con Postman: login exitoso (token recibido), contraseña incorrecta (401), usuario inexistente (401).

### T16 — Implementar middleware de autenticación (verificación de JWT)

- **Descripción:** Middleware que intercepta peticiones a rutas protegidas, extrae el token del header Authorization, lo valida y adjunta el usuario autenticado al objeto request.
- **Archivos que deberán crearse o modificarse:** `backend/src/middleware/authMiddleware.js`.
- **Dependencias:** T15, T04 (JWT_SECRET en .env).
- **Resultado esperado:** Middleware funcional que protege rutas y anexa `req.user` con datos del token.
- **Criterios de terminación:** Rutas sin token retornan 401; rutas con token válido continúan al controlador.
- **Pruebas:** Probar con Postman: petición a ruta protegida sin token (401), con token inválido (401), con token válido (200).

### T17 — Implementar middleware de autorización por roles (RBAC)

- **Descripción:** Middleware que verifica que el rol del usuario autenticado esté permitido para acceder a una ruta o acción específica (Alumno, Docente, Soporte, Coordinador, Administrador).
- **Archivos que deberán crearse o modificarse:** `backend/src/middleware/roleMiddleware.js`.
- **Dependencias:** T16, T07 (modelo de roles).
- **Resultado esperado:** Middleware que restringe acceso según el rol del usuario (ej. solo Administrador puede gestionar usuarios).
- **Criterios de terminación:** Usuario con rol no permitido recibe 403; usuario con rol permitido accede normalmente.
- **Pruebas:** Probar con Postman: Alumno intentando acceder a ruta de Administrador (403), Administrador accediendo (200).

### T18 — Crear endpoint de perfil de usuario (GET /auth/me y PUT /auth/me)

- **Descripción:** Endpoints para que cualquier usuario autenticado consulte su propio perfil y actualice sus datos personales (nombre, correo, contraseña opcional).
- **Archivos que deberán crearse o modificarse:** `backend/src/routes/authRoutes.js`, `backend/src/controllers/userController.js`, `backend/src/services/userService.js`.
- **Dependencias:** T14, T16, T13.
- **Resultado esperado:** Usuario autenticado puede ver y editar su propio perfil; no puede ver el perfil de otros usuarios.
- **Criterios de terminación:** GET /auth/me retorna datos del usuario autenticado sin contraseña; PUT /auth/me actualiza campos permitidos.
- **Pruebas:** Probar con Postman: GET /auth/me con token válido retorna perfil; PUT /auth/me actualiza nombre; intento de acceder a perfil de otro usuario (403/404 según diseño).

---

**Nota:** Las siguientes secciones contienen las fases 4 a 9 con sus respectivas tareas. Se insertan a continuación para completar el documento.

---

## 7. FASE 4 — MÓDULO DE INCIDENCIAS

**Objetivo:** Implementar CRUD completo de incidencias, filtros por rol y propiedad del usuario, y aplicación de reglas de negocio RB01–RB10 relacionadas con incidencias.

### T19 — Crear endpoint de listado de incidencias (GET /incidences)

- **Descripción:** Endpoint que devuelve incidencias según el rol del usuario autenticado: Alumno/Docente ven solo las suyas; Personal de soporte ve las asignadas y pendientes; Coordinador ve las de su área; Administrador ve todas.
- **Archivos que deberán crearse o modificarse:** `backend/src/routes/incidenceRoutes.js`, `backend/src/controllers/incidenceController.js`, `backend/src/services/incidenceService.js`.
- **Dependencias:** T16, T17, T12.
- **Resultado esperado:** Listado filtrado correctamente según el rol del usuario.
- **Criterios de terminación:** Cada rol recibe solo las incidencias que debe ver según matriz_actores.md.
- **Pruebas:** Probar con Postman usando tokens de cada rol: Alumno ve solo sus incidencias, Administrador ve todas, etc.

### T20 — Crear endpoint de creación de incidencia (POST /incidences)

- **Descripción:** Endpoint para registrar una nueva incidencia con título, descripción, categoría, prioridad y ubicación obligatoria. El usuario autenticado queda como creador; estado inicial Pendiente.
- **Archivos que deberán crearse o modificares:** `backend/src/routes/incidenceRoutes.js`, `backend/src/controllers/incidenceController.js`, `backend/src/services/incidenceService.js`.
- **Dependencias:** T16, T08 (modelo incidencia con ubicación obligatoria).
- **Resultado esperado:** Nueva incidencia creada en estado Pendiente con ubicación obligatoria validada.
- **Criterios de terminación:** POST /incidences crea incidencia con todos los campos obligatorios; falta ubicación retorna 400.
- **Pruebas:** Probar con Postman: creación exitosa (201), falta ubicación (400), falta categoría (400), usuario no autenticado (401).

### T21 — Crear endpoint de detalle de incidencia (GET /incidences/:id)

- **Descripción:** Endpoint para consultar el detalle de una incidencia específica, incluyendo su historial de atención. Acceso restringido según rol y propiedad.
- **Archivos que deberán crearse o modificares:** `backend/src/routes/incidenceRoutes.js`, `backend/src/controllers/incidenceController.js`, `backend/src/services/incidenceService.js`.
- **Dependencias:** T16, T17, T09 (modelo historial).
- **Resultado esperado:** Usuario puede ver detalle de incidencias que tiene permitido ver, incluido historial.
- **Criterios de terminación:** GET /incidences/:id retorna detalle con historial; acceso no autorizado retorna 403/404.
- **Pruebas:** Probar con Postman: detalle de incidencia propia (200), detalle de incidencia ajena como Alumno (403), incidencia inexistente (404).

### T22 — Implementar reglas de negocio de edición y cancelación (RB02)

- **Descripción:** Lógica que permite al creador editar o cancelar su incidencia solo mientras esté en estado Pendiente. Bloquear modificaciones una vez Asignada, En Proceso o Resuelta.
- **Archivos que deberán crearse o modificares:** `backend/src/services/incidenceService.js`, `backend/src/middleware/incidenceMiddleware.js` (opcional).
- **Dependencias:** T20, T21, T17.
- **Resultado esperado:** Solo el creador puede editar/cancelar en estado Pendiente; otros estados bloquean la operación.
- **Criterios de terminación:** Edición en Pendiente permitida (200); edición en Asignada/En Proceso/Resuelta bloqueada (403/400).
- **Pruebas:** Probar con Postman: editar incidencia Pendiente propia (200), editar incidencia Asignada propia (403), editar incidencia de otro usuario (403).

### T23 — Crear endpoint de eliminación de incidencia (DELETE /incidences/:id)

- **Descripción:** Endpoint para cancelar/eliminar una incidencia solo por su creador y solo en estado Pendiente. Administrador puede eliminar cualquier incidencia.
- **Archivos que deberán crearse o modificares:** `backend/src/routes/incidenceRoutes.js`, `backend/src/controllers/incidenceController.js`, `backend/src/services/incidenceService.js`.
- **Dependencias:** T22, T17.
- **Resultado esperado:** Incidencia eliminada/cancelada correctamente con restricciones de rol y estado.
- **Criterios de terminación:** DELETE /incidences/:id retorna 204 si es permitido; 403 si no cumple reglas de negocio.
- **Pruebas:** Probar con Postman: eliminar propia Pendiente (204), eliminar propia Asignada (403), eliminar ajena como Alumno (403), eliminar cualquiera como Administrador (204).

### T24 — Implementar filtros por categoría, prioridad y estado

- **Descripción:** Agregar parámetros de consulta opcionales al listado de incidencias para filtrar por categoría, prioridad y estado, según los permisos del rol.
- **Archivos que deberán crearse o modificares:** `backend/src/routes/incidenceRoutes.js`, `backend/src/services/incidenceService.js`.
- **Dependencias:** T19, T08.
- **Resultado esperado:** Listado filtrado por categoría, prioridad y estado sin perder restricciones de rol.
- **Criterios de terminación:** Filtros funcionan combinados y respetan visibilidad por rol.
- **Pruebas:** Probar con Postman: filtrar por prioridad Alta, filtrar por categoría Proyectores, combinar estado + categoría.

---

**Nota:** Las siguientes secciones contienen las fases 5 a 9 con sus respectivas tareas. Se insertan a continuación para completar el documento.



---

## 8. FASE 5 — MÓDULO DE ASIGNACIONES

**Objetivo:** Implementar asignación manual de responsables por Coordinador/Administrador, autoasignación y gestión de incidencias por Personal de soporte.

### T25 — Crear endpoint de asignación de responsable (PATCH /incidences/:id/assign)

- **Descripción:** Endpoint que permite a Coordinador o Administrador asignar o reasignar una incidencia a un usuario con rol Personal de soporte. Registra el cambio en el historial.
- **Archivos que deberán crearse o modificarse:** `backend/src/routes/assignmentRoutes.js`, `backend/src/controllers/assignmentController.js`, `backend/src/services/assignmentService.js`.
- **Dependencias:** T16, T17, T21, T09 (historial).
- **Resultado esperado:** Incidencia asignada a un soporte, estado cambia a Asignada y se registra en historial.
- **Criterios de terminación:** Coordinador/Administrador pueden asignar; Alumno/Docente no pueden (403); soporte asignado recibe la incidencia.
- **Pruebas:** Probar con Postman: Coordinador asigna incidencia (200), Alumno intenta asignar (403), incidencia inexistente (404).

### T26 — Implementar autoasignación de incidencias pendientes por soporte

- **Descripción:** Endpoint que permite a Personal de soporte tomar una incidencia en estado Pendiente y asignársela a sí mismo (cambia a Asignada).
- **Archivos que deberán crearse o modificarse:** `backend/src/routes/assignmentRoutes.js`, `backend/src/services/assignmentService.js`.
- **Dependencias:** T16, T17, T25.
- **Resultado esperado:** Soporte puede autoasignarse una incidencia Pendiente; otros roles no pueden (403).
- **Criterios de terminación:** Soporte se autoasigna correctamente (200); incidencia ya asignada no se puede tomar (400).
- **Pruebas:** Probar con Postman: Soporte toma incidencia Pendiente (200), Alumno intenta autoasignar (403), incidencia ya Asignada no se puede tomar (400).

### T27 — Implementar reasignación de responsable

- **Descripción:** Endpoint que permite a Coordinador (dentro de su área) o Administrador (global) cambiar el responsable de una incidencia ya asignada.
- **Archivos que deberán crearse o modificarse:** `backend/src/routes/assignmentRoutes.js`, `backend/src/services/assignmentService.js`.
- **Dependencias:** T25, T17.
- **Resultado esperado:** Responsable de una incidencia puede ser cambiado; se registra en historial.
- **Criterios de terminación:** Reasignación exitosa (200); Coordinador reasigna fuera de su área (403).
- **Pruebas:** Probar con Postman: Administrador reasigna cualquier incidencia (200), Coordinador reasigna de su área (200), Coordinador reasigna de otra área (403).

### T28 — Consultar incidencias asignadas al soporte autenticado

- **Descripción:** Endpoint que permite a Personal de soporte listar las incidencias que le están asignadas actualmente.
- **Archivos que deberán crearse o modificarse:** `backend/src/routes/assignmentRoutes.js`, `backend/src/services/assignmentService.js`.
- **Dependencias:** T16, T19.
- **Resultado esperado:** Soporte ve solo sus incidencias asignadas.
- **Criterios de terminación:** GET /assignments/my-incidences retorna incidencias asignadas al usuario autenticado con rol soporte.
- **Pruebas:** Probar con Postman: Soporte ve sus asignadas (200), Alumno intenta acceder (403).

---

**Nota:** Las siguientes secciones contienen las fases 6 a 9 con sus respectivas tareas. Se insertan a continuación para completar el documento.


---

## 9. FASE 6 — MÓDULO DE SEGUIMIENTO E HISTORIAL

**Objetivo:** Implementar transiciones válidas de estados (Pendiente → Asignada → En Proceso → Resuelta), cierre obligatorio con comentario de solución e historial inmutable.

### T29 — Implementar control de transiciones de estados válidos

- **Descripción:** Lógica que valida que una incidencia solo pueda avanzar en el flujo Pendiente → Asignada → En Proceso → Resuelta. No permitir saltos de estado ni retrocesos salvo acción de Administrador.
- **Archivos que deberán crearse o modificarse:** `backend/src/services/incidenceService.js`, `backend/src/utils/stateMachine.js` (opcional).
- **Dependencias:** T21, T25, T09.
- **Resultado esperado:** Cambios de estado solo permiten transiciones válidas; transiciones inválidas retornan 400.
- **Criterios de terminación:** Pendiente→Asignada (200), Asignada→En Proceso (200), En Proceso→Resuelta (200), Pendiente→Resuelta directamente (400), Resuelta→En Proceso (400).
- **Pruebas:** Probar con Postman: todas las transiciones válidas e inválidas.

### T30 — Implementar cierre de incidencia con comentario de solución obligatorio

- **Descripción:** Al marcar una incidencia como Resuelta, el responsable asignado o Administrador debe registrar un comentario de solución. Este comentario se guarda en el historial.
- **Archivos que deberán crearse o modificarse:** `backend/src/routes/incidenceRoutes.js`, `backend/src/controllers/incidenceController.js`, `backend/src/services/incidenceService.js`.
- **Dependencias:** T29, T21, T09.
- **Resultado esperado:** Incidencia en estado Resuelta solo si se proporciona comentario de solución.
- **Criterios de terminación:** Cierre con comentario (200); cierre sin comentario (400); cierre por usuario no autorizado (403).
- **Pruebas:** Probar con Postman: soporte asignado cierra con comentario (200), cierre sin comentario (400), Alumno intenta cerrar (403).

### T31 — Crear endpoint de historial de atención por incidencia (GET /incidences/:id/history)

- **Descripción:** Endpoint que devuelve el historial completo de cambios de estado y comentarios de una incidencia, ordenado cronológicamente.
- **Archivos que deberán crearse o modificarse:** `backend/src/routes/incidenceRoutes.js`, `backend/src/controllers/incidenceController.js`, `backend/src/services/incidenceService.js`.
- **Dependencias:** T09, T21, T16.
- **Resultado esperado:** Historial accesible para usuarios con permiso de ver la incidencia.
- **Criterios de terminación:** GET /incidences/:id/history retorna lista de entradas con fecha, hora, usuario, estado anterior, estado nuevo y comentario.
- **Pruebas:** Probar con Postman: historial de incidencia propia (200), acceso no autorizado (403).

### T32 — Garantizar inmutabilidad del historial (RB09)

- **Descripción:** Aplicar restricciones a nivel de aplicación para que las entradas del historial no puedan ser editadas ni eliminadas una vez creadas. Solo creación permitida.
- **Archivos que deberán crearse o modificarse:** `backend/src/services/incidenceService.js`, `backend/src/middleware/incidenceMiddleware.js`.
- **Dependencias:** T09, T31.
- **Resultado esperado:** No existen endpoints PUT/DELETE para historial; intentos de modificar entradas retornan error.
- **Criterios de terminación:** Historial solo se escribe al cambiar estado o agregar comentario; no hay operaciones de actualización o eliminación en IncidenceHistory.
- **Pruebas:** Intentar PUT/DELETE en historial (debe retornar 405 o no existir la ruta); verificar que entradas existentes no cambian.

---

**Nota:** Las siguientes secciones contienen las fases 7 a 9 con sus respectivas tareas. Se insertan a continuación para completar el documento.


---

## 10. FASE 7 — DESARROLLO FRONTEND EN REACT

**Objetivo:** Implementar vistas por rol, formularios con ubicación obligatoria, panel de seguimiento e indicadores en pantalla, consumiendo la API del backend.

### T33 — Crear estructura de rutas y navegación por rol en React Router

- **Descripción:** Configurar react-router-dom con rutas públicas (login, registro) y protegidas (dashboard, incidencias, asignaciones, administración), redirigiendo según el rol del usuario autenticado.
- **Archivos que deberán crearse o modificarse:** `frontend/src/router/index.jsx`, `frontend/src/App.jsx`, `frontend/src/components/PrivateRoute.jsx`, `frontend/src/components/RoleGuard.jsx`.
- **Dependencias:** T03, T16, T17.
- **Resultado esperado:** Navegación funcional que restringe vistas según el rol almacenado en el token JWT.
- **Criterios de terminación:** Alumno no puede acceder a ruta de administración; Administrador puede acceder a todas las rutas.
- **Pruebas:** Navegar manualmente a rutas restringidas con diferentes roles y verificar redirección o acceso denegado.

### T34 — Implementar vistas de login y registro

- **Descripción:** Pantallas públicas para iniciar sesión y registrar nuevos usuarios, con validación de campos y envío al backend.
- **Archivos que deberán crearse o modificarse:** `frontend/src/pages/Login.jsx`, `frontend/src/pages/Register.jsx`, `frontend/src/components/LoginForm.jsx`, `frontend/src/components/RegisterForm.jsx`.
- **Dependencias:** T14, T15, T33.
- **Resultado esperado:** Usuario puede registrarse e iniciar sesión; el token JWT se almacena localmente (localStorage o similar).
- **Criterios de terminación:** Login exitoso redirige al dashboard según rol; registro exitoso crea cuenta y permite iniciar sesión.
- **Pruebas:** Probar login con credenciales válidas e inválidas; registro con correo duplicado.

### T35 — Implementar formulario de reporte de incidencias con ubicación obligatoria

- **Descripción:** Vista para que Alumno y Docente creen incidencias con campos: título, descripción, categoría, prioridad y ubicación/aula/laboratorio (obligatorio).
- **Archivos que deberán crearse o modificarse:** `frontend/src/pages/ReportIncidence.jsx`, `frontend/src/components/IncidenceForm.jsx`.
- **Dependencias:** T20, T33.
- **Resultado esperado:** Formulario valida que ubicación no esté vacía antes de enviar; envía POST al backend.
- **Criterios de terminación:** Envío exitoso muestra incidencia creada; ubicación vacía bloquea el envío con mensaje de error.
- **Pruebas:** Probar envío con todos los campos (201), sin ubicación (error de validación frontend), sin categoría (error).

### T36 — Implementar vista de listado y detalle de incidencias por rol

- **Descripción:** Pantallas que muestran incidencias según el rol: propias (Alumno/Docente), asignadas (Soporte), de su área (Coordinador), todas (Administrador), con detalle e historial.
- **Archivos que deberán crearse o modificarse:** `frontend/src/pages/IncidenceList.jsx`, `frontend/src/pages/IncidenceDetail.jsx`, `frontend/src/components/IncidenceCard.jsx`.
- **Dependencias:** T19, T21, T33.
- **Resultado esperado:** Cada rol ve las incidencias que le corresponden; detalle incluye historial de atención.
- **Criterios de terminación:** Alumno ve solo sus incidencias; Administrador ve todas; detalle muestra historial inmutable.
- **Pruebas:** Navegar como diferentes roles y verificar visibilidad correcta de incidencias.


### T37 — Implementar panel de seguimiento e indicadores en pantalla

- **Descripción:** Vista para Coordinador y Administrador con métricas: total de incidencias, por estado, por prioridad, por categoría, tiempo promedio de resolución (vista en pantalla, sin exportación PDF).
- **Archivos que deberán crearse o modificarse:** `frontend/src/pages/Dashboard.jsx`, `frontend/src/components/MetricsCards.jsx`, `frontend/src/components/Charts.jsx`.
- **Dependencias:** T16, T24, T33.
- **Resultado esperado:** Panel muestra indicadores actualizados desde la API, solo para roles autorizados.
- **Criterios de terminación:** Dashboard carga métricas desde backend; Alumno/Docente no pueden acceder (redirección o acceso denegado).
- **Pruebas:** Verificar que métricas coinciden con datos de la base de datos; acceso restringido para roles no autorizados.

### T38 — Implementar vistas de asignaciones y gestión de responsables

- **Descripción:** Vistas para Coordinador y Administrador para asignar/reasignar responsables; vista para Soporte para ver incidencias asignadas y autoasignarse pendientes.
- **Archivos que deberán crearse o modificarse:** `frontend/src/pages/Assignments.jsx`, `frontend/src/pages/MyAssignments.jsx`, `frontend/src/components/AssignmentForm.jsx`.
- **Dependencias:** T25, T26, T27, T28, T33.
- **Resultado esperado:** Coordinador/Administrador pueden asignar; Soporte puede autoasignarse y ver sus asignadas.
- **Criterios de terminación:** Asignación exitosa actualiza la lista; autoasignación funciona solo para Soporte.
- **Pruebas:** Probar asignación como Coordinador, autoasignación como Soporte, intento de asignación como Alumno (bloqueado).

### T39 — Implementar vista de administración de usuarios y categorías

- **Descripción:** Vista exclusiva de Administrador para gestionar usuarios (ver, editar rol, desactivar) y categorías (crear, editar, desactivar).
- **Archivos que deberán crearse o modificarse:** `frontend/src/pages/AdminUsers.jsx`, `frontend/src/pages/AdminCategories.jsx`, `frontend/src/components/UserTable.jsx`, `frontend/src/components/CategoryTable.jsx`.
- **Dependencias:** T14, T17, T33.
- **Resultado esperado:** Administrador puede gestionar usuarios y categorías; otros roles no ven estas vistas.
- **Criterios de terminación:** Administrador crea/edita usuario y categoría; Docente intenta acceder (redireccionado o 403).
- **Pruebas:** Probar CRUD de usuarios y categorías como Administrador; acceso como Docente bloqueado.

---

## 11. FASE 8 — INTEGRACIÓN FRONTEND-BACKEND

**Objetivo:** Conectar el frontend React con la API REST del backend mediante Axios/Fetch, gestionar el token JWT en el cliente y proteger rutas por rol en el navegador.

### T40 — Configurar cliente HTTP (Axios) y base de la API en frontend

- **Descripción:** Crear instancia de Axios con la URL base del backend (desde variables de entorno), configurar interceptores para inyectar el token JWT en cada petición y manejar respuestas de error (401, 403).
- **Archivos que deberán crearse o modificarse:** `frontend/src/api/axiosInstance.js`, `frontend/src/api/index.js` (agrupación de endpoints).
- **Dependencias:** T03, T04, T15, T16.
- **Resultado esperado:** Todas las peticiones del frontend llevan el token JWT automáticamente; errores 401 cierran sesión y redirigen al login.
- **Criterios de terminación:** Petición a endpoint protegido sin token en localStorage retorna 401 y el cliente maneja el error; con token válido recibe 200.
- **Pruebas:** Probar que el interceptor agrega el header Authorization con el token almacenado.

### T41 — Implementar manejo de autenticación en el cliente (login, logout, persistencia de token)

- **Descripción:** Lógica en React para almacenar el token JWT tras el login, leerlo en la carga de la aplicación, y eliminarlo al cerrar sesión. Redireccionar al dashboard según el rol del token.
- **Archivos que deberán crearse o modificarse:** `frontend/src/context/AuthContext.jsx` (o `useAuth` hook), `frontend/src/pages/Login.jsx` (actualizado), `frontend/src/components/Navbar.jsx` (botón cerrar sesión).
- **Dependencias:** T15, T33, T34.
- **Resultado esperado:** Usuario inicia sesión, el token se guarda, se recupera al recargar la página, y el logout lo elimina y redirige al login.
- **Criterios de terminación:** Tras login, refrescar la página no cierra sesión; al hacer logout, el token se elimina y se redirige a login.
- **Pruebas:** Probar login, cerrar pestaña y volver (sesión persistente); hacer clic en cerrar sesión y verificar redirección.

### T42 — Implementar protección de rutas por rol en el frontend

- **Descripción:** Componentes PrivateRoute y RoleGuard que validan el token y el rol del usuario antes de renderizar vistas protegidas, redirigiendo al login o mostrando acceso denegado.
- **Archivos que deberán crearse o modificarse:** `frontend/src/components/PrivateRoute.jsx`, `frontend/src/components/RoleGuard.jsx`, `frontend/src/router/index.jsx` (actualizado con roles).
- **Dependencias:** T33, T17, T41.
- **Resultado esperado:** Un Alumno no puede navegar a la vista de administración; un Docente no puede acceder al panel de Coordinador.
- **Criterios de terminación:** Intento de acceso a ruta no permitida redirige a /access-denied o al dashboard permitido.
- **Pruebas:** Navegar manualmente a URLs restringidas con diferentes roles y verificar comportamiento.

### T43 — Conectar vistas de frontend con endpoints de incidencias, asignaciones e historial

- **Descripción:** Integrar todos los formularios y listados del frontend con los endpoints del backend (crear incidencia, listar, detalle, cambiar estado, asignar, ver historial), manejando estados de carga y errores.
- **Archivos que deberán crearse o modificarse:** `frontend/src/pages/ReportIncidence.jsx`, `frontend/src/pages/IncidenceList.jsx`, `frontend/src/pages/IncidenceDetail.jsx`, `frontend/src/pages/Assignments.jsx`, `frontend/src/api/incidenceApi.js`.
- **Dependencias:** T19, T20, T21, T25, T31, T35, T36, T38.
- **Resultado esperado:** El frontend crea, consulta y actualiza incidencias correctamente mediante la API real; se muestran mensajes de éxito y error.
- **Criterios de terminación:** Crear incidencia desde el frontend se refleja en la base de datos; cambiar estado desde el frontend se persiste.
- **Pruebas:** Probar flujo completo: crear incidencia como Alumno, verla como Administrador, asignarla como Coordinador, cambiar estado como Soporte.

### T44 — Validar CORS y comunicación entre puertos de desarrollo

- **Descripción:** Configurar CORS en el backend para permitir peticiones desde el frontend en puerto de desarrollo (ej. http://localhost:5173), y verificar que no haya bloqueos de navegador.
- **Archivos que deberán crearse o modificarse:** `backend/server.js` (middleware cors), `frontend/.env` (VITE_API_URL correcto).
- **Dependencias:** T02, T03, T04, T40.
- **Resultado esperado:** El navegador no bloquea peticiones del frontend al backend por políticas CORS.
- **Criterios de terminación:** Peticiones desde `http://localhost:5173` a `http://localhost:3000` (u otro puerto) responden sin error CORS.
- **Pruebas:** Abrir consola del navegador y verificar que no hay errores de CORS al hacer peticiones.

---

**Nota:** La siguiente sección contiene la Fase 9 con sus respectivas tareas. Se inserta a continuación para completar el documento.

---

## 12. FASE 9 — PRUEBAS Y VALIDACIÓN

**Objetivo:** Validar el funcionamiento completo del sistema mediante pruebas de API con Postman, verificar reglas de negocio y seguridad, y documentar la instalación en README.md.

### T45 — Crear colección de Postman para pruebas de API

- **Descripción:** Desarrollar una colección de Postman con todas las peticiones de la API (auth, incidencias, asignaciones, historial, usuarios, categorías), incluyendo variables de entorno y scripts de prueba básicos.
- **Archivos que deberán crearse o modificarse:** `postman/UniHelp.postman_collection.json`, `postman/UniHelp.postman_environment.json`.
- **Dependencias:** Todas las tareas de backend (T13 a T44).
- **Resultado esperado:** Colección de Postman que permite probar cada endpoint con token JWT y validar respuestas.
- **Criterios de terminación:** Cada endpoint tiene al menos una petición en la colección; los scripts validan códigos de estado (200, 201, 400, 401, 403, 404).
- **Pruebas:** Ejecutar la colección en Postman y verificar que todas las peticiones responden según lo esperado.

### T46 — Ejecutar pruebas de reglas de negocio (RB01–RB10)

- **Descripción:** Verificar que cada regla de negocio definida en matriz_actores.md se cumpla en la aplicación: propiedad de incidencias, transiciones de estados, cierre obligatorio, asignación por área, historial inmutable, etc.
- **Archivos que deberán crearse o modificarse:** `backend/src/services/*.js` (ajustes si fallan pruebas), `test/business-rules.test.js` (opcional, pruebas automatizadas).
- **Dependencias:** T29, T30, T31, T32, T22, T23, T25, T27.
- **Resultado esperado:** Todas las reglas de negocio se aplican correctamente; ninguna se puede saltar desde el cliente.
- **Criterios de terminación:** Pruebas de reglas de negocio pasan sin errores críticos.
- **Pruebas:** Ejecutar escenarios de Postman: Alumno no edita incidencia ajena, cierre sin comentario bloqueado, transición Pendiente→Resuelta bloqueada, etc.

### T47 — Ejecutar pruebas de seguridad y control de acceso

- **Descripción:** Validar que JWT sea obligatorio, que contraseñas estén hasheadas (bcrypt), que rutas estén protegidas por rol, y que no haya accesos no autorizados a datos de otros usuarios.
- **Archivos que deberán crearse o modificarse:** `backend/src/middleware/authMiddleware.js`, `backend/src/middleware/roleMiddleware.js` (ajustes si es necesario).
- **Dependencias:** T16, T17, T40, T41.
- **Resultado esperado:** Acceso sin token = 401; rol incorrecto = 403; datos de otro usuario = 403/404; contraseñas no se devuelven en texto plano.
- **Criterios de terminación:** Ninguna vulneración de acceso basada en rol o autenticación pasa la prueba.
- **Pruebas:** Probar con Postman: endpoint protegido sin token, token de Alumno en ruta de Administrador, obtener contraseña en respuesta de usuario.

### T48 — Ejecutar pruebas de integración end-to-end (flujo completo)

- **Descripción:** Ejecutar el flujo completo de una incidencia desde el frontend: creación como Alumno/Docente, visualización como Coordinador, asignación, cambio de estado como Soporte, cierre, y verificación de historial.
- **Archivos que deberán crearse o modificarse:** Ninguno nuevo (pruebas manuales sobre la aplicación completa).
- **Dependencias:** T43, T44, T35, T36, T38, T29, T30.
- **Resultado esperado:** El flujo completo funciona desde la interfaz de usuario hasta la base de datos sin interrupciones.
- **Criterios de terminación:** Un usuario puede completar todo el ciclo de vida de una incidencia desde el navegador.
- **Pruebas:** Navegar como Alumno (crear incidencia), como Coordinador (asignar), como Soporte (cambiar a En Proceso y Resuelta con comentario), y verificar historial.

### T49 — Actualizar README.md con guía de instalación y despliegue

- **Descripción:** Documentar en el README del repositorio los requisitos previos, pasos de instalación (backend, frontend, base de datos), variables de entorno, comandos de inicio y cómo ejecutar pruebas con Postman.
- **Archivos que deberán crearse o modificarse:** `README.md` (raíz, actualizado completo).
- **Dependencias:** Todas las tareas anteriores.
- **Resultado esperado:** Un nuevo desarrollador puede clonar el repositorio y levantar el entorno de desarrollo siguiendo el README.
- **Criterios de terminación:** README incluye: prerequisitos, instalación paso a paso, configuración de .env, ejecución de backend y frontend, seed de base de datos, y colección de Postman.
- **Pruebas:** Seguir el README desde cero en una máquina limpia y verificar que el sistema levanta correctamente.

---

## 13. CRONOGRAMA SUGERIDO (REFERENCIA)

| Fase | Duración estimada | Dependencia |
|------|-------------------|-------------|
| F1. Configuración del proyecto | 1-2 días | Ninguna |
| F2. Base de datos | 2-3 días | F1 |
| F3. Usuarios y Autenticación | 2-3 días | F1, F2 |
| F4. Incidencias | 3-4 días | F1, F2, F3 |
| F5. Asignaciones | 2 días | F3, F4 |
| F6. Seguimiento e Historial | 2 días | F4, F5 |
| F7. Frontend React | 5-7 días | F1, F3, F4, F5, F6 |
| F8. Integración Frontend-Backend | 2-3 días | F4, F5, F6, F7 |
| F9. Pruebas y validación | 3-5 días | Todas las anteriores |
| **Total estimado** | **22-34 días** | |

---

## 14. CRITERIOS DE FINALIZACIÓN DEL PROYECTO

El proyecto se considera listo para entrega cuando:
1. Todas las 49 tareas (T01–T49) están marcadas como completadas.
2. El flujo end-to-end (crear, asignar, seguir, cerrar incidencia) funciona desde el frontend.
3. Las pruebas de Postman de la colección pasan sin errores críticos.
4. El README.md permite instalar y ejecutar el proyecto desde cero.
5. El código está versionado en la rama develop de GitHub.
6. No hay errores críticos pendientes en el entorno de desarrollo local.

---

**Nota:** Este documento es un plan de trabajo. No se ha escrito código fuente todavía. Queda pendiente de su revisión y aprobación antes de iniciar la implementación de la Fase 1.



