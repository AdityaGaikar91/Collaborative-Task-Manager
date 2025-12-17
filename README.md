# AbleSpace - Collaborative Task Manager

A full-stack real-time task management application built with the PERN stack (PostgreSQL, Express, React, Node.js).

## Features

- **User Authentication**: Secure registration and login with JWT and HttpOnly cookies.
- **Task Management**: Create, read, update, and delete tasks.
- **Real-Time Collaboration**: Live updates for task status, priority, and assignments using Socket.io.
- **Assignment Notifications**: Persistent notifications when a task is assigned to you.
- **Dashboard**: Filter tasks by priority, sort by due date, view overdue tasks, and track personal assignments.
- **Profile Management**: Update user profile details.
- **Robust Backend**: Layered architecture (Controller-Service-Repository) with Zod validation.

## Tech Stack

- **Frontend**: React, Vite, TypeScript, Tailwind CSS, TanStack Query, Socket.io Client.
- **Backend**: Node.js, Express, TypeScript, Prisma ORM, PostgreSQL, Socket.io, Zod.
- **Database**: PostgreSQL.
- **Testing**: Jest.

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- PostgreSQL (running locally or cloud)

### 1. Clone & Install
```bash
git clone <repo-url>
cd ablespace
```

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env # Configure DATABASE_URL, JWT_SECRET
npx prisma migrate dev --name init
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
Access the app at `http://localhost:5173`.

## API Documentation

### Auth
- `POST /api/auth/register`: Register new user.
- `POST /api/auth/login`: Login user.
- `GET /api/auth/me`: Get current user.
- `PATCH /api/auth/profile`: Update profile.
- `GET /api/auth/users`: Get list of assignable users.

### Tasks
- `POST /api/tasks`: Create task.
- `GET /api/tasks`: Get tasks (Supports filters: `status`, `priority`, `sortBy`, `sortOrder`).
- `PATCH /api/tasks/:id`: Update task.
- `DELETE /api/tasks/:id`: Delete task.

### Notifications
- `GET /api/notifications`: Get user notifications.
- `PATCH /api/notifications/:id/read`: Mark notification as read.

## Architecture

The backend follows a layered architecture:
- **Routes**: Define API endpoints and apply middleware.
- **Controllers**: Handle HTTP requests/responses and input validation.
- **Services**: Contain business logic and interact with the database.
- **Prisma**: ORM for type-safe database access.

## Real-Time Events (Socket.io)

- `task:created`: Emitted when a new task is added.
- `task:updated`: Emitted when a task is modified.
- `task:deleted`: Emitted when a task is removed.
- `notification`: Emitted to a user when they receive a new notification (e.g., assignment).
