# WorkFlow — Project & Task Management App

A full-stack project and task management application built with React, Node.js, Express, and MongoDB.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TailwindCSS, React Router v6 |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (access + refresh tokens) |
| Drag & Drop | @hello-pangea/dnd |
| Charts | Recharts |
| Validation | Zod (frontend) + express-validator (backend) |

## Quick Start

### Prerequisites
- Node.js v18+
- MongoDB running locally on port 27017 (or an Atlas URI)

### 1. Clone and Setup

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Environment Variables

**server/.env**
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/workflow
JWT_SECRET=workflow_jwt_super_secret_key_2024
JWT_REFRESH_SECRET=workflow_refresh_super_secret_key_2024
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**client/.env**
```
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed the Database

```bash
cd server
node seed.js
```

This creates:
- 1 Admin: `admin@workflow.com / Admin@123`
- 2 Managers: `bob@workflow.com`, `carol@workflow.com`
- 4 Members: `dave`, `eve`, `frank`, `grace` (all `/ Admin@123`)
- 3 Projects with different statuses
- 11 Tasks across projects

### 4. Run the App

Open two terminals:

**Terminal 1 — Backend**
```bash
cd server
npm run dev
# Server: http://localhost:5000
```

**Terminal 2 — Frontend**
```bash
cd client
npm run dev
# App: http://localhost:5173
```

## Features

### Authentication
- Register/Login with email & password (bcrypt)
- JWT access token (15min) + refresh token (7 days, httpOnly cookie)
- Persistent login via localStorage
- Automatic token refresh with request queue

### Role-Based Access Control
| Feature | Admin | Manager | Member |
|---|---|---|---|
| Create/Edit/Delete Projects | ✅ | Own projects only | ❌ |
| Create/Edit/Delete Tasks | ✅ | Own projects only | Own status only |
| View all users | ✅ | ❌ | ❌ |
| Dashboard | Full | Own scope | Own tasks |

### Project Management
- Create, edit, delete projects
- Assign team members with multi-select
- Filter by status (active/archived)
- Search by name

### Task Management
- Kanban board with drag-and-drop (3 columns)
- Priority: Low / Medium / High (color coded)
- Filter by priority and assignee
- Subtasks with progress bar
- Overdue indicator

### Real-time & Media
- Real-time updates for Kanban board status changes via **Socket.IO**
- Cloud-based avatar and project image uploads using **Cloudinary**
- Automatic image transformation (resizing/cropping) for consistent UI
- Real-time notifications for task assignments and mentions

## Dashboard & Analytics
- Visualized project stats using **Recharts** (Bar & Pie charts)
- Performance tracking (Total projects, completion rate, overdue tasks)
- Recent activity audit logging

## API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Register user |
| POST | /api/auth/login | Public | Login |
| POST | /api/auth/refresh | Cookie | Refresh token |
| POST | /api/auth/logout | JWT | Logout |
| GET | /api/users | Admin | Get all users |
| GET | /api/projects | JWT | Get projects (role-filtered) |
| POST | /api/projects | Admin/Manager | Create project |
| GET | /api/projects/:id | JWT | Get project detail |
| PUT | /api/projects/:id | Admin/Manager | Update project |
| DELETE | /api/projects/:id | Admin/Manager | Delete project |
| GET | /api/projects/:id/tasks | JWT | Get project tasks |
| POST | /api/projects/:id/tasks | Admin/Manager | Create task |
| PUT | /api/tasks/:id | JWT | Update task |
| DELETE | /api/tasks/:id | Admin/Manager | Delete task |
| PATCH | /api/tasks/:id/move | JWT | Move task (Kanban) |
| POST | /api/tasks/:id/attachments | JWT | Upload attachment |
| POST | /api/tasks/:id/comments | JWT | Add comment |
| GET | /api/notifications | JWT | Get user notifications |
| PATCH | /api/notifications/:id | JWT | Mark as read |
| GET | /api/dashboard/stats | JWT | Dashboard stats |
