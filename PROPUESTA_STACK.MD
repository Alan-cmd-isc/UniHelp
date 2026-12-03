# PROPUESTA DE STACK TECNOLÓGICO — SISTEMA UNIHELP

**Documento:** Propuesta de stack tecnológico para el desarrollo  
**Aplicación:** UniHelp — Sistema Centralizado de Reportes e Incidencias  
**Versión:** 1.0 (Para revisión y aprobación)  
**Fecha:** 12/02/2026  
**Autor:** Equipo de Arquitectura de Software  
**Estado:** Borrador pendiente de aprobación  
**Arquitectura base:** Cliente-Servidor por capas (Frontend SPA + Backend API REST + Base de Datos Relacional) — APROBADA  
**Fuentes:** ANALISIS_PROBLEMA.md (v1.0), matriz_actores.md (v1.1), PROPUESTA_ARQUITECTURA.MD (v1.0)

---

## 1. CONTEXTO Y RESTRICCIONES DE SELECCIÓN

Esta propuesta evalúa **únicamente** las opciones tecnológicas permitidas por los lineamientos académicos del proyecto:

| Categoría | Opciones permitidas |
|-----------|---------------------|
| Backend | Node.js (con Express o NestJS) vs. Spring Boot |
| Persistencia (Base de Datos) | PostgreSQL vs. MySQL |
| ORM | Prisma (para Node.js) vs. Spring Data JPA (para Java) |
| Frontend | React vs. Vue vs. HTML/CSS/JavaScript puro |
| Seguridad | JWT + bcrypt (obligatorio) |
| Infraestructura y Pruebas | Docker (opcional/recomendado para BD), Postman, Git/GitHub |

**Criterios de evaluación:**
- Productividad de desarrollo
- Curva de aprendizaje para un desarrollador estudiante
- Tiempo disponible para desarrollo y despliegue
- Adecuación a la arquitectura Cliente-Servidor por capas aprobada
- Cumplimiento de los 5 actores, 6 módulos funcionales y reglas de negocio (matriz_actores.md)

---

## 2. EVALUACIÓN — CAPA BACKEND

### 2.1 Opción A: Node.js con Express

**Función:** Servidor que expone la API REST, gestiona rutas, controladores, middlewares de autenticación (JWT), validación de reglas de negocio y conexión con la base de datos mediante ORM.

| Aspecto | Evaluación |
|---------|------------|
| **Ventajas** | - Lenguaje único (JavaScript/TypeScript) en frontend y backend, lo que reduce el cambio de contexto para el desarrollador.<br>- Express es minimalista, rápido de configurar y muy documentado.<br>- Grande ecosistema de paquetes (npm) para JWT, bcrypt, CORS, validación, etc.<br>- Ideal para APIs REST y aplicaciones con tráfico moderado (<500 usuarios concurrentes).<br>- Despliegue sencillo en servidores pequeños o plataformas en la nube. |
| **Desventajas** | - Menos estructurado por defecto que NestJS o Spring Boot (requiere disciplina del desarrollador para mantener arquitectura por capas limpia).<br>- Tipado dinámico (JavaScript) si no se usa TypeScript, lo que puede generar errores en tiempo de ejecución. |
| **Curva de aprendizaje** | Baja/Media para un estudiante que ya conoce JavaScript del frontend. |
| **Productividad** | Alta para desarrollo rápido de APIs REST. |
| **Adecuación al tiempo limitado** | Muy alta. Express permite montar un servidor funcional en pocas horas. |

### 2.2 Opción B: Node.js con NestJS

**Función:** Framework sobre Node.js que impone una arquitectura modular basada en controladores, servicios y módulos, similar a Spring Boot pero en el ecosistema JavaScript.

| Aspecto | Evaluación |
|---------|------------|
| **Ventajas** | - Arquitectura más ordenada y escalable que Express puro.<br>- Decoradores y inyección de dependencias que facilitan el mantenimiento.<br>- Muy compatible con TypeScript, lo que reduce errores. |
| **Desventajas** | - Curva de aprendizaje más pronunciada que Express (conceptos de módulos, proveedores, inyección de dependencias).<br>- Overhead inicial de configuración mayor. |
| **Curva de aprendizaje** | Media/Alta para un estudiante sin experiencia previa en TypeScript avanzado. |
| **Productividad** | Media inicial, alta a mediano plazo si se mantiene el proyecto. |
| **Adecuación al tiempo limitado** | Media. Puede consumir tiempo extra en configuración inicial que no está disponible en este proyecto. |

### 2.3 Opción C: Spring Boot (Java)

**Función:** Framework robusto para aplicaciones Java empresariales que expone API REST, gestiona seguridad, transacciones y acceso a datos mediante Spring Data JPA.

| Aspecto | Evaluación |
|---------|------------|
| **Ventajas** | - Muy maduro, estable y ampliamente usado en entornos empresariales.<br>- Excelente integración con Spring Data JPA y seguridad (Spring Security).<br>- Fuerte tipado y detección temprana de errores. |
| **Desventajas** | - Curva de aprendizaje más alta para un estudiante (Java, ecosistema Spring, configuración de beans, anotaciones).<br>- Mayor consumo de memoria RAM que Node.js.<br>- Despliegue ligeramente más complejo (JAR, JVM).<br>- Lenguaje distinto al frontend (Java vs JavaScript), lo que aumenta el cambio de contexto. |
| **Curva de aprendizaje** | Alta si el estudiante no tiene experiencia previa en Java/Spring. |
| **Productividad** | Media/Baja inicial para desarrollo rápido de un MVP académico. |
| **Adecuación al tiempo limitado** | Baja. El tiempo de configuración y aprendizaje puede comprometer la entrega del proyecto. |

---

## 3. EVALUACIÓN — CAPA DE PERSISTENCIA (BASE DE DATOS)

### 3.1 Opción A: PostgreSQL

**Función:** Sistema de gestión de base de datos relacional objeto-relacional que almacena usuarios, roles, incidencias, categorías, estados, historial y asignaciones con integridad referencial.

| Aspecto | Evaluación |
|---------|------------|
| **Ventajas** | - Cumple estrictamente con ACID y estándares SQL.<br>- Soporte avanzado para tipos de datos, restricciones y transacciones.<br>- Muy buena integración con Prisma y ORMs en general.<br>- Gratuito y de código abierto. |
| **Desventajas** | - Configuración inicial ligeramente más detallada que MySQL en algunos entornos.<br>- Requiere conocimiento de consultas SQL avanzadas para reportes complejos. |
| **Curva de aprendizaje** | Media (SQL estándar). |
| **Adecuación al tiempo limitado** | Alta. Es estable y bien documentada. |

### 3.2 Opción B: MySQL

**Función:** Sistema de gestión de base de datos relacional ampliamente usado que almacena las mismas entidades con integridad referencial.

| Aspecto | Evaluación |
|---------|------------|
| **Ventajas** | - Muy popular, fácil de instalar y configurar.<br>- Amplia documentación y comunidad.<br>- Buen rendimiento para lecturas frecuentes. |
| **Desventajas** | - Algunas funcionalidades avanzadas (tipos de datos JSON, restricciones complejas) pueden comportarse diferente que en PostgreSQL.<br>- Históricamente menos estricto con ciertos estándares SQL en modos predeterminados. |
| **Curva de aprendizaje** | Media (SQL estándar). |
| **Adecuación al tiempo limitado** | Alta, aunque ligeramente inferior a PostgreSQL para integración con Prisma. |


---

## 4. EVALUACIÓN — CAPA DE ORM / ACCESO A DATOS

### 4.1 Opción A: Prisma (para Node.js)

**Función:** ORM moderno para Node.js y TypeScript que mapea modelos de base de datos a objetos, genera cliente tipado y maneja migraciones mediante archivo schema.prisma.

| Aspecto | Evaluación |
|---------|------------|
| **Ventajas** | - Schema único y declarativo que sirve como documentación y fuente de verdad.<br>- Cliente generado con autocompletado y tipado (TypeScript).<br>- Migraciones sencillas con `prisma migrate`.<br>- Muy buena integración con Express y PostgreSQL.<br>- Curva de aprendizaje baja para desarrolladores JavaScript/TypeScript. |
| **Desventajas** | - Menos maduro que Hibernate/Spring Data JPA en casos muy complejos.<br>- Depende del ecosistema Node.js. |
| **Curva de aprendizaje** | Baja/Media. |
| **Productividad** | Alta. Reduce código boilerplate de consultas SQL manuales. |
| **Adecuación al tiempo limitado** | Muy alta. |

### 4.2 Opción B: Spring Data JPA (para Java)

**Función:** Capa de abstracción sobre JPA/Hibernate que permite repositorios basados en interfaces y mapeo objeto-relacional en aplicaciones Spring Boot.

| Aspecto | Evaluación |
|---------|------------|
| **Ventajas** | - Muy maduro y estándar en Java empresarial.<br>- Repositorios automáticos por derivación de nombres de métodos.<br>- Soporte robusto para transacciones y relaciones complejas. |
| **Desventajas** | - Configuración más verbosa (entidades, repositorios, servicios, DTOs).<br>- Curva de aprendizaje alta para estudiantes sin experiencia en Java/JPA.<br>- Más código boilerplate que Prisma. |
| **Curva de aprendizaje** | Alta. |
| **Productividad** | Media/Baja inicial para un MVP académico. |
| **Adecuación al tiempo limitado** | Baja. |


---

## 5. EVALUACIÓN — CAPA FRONTEND

### 5.1 Opción A: React

**Función:** Biblioteca de JavaScript para construir interfaces de usuario basadas en componentes, consumiendo la API REST del backend mediante fetch/axios y gestionando estado y rutas por rol de usuario.

| Aspecto | Evaluación |
|---------|------------|
| **Ventajas** | - Ecosistema enorme, librerías para todo (rutas, estado, formularios, gráficos para indicadores).<br>- Componente reutilizable, ideal para dashboards de reportes y formularios de incidencias.<br>- Amplia documentación, tutoriales y comunidad activa.<br>- Compatible con el mismo lenguaje del backend si se elige Node.js (JavaScript/TypeScript).<br>- Buena para construir SPAs que consuman APIs REST. |
| **Desventajas** | - Configuración inicial de herramientas (Webpack, Vite, Babel) aunque mitigada con Create React App o Vite.<br>- Curva de aprendizaje media si se usan hooks y contexto. |
| **Curva de aprendizaje** | Media para un estudiante con conocimiento de JavaScript. |
| **Productividad** | Alta una vez configurado el proyecto. |
| **Adecuación al tiempo limitado** | Alta. |

### 5.2 Opción B: Vue.js

**Función:** Framework progresivo para interfaces de usuario, también basado en componentes y consumo de APIs REST.

| Aspecto | Evaluación |
|---------|------------|
| **Ventajas** | - Curva de aprendizaje más suave que React.<br>- Buena documentación oficial en español.<br>- Reactividad sencilla y componentes de archivo único (.vue). |
| **Desventajas** | - Ecosistema ligeramente más pequeño que React para librerías de gráficos y dashboards empresariales.<br>- Menos ofertas laborales y tutoriales en comparación con React. |
| **Curva de aprendizaje** | Baja/Media. |
| **Productividad** | Alta. |
| **Adecuación al tiempo limitado** | Alta, aunque ligeramente inferior a React en disponibilidad de recursos específicos para reportes/indicadores. |

### 5.3 Opción C: HTML/CSS/JavaScript puro

**Función:** Interfaz web sin frameworks, manipulando el DOM directamente y consumiendo la API REST mediante fetch.

| Aspecto | Evaluación |
|---------|------------|
| **Ventajas** | - No requiere herramientas de compilación ni dependencias de framework.<br>- Control total sobre el código.<br>- Cero curva de aprendizaje de framework. |
| **Desventajas** | - Mantenimiento difícil a medida que crece la aplicación (spaghetti code).<br>- No hay manejo de estado estructurado ni componentes reutilizables.<br>- Construir paneles de indicadores y formularios complejos requiere mucho código manual.<br>- No es recomendable para una aplicación empresarial con múltiples módulos y roles. |
| **Curva de aprendizaje** | Baja inicial, alta mantenimiento. |
| **Productividad** | Baja para una aplicación de 6 módulos con autenticación y roles. |
| **Adecuación al tiempo limitado** | Baja. La falta de estructura retrasará el desarrollo. |


---

## 6. EVALUACIÓN — SEGURIDAD (OBLIGATORIO)

**Tecnologías obligatorias según lineamientos:**

| Tecnología | Función | Justificación |
|------------|---------|---------------|
| **JWT (JSON Web Tokens)** | Autenticación stateless y autorización por rol en la API REST. El frontend envía el token en el header `Authorization` de cada petición; el backend lo valida antes de permitir el acceso a endpoints. | Cumple con el requisito de acceso restringido por rol (matriz_actores.md). Ideal para SPA porque no requiere sesiones en el servidor. |
| **bcrypt** | Cifrado de contraseñas de usuarios antes de almacenarlas en la base de datos. | Obligatorio para no almacenar contraseñas en texto plano (RNF06 del análisis de problema). |

No se evalúan alternativas para seguridad porque los lineamientos exigen JWT y bcrypt explícitamente.

---

## 7. EVALUACIÓN — INFRAESTRUCTURA Y PRUEBAS

### 7.1 Docker (opcional/recomendado para la BD)

**Función:** Contenerización de la base de datos (y opcionalmente del backend) para aislamiento, portabilidad y despliegue consistente.

| Aspecto | Evaluación |
|---------|------------|
| **Ventajas** | - La base de datos PostgreSQL puede correr en un contenedor sin instalar nada directamente en el sistema operativo del desarrollador.<br>- Fácil de compartir el entorno entre desarrollo y despliegue.<br>- Versiones controladas de la base de datos. |
| **Desventajas** | - Añade una capa de aprendizaje (Dockerfile, docker-compose).<br>- Consumo de recursos adicional en el equipo del desarrollador. |
| **Recomendación** | Usar Docker **solo para la base de datos PostgreSQL** en desarrollo y despliegue inicial. El backend y frontend pueden correr directamente o también contenerizarse si hay tiempo. |

### 7.2 Postman

**Función:** Herramienta para probar endpoints de la API REST (peticiones GET, POST, PUT, DELETE), validar respuestas, cabeceras de autenticación JWT y códigos de estado HTTP.

| Aspecto | Evaluación |
|---------|------------|
| **Ventajas** | - Permite probar la API sin necesidad de tener el frontend listo.<br>- Colecciones reutilizables y documentadas.<br>- Validación rápida de reglas de negocio y control de acceso por rol. |
| **Desventajas** | - Pruebas manuales, no automatizadas (aunque se pueden exportar colecciones). |
| **Recomendación** | Obligatorio para validar la API REST durante el desarrollo. |

### 7.3 Git y GitHub

**Función:** Control de versiones del código fuente, ramificado por funcionalidades y respaldo remoto del repositorio.

| Aspecto | Evaluación |
|---------|------------|
| **Ventajas** | - Historial de cambios, colaboración y recuperación ante errores.<br>- Estándar académico y profesional. |
| **Desventajas** | - Requiere conocimiento básico de commits, ramas y merge. |
| **Recomendación** | Obligatorio. Repositorio en GitHub con ramas main y develop. |


---

## 8. TABLA RESUMEN — STACK TECNOLÓGICO RECOMENDADO

| Capa | Tecnología recomendada | Justificación principal |
|------|------------------------|-------------------------|
| **Backend** | Node.js + Express | Lenguaje único con el frontend, desarrollo rápido, mínima curva de aprendizaje, ideal para <500 usuarios concurrentes y despliegue sencillo. |
| **Persistencia (BD)** | PostgreSQL | Cumple ACID, excelente integración con Prisma, estable, gratuito y adecuado para integridad referencial de incidencias, usuarios y roles. |
| **ORM** | Prisma | Schema único y declarativo, cliente tipado, migraciones sencillas, alta productividad para un estudiante con tiempo limitado. |
| **Frontend** | React | Ecosistema amplio, componentes reutilizables, ideal para dashboards de indicadores y formularios de incidencias, gran cantidad de tutoriales. |
| **Seguridad** | JWT + bcrypt | Obligatorio por lineamientos; autenticación stateless para SPA y cifrado de contraseñas seguro. |
| **Infraestructura** | Docker (solo BD PostgreSQL) | Aislamiento de la base de datos sin instalar directamente en el SO, fácil de compartir y desplegar. |
| **Pruebas de API** | Postman | Validación manual rápida de endpoints REST, autenticación JWT y códigos de estado sin depender del frontend. |
| **Control de versiones** | Git + GitHub | Historial de cambios, ramas main/develop, estándar académico y profesional. |

### Stack final recomendado:

**Node.js + Express + Prisma + PostgreSQL + React + JWT + bcrypt + Docker (BD) + Postman + Git/GitHub**

### ¿Por qué este stack es el más adecuado para UniHelp v1.1?

1. **Un solo lenguaje:** JavaScript/TypeScript se usa en backend (Node.js/Express) y frontend (React), eliminando el cambio de contexto y reduciendo tiempo de aprendizaje.
2. **Desarrollo rápido:** Express permite crear la API REST en poco tiempo; Prisma genera el cliente de base de datos automáticamente desde el schema.
3. **Curva de aprendizaje manejable:** Todas las tecnologías seleccionadas tienen documentación abundante en español e inglés, ideal para un desarrollador estudiante.
4. **Escalabilidad suficiente:** Soporta los <500 usuarios concurrentes estimados y los 6 módulos funcionales definidos en matriz_actores.md.
5. **Despliegue sencillo:** PostgreSQL en Docker, backend en Node.js y frontend en React pueden desplegarse en un servidor institucional pequeño o en la nube con poca configuración.
6. **Cumplimiento de reglas de negocio:** JWT permite el control de acceso por rol (RB01–RB10); bcrypt protege las contraseñas (RNF06); PostgreSQL garantiza integridad referencial del historial inmutable (RB09).


---

## 9. FLUJO DE INTEGRACIÓN DE UNA PETICIÓN (END-TO-END)

El siguiente ejemplo describe cómo se integran todas las tecnologías del stack cuando un **Docente** reporta una nueva incidencia de proyector:

```
PASO 1 — Frontend (React)
  • El Docente completa el formulario de incidencia (título, descripción, categoría "Proyectores/Audiovisual", prioridad "Alta", ubicación "Aula 201").
  • React valida los campos obligatorios en el navegador y envía una petición HTTP POST a la API REST.
  • Se adjunta el token JWT en el header: Authorization: Bearer <token>.

PASO 2 — Seguridad (JWT + middleware Express)
  • El servidor Node.js/Express recibe la petición.
  • Un middleware de autenticación valida el token JWT y extrae el rol del usuario (Docente).
  • El middleware RBAC verifica que el rol Docente tenga permiso para crear incidencias.

PASO 3 — Controlador y servicio (Express + lógica de negocio)
  • El controlador de incidencias recibe los datos validados.
  • El servicio de incidencias aplica reglas de negocio (RB08: campos obligatorios, ubicación obligatoria).
  • Se determina el responsable por defecto según la categoría (configuración de asignación automática).

PASO 4 — Acceso a datos (Prisma ORM)
  • Prisma Client (generado desde schema.prisma) construye la consulta SQL parametrizada.
  • Se inserta el registro en la tabla "incidencias" de PostgreSQL con estado inicial "Pendiente".
  • Se registra la entrada en la tabla "historial_atención" con fecha, hora y usuario.

PASO 5 — Base de datos (PostgreSQL en Docker)
  • PostgreSQL ejecuta la transacción, confirma la integridad referencial (categoría existe, usuario existe).
  • Retorna el ID de la incidencia creada.

PASO 6 — Respuesta al cliente
  • Express responde con HTTP 201 Created y el cuerpo JSON con los datos de la incidencia.
  • React recibe la respuesta y actualiza la interfaz mostrando "Incidencia reportada correctamente".

PASO 7 — Validación independiente (Postman)
  • Antes y después del desarrollo del frontend, el desarrollador usa Postman para enviar la misma petición POST con token JWT y validar que el backend responde correctamente, sin depender de la interfaz gráfica.
```

### Diagrama simplificado del flujo (texto)

```
[React Frontend] --(HTTP POST + JWT)--> [Express Backend] --(Middleware JWT/RBAC)--> [Controlador Incidencias]
                                                                         |
                                                                         v
                                                               [Servicio de Incidencias] (reglas RB)
                                                                         |
                                                                         v
                                                               [Prisma Client] (SQL parametrizado)
                                                                         |
                                                                         v
                                                           [PostgreSQL (Docker)] --(INSERT)--> [Respuesta]
                                                                         |
                                                                         v
                                                               [HTTP 201 + JSON] --> [React Frontend]
```

---

## 10. PRÓXIMOS PASOS (PENDIENTE DE APROBACIÓN)

1. Revisión y aprobación de este stack tecnológico por parte del patrocinador institucional y el asesor académico.
2. Instalación y configuración del entorno de desarrollo (Node.js, React, PostgreSQL en Docker, Git).
3. Diseño del modelo de datos relacional (schema.prisma con entidades: usuarios, roles, incidencias, categorías, estados, historial, asignaciones).
4. Estimación de esfuerzo y cronograma de desarrollo por módulo.
5. Inicio de la fase de implementación solo tras aprobación de este documento.

---

**Nota:** Esta propuesta no incluye código fuente. Queda pendiente de revisión y aprobación antes de iniciar el diseño detallado y la implementación de UniHelp.

