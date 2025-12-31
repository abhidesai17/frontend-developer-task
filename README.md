# PrimeTrade (Auth + Dashboard + Tasks)

Production-ready full-stack starter with JWT authentication and a tasks dashboard.

## Tech Stack

### Frontend

- React (Vite)
- TailwindCSS
- React Router
- Axios
- React Hook Form + Zod
- Zustand (auth state)

### Backend

- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- bcrypt password hashing
- Zod server-side validation

## Project Structure

```
Primetrade/
  backend/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      services/
      utils/
      validation/
  frontend/
    src/
      components/
      pages/
      routes/
      services/
      store/
```

## Setup Instructions

### 1) Backend

1. Create `backend/.env` from the example:

PowerShell:

```
Copy-Item backend/.env.example backend/.env
```

cmd:

```
copy backend\.env.example backend\.env
```

2. Update values:

- `MONGODB_URI`
- `JWT_SECRET`

3. Install and run:

```
npm install
npm run dev
```

Backend will run on `http://localhost:5000`.

### 2) Frontend

1. Create `frontend/.env` from the example:

PowerShell:

```
Copy-Item frontend/.env.example frontend/.env
```

cmd:

```
copy frontend\.env.example frontend\.env
```

2. Install and run:

```
npm install
npm run dev
```

Frontend will run on `http://localhost:5173`.

## Authentication Flow (JWT)

- On register/login, backend returns:

```
{ token, user }
```

- Frontend stores `token` in `localStorage` and attaches it to every request via Axios:

`Authorization: Bearer <token>`

- On `401 Unauthorized`, Axios interceptor clears auth (simple token-expiry handling).

> Production hardening: move to HttpOnly cookies to reduce XSS impact and implement refresh tokens.

## Security Practices

- Passwords are stored as a `passwordHash` using `bcrypt` (never plain text).
- Protected routes require `Authorization: Bearer <token>`.
- Task CRUD is scoped to the authenticated user.
- Helmet + basic rate limiting enabled.
- Secrets/config are loaded from environment variables.

## Error Handling

Backend uses centralized error handling.

- Zod validation errors: `400` with `errors: [{ path, message }]`
- Invalid Mongo ObjectId / invalid request: `400`
- Duplicate key (e.g., email): `409`
- Auth failures (missing/invalid/expired token): `401`
- Cross-user task access: `403`
- Missing routes/resources: `404`

## API Endpoints

Base URL: `http://localhost:5000`

### Health

- `GET /health`

### Auth

- `POST /api/auth/register`
  - body: `{ name, email, password }`
  - returns: `{ token, user }`

- `POST /api/auth/login`
  - body: `{ email, password }`
  - returns: `{ token, user }`

### User

- `GET /api/users/me` (protected)
- `PATCH /api/users/me` (protected)
  - body: `{ name?, email? }`

### Tasks

- `GET /api/tasks` (protected)
  - query:
    - `q` (search title)
    - `status` (`pending` or `completed`)

- `POST /api/tasks` (protected)
  - body: `{ title, description?, status? }`

- `GET /api/tasks/:id` (protected)
- `PATCH /api/tasks/:id` (protected)
- `DELETE /api/tasks/:id` (protected)

## Security Notes / Best Practices

- Password hashing via `bcrypt`.
- JWT auth middleware protects user routes.
- User-specific access enforced at query level (`{ userId: req.user._id }`).
- Centralized error handler with safe responses.
- Basic rate limiting + Helmet.
- Environment variables via `.env`.

## Scaling for Production

- **Config**: separate environment configs, strict required env var validation.
- **Observability**: structured logging (pino/winston), request IDs, metrics.
- **Database**: indexes (already added for tasks), pagination for task listing.
- **Auth**: refresh tokens + rotation, HttpOnly cookies, CSRF protection if using cookies.
- **Validation**: shared schema package or OpenAPI contract.
- **Deployment**: containerize, run behind a reverse proxy (NGINX), horizontal scaling.

## Postman

Import the provided collection:

- `primetrade.postman_collection.json`

Set collection variables:

- `baseUrl` = `http://localhost:5000`
- `token` = JWT after login/register
