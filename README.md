# Bookmark

Red social de lectura desarrollada como Trabajo de Fin de Grado. Permite seguir tus lecturas libro a libro, mantener una racha diaria, participar en retos, escribir reseñas, guardar citas, crear listas y ver qué leen las personas a las que sigues.

**Demo:** [bookmark-tau-ten.vercel.app](https://bookmark-tau-ten.vercel.app)

## Funcionalidades

- **Ciclo de lectura**: Quiero leer → Leyendo (con progreso por página) → Leído o Abandonado, con historial completo y relecturas.
- **Obras y ediciones**: valoraciones y reseñas son de la obra; cada lector elige su edición (portada y páginas) para seguir su progreso.
- **Catálogo y búsqueda**: búsqueda sin tildes en el catálogo propio y, si no basta, en Google Books con importación bajo demanda. Las fichas de autor se completan con Open Library.
- **Racha de lectura** con protectores, **retos** (personales, compartidos, predefinidos y colaborativos) y **sesiones cronometradas** que se pausan al cambiar de pestaña.
- **Social**: reseñas con etiquetas y spoilers, citas con likes y mural, listas, seguidores, actividad de los seguidos, recomendaciones y notificaciones.
- **Administración**: carga masiva de libros por categoría y gestión del catálogo.

## Stack

| Capa | Tecnologías |
| --- | --- |
| Backend | Java 21, Spring Boot 4 (Web MVC, Data JPA, Security, Validation), JWT (jjwt), Lombok |
| Base de datos | PostgreSQL (extensión `unaccent`) |
| Frontend | React 19, Vite, Tailwind CSS 4, React Router 7, Axios |
| Pruebas | JUnit 5, Mockito, AssertJ |
| Despliegue | Docker + Render (backend), Vercel (frontend), Neon (PostgreSQL) |

## Arquitectura

![Arquitectura del sistema](DiagramaArquitectura.drawio.png)

Arquitectura cliente-servidor en tres capas: una SPA en React consume una API REST sin estado (autenticación con JWT) organizada en controladores, servicios y repositorios. El modelo de datos completo está en [`DiagramaER_completo.drawio.png`](DiagramaER_completo.drawio.png).

```
src/main/java/com/readingapp/reading_app/
├── config/       Seguridad, filtro JWT, CORS, errores globales, beans
├── controller/   Endpoints REST
├── service/      Lógica de negocio
├── repository/   Acceso a datos (Spring Data JPA)
├── model/        Entidades JPA y enums
└── dto/          Objetos de petición y respuesta
frontend/src/
├── api/          Instancia de Axios con interceptores
├── context/      Estado global (sesión, racha, notificaciones, avisos)
├── pages/        Una página por ruta
├── components/   Componentes reutilizables
└── utils/        Funciones auxiliares
```

## Ejecutar en local

### Requisitos

- Java 21
- Node.js 20.19 o superior (lo exige Vite 8)
- PostgreSQL
- Una clave de la [API de Google Books](https://developers.google.com/books/docs/v1/using#APIKey). La variable es obligatoria para arrancar; con un valor cualquiera la aplicación funciona, pero solo busca en el catálogo local

### 1. Base de datos

```sql
CREATE DATABASE readingapp;
```

El esquema lo crea Flyway al arrancar con las migraciones de `src/main/resources/db/migration` (incluida la extensión `unaccent`). Hibernate solo lo valida (`ddl-auto=validate`): cualquier cambio en las entidades necesita una migración nueva, `V2__descripcion.sql`, `V3__...`, y nunca se edita una migración ya aplicada. El catálogo empieza vacío y se llena al buscar libros (se importan de Google Books) o con la carga masiva del panel de administración.

### 2. Backend

La configuración se lee de variables de entorno:

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `DATABASE_URL` | No | URL JDBC (por defecto `jdbc:postgresql://localhost:5432/readingapp`) |
| `DB_USERNAME` | No | Usuario de PostgreSQL (por defecto `postgres`) |
| `DB_PASSWORD` | Sí | Contraseña de PostgreSQL |
| `JWT_SECRET` | Sí | Clave para firmar los tokens, de al menos 32 caracteres |
| `GOOGLE_BOOKS_KEY` | Sí | Clave de la API de Google Books |
| `JWT_EXPIRATION` | No | Caducidad del token en ms (por defecto 24 h) |
| `PORT` | No | Puerto del servidor (por defecto 8080) |
| `CORS_ORIGINS` | No | Orígenes del frontend permitidos, separados por comas (por defecto localhost y el dominio de producción) |
| `SWAGGER_ENABLED` | No | `true` para publicar Swagger (por defecto desactivado) |
| `RESEND_API_KEY` | No | Clave de [Resend](https://resend.com) para enviar los correos de recuperación de contraseña. Sin ella, el enlace se escribe en el log |
| `MAIL_FROM` | No | Remitente de los correos (por defecto `Bookmark <onboarding@resend.dev>`, que solo envía al correo de la cuenta de Resend) |
| `FRONTEND_URL` | No | URL del frontend para los enlaces de los correos si la petición no trae un origen permitido (por defecto el dominio de producción) |

Como alternativa, se puede copiar `src/main/resources/application.properties.example` a `application-local.properties`, rellenarlo y arrancar con el perfil `local`.

```bash
./mvnw spring-boot:run
# o con el perfil local:
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
```

La API queda en `http://localhost:8080/api` y su documentación en `http://localhost:8080/swagger-ui.html`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Se abre en `http://localhost:5173`. Para apuntar a otro backend, define `VITE_API_URL` (por ejemplo, en `frontend/.env.local`).

## Pruebas

```bash
./mvnw test
```

262 pruebas unitarias de los servicios con JUnit 5 y Mockito. No necesitan base de datos.

## Despliegue

- **Backend**: imagen Docker multi-etapa (`Dockerfile`) desplegada en Render. Las variables de entorno anteriores se configuran en el panel de Render.
- **Frontend**: Vercel, con `VITE_API_URL` apuntando al backend. `frontend/vercel.json` redirige todas las rutas a `index.html` para que funcione React Router.
- **Base de datos**: PostgreSQL gestionado en Neon.

### Entornos

| | Producción | Pruebas (staging) |
| --- | --- | --- |
| Rama de Git | `main` | `staging` |
| Backend | servicio de Render que despliega `main` | servicio de Render que despliega `staging` |
| Base de datos | rama `main` de Neon | rama `staging` de Neon |
| Frontend | despliegue de producción de Vercel | despliegue de previsualización de la rama `staging` |

Cada entorno tiene sus propias variables (`DATABASE_URL`, `JWT_SECRET` distinto, `CORS_ORIGINS` con la URL de su frontend y, en el frontend, `VITE_API_URL` con la URL de su backend). Los cambios se suben primero a `staging`: si las migraciones y la app funcionan allí, se fusionan en `main`. Para probar una migración con datos reales, se recrea la rama `staging` de Neon a partir de `main` (Reset from parent).

El primer administrador se crea registrándose desde la app y ejecutando en la base de datos `UPDATE usuario SET rol = 'ADMIN' WHERE email = '...';`.

## Autor

Emilio José Pulpeiro Rodríguez, Trabajo de Fin de Grado (2026).
