# MATRIZ DE ACTORES Y PERMISOS — SISTEMA UNIHELP

**Documento:** Matriz de actores, responsabilidades y permisos  
**Aplicación:** UniHelp — Sistema Centralizado de Reportes e Incidencias  
**Versión:** 1.1 (Ajuste de alcance y actores)  
**Fecha:** 12/02/2026  
**Estado:** Para revisión y aprobación  
**Nota:** Este documento incorpora los ajustes de alcance solicitados: ubicación obligatoria, archivos adjuntos y exportación a PDF fuera de alcance, y 5 actores institucionales definidos.

---

## 1. CAMBIOS DE ALCANCE APLICADOS

| # | Cambio | Descripción |
|---|--------|-------------|
| CA01 | Ubicación / Aula / Laboratorio obligatorio | Al registrar una incidencia, el campo ubicación/aula/laboratorio es de captura obligatoria. |
| CA02 | Archivos adjuntos fuera de alcance | No se permitirá adjuntar fotos, capturas ni documentos a las incidencias en esta versión. |
| CA03 | Exportación a PDF fuera de alcance | No se generará exportación a PDF. Solo se permite vista de reportes en pantalla y exportación básica (CSV o similar, a definir). |
| CA04 | Actores institucionales | Se definen exactamente 5 actores: Alumno, Docente, Personal de soporte, Coordinador y Administrador. |

---

## 2. MATRIZ DE ACTORES Y RESPONSABILIDADES

| Actor | Tipo | Responsabilidades principales | Operaciones CRUD permitidas | Permisos necesarios |
|-------|------|------------------------------|----------------------------|---------------------|
| Alumno | Principal | Reportar incidencias propias, consultar estado de sus propias incidencias, agregar comentarios en sus propias incidencias, editar/cancelar sus incidencias solo mientras estén Pendiente. | C (incidencias propias), R (sus incidencias, perfil), U (sus incidencias Pendiente, perfil), D (sus incidencias Pendiente) | Autenticado como Alumno. Propiedad de la incidencia. Estado = Pendiente para editar/cancelar. |
| Docente | Principal | Reportar incidencias propias, consultar estado de sus propias incidencias, agregar comentarios en sus propias incidencias, editar/cancelar sus incidencias solo mientras estén Pendiente. | C (incidencias propias), R (sus incidencias, perfil), U (sus incidencias Pendiente, perfil), D (sus incidencias Pendiente) | Autenticado como Docente. Propiedad de la incidencia. Estado = Pendiente para editar/cancelar. |
| Personal de soporte | Principal | Atender incidencias asignadas, actualizar estado de incidencias asignadas (Pendiente→Asignada→En Proceso→Resuelta), agregar comentarios y evidencias de resolución, cerrar incidencias asignadas con comentario de solución. | R (incidencias asignadas y Pendiente para autoasignación), U (estado y comentarios de incidencias asignadas), C (comentarios en incidencias asignadas) | Autenticado como Soporte. Incidencia asignada a él/ella o estado Pendiente (para tomar una). |
| Coordinador | Principal | Supervisar incidencias de su área/facultad, asignar o reasignar responsables (Personal de soporte) dentro de su área, consultar indicadores de su área, validar atención de incidencias. | R (todas las incidencias de su área), U (asignación/reasignación de responsable en su área, cambio de estado limitado), C (n/a), D (n/a) | Autenticado como Coordinador. Área/facultad asignada. No gestiona usuarios globales ni categorías del sistema. |
| Administrador | Principal | Gestión total del sistema: usuarios, roles, categorías, configuración, asignación de cualquier incidencia a cualquier soporte, cierre de cualquier incidencia, reportes institucionales completos, auditoría de historial. | C, R, U, D (todos los módulos y entidades) | Autenticado como Administrador. Acceso pleno al sistema. |

### Nota sobre Tipo

---

## 3. MATRIZ DE ACTORES VS MÓDULOS FUNCIONALES

Leyenda de acceso:  
- **N** = Ninguno / No tiene acceso  
- **L** = Lectura (ver)  
- **E** = Escritura (crear/editar propias)  
- **A** = Administración (crear/editar/eliminar todas, configurar)

| Módulo funcional | Alumno | Docente | Personal de soporte | Coordinador | Administrador |
|------------------|--------|---------|---------------------|-------------|---------------|
| Autenticación (login, registro, perfil) | E | E | E | E | A |
| Incidencias (crear, ver, editar, cancelar) | E (propias) | E (propias) | E (asignadas) | L (área) | A (todas) |
| Asignaciones (asignar/reasignar responsable) | N | N | L (propias) | E (área) | A (todas) |
| Seguimiento / Historial (ver trazabilidad, comentarios) | L (propias) | L (propias) | E (asignadas) | L (área) | A (todas) |
| Reportes / Indicadores (ver métricas en pantalla) | N | N | L (asignadas/área) | L (área) | A (institucional) |
| Administración de Usuarios y Categorías | N | N | N | L (usuarios de área) | A (todos) |

### Detalle de operaciones por módulo

**Autenticación**  
- Todos los actores pueden autenticarse y editar su propio perfil.  
- Solo el Administrador puede crear, editar y eliminar usuarios y roles de otros actores.

**Incidencias**  
- Alumno y Docente: crear, editar y cancelar solo incidencias propias mientras estén en estado Pendiente.  
- Personal de soporte: ver e editar (cambiar estado, agregar comentarios) incidencias asignadas.  
- Coordinador: ver todas las incidencias de su área; editar asignaciones de responsable dentro de su área.  
- Administrador: crear, ver, editar y cancelar cualquier incidencia del sistema.

**Asignaciones**  
- Personal de soporte: solo visualiza las asignaciones que le corresponden.  
- Coordinador: puede asignar o reasignar un responsable de soporte dentro de su área/facultad.  
- Administrador: puede asignar o reasignar cualquier incidencia a cualquier soporte del sistema.

**Seguimiento / Historial**  
- Alumno y Docente: lectura del historial de sus propias incidencias.  
- Personal de soporte: lectura y escritura de comentarios en incidencias asignadas.  
- Coordinador: lectura del historial de incidencias de su área.  
- Administrador: lectura y auditoría completa de todos los historiales.

**Reportes / Indicadores**  
- Solo vista en pantalla (sin exportación a PDF en esta versión).  
- Personal de soporte: indicadores de incidencias asignadas.  
- Coordinador: indicadores de su área/facultad.  
- Administrador: indicadores institucionales globales.

**Administración de Usuarios y Categorías**  
- Coordinador: solo lectura de usuarios pertenecientes a su área.  
- Administrador: administración completa de usuarios, roles y catálogo de categorías.

En este alcance v1.1 todos los actores identificados son **principales** (interactúan directamente y con frecuencia con el sistema). No se definen actores secundarios.

---

## 4. ANÁLISIS Y RESOLUCIÓN DE CONFLICTOS DE PERMISOS

### 4.1 ¿Faltan actores o hay responsabilidades duplicadas entre Coordinador y Administrador?

**Análisis:**  
No faltan actores para el alcance v1.1. Los 5 actores definidos cubren las necesidades operativas básicas de la institución.

Existe una **superposición parcial** entre Coordinador y Administrador en el módulo de Asignaciones y Seguimiento, pero no es una duplicación conflictiva porque sus alcances son distintos:

| Área | Coordinador | Administrador | Diferenciación |
|------|-------------|---------------|----------------|
| Usuarios | Solo lectura de usuarios de su área | Crear, editar, eliminar todos los usuarios y roles | El Coordinador no gestiona cuentas del sistema |
| Categorías | Sin acceso (solo las usa al reportar) | Administración completa del catálogo | El Coordinador no configura categorías |
| Asignaciones | Puede asignar/reasignar solo dentro de su área/facultad | Puede asignar/reasignar cualquier incidencia a cualquier soporte | Alcance limitado vs. global |
| Cierre de incidencias | No puede cerrar incidencias (salvo que también sea soporte asignado) | Puede cerrar cualquier incidencia | El cierre es una operación restringida |

**Resolución:**  
Se mantienen ambos roles con responsabilidades delimitadas. El Coordinador es un rol de **supervisión operativa por área**, mientras que el Administrador es un rol de **gestión institucional y configuración del sistema**. No hay conflicto funcional siempre que se respete el filtrado por área/facultad en las consultas del Coordinador.

### 4.2 ¿Un Alumno o Docente puede modificar o cancelar una incidencia de otro usuario?

**Análisis:**  
No. Ningún Alumno ni Docente puede modificar ni cancelar incidencias de otro usuario, incluso si pertenecen al mismo aula, laboratorio o departamento.

**Resolución:**  
- Se aplica el principio de **propiedad de la incidencia**: solo el usuario que creó la incidencia puede editarla o cancelarla.  
- La restricción solo aplica mientras la incidencia esté en estado **Pendiente**. Una vez Asignada, En Proceso o Resuelta, ni siquiera el creador puede modificarla ni cancelarla.  
- El Coordinador y el Administrador sí pueden ver y gestionar incidencias ajenas, pero dentro de sus respectivos alcances (área para el Coordinador, global para el Administrador).  
- El sistema debe filtrar por `usuario_id = usuario_autenticado` en las operaciones de edición y cancelación de Alumno/Docente.


### 4.3 ¿Quién puede cerrar una incidencia y bajo qué condiciones?

**Análisis:**  
Cerrar una incidencia significa pasarla al estado **Resuelta** y registrar el comentario de solución. No todos los actores pueden hacerlo.

**Resolución:**  
Pueden cerrar una incidencia:

1. **Personal de soporte** asignado a la incidencia: solo las incidencias que le estén asignadas y que estén en estado En Proceso (o Asignada, si el flujo lo permite directamente). Debe registrar un comentario de solución al cerrar.  
2. **Administrador**: puede cerrar cualquier incidencia del sistema, independientemente del responsable asignado, siempre que registre un comentario de solución o motivo de cierre.  
3. **Coordinador**: **no puede** cerrar incidencias directamente, salvo que también figure como Personal de soporte asignado a esa incidencia específica. Su rol es de supervisión, no de ejecución técnica.

**Condiciones obligatorias para cualquier cierre:**  
- La incidencia debe estar en estado En Proceso (o Asignada, según configuración del flujo).  
- Debe registrarse un comentario de solución (campo obligatorio al cerrar).  
- El cierre queda registrado en el historial de atención con fecha, hora y usuario que lo ejecutó (regla RB09: historial inmutable).

### 4.4 ¿Qué operaciones requieren autorización estricta por rol?

Las siguientes operaciones están restringidas a un rol específico y no pueden ser delegadas ni ejecutadas por otros actores:

| Operación | Rol autorizado | Justificación |
|-----------|----------------|---------------|
| Crear / editar / eliminar usuarios del sistema | Administrador | Evita creación de cuentas con privilegios no autorizados |
| Asignar roles de usuario | Administrador | El rol define el nivel de acceso completo del usuario |
| Crear / editar / eliminar categorías de incidencias | Administrador | Mantiene la integridad del catálogo institucional |
| Asignar o reasignar cualquier incidencia a cualquier soporte | Administrador | Garantiza control global de la carga de trabajo |
| Cerrar cualquier incidencia del sistema | Administrador | Permite intervención institucional en casos de abandono o conflicto |
| Ver reportes / indicadores institucionales globales | Administrador | Información sensible de desempeño institucional |
| Asignar o reasignar responsables dentro de un área | Coordinador | Supervisión operativa delimitada a su área de competencia |
| Cerrar incidencias asignadas | Personal de soporte (y Administrador) | Ejecución técnica de la resolución |


---

## 5. REGLAS DE ACCESO Y CONTROL (RESUMEN FINAL)

1. **Autenticación obligatoria:** ninguna operación se permite sin iniciar sesión (RB10).  
2. **Ubicación obligatoria:** todo reporte de incidencia debe incluir ubicación/aula/laboratorio (CA01).  
3. **Propiedad y estado:** Alumno/Docente solo editan/cancelan incidencias propias y solo si están Pendiente.  
4. **Asignación delimitada:** el Coordinador asigna solo dentro de su área; el Administrador asigna globalmente.  
5. **Cierre restringido:** solo el soporte asignado y el Administrador pueden cerrar incidencias, con comentario de solución obligatorio.  
6. **Historial inmutable:** cada cambio de estado y comentario queda registrado con usuario, fecha y hora; no se puede editar ni eliminar.  
7. **Sin archivos adjuntos ni exportación PDF:** quedan fuera de alcance en v1.1 (CA02, CA03).  
8. **Separación de funciones:** el Coordinador supervisa por área; el Administrador gestiona el sistema globalmente.

---

**Nota:** Este documento define el modelo de actores y permisos para la versión 1.1 de UniHelp. No se ha generado código fuente. Queda pendiente de revisión y aprobación antes de iniciar el diseño de arquitectura y la implementación.

