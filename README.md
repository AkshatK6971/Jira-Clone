# JIRA Clone

A full-stack **Jira-style project management platform** designed for teams to plan, track, and collaborate efficiently using Kanban workflows, role-based access, and real-time-like interactions.

This project was built as part of a systems design and full-stack engineering exercise, focusing on **scalability, clean architecture, and production-grade practices**.

---

## Key Features

### Authentication & Security

* Secure signup/login with **JWT (access + refresh tokens)**
* Cookie-based authentication (`httpOnly`, `withCredentials`)
* Role-Based Access Control (RBAC):

  **Global Roles:**
  * Global Admin
  * Global User

  **Project Roles:**
  * Project Admin
  * Project Member
  * Project Viewer
* Protected routes and backend guards

### Project & Team Management

* Create, update, delete and archive projects
* Add/remove members with role assignment
* Project-level permission enforcement
* Multi-project support per user

### Kanban Boards

* Multiple boards per project
* Fully customizable columns/workflows with drag/drop support
* Drag-and-drop issue movement (**native HTML API, no libraries**)
* Column-level **WIP limits enforcement**
* Smooth UI feedback for task movement

### Issues & Hierarchy

* Issue types:

  * **Story (parent)**
  * **Task / Bug (children)**
* Enforced parent-child relationships
* Rich issue metadata:

  * Priority, assignee, reporter
  * Due date, status
* Full CRUD operations

### Workflow Engine

* Configurable workflows per board
* Strict validation of state transitions
* Lifecycle timestamps:
  * Created / Updated / Resolved / Closed

### Audit Logging

* Tracks all critical issue events:

  * Status changes
  * Assignee changes
  * Comment activity
* Persistent audit history for traceability

### Collaboration

* Threaded comments on issues
* Edit/delete own comments
* User mentions (`@username`)
* Activity timeline per issue

### Notifications

* Triggered on:
  * Assignment
  * Status updates
  * Comments & mentions
* Persistent notification center
* Mark-as-read functionality

---

## Tech Stack

### Backend

* **NestJS** – Scalable modular architecture
* **Prisma ORM** – Type-safe database access
* **PostgreSQL** – Relational data storage
* **JWT Auth** – Secure authentication

### Frontend

* **React 19 + TypeScript**
* **Vite** – Fast dev/build tooling
* **Tailwind CSS** – Utility-first styling
* **Axios** – API communication

---

## Monorepo Structure

```zsh
.
|- backend/                        # NestJS API
|  |- src/
|  |  |- auth/                     # Sign up, login, guards, JWT flow
|  |  |- user/                     # Profile and user-facing endpoints
|  |  |- project/                  # Project CRUD and membership
|  |  |- board/                    # Board CRUD
|  |  |- column/                   # Board columns and WIP settings
|  |  |- issue/                    # Stories, tasks, bugs
|  |  |- comment/                  # Issue comments
|  |  |- notification/             # Notification feed and read status
|  |  |- auditlog/                 # Issue activity history
|  |  |- prisma/                   # Prisma service/module wiring
|  |  |- app.module.ts             # Root module
|  |  |- main.ts                   # App bootstrap, CORS, pipes
|  |
|  |- prisma/
|  |  |- schema.prisma             # DB schema (models + enums)
|  |  |- seed.ts                   # Seed script with demo data
|  |  |- generated/                # Generated Prisma client output
|  |
|  |- uploads/                     # Static uploaded assets
|  |- package.json                 # Backend scripts and dependencies
|  |- tsconfig.json
|  |- nest-cli.json
|
|- frontend/                       # React + Vite client
|  |- src/
|  |  |- pages/                    # Route-level pages
|  |  |- components/               # Reusable UI components
|  |  |- services/                 # API client and request helpers
|  |  |- context/                  # React context/state providers
|  |  |- routes/                   # Route definitions/guards
|  |  |- main.tsx                  # React bootstrap
|  |  |- index.css                 # Global styles
|  |
|  |- package.json                 # Frontend scripts and dependencies
|  |- vite.config.ts
|  |- tsconfig.json
|  |- index.html
|
|- README.md
```

---

## Quick Start

### 1. Clone repository

```zsh
git clone <your-repo-url>
cd JIRA
```

### 2. Install dependencies

```zsh
cd backend && npm install
cd ../frontend && npm install
```

### 3. Configure environment

Create `backend/.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/jira_clone?schema=public"
JWT_ACCESS_SECRET="your-secret"
JWT_REFRESH_SECRET="your-secret"
PORT=3000
FRONTEND_URL="http://localhost:5173"
```

### 4. Setup database

```zsh
cd backend

npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

### 5. Run application

#### Backend Server

```zsh
npm run start:dev
```

#### Frontend App

```zsh
cd ../frontend
npm run dev
```

### Access

* Frontend: [http://localhost:5173](http://localhost:5173)
* Backend: [http://localhost:3000](http://localhost:3000)

## Seeded Test Users

| Role          | Email                                                 | Password     |
| ------------- | ----------------------------------------------------- | ------------ |
| Global Admin  | [admin@system.com](mailto:admin@system.com)           | Password@123 |
| Project Admin | [projectadmin@test.com](mailto:projectadmin@test.com) | Password@123 |
| Member        | [member@test.com](mailto:member@test.com)             | Password@123 |
| Viewer        | [viewer@test.com](mailto:viewer@test.com)             | Password@123 |

---

## API Overview

### Auth

* `POST /auth/signup`
* `POST /auth/login`
* `GET /auth/logout`

### User

* `GET /user/me`
* `PATCH /user/me`

### Project

* `GET /project`
* `GET /project/:projectId`
* `POST /project`
* `PATCH /project/:projectId`
* `DELETE /project/:projectId`
* `GET /project/:projectId/member`
* `POST /project/:projectId/member`
* `DELETE /project/:projectId/member`

### Board

* `GET /project/:projectId/board`
* `GET /board/:boardId`
* `POST /project/:projectId/board`
* `PATCH /board/:boardId`
* `DELETE /board/:boardId`

### Column

* `GET /board/:boardId/column`
* `GET /column/:columnId`
* `POST /board/:boardId/column`
* `PATCH /column/:columnId`
* `DELETE /column/:columnId`

### Issue

* `GET /column/:columnId/issue`
* `GET /board/:boardId/story`
* `GET /issue/:issueId`
* `POST /column/:columnId/issue`
* `POST /board/:boardId/story`
* `PATCH /issue/:issueId`
* `DELETE /issue/:issueId`

### Comment

* `GET /issue/:issueId/comment`
* `POST /issue/:issueId/comment`
* `PATCH /comment/:commentId`
* `DELETE /comment/:commentId`

### Notification

* `GET /notification`
* `PATCH /notification/:notificationId/read`

### Audit Log

* `GET /issue/:issueId/auditlogs`

---

## Architecture Highlights

* **Modular NestJS design** (feature-based structure)
* **Separation of concerns** (controller → service → database)
* **Type-safe end-to-end system** (TypeScript + Prisma)
* **Strict validation & error handling**
* **Scalable RBAC implementation**
* **Normalized relational schema**

---

## Notable Engineering Challenges

* Implementing **drag-and-drop without external libraries**
* Enforcing **WIP limits at backend + frontend level**
* Maintaining **issue hierarchy consistency (Story ↔ Tasks)**
* Designing **audit logging without performance overhead**
* Handling **secure cookie-based auth across CORS**

---

## Future Improvements

* Swagger / OpenAPI documentation
* Docker + Docker Compose setup
* WebSocket-based real-time notifications
* Advanced filtering & search
* Analytics dashboard
* Workspace-level monorepo scripts
