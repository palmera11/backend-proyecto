# MIAO Portfolio - Backend

API de autenticacion y gestion de usuarios para MIAO Portfolio.
La arquitectura esta separada por capas MVC:

- `models`: definicion de esquemas Mongoose.
- `controllers`: logica de negocio.
- `routes`: endpoints HTTP.
- `middlewares`: autenticacion/autorizacion.
- `DataBase`: conexion y seed.

## Stack

- Node.js
- Express
- MongoDB + Mongoose
- JWT (access + refresh token)
- bcryptjs

## Variables de entorno

Crear `.env` en la raiz:

```env
PORT=3000
MONGO_URL=mongodb://localhost:27017/miao
JWT_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
FRONT_URL=http://localhost:5173
```

## Ejecutar

```bash
npm install
npm run dev
```

## Endpoints

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `GET /auth/session` (Bearer token)
- `POST /auth/logout`

### Perfil (usuario autenticado)

- `GET /me`
- `PATCH /me`
- `PATCH /me/password`

### Admin

- `GET /users`
- `PATCH /users/:id`
- `DELETE /users/:id`

## Seed

```bash
node src/DataBase/seed.js
```
