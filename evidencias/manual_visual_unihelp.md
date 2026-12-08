# MANUAL VISUAL DE UNIHELP

**Sistema Centralizado de Reportes e Incidencias**  
Documentación ilustrada del sistema en funcionamiento  
**Fecha de capturas:** 08/12/2026 · **Versión:** 1.1 · **Rama:** `develop` / `main`

---

## 1. QUÉ ES UNIHELP

UniHelp es una aplicación web para reportar y atender incidencias de la institución: equipos de cómputo, red, proyectores, mobiliario e infraestructura.

Cada incidencia recorre un ciclo controlado y auditado:

```text
PENDIENTE → ASIGNADA → EN_PROCESO → RESUELTA
        ↘ CANCELADA
```

El sistema tiene tres piezas:

| Pieza | Tecnología |
|-------|------------|
| Interfaz | React 18 + Vite 5 (puerto 5173) |
| API REST | Node.js + Express 5 (puerto 3000) |
| Datos | MySQL 8 + Prisma ORM, acceso con JWT y permisos por rol |

---

## 2. INICIO DE SESIÓN

La pantalla de acceso incluye botones rápidos para los cinco perfiles de prueba.

![Pantalla de inicio de sesión](capturas/01-login.png)

**Contraseña para todos los perfiles de prueba:** `Admin123!`

| Rol | Correo |
|-----|--------|
| ALUMNO | `alumno@unihelp.edu` |
| DOCENTE | `docente@unihelp.edu` |
| SOPORTE | `soporte@unihelp.edu` |
| COORDINADOR | `coordinador@unihelp.edu` |
| ADMINISTRADOR | `admin@unihelp.edu` |

Al iniciar sesión, la API devuelve un token JWT. El navegador lo guarda y lo envía en cada petición. Si el token vence, la sesión se cierra y la app vuelve a esta pantalla.

---

## 3. REGISTRO DE ALUMNOS

Cualquier persona puede crear una cuenta de alumno desde el enlace **"Regístrate como alumno"**.

![Formulario de registro](capturas/07-registro.png)

El registro público siempre crea el rol `ALUMNO`. Solo un administrador puede crear otros roles. La contraseña debe tener al menos 8 caracteres.

---

## 4. PANEL PRINCIPAL (ADMINISTRADOR)

El panel muestra el estado del sistema según el rol de la persona que entra.

![Panel del administrador](capturas/02-dashboard.png)

| Tarjeta | Significado |
|---------|-------------|
| Total de incidencias | Incidencias visibles para el rol |
| Pendientes | Registradas y sin técnico |
| En proceso | Asignadas y en atención |
| Resueltas | Cerradas con solución |

Las barras agrupan por estado, prioridad y categoría. El menú lateral cambia según el rol: **Mi bandeja** solo aparece para SOPORTE, COORDINADOR y ADMINISTRADOR.

---

## 5. LISTADO DE INCIDENCIAS Y FILTROS

![Listado de incidencias con filtros](capturas/03-incidencias.png)

- Búsqueda por título, descripción o ubicación, con pausa de 300 ms para no saturar la API.
- Filtros por estado, prioridad y categoría.
- Cada fila muestra categoría, prioridad, estado, quién reportó, técnico asignado y fecha.
- El botón **Ver** abre el detalle.
- Para SOPORTE aparece **Tomar incidencia** en las pendientes sin asignar.
- El backend limita el listado: el ALUMNO y el DOCENTE solo ven sus propias incidencias.

---

## 6. REPORTAR UNA INCIDENCIA

![Formulario de reporte](capturas/05-reportar.png)

Campos obligatorios: título, descripción, ubicación (aula o laboratorio) y categoría. La prioridad se elige de una lista (Baja, Media, Alta, Crítica).

Al guardar, la incidencia nace en estado `PENDIENTE` y se registra la primera entrada del historial.

---

## 7. DETALLE, CAMBIO DE ESTADO E HISTORIAL INMUTABLE

![Detalle de incidencia resuelta](capturas/04-detalle-historial.png)

El detalle reúne toda la trazabilidad de la incidencia:

- **Descripción, ubicación, categoría, prioridad y estado** actual.
- **Solicitante y técnico asignado** con su rol.
- **Cambio de estado**: la lista de estados permitidos depende del rol y del estado actual. Al resolver o cancelar, el comentario es obligatorio.
- **Asignación de técnico**: disponible para COORDINADOR y ADMINISTRADOR.
- **Historial inmutable**: cada línea muestra fecha, autor, rol, transición (`Pendiente → Asignada`) y el comentario. No existen endpoints para editar ni borrar estas entradas.

En la captura se ve el ciclo completo de una incidencia de ejemplo:

| # | Actor | Cambio | Comentario |
|---|-------|--------|------------|
| 1 | Alumno (ALUMNO) | `null → PENDIENTE` | Incidencia registrada con estado inicial PENDIENTE |
| 2 | Coordinador (COORDINADOR) | `PENDIENTE → ASIGNADA` | Asignada al técnico Soporte Técnico |
| 3 | Soporte (SOPORTE) | `ASIGNADA → ASIGNADA` | Nota de seguimiento: fusible dañado |
| 4 | Soporte (SOPORTE) | `ASIGNADA → EN_PROCESO` | Se solicitó un fusible de repuesto |
| 5 | Soporte (SOPORTE) | `EN_PROCESO → RESUELTA` | Se reemplazó el fusible y se probó el equipo |

---

## 8. BANDEJA OPERATIVA DE SOPORTE

![Bandeja del personal de soporte](capturas/06-bandeja-soporte.png)

La bandeja ordena las incidencias asignadas por prioridad y fecha. Tiene tres pestañas con contador: **Activas**, **Resueltas** y **Todas**. Cada tarjeta muestra prioridad, estado, categoría, ubicación, solicitante, número de registros de historial y fecha.

---

## 9. FLUJO COMPLETO VERIFICADO (E2E)

Se ejecutó una prueba real contra la API, sin simulaciones:

1. **ALUMNO** creó una incidencia y la vio en su listado y en sus estadísticas.
2. **COORDINADOR** consultó los técnicos disponibles y la asignó.
3. **SOPORTE** la recibió en su bandeja, agregó una nota, la pasó a `EN_PROCESO` y la cerró como `RESUELTA`.
4. El **historial** mostró las cinco entradas en orden, con los actores correctos.
5. La base de datos se limpió y quedó solo con los datos del seed.

**Resultado:** 20 comprobaciones en PASS, 0 fallos. Detalle completo en [`informe_fase8_cierre.md`](informe_fase8_cierre.md).

---

## 10. CÓMO EJECUTAR EL SISTEMA

```cmd
:: 1. Base de datos (una sola vez)
mysql -u root -e "CREATE DATABASE IF NOT EXISTS unihelp CHARACTER SET utf8mb4;"

:: 2. Backend
cd backend
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
npm run dev

:: 3. Frontend (otra terminal)
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:5173` e iniciar sesión con cualquier perfil de prueba.

Requisitos: Node.js 18 o superior, MySQL 8 en `127.0.0.1:3306` y Git. La guía completa está en el [`README.md`](../README.md).

---

## 11. PERMISOS POR ROL

| Acción | ALUMNO | DOCENTE | SOPORTE | COORDINADOR | ADMINISTRADOR |
|--------|:------:|:-------:|:-------:|:-----------:|:-------------:|
| Crear incidencia | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ver sus incidencias | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ver todas las incidencias | — | — | — | ✅ | ✅ |
| Autoasignarse | — | — | ✅ | — | — |
| Asignar técnico | — | — | — | ✅ | ✅ |
| Cambiar estado | Solo cancelar si es suya y está pendiente | Igual que alumno | Sus asignadas | Según el flujo | Cualquier estado |
| Comentar | Propias | Propias | Asignadas | Todas | Todas |
| Forzar transición | — | — | — | — | ✅ |

---

## 12. ESTADO DEL PROYECTO

| Elemento | Estado |
|----------|--------|
| Backend y base de datos | ✅ Verificados |
| Interfaz React y build de producción | ✅ Build sin errores |
| Prueba E2E del ciclo completo | ✅ 20/20 PASS |
| Documentación (README + 8 informes + este manual) | ✅ Completa |
| Repositorio | ✅ `develop` y `main` sincronizadas |

**Nota sobre las capturas:** se tomaron el 08/12/2026 con Chrome en modo headless a 1440 px de ancho. Para mostrar los estados se crearon tres incidencias de demostración (ids 21–23), que se eliminaron al terminar. Las incidencias ids 18–20 son registros reales del usuario y se conservaron.
