# BuildTogether

BuildTogether is a full-stack SaaS application for students and developers to discover projects, find teammates, manage project workspaces, and collaborate in real time.

## Stack

- Frontend: React, Vite, Tailwind CSS, Redux Toolkit, React Router DOM, Axios, Framer Motion, Socket.io-client, React Hot Toast
- Backend: Node.js, Express.js, MongoDB, Mongoose, JWT, Socket.io
- Deployment: Vercel-ready frontend and Render-ready backend

## Quick Start

```bash
npm run install:all
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run dev
```

Seed demo data:

```bash
npm run seed
```

Demo credentials after seeding:

- `maya@buildtogether.dev` / `Password123!`
- `leo@buildtogether.dev` / `Password123!`

## Environment

Backend variables live in `server/.env`:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/buildtogether
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Frontend variables live in `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## API Overview

All protected routes require `Authorization: Bearer <token>`.

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Users

- `GET /api/users/me`
- `PUT /api/users/me`
- `GET /api/users/:id`
- `GET /api/users/recommendations/teammates`

### Projects

- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/recommendations`
- `GET /api/projects/:id`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`
- `POST /api/projects/:id/apply`
- `PATCH /api/projects/:id/applications/:applicationId`

### Workspace

- `GET /api/projects/:projectId/tasks`
- `POST /api/projects/:projectId/tasks`
- `PATCH /api/tasks/:id`
- `GET /api/projects/:projectId/messages`
- `POST /api/projects/:projectId/messages`
- `POST /api/projects/:projectId/announcements`

### Notifications

- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`
- `PATCH /api/notifications/read-all`

## Deployment

### Backend on Render

1. Create a Render Web Service from this repository.
2. Set root directory to `server`.
3. Build command: `npm install`.
4. Start command: `npm start`.
5. Add `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, and `NODE_ENV=production`.

### Frontend on Vercel

1. Import this repository in Vercel.
2. Set root directory to `client`.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Add `VITE_API_URL=https://your-render-app.onrender.com/api` and `VITE_SOCKET_URL=https://your-render-app.onrender.com`.
