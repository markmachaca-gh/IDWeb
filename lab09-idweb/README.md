# Eventos y Animación - Grupo 06

Sistema web con registro, login y gestión de servicios para eventos: limosinas y carruajes, sillas y mobiliario, toldos/pérgolas/estructuras, animación y desarrollo de eventos, decoración para fiestas y de temporada.

**Tecnologías:** HTML + Bootstrap 5 + JS (fetch) · Node.js + Express · PostgreSQL.

## Ejecutar en local

1. Crear la base de datos: `createdb eventos_db`
2. Copiar `.env.example` a `.env` y completar los valores.
3. `npm install`
4. `npm start` y abrir http://localhost:3000

Las tablas y los servicios de ejemplo se crean solos al iniciar.

## API

| Método | Ruta | Acceso |
|---|---|---|
| POST | /api/register, /api/login, /api/logout | público |
| GET | /api/me | sesión |
| GET | /api/servicios, /api/servicios/resumen, /api/servicios/categorias | sesión |
| POST / PUT / DELETE | /api/servicios[/:id] | sesión |

Pruebas: importar `postman/Eventos_G06.postman_collection.json` en Postman y ejecutar la colección.

## Despliegue en Render

1. Subir el proyecto a GitHub (el `.env` no se sube).
2. En Render: **New > Blueprint**, elegir el repositorio (usa `render.yaml`: crea la base PostgreSQL y el servicio web).
3. Abrir la URL `https://...onrender.com` y probar.

Variables de entorno: `DATABASE_URL`, `SESSION_SECRET`, `NODE_ENV=production`, `DB_SSL=true`.
