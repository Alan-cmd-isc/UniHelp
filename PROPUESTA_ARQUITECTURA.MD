# PROPUESTA DE ARQUITECTURA — SISTEMA UNIHELP

**Documento:** Propuesta de alternativas de arquitectura y recomendación  
**Aplicación:** UniHelp — Sistema Centralizado de Reportes e Incidencias  
**Versión:** 1.0 (Para revisión y aprobación)  
**Fecha:** 12/02/2026  
**Autor:** Equipo de Arquitectura de Software  
**Estado:** Borrador pendiente de aprobación  
**Fuentes de requisitos:** ANALISIS_PROBLEMA.md (v1.0) y matriz_actores.md (v1.1)

---

## 1. CONTEXTO Y SUPOSICIONES DE DISEÑO

Esta propuesta se basa en los requerimientos funcionales y no funcionales definidos previamente:

- **5 actores:** Alumno, Docente, Personal de soporte, Coordinador, Administrador.
- **Módulos funcionales:** Autenticación, Incidencias, Asignaciones, Seguimiento/Historial, Reportes/Indicadores, Administración de Usuarios y Categorías.
- **Estados de incidencia:** Pendiente → Asignada → En Proceso → Resuelta.
- **Categorías:** Equipos de cómputo, Internet/Red, Proyectores/Audiovisual, Mobiliario, Infraestructura.
- **Prioridades:** Baja, Media, Alta, Crítica.
- **Ubicación obligatoria** al crear una incidencia.
- **Fuera de alcance v1.1:** archivos adjuntos y exportación a PDF (solo vista en pantalla).
- **Escala esperada:** menos de 500 usuarios activos concurrentes; despliegue dentro de la red institucional o VPN.
- **Restricción del desarrollador:** estudiante con tiempo limitado para desarrollo y despliegue.

---

## 2. ALTERNATIVA 1 — ARQUITECTURA MONOLÍTICA MODULAR

### 2.1 Funcionamiento general
Toda la aplicación se desarrolla como un único despliegue unitario (un solo ejecutable o paquete) que contiene la interfaz de usuario, la lógica de negocio y el acceso a datos en un mismo código base. Los módulos funcionales (Autenticación, Incidencias, Asignaciones, Seguimiento, Reportes, Administración) están organizados por paquetes o capas lógicas dentro del mismo proyecto, pero comparten la misma base de datos y se ejecutan en el mismo proceso en tiempo de ejecución.

### 2.2 Componentes principales
- **Módulo de Interfaz de Usuario:** vistas generadas en el servidor o SPA embalada junto al backend (renderizado unificado).
- **Capa de Controladores/Rutas:** expone los endpoints y maneja las peticiones HTTP.
- **Capa de Lógica de Negocio (Servicios):** implementa reglas de negocio (RB01–RB10), flujo de estados de incidencias, asignaciones por área, control de acceso por rol.
- **Capa de Acceso a Datos (Repositorios):** consultas SQL o uso de ORM sobre una única base de datos relacional.
- **Base de Datos:** una sola instancia relacional (ej. PostgreSQL, MySQL) con tablas para usuarios, roles, incidencias, categorías, estados, historial, asignaciones.
- **Servidor de aplicaciones:** ejecuta todo el monolito (ej. Java Spring Boot, Node.js, .NET, Python Django).

### 2.3 Comunicación entre componentes
- Comunicación **in-proceso** (llamadas directas de método o funciones internas) entre capas lógicas.
- Acceso síncrono a la base de datos relacional mediante conexión directa.
- Los usuarios acceden mediante navegador web; el servidor entrega HTML, CSS, JS o una SPA embalada.

### 2.4 Ventajas
- Desarrollo inicial más rápido: un solo repositorio, un solo ciclo de compilación y despliegue.
- Depuración simplificada: todo el rastro de ejecución está en un único proceso.
- Despliegue sencillo: solo se requiere copiar o empaquetar un artefacto en el servidor institucional.
- Menor curva de aprendizaje para un desarrollador individual o equipo pequeño.
- Costos de infraestructura reducidos (un solo servidor o instancia en la nube).

### 2.5 Desventajas
- Acoplamiento entre módulos: un cambio en Incidencias puede afectar Reportes o Administración.
- Escalado vertical únicamente: para atender más carga se debe aumentar el tamaño del servidor, no se puede escalar solo el módulo de Reportes.
- Riesgo de "monolito grande" si no se mantienen límites claros entre módulos internos.
- Un fallo en un módulo puede afectar la disponibilidad de toda la aplicación.

### 2.6 Complejidad de implementación
**Baja.** Es la alternativa más sencilla de implementar para un desarrollador estudiante, ya que no requiere orquestación de contenedores, descubrimiento de servicios ni gestión de red compleja.

### 2.7 Posibilidades de crecimiento
- Puede evolucionar hacia una arquitectura modular bien definida si se respetan las fronteras internas.
- Puede dividirse posteriormente en microservicios si el volumen de usuarios o la complejidad lo justifican (extracción de módulos como servicios independientes).
- Adecuada para el alcance actual (<500 usuarios concurrentes) y para el horizonte v1.1.

### 2.8 Necesidades de infraestructura
- Un servidor o máquina virtual con sistema operativo (Linux/Windows).
- Motor de base de datos relacional en la misma máquina o en una instancia separada pequeña.
- Servidor web o contenedor que ejecute el monolito.
- Certificado SSL para HTTPS (opcional pero recomendado).
- Copia de seguridad diaria de la única base de datos.

---

## 3. ALTERNATIVA 2 — CLIENTE-SERVIDOR ORGANIZADO POR CAPAS (FRONTEND SPA + BACKEND API REST + BASE DE DATOS)

### 3.1 Funcionamiento general
El sistema se divide en dos despliegues independientes: un **frontend** (aplicación de página única, SPA) que ejecuta la interfaz en el navegador del usuario, y un **backend** que expone una API REST con la lógica de negocio y acceso a datos. El frontend consume la API mediante llamadas HTTP/JSON. Cada capa tiene responsabilidades bien definidas y puede desarrollarse y probarse de forma independiente, aunque se despliega como una solución cohesiva.

### 3.2 Componentes principales
- **Frontend SPA:** interfaz de usuario desarrollada con framework moderno (ej. React, Vue.js, Angular) consumiendo la API REST. Maneja autenticación (tokens JWT), rutas por rol, formularios de reporte, paneles de indicadores.
- **Backend API REST:** servidor que expone endpoints organizados por módulo (autenticación, incidencias, asignaciones, historial, reportes, administración). Implementa control de acceso basado en roles (RBAC), validación de reglas de negocio y persistencia.
- **Base de Datos Relacional:** almacena usuarios, roles, incidencias, categorías, estados, historial, asignaciones.
- **Servidor de Autenticación (opcional dentro del backend):** emite y valida tokens de sesión/JWT.
- **Servidor web reverso / Proxy:** (ej. Nginx) para servir archivos estáticos del SPA y redirigir peticiones API al backend.

### 3.3 Comunicación entre componentes
- **Frontend → Backend:** llamadas HTTP REST síncronas (JSON) mediante fetch/axios, autenticadas con Bearer Token (JWT).
- **Backend → Base de Datos:** conexión directa síncrona mediante driver/ORM.
- **Comunicación interna del backend:** llamadas in-proceso entre controladores, servicios y repositorios dentro del mismo proceso del servidor API.

### 3.4 Ventajas
- Separación clara de responsabilidades: el equipo o estudiante puede enfocarse en frontend o backend por separado.
- El frontend puede consumirse desde cualquier dispositivo con navegador sin instalar software adicional.
- Fácil de probar: se pueden hacer pruebas unitarias de la API REST independientemente de la interfaz.
- Buen equilibrio entre simplicidad y escalabilidad: se puede desplegar frontend y backend en servidores distintos si es necesario.
- Amplia documentación, tutoriales y librerías disponibles para un desarrollador estudiante.
- Compatible con despliegue en servidores institucionales o plataformas en la nube pequeñas.

### 3.5 Desventajas
- Requiere manejar CORS (Cross-Origin Resource Sharing) si el frontend y backend están en dominios distintos.
- Necesita gestión de autenticación stateless (tokens JWT) y expiración de sesiones.
- Mayor complejidad inicial que un monolito simple renderizado en servidor, pero menor que microservicios.

### 3.6 Complejidad de implementación
**Media.** Es la alternativa estándar para aplicaciones web empresariales modernas. Requiere conocimiento de consumo de APIs, manejo de estados en el frontend y diseño de endpoints REST, pero no implica la complejidad operativa de microservicios.

### 3.7 Posibilidades de crecimiento
- El backend puede extraerse a servicios independientes en el futuro si crece la complejidad.
- El frontend puede reutilizarse para una aplicación móvil si se construye sobre la misma API.
- Se puede agregar caché, balanceo de carga o microservicios puntuales sin reescribir todo el sistema.

### 3.8 Necesidades de infraestructura
- Servidor para el backend API (puede coexistir con la base de datos en una misma VM al inicio).
- Servidor o servicio de hosting estático para el frontend SPA (o servido por Nginx junto al backend).
- Base de datos relacional.
- Certificado SSL para HTTPS.
- Copias de seguridad de la base de datos.


---

## 4. ALTERNATIVA 3 — ARQUITECTURA BASADA EN MICROSERVICIOS

### 4.1 Funcionamiento general
El sistema se descompone en servicios independientes, cada uno responsable de un dominio o módulo funcional (ej. servicio de Autenticación, servicio de Incidencias, servicio de Reportes, servicio de Usuarios y Categorías). Cada servicio tiene su propia base de datos o esquema dedicado y se comunica con los demás mediante llamadas sincrónicas (REST/gRPC) o asincrónicas (mensajería). Un API Gateway actúa como punto de entrada único para el frontend.

### 4.2 Componentes principales
- **API Gateway:** punto de entrada que enruta peticiones al servicio correspondiente y maneja autenticación centralizada.
- **Servicio de Autenticación y Usuarios:** gestión de actores, roles, permisos y emisión de tokens.
- **Servicio de Incidencias:** creación, consulta, cambio de estados y cierre de incidencias.
- **Servicio de Asignaciones:** asignación y reasignación de responsables por área y rol.
- **Servicio de Seguimiento/Historial:** registro inmutable de cambios de estado y comentarios.
- **Servicio de Reportes/Indicadores:** agregación de métricas y generación de vistas de reportes.
- **Base de Datos por servicio:** cada microservicio con su propio esquema o instancia (base de datos por servicio).
- **Frontend SPA:** consume el API Gateway.
- **Infraestructura de orquestación:** contenedores (Docker), orquestador (Kubernetes o similar), registro de servicios, balanceador de carga.

### 4.3 Comunicación entre componentes
- **Frontend → API Gateway → Servicios:** llamadas HTTP REST.
- **Servicio → Servicio:** comunicación sincrónica (REST/gRPC) o asincrónica (cola de mensajes como RabbitMQ o Kafka) para mantener consistencia entre dominios (ej. cuando una incidencia se resuelve, el servicio de Reportes se notifica).
- **Servicio → Base de Datos propia:** acceso directo y aislado.

### 4.4 Ventajas
- Escalabilidad independiente: se puede escalar solo el servicio de Incidencias si recibe más carga.
- Aislamiento de fallos: si falla el servicio de Reportes, las incidencias siguen funcionando.
- Libertad tecnológica: cada servicio puede usar el lenguaje o base de datos más adecuado.
- Despliegue independiente de servicios.

### 4.5 Desventajas
- Alta complejidad operativa: requiere servicio de descubrimiento, balanceo, manejo de fallos en red, transacciones distribuidas (saga), monitoreo centralizado y trazabilidad distribuida.
- Curva de aprendizaje pronunciada para un desarrollador individual.
- Mayor esfuerzo en pruebas de integración entre servicios.
- Overhead de red y latencia entre llamadas inter-servicio.
- Complejidad en despliegue y DevOps (CI/CD por servicio, contenedores, orquestación).
- No justificada para el alcance actual (<500 usuarios concurrentes, 6 módulos).

### 4.6 Complejidad de implementación
**Muy alta.** Requiere conocimientos avanzados de arquitectura distribuida, contenedores, orquestación y operaciones de software. No es adecuada para un estudiante con tiempo limitado.

### 4.7 Posibilidades de crecimiento
- Muy alta escalabilidad horizontal y capacidad de evolución tecnológica.
- Adecuada para organizaciones grandes con múltiples equipos de desarrollo independientes.

### 4.8 Necesidades de infraestructura
- Clúster de contenedores (Kubernetes, Docker Swarm) o múltiples máquinas virtuales.
- API Gateway y balanceador de carga.
- Servicio de descubrimiento y configuración centralizada.
- Motor de colas de mensajes (opcional pero recomendado para comunicación asíncrona).
- Base de datos por servicio (múltiples instancias o esquemas).
- Herramientas de monitoreo, logging centralizado y tracing distribuido.
- Copias de seguridad coordinadas de múltiples bases de datos.


---

## 5. TABLA COMPARATIVA DE ALTERNATIVAS

| Criterio | Alternativa 1: Monolítico Modular | Alternativa 2: Capas (SPA + REST API + DB) | Alternativa 3: Microservicios |
|----------|-----------------------------------|--------------------------------------------|-------------------------------|
| Complejidad de implementación | Baja | Media | Muy alta |
| Tiempo de desarrollo inicial | Muy corto | Corto/Medio | Largo |
| Curva de aprendizaje | Baja | Media | Alta |
| Despliegue inicial | Sencillo (1 artefacto) | Medio (frontend + backend + DB) | Complejo (clúster, gateway, múltiples servicios) |
| Escalabilidad | Vertical (un solo servidor) | Vertical/Horizontal limitada | Horizontal independiente por servicio |
| Aislamiento de fallos | Bajo (todo cae junto) | Medio (frontend y backend separados) | Alto (servicios aislados) |
| Acoplamiento entre módulos | Alto (in-proceso) | Medio (vía API REST) | Bajo (servicios independientes) |
| Infraestructura requerida | Mínima | Baja/Media | Alta (contenedores, orquestación) |
| Mantenibilidad a mediano plazo | Media | Alta | Muy alta (pero con alto costo operacional) |
| Adecuado para <500 usuarios | Sí | Sí | Sobre-dimensionado |
| Adecuado para estudiante con tiempo limitado | Sí | Sí | No |


---

## 6. RECOMENDACIÓN DE ARQUITECTURA

### 6.1 Arquitectura recomendada

Se recomienda adoptar la **Alternativa 2: Arquitectura Cliente-Servidor organizada por capas (Frontend SPA + Backend API REST + Base de Datos Relacional)** para el desarrollo de UniHelp versión 1.1.

### 6.2 Justificación de la recomendación

Como estudiante con tiempo limitado para desarrollar y desplegar el proyecto, la Alternativa 2 representa el mejor equilibrio entre simplicidad, escalabilidad, mantenibilidad y esfuerzo de implementación. A continuación se detallan los motivos:

1. **Tiempo de desarrollo adecuado:** La separación entre frontend y backend permite trabajar en paralelo (diseñar la interfaz mientras se construyen los endpoints) sin la sobrecarga operativa de microservicios. Un solo desarrollador puede entregar un producto funcional en un plazo razonable.

2. **Infraestructura asequible:** Solo se requiere un servidor para el backend API, una base de datos relacional y un servidor estático (o el propio servidor web) para el frontend. Esto es totalmente viable dentro de los recursos de una institución educativa o una cuenta gratuita/baja de la nube.

3. **Documentación y comunidad abundantes:** Existen miles de tutoriales, librerías y ejemplos para construir aplicaciones SPA con React/Vue/Angular y APIs REST con Node.js, Python, Java o .NET. Esto reduce el tiempo de investigación y resolución de problemas.

4. **Base sólida para crecimiento futuro:** Si UniHelp crece en usuarios o complejidad, la arquitectura por capas permite extraer módulos específicos hacia microservicios sin reescribir todo el sistema desde cero. No se está cerrando la puerta a la evolución.

5. **Cumple todos los requisitos funcionales y no funcionales:** La arquitectura por capas soporta los 5 actores, los 6 módulos funcionales, el control de acceso basado en roles (RBAC), el historial inmutable, los estados de incidencia y la vista de reportes en pantalla, tal como se definió en ANALISIS_PROBLEMA.md y matriz_actores.md.


---

## 7. POR QUÉ SE DESCARTAN LOS MICROSERVICIOS

Los microservicios (Alternativa 3) se descartan explícitamente para esta versión del proyecto por las siguientes razones:

- **Sobre-diseño para el alcance actual:** UniHelp tiene menos de 500 usuarios concurrentes estimados y solo 6 módulos funcionales. Esta escala no justifica la fragmentación en servicios independientes.
- **Complejidad operativa excesiva:** Un estudiante desarrollador solitario no cuenta con el tiempo ni la infraestructura para gestionar un clúster de contenedores, API Gateway, descubrimiento de servicios, logging centralizado, tracing distribuido y CI/CD por servicio.
- **Curva de aprendizaje alta:** Aprender arquitecturas distribuidas, patrones de saga, manejo de fallos en red y transacciones distribuidas consumiría tiempo que debería dedicarse a implementar los requerimientos funcionales del sistema.
- **Costo de infraestructura:** Requeriría múltiples instancias, bases de datos por servicio y herramientas de orquestación, lo que supera el presupuesto y los recursos de un proyecto académico o institucional inicial.
- **Riesgo de no entrega:** La complejidad de microservicios incrementa significativamente la probabilidad de que el proyecto no se complete a tiempo.

Los microservicios pueden reconsiderarse en versiones futuras (v2.0 en adelante) si la institución crece, el número de usuarios se dispara o se forman equipos de desarrollo separados por módulo.


---

## 8. DIAGRAMA DE LA ARQUITECTURA RECOMENDADA (MERMAID)

El siguiente diagrama representa la arquitectura cliente-servidor por capas seleccionada para UniHelp v1.1:

```mermaid
flowchart TD
    %% Usuarios / Actores
    A[Alumno]:::usuario
    D[Docente]:::usuario
    S[Personal de soporte]:::usuario
    C[Coordinador]:::usuario
    AD[Administrador]:::usuario

    %% Capa de presentación
    subgraph Frontend SPA [Capa de Presentación - Frontend SPA]
        UI[Interfaz de Usuario React/Vue/Angular]
        AuthUI[Pantalla de Login y Perfil]
        IncUI[Formulario de Incidencias y Ubicación]
        AsigUI[Gestión de Asignaciones]
        HistUI[Seguimiento e Historial]
        RepUI[Panel de Reportes e Indicadores]
        AdminUI[Administración de Usuarios y Categorías]
    end

    %% Capa de acceso / seguridad
    subgraph Seguridad [Capa de Seguridad]
        JWT[(Autenticación JWT / Tokens)]
        RBAC[Control de Acceso por Roles RBAC]
    end

    %% Capa de aplicación / API
    subgraph Backend API REST [Capa de Aplicación - Backend API REST]
        APICtrl[Controladores y Rutas REST]
        AuthSvc[Servicio de Autenticación]
        IncSvc[Servicio de Incidencias]
        AsigSvc[Servicio de Asignaciones]
        HistSvc[Servicio de Seguimiento e Historial]
        RepSvc[Servicio de Reportes e Indicadores]
        AdminSvc[Servicio de Administración de Usuarios y Categorías]
    end

    %% Capa de datos
    subgraph Base de datos [Capa de Datos - Base de Datos Relacional]
        DB[(Usuarios, Roles, Incidencias, Categorías, Estados, Historial, Asignaciones)]
    end

    %% Relaciones actores -> frontend
    A --- UI
    D --- UI
    S --- UI
    C --- UI
    AD --- UI

    %% Relaciones frontend -> seguridad y backend
    UI --> JWT
    UI --> RBAC
    UI --> APICtrl

    %% Seguridad -> backend
    JWT --> AuthSvc
    RBAC --> APICtrl

    %% Backend interno
    APICtrl --> AuthSvc
    APICtrl --> IncSvc
    APICtrl --> AsigSvc
    APICtrl --> HistSvc
    APICtrl --> RepSvc
    APICtrl --> AdminSvc

    %% Backend -> base de datos
    AuthSvc --> DB
    IncSvc --> DB
    AsigSvc --> DB
    HistSvc --> DB
    RepSvc --> DB
    AdminSvc --> DB

    %% Estilos
    classDef usuario fill:#e1f5fe,stroke:#01579b,stroke-width:2px;
    classDef capa fill:#f3e5f5,stroke:#4a148c,stroke-width:2px;
    classDef servicio fill:#fff3e0,stroke:#e65100,stroke-width:2px;
    classDef datos fill:#e8f5e9,stroke:#1b5e20,stroke-width:2px;

    class A,D,S,C,AD usuario;
    class UI,AuthUI,IncUI,AsigUI,HistUI,RepUI,AdminUI capa;
    class JWT,RBAC capa;
    class APICtrl,AuthSvc,IncSvc,AsigSvc,HistSvc,RepSvc,AdminSvc servicio;
    class DB datos;
```

### 8.1 Descripción del diagrama

- **Actores (usuarios):** Alumno, Docente, Personal de soporte, Coordinador y Administrador interactúan con el Frontend SPA mediante el navegador web.
- **Capa de Presentación (Frontend SPA):** Interfaz responsable de capturar datos (incluida ubicación obligatoria), mostrar estados de incidencias, renderizar paneles de indicadores y administrar usuarios/categorías según el rol autenticado.
- **Capa de Seguridad:** Autenticación mediante tokens JWT y control de acceso basado en roles (RBAC) para restringir operaciones según RB01–RB10.
- **Capa de Aplicación (Backend API REST):** Expone endpoints organizados por módulo funcional. Implementa reglas de negocio, flujo de estados de incidencias (Pendiente → Asignada → En Proceso → Resuelta), asignaciones por área e historial inmutable.
- **Capa de Datos:** Base de datos relacional única que almacena todas las entidades del sistema con integridad referencial.

---

## 9. PRÓXIMOS PASOS (PENDIENTE DE APROBACIÓN)

1. Revisión y aprobación de esta propuesta de arquitectura por parte del patrocinador institucional y el asesor académico.
2. Definición de la pila tecnológica concreta (ej. React + Node.js/Express + PostgreSQL, o Vue + Laravel + MySQL).
3. Diseño del modelo de datos relacional (entidades, relaciones, restricciones).
4. Estimación de esfuerzo y cronograma de desarrollo por módulo.
5. Inicio de la fase de implementación solo tras aprobación de este documento.

---

**Nota:** Esta propuesta no incluye código fuente. Queda pendiente de revisión y aprobación antes de iniciar el diseño detallado y la implementación de UniHelp.

