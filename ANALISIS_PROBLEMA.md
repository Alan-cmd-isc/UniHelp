# ANÁLISIS DE PROBLEMA — SISTEMA UNIHELP

**Documento:** Análisis formal de problema y requisitos  
**Aplicación:** UniHelp — Sistema Centralizado de Reportes e Incidencias  
**Versión:** 1.0 (Borrador para revisión y aprobación)  
**Fecha:** 12/02/2026  
**Autor:** Equipo de Arquitectura y Análisis de Sistemas  
**Estado:** Pendiente de aprobación del cliente / patrocinador institucional

---

## 1. DESCRIPCIÓN FORMAL DEL PROBLEMA

### 1.1 Contexto institucional
La institución educativa carece de un mecanismo centralizado, estandarizado y auditable para registrar, asignar y dar seguimiento a los problemas y solicitudes relacionadas con:

- Equipos de cómputo (computadoras, laptops, impresoras, escáneres, etc.)
- Conectividad a internet y redes (Wi-Fi, cableado, routers)
- Equipos audiovisuales (proyectores, pantallas, sistemas de sonido)
- Mobiliario (sillas, mesas, pizarras, estanterías)
- Infraestructura física (iluminación, aires acondicionados, puertas, baños, eléctrico, plomería)

### 1.2 Situación actual (estado AS-IS)
Actualmente, los reportes de incidencias se gestionan de manera informal a través de canales dispersos y no registrados de forma sistemática:

- Mensajes de correo electrónico individuales a diferentes personas.
- Mensajes de mensajería instantánea (WhatsApp, Telegram, etc.).
- Llamadas telefónicas o reportes verbales al personal de soporte.
- Hojas físicas o cuadernos de bitácora en distintas oficinas.
- Informes espontáneos en reuniones de departamento.

### 1.3 Consecuencias del problema actual
Debido a la ausencia de un sistema unificado, se identifican los siguientes impactos negativos:

1. **Pérdida de información:** muchos reportes no quedan documentados ni se conservan como evidencia.
2. **Falta de trazabilidad:** no se sabe quién recibió el reporte, quién lo atendió ni cuándo fue resuelto.
3. **Ausencia de priorización:** no existe criterio claro para distinguir incidentes críticos de solicitudes rutinarias.
4. **Responsabilidad difusa:** no está definido quién es el responsable de atender cada categoría de incidencia.
5. **Tiempos de resolución prolongados:** sin seguimiento sistemático, muchas incidencias quedan olvidadas o se atienden con retraso.
6. **Imposibilidad de generar indicadores:** no se pueden medir tiempos de respuesta, volumen de incidencias por categoría, desempeño del personal de soporte ni tendencias de fallas recurrentes.
7. **Insatisfacción de usuarios:** docentes, estudiantes y personal administrativo no tienen forma de consultar el estado de sus reportes.

### 1.4 Necesidad identificada
Es imprescindible contar con una aplicación web que centralice el registro de incidencias, asigne responsables según la categoría, haga seguimiento del estado de cada reporte, permita a los usuarios consultar el historial de atención y proporcione a la dirección un panel de indicadores para la toma de decisiones.

---

## 2. OBJETIVO GENERAL DEL SISTEMA

Desarrollar una aplicación web llamada **UniHelp** que permita registrar, asignar, dar seguimiento y generar reportes de incidencias relacionadas con equipos de cómputo, internet, proyectores, mobiliario e infraestructura de la institución educativa, estandarizando el proceso de atención y mejorando los tiempos de resolución mediante la trazabilidad y la asignación clara de responsables.

---

## 3. OBJETIVOS ESPECÍFICOS

| ID | Objetivo específico |
|----|---------------------|
| OE01 | Implementar un módulo de autenticación (registro e inicio de sesión) con roles de usuario diferenciados (solicitante, técnico/soporte, administrador). |
| OE02 | Permitir a los usuarios registrar incidencias capturando descripción, categoría y prioridad, asociadas automáticamente al usuario que las reporta. |
| OE03 | Asignar cada incidencia a un responsable (técnico o área de soporte) según la categoría seleccionada o de forma manual por el administrador. |
| OE04 | Gestionar el ciclo de vida de cada incidencia a través de los estados: Pendiente, Asignada, En Proceso y Resuelta. |
| OE05 | Registrar un historial de atención por incidencia, incluyendo cambios de estado, comentarios del responsable y evidencias de resolución. |
| OE06 | Proporcionar a los solicitantes una consulta del estado y avance de sus propias incidencias reportadas. |
| OE07 | Implementar un panel de indicadores y reportes para la dirección y el área de soporte, con métricas de volumen, tiempos de respuesta/resolución y distribución por categoría, prioridad y estado. |
| OE08 | Garantizar que la aplicación sea accesible desde navegadores web en dispositivos de escritorio y móviles, dentro de la red institucional. |

---

## 4. ALCANCE INICIAL DEL PROYECTO

### 4.1 Dentro del alcance (In-scope)
- Módulo de autenticación y autorización con roles: Solicitante, Soporte/Técnico, Administrador.
- Registro de nuevas incidencias con los campos: título, descripción, categoría, prioridad, ubicación/área afectada y archivos adjuntos opcionales.
- Catálogo inicial de categorías: Equipos de cómputo, Internet/Red, Proyectores/Audiovisual, Mobiliario, Infraestructura.
- Niveles de prioridad: Baja, Media, Alta, Crítica.
- Estados de incidencia: Pendiente, Asignada, En Proceso, Resuelta (y posiblemente Cancelada/Rechazada como estados terminales secundarios).
- Asignación automática o manual de responsable por categoría.
- Historial de cambios de estado y comentarios por incidencia.
- Consulta de incidencias propias por parte del solicitante.
- Consulta de todas las incidencias (o filtradas por estado/responsable) por parte del soporte y administrador.
- Panel de indicadores: total de incidencias, por estado, por prioridad, por categoría, tiempo promedio de resolución, top de categorías más reportadas.
- Exportación de reportes básicos (PDF o CSV) del panel de indicadores.
- Interfaz responsiva para uso en computadoras de escritorio y tabletas dentro de la institución.

### 4.2 Fuera del alcance (Out-of-scope) para la versión inicial
- Integración con sistemas existentes de matrícula, nómina o gestión de activos (CMMS/ERP).
- Notificaciones automáticas por correo electrónico o SMS (puede considerarse en futuras versiones).
- Módulo de inventario completo de activos (solo se reporta la incidencia, no se gestiona el activo como tal).
- SLA (Acuerdos de Nivel de Servicio) con tiempos contractuales de respuesta (solo se medirán tiempos, no se aplicarán penalizaciones automáticas).
- App móvil nativa (se usará diseño web responsivo).
- Pasarelas de pago o módulos financieros.
- Multiusuario simultáneo masivo más allá de la planta institucional (estimado < 500 usuarios activos concurrentes).

### 4.3 Suposiciones y restricciones iniciales
- La aplicación se desplegará en un servidor interno de la institución o en la nube con acceso restringido a la red institucional/VPN.
- Los usuarios ya cuentan con una cuenta institucional o podrán crear una dentro del sistema.
- El personal de soporte existe y estará disponible para ser asignado como responsable.
- No se requiere integración con Active Directory/LDAP en esta versión (puede agregarse posteriormente).

---

## 5. REQUERIMIENTOS FUNCIONALES

### 5.1 Autenticación y gestión de usuarios
| ID | Requerimiento | Descripción |
|----|---------------|-------------|
| RF01 | Registro de usuario | El sistema debe permitir el registro de nuevos usuarios capturando nombre, correo institucional, contraseña y rol (Solicitante, Soporte, Administrador). |
| RF02 | Inicio de sesión | El sistema debe autenticar a los usuarios mediante correo y contraseña, generando una sesión segura. |
| RF03 | Cierre de sesión | El sistema debe permitir cerrar sesión y invalidar el token de acceso. |
| RF04 | Perfil de usuario | Cada usuario debe poder editar sus datos personales y contraseña. |
| RF05 | Control de acceso por roles | El sistema debe restringir funcionalidades según el rol del usuario (solicitante solo ve sus propias incidencias; soporte ve las asignadas; administrador ve todas y gestiona usuarios). |

### 5.2 Reporte de incidencias
| ID | Requerimiento | Descripción |
|----|---------------|-------------|
| RF06 | Crear incidencia | El usuario autenticado debe poder registrar una incidencia con: título, descripción detallada, categoría, prioridad, ubicación/área afectada y archivos adjuntos opcionales (fotos, capturas). |
| RF07 | Catálogo de categorías | El sistema debe ofrecer al menos las categorías: Equipos de cómputo, Internet/Red, Proyectores/Audiovisual, Mobiliario, Infraestructura. |
| RF08 | Niveles de prioridad | El sistema debe permitir seleccionar prioridad: Baja, Media, Alta, Crítica. |
| RF09 | Asignación automática de responsable | Al crear una incidencia, el sistema debe proponer o asignar un responsable según la categoría (configurable por el administrador). |
| RF10 | Visualización de mis incidencias | El solicitante debe poder consultar la lista y detalle de las incidencias que ha reportado, con su estado actual. |

### 5.3 Asignación y seguimiento de responsables
| ID | Requerimiento | Descripción |
|----|---------------|-------------|
| RF11 | Asignar responsable | El administrador o el propio soporte debe poder asignar o reasignar una incidencia a un usuario con rol de Soporte. |
| RF12 | Cambio de estado | El responsable debe poder cambiar el estado de la incidencia entre: Pendiente → Asignada → En Proceso → Resuelta. |
| RF13 | Historial de atención | Cada cambio de estado, comentario o acción sobre una incidencia debe quedar registrado con fecha, hora y usuario que lo realizó. |
| RF14 | Comentarios en la incidencia | El responsable y el solicitante deben poder agregar comentarios públicos a una incidencia. |
| RF15 | Cierre de incidencia | Al marcar una incidencia como Resuelta, el responsable debe poder registrar una solución o comentario de cierre. |

### 5.4 Panel de indicadores y reportes
| ID | Requerimiento | Descripción |
|----|---------------|-------------|
| RF16 | Panel de indicadores | El administrador y el soporte deben acceder a un panel con métricas: total de incidencias, por estado, por prioridad, por categoría, tiempo promedio de resolución. |
| RF17 | Reportes por período | Se debe poder filtrar indicadores por rango de fechas (semanal, mensual, personalizado). |
| RF18 | Exportación de reportes | El panel debe permitir exportar los indicadores a formato CSV o PDF. |
| RF19 | Top de incidencias | El sistema debe mostrar las categorías o ubicaciones con mayor número de reportes en un período dado. |

---

## 6. REQUERIMIENTOS NO FUNCIONALES

### 6.1 Usabilidad
- **RNF01:** La interfaz debe ser intuitiva y permitir crear una incidencia en menos de 3 minutos sin capacitación previa.
- **RNF02:** Diseño responsivo adaptable a pantallas de escritorio, laptops y tabletas.
- **RNF03:** Idioma de la interfaz: español.

### 6.2 Rendimiento
- **RNF04:** Tiempo de respuesta de la aplicación inferior a 2 segundos para operaciones de lectura y escritura bajo carga normal (hasta 50 usuarios concurrentes).
- **RNF05:** Carga inicial de la página de inicio de sesión e inicio inferior a 3 segundos.

### 6.3 Seguridad
- **RNF06:** Las contraseñas deben almacenarse hashadas (never in plain text).
- **RNF07:** Las sesiones deben expirar tras un período de inactividad (ej. 30 minutos).
- **RNF08:** Acceso restringido por rol; un solicitante no debe poder ver incidencias ajenas.
- **RNF09:** Validación de entrada en todos los formularios para prevenir inyecciones SQL, XSS y ataques comunes.
- **RNF10:** Uso de HTTPS para cifrar la comunicación cliente-servidor.

### 6.4 Confiabilidad y disponibilidad
- **RNF11:** Disponibilidad del sistema del 99% durante el horario laboral institucional (lunes a viernes, 7:00 a.m. – 7:00 p.m.).
- **RNF12:** Copias de seguridad diarias de la base de datos.
- **RNF13:** Los datos no se pierden ante fallas del navegador o cierre accidental de sesión (durante el tiempo de sesión activo).

### 6.5 Mantenibilidad y escalabilidad
- **RNF14:** Código modular y documentado para facilitar mantenimiento y evolución.
- **RNF15:** Arquitectura que permita agregar nuevas categorías, roles y estados sin reescribir el núcleo del sistema.

---

## 7. REGLAS DE NEGOCIO

| ID | Regla de negocio | Descripción |
|----|------------------|-------------|
| RB01 | Rol único por usuario | Cada usuario tiene un solo rol asignado en el sistema (Solicitante, Soporte o Administrador). |
| RB02 | Propietario de la incidencia | Solo el usuario que creó una incidencia puede editarla o cancelarla mientras esté en estado Pendiente. |
| RB03 | Transición de estados | Una incidencia solo puede avanzar en el flujo: Pendiente → Asignada → En Proceso → Resuelta. No se permite saltar estados ni volver a estados anteriores una vez resuelta, salvo acción del administrador. |
| RB04 | Asignación de responsable | Solo un usuario con rol de Administrador o Soporte puede asignar o reasignar una incidencia a otro soporte. |
| RB05 | Cierre de incidencia | Una incidencia solo puede marcarse como Resuelta por el responsable asignado o por un Administrador. Al cerrarse, debe registrarse comentario de solución. |
| RB06 | Visibilidad de incidencias | Un Solicitante solo visualiza sus propias incidencias. Soporte y Administrador visualizan todas (o las filtradas por su asignación/rol). |
| RB07 | Prioridad Crítica | Las incidencias con prioridad Crítica deben ser notificadas inmediatamente al administrador y asignadas en un plazo no mayor a 4 horas (regla de negocio operativa, sin penalización automática en esta versión). |
| RB08 | Campos obligatorios | Para crear una incidencia son obligatorios: título, descripción, categoría y prioridad. Ubicación y archivos son opcionales. |
| RB09 | Historial inmutable | Cada entrada del historial de atención (cambio de estado, comentario) queda registrada con fecha, hora y usuario; no puede ser editada ni eliminada. |
| RB10 | Solo usuarios autenticados | Ninguna acción de reporte, asignación o consulta de incidencias puede realizarse sin iniciar sesión. |

---

## 8. POSIBLES RIESGOS DEL PROYECTO

| ID | Riesgo | Probabilidad | Impacto | Mitigación |
|----|--------|--------------|---------|------------|
| RI01 | Resistencia al cambio por parte del personal (prefieren métodos informales) | Alta | Medio | Capacitación previa, comunicación de beneficios, acompañamiento en las primeras semanas. |
| RI02 | Baja adopción por parte de docentes y estudiantes | Alta | Medio | Difusión institucional, interfaz sencilla, soporte inicial para crear reportes. |
| RI03 | Falta de personal de soporte disponible para atender las incidencias asignadas | Media | Alto | Definir plantilla mínima de soporte antes del lanzamiento; escalar según volumen. |
| RI04 | Problemas de conectividad o caída del servidor | Media | Alto | Copias de seguridad, infraestructura redundante o hosting confiable, plan de contingencia. |
| RI05 | Incidente de seguridad (filtración de datos, acceso no autorizado) | Baja | Alto | Implementar buenas prácticas de seguridad (RNF06–RNF10), auditorías periódicas. |
| RI06 | Requerimientos incompletos o cambios de alcance durante el desarrollo | Media | Medio | Validar este documento con el cliente antes de codificar; usar metodología iterativa con entregas parciales. |
| RI07 | Subestimación de tiempos de desarrollo | Media | Medio | Planificación con márgenes de contingencia, seguimiento de avances semanal. |
| RI08 | Datos históricos perdidos (no hay registro previo para migrar) | Alta | Bajo | Iniciar el sistema desde cero con fecha de corte; los reportes previos quedan como evidencia fuera del sistema. |
| RI09 | Baja calidad de los reportes (descripciones incompletas o vagas) | Media | Medio | Campos obligatorios, ejemplos de descripción, validación de longitud mínima. |

---

## 9. PRÓXIMOS PASOS (PENDIENTE DE APROBACIÓN)

1. Revisión y validación de este documento por parte del patrocinador institucional y usuarios clave.
2. Aprobación formal del alcance, requerimientos funcionales y no funcionales.
3. Diseño de arquitectura técnica y modelo de datos (Base de Datos).
4. Definición de pila tecnológica (lenguaje, framework, base de datos, servidor).
5. Estimación de esfuerzo y cronograma de desarrollo.
6. Inicio de la fase de implementación (solo tras aprobación de este análisis).

---

**Nota:** Este documento es un borrador para revisión. No se ha generado código fuente ni se ha iniciado la implementación. Queda a la espera de su retroalimentación y aprobación antes de continuar con el desarrollo de UniHelp.

