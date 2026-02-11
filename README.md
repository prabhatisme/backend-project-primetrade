# Scalable REST API Backend Project

A modular full-stack project with:
- JWT authentication (register/login/me)
- Role-based access control (`user` / `admin`)
- Versioned API (`/api/v1`)
- CRUD for `tasks`
- Validation + centralized error handling
- Swagger documentation + Postman collection
- MongoDB schema with optional Docker services (Mongo + Redis)
- Simple React UI for auth + protected CRUD testing

## Tech Stack
- Backend: Node.js, Express, MongoDB/Mongoose, JWT, bcrypt, express-validator
- Frontend: React + Vite
- Docs: Swagger (`/api-docs`) + Postman (`/docs/postman_collection.json`)

## Project Structure

```text
backend/
  src/
    config/
    docs/
    middlewares/
    modules/
      auth/
      user/
      task/
    routes/v1/
    app.js
    server.js
frontend/
  src/
docs/
  postman_collection.json
docker-compose.yml
```

## Setup

### 1) Start database (optional via Docker)

```bash
docker compose up -d mongodb
```

### 2) Configure backend env

Create `backend/.env` with:

```env
PORT=5002
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/scalable_api?directConnection=true
JWT_SECRET=super-secret-change-this
JWT_EXPIRES_IN=1d
ADMIN_REGISTRATION_SECRET=optional-admin-secret
FRONTEND_ORIGIN=http://localhost:5173
```

Notes:
- `MONGO_URI` and `JWT_SECRET` are required.
- If you change `PORT`, also set `VITE_API_BASE` in the frontend (see step 5).

### 3) Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4) Run backend

```bash
cd backend
npm run dev
```

Backend URLs (with `PORT=5002` above):
- API Root: `http://localhost:5002`
- Swagger: `http://localhost:5002/api-docs`
- Versioned API: `http://localhost:5002/api/v1`
- Health: `http://localhost:5002/api/v1/health`

### 5) Run frontend

```bash
cd frontend
npm run dev
```

Frontend URL:
- `http://localhost:5173`

Optional frontend env:

```env
# frontend/.env
VITE_API_BASE=http://localhost:5002/api/v1
```

## API Highlights

### Auth
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me` (JWT)

### Tasks (Protected)
- `POST /api/v1/tasks`
- `GET /api/v1/tasks`
- `GET /api/v1/tasks/:id`
- `PATCH /api/v1/tasks/:id`
- `DELETE /api/v1/tasks/:id`

### Admin-only
- `GET /api/v1/users`

## Role Rules
- `user`: can manage only own tasks
- `admin`: can view and manage all tasks + list users

## Security Notes
- Password hashing with `bcryptjs`
- JWT bearer token auth
- `helmet`, `cors`, `hpp`, and rate limiting
- Request validation via `express-validator`
- Centralized error responses

## Scalability Notes
Current architecture is modular and can scale incrementally:
- Microservices path: split `auth`, `tasks`, and `users` into separate services when team/traffic grows.
- Caching path: add Redis caching for read-heavy endpoints (for example `GET /tasks`).
- Load balancing path: run multiple API instances behind a load balancer and use stateless JWT auth.
- Versioned route layer for future versions (`/api/v2`)


## Postman
Import:
- `docs/postman_collection.json`

Set variables:
- `baseUrl` = `http://localhost:5002/api/v1`
- `token` / `adminToken` after login

## Admin Registration
To create admin users via `/auth/register`, include:
- `role: "admin"`
- `adminSecret` matching `ADMIN_REGISTRATION_SECRET` in `.env`
