# TaskFlow – Task Management Frontend

TaskFlow is a React-based task management application that provides a user-friendly interface for managing tasks through a Spring Boot REST API.

## Live Application

[TaskFlow Frontend](https://task-mgmt-frontend.pages.dev/)
## Application Screenshots

### Admin Dashboard

![TaskFlow Admin Dashboard](screenshots/admin-dashboard.jpeg)

## Features

- User registration and login
- JWT-based authentication
- Role-based access control (ADMIN and USER)
- Create, view, update and delete tasks
- Update task status
- View tasks assigned to the logged-in user
- Task filtering and searching
- Task sorting and pagination
- Dashboard with task summary cards

## Technology Stack

- React
- Vite
- JavaScript
- CSS
- Fetch API
- JWT Authentication
- Spring Boot REST API
- GitHub Actions
- Cloudflare Pages

## Prerequisites

- Node.js and npm
- Git
- Running TaskFlow backend API

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/vjasrotia1/task-mgmt-frontend.git
cd task-mgmt-frontend
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure the backend API URL

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Use the appropriate backend API URL for your environment.
For production, configure `VITE_API_BASE_URL` in the Cloudflare Pages environment variables to point to your backend API.

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build production application |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Backend Integration

The frontend communicates with the TaskFlow Spring Boot REST API.

Backend repository:

https://github.com/vjasrotia1/task_management

The API uses JWT authentication to secure protected endpoints.

## CI/CD

GitHub Actions automatically runs the frontend build workflow on pushes and pull requests targeting the `main` branch.

The production frontend is deployed using Cloudflare Pages.

## Future Improvements

- Improved responsive design
- Enhanced dashboard analytics
- Additional task management features

## Author

Developed as part of a full-stack Java and React task management project.
