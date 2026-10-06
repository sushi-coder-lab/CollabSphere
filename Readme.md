# 🚀 CollabSphere

### Build. Collaborate. Document. Understand.

**CollabSphere** is an AI-powered developer collaboration platform that combines project management, team collaboration, Markdown documentation, file management, analytics, and Gemini-powered assistance in a single workspace.

---

## Overview

CollabSphere helps engineering teams:

- manage projects and collaborators
- write and preview Markdown notes
- upload and review project files
- track activity and contribution metrics
- generate AI explanations, docs, and README content
- share public project pages securely

---

## Tech Stack

### Frontend
- React
- Vite
- JavaScript
- React Router
- Tailwind CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

### Security
- JWT
- bcryptjs
- Protected routes
- Role-based access checks

### AI
- Google Gemini API

---

## Features Implemented

### Authentication
- User registration
- User login
- JWT-based session handling
- Protected routes
- Auto-session restore
- Invalid token handling

### Project Management
- Create project
- View all projects
- View single project
- Update project metadata
- Delete project
- Add/remove members
- Public/private visibility control

### Notes
- Create note
- List notes
- Edit note
- Delete note
- Markdown content with preview

### Files
- Upload files
- List project files
- Download files
- Delete files
- File type and size validation

### Analytics
- Project activity dashboard
- Note counts
- File counts
- Team member summaries

### AI Assistant
- Explain code/content
- Generate docs
- Generate README
- Structured response rendering

### Public Sharing
- Public project URL
- Read-only public view
- Private projects remain restricted

---

## Project Structure

```text
client/
  src/
server/
  config/
  controllers/
  middleware/
  models/
  routes/
  utils/
uploads/
```

---

## Environment Variables

Create a `.env` file in `server/` with values like:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/collabsphere
JWT_SECRET=your-secret-key
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your-gemini-key
```

---

## Run Locally

### Backend

```bash
cd server
npm install
npm run dev
```

### Frontend

```bash
cd client
npm install
npm run dev
```

The frontend proxies `/api` to the backend on port `5000`.

---

## API Highlights

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Projects
- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:id`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`
- `POST /api/projects/:id/members`
- `DELETE /api/projects/:id/members/:userId`
- `GET /api/projects/public/:id`

### Notes
- `GET /api/projects/:projectId/notes`
- `POST /api/projects/:projectId/notes`
- `GET /api/notes/:noteId`
- `PUT /api/notes/:noteId`
- `DELETE /api/notes/:noteId`

### Files
- `GET /api/projects/:projectId/files`
- `POST /api/projects/:projectId/files`
- `GET /api/files/:fileId`
- `GET /api/files/:fileId/download`
- `DELETE /api/files/:fileId`

### AI
- `POST /api/gemini/explain`
- `POST /api/gemini/docs`
- `POST /api/gemini/readme`

---

## Notes

- The project uses a MongoDB instance via local connection defaults.
- The app is designed to work with real API keys and a live database in a development environment.
- Public project pages are read-only and protect private projects from public access.

---

## Status

**Status:** Production-ready MVP foundation

This project includes the required authentication, project management, notes, file handling, AI assistant endpoints, analytics, and public share flows. The frontend and backend have been wired together and validated with production builds and live endpoint checks.
