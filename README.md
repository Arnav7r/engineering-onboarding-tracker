# Engineering Onboarding & Access Checklist Tracker

A full-stack MERN application for engineering managers and mentors to track new-hire onboarding across **access provisioning**, **environment setup**, and **codebase ramp-up**, featuring automatic role-based task seeding and live progress calculation.

---

## 1. Project Overview & Problem Statement

When new engineers join a team, onboarding tasks—IAM/GitHub access, local tooling setup, staging credentials, and architecture walkthroughs—are often scattered across spreadsheets, Slack threads, and ad-hoc docs. This makes it easy to miss critical permissions or lose visibility into cohort readiness.

**Engineering Onboarding & Access Checklist Tracker** centralizes onboarding into a single workflow:
- Automatically seeds role-tailored starter checklists (`backend`, `frontend`, `fullstack`, `devops`) upon engineer creation.
- Computes real-time `completionPercentage` on the backend as tasks are toggled, added, or removed.
- Provides a cohort dashboard with summary metrics, multi-criteria filtering, and an interactive checklist panel.

---

## 2. Tech Stack & Architecture

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite, CSS | Cohort summary bar, search/role/status filters, add-engineer modal, and interactive checklist drawer |
| **Backend** | Node.js, Express.js | RESTful API with centralized error handling (`CastError`, `ValidationError`, duplicate keys) and CORS |
| **Database** | MongoDB Atlas, Mongoose | Persistent storage for `Engineer` documents and embedded `Task` subdocuments with virtual completion percentage |
| **AI Workflow** | CodeZero (Claude Sonnet 5.5) | Iterative, task-scoped code generation with manual human verification at each milestone |

### Request & Data Flow
1. The Vite + React client sends requests to `VITE_API_URL` (`http://localhost:5000/api`) expecting a consistent `{ success: true, data }` JSON envelope.
2. Express routes delegate to `engineerController.js`, which seeds starter tasks via `roleTemplates.js` when creating a new engineer.
3. Mongoose evaluates the `completionPercentage` virtual (`Math.round((completed / total) * 100)`, safely defaulting to `0` when no tasks exist) on every JSON serialization.

---

## 3. Repository Structure

```text
engineering-onboarding-tracker/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                   # MongoDB Atlas connection & disconnect listener
│   │   ├── controllers/
│   │   │   └── engineerController.js   # CRUD handlers, query filters, task toggle/add/delete
│   │   ├── middleware/
│   │   │   └── errorHandler.js         # Maps CastError (400), ValidationError (400), 11000 (409)
│   │   ├── models/
│   │   │   └── Engineer.js             # Mongoose schema + completionPercentage virtual
│   │   ├── routes/
│   │   │   └── engineerRoutes.js       # Express router mounted at /api/engineers
│   │   ├── utils/
│   │   │   └── roleTemplates.js        # Starter tasks by role (backend, frontend, fullstack, devops)
│   │   └── server.js                   # Express app setup, /api/health, middleware mounting
│   ├── .env.example                    # Safe environment variable template
│   └── package.json
├── frontend/
│   ├── src/                            # Vite + React components, API client, and styles
│   ├── .env.example                    # Frontend API URL template
│   └── package.json
├── .gitignore
└── README.md
```

---

## 4. Local Setup & Environment Variables

### Prerequisites
- **Node.js** v18+ and **npm**
- A **MongoDB Atlas** cluster (or local MongoDB instance)

### Backend Setup
1. Navigate to `backend/` and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create `backend/.env` from `backend/.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Configure `backend/.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/onboarding-tracker?retryWrites=true&w=majority
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Open a second terminal, navigate to `frontend/`, and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Create `frontend/.env` from `frontend/.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Configure `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
4. Start the Vite dev server and open `http://localhost:5173`:
   ```bash
   npm run dev
   ```

---

## 5. REST API Reference

All endpoints return JSON in the format `{ "success": true, "data": ... }` (or `{ "success": false, "message": "..." }` on error).

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns server status and uptime |
| `GET` | `/api/engineers` | Lists all engineers; supports `?role=`, `?status=active\|completed`, and `?search=` |
| `POST` | `/api/engineers` | Creates an engineer (`fullName`, `email`, `role`, `mentorName`, `startDate`) and seeds role tasks |
| `GET` | `/api/engineers/:id` | Fetches a single engineer and their checklist |
| `DELETE` | `/api/engineers/:id` | Deletes an engineer record |
| `POST` | `/api/engineers/:id/tasks` | Adds a custom task (`title`, `category`) to an engineer's checklist |
| `PATCH` | `/api/engineers/:id/tasks/:taskId` | Toggles `isCompleted`, sets/clears `completedAt`, and recalculates `completionPercentage` |
| `DELETE` | `/api/engineers/:id/tasks/:taskId` | Removes a task from an engineer's checklist |

---

## 6. Data Model & Role Seeding Logic

### `Engineer` Schema (`backend/src/models/Engineer.js`)
- `fullName` (`String`, required)
- `email` (`String`, required, unique, lowercase)
- `role` (`String`, enum: `['backend', 'frontend', 'fullstack', 'devops']`, required)
- `mentorName` (`String`, required)
- `startDate` (`Date`, required)
- `tasks` (`[TaskSchema]`): `{ title, category ('access' | 'setup' | 'codebase'), isCompleted (default: false), completedAt (Date | null) }`
- `completionPercentage` (Virtual): Computed dynamically from `tasks` (`0` if empty, otherwise `Math.round((completedCount / tasks.length) * 100)`).

### Role-Based Starter Seeding (`backend/src/utils/roleTemplates.js`)
Creating an engineer automatically populates baseline tasks tailored to their track across three categories:
- **`access`**: GitHub org membership, cloud/AWS/IAM roles, staging/monitoring dashboards, CI/CD permissions.
- **`setup`**: Local runtime/Docker/SDK installation, `.env` secrets configuration, database/SSH tunnel setup.
- **`codebase`**: Core repository architecture walkthrough, running test suites locally, first starter PR merged.

---

## 7. End-to-End Verification & Edge Cases Tested

- **Database Connectivity:** Verified live connection to MongoDB Atlas (`onboarding-tracker` database) and confirmed `/api/health` returns `200 OK`.
- **Role Task Seeding & Virtual Math:** Verified creating an engineer seeds role-specific tasks with `completionPercentage: 0`, and toggling tasks via `PATCH` updates `completedAt` and recalculates `completionPercentage` accurately (e.g., `25%` → `63%` → `100%`).
- **Error Handling Middleware:**
  - Duplicate `email` on `POST /api/engineers` returns HTTP `409 Conflict` with a descriptive message.
  - Missing required fields or invalid `role` enum values return HTTP `400 Bad Request`.
  - Malformed MongoDB `ObjectId` parameters (`/api/engineers/invalid-id`) return HTTP `400 Bad Request` via `CastError` handling instead of crashing the server.
- **Full-Stack Persistence:** Confirmed adding engineers, toggling checklist items, adding custom tasks, and filtering by name/role/status persist across full browser refreshes.

---

## 8. AI-Assisted Development Log (CodeZero)

Built iteratively on `main` using **CodeZero** (`Claude Sonnet 5.5`) with explicit human verification, manual testing, and Git commits after every task:

1. **Task #1 — Backend Foundation (`db.js`, `errorHandler.js`, `Engineer.js`)**
   - *Generated:* Mongoose connection helper, centralized error middleware, and `Engineer` schema with embedded tasks and `completionPercentage` virtual.
   - *Human Verification:* Installed dependencies (`npm install`), inspected `toJSON: { virtuals: true }` and empty-task `0%` guard, verified `CastError` (`400`), `ValidationError` (`400`), and duplicate key `11000` (`409`) status mappings, and committed to `main`.
2. **Task #2 — Role Seeding, Controller & REST Routes (`roleTemplates.js`, `engineerController.js`, `engineerRoutes.js`, `server.js`)**
   - *Generated:* Starter task templates for all 4 engineering roles, full CRUD + task-toggling controller with query filters, Express server entry point, and `.env.example`.
   - *Human Verification:* Configured MongoDB Atlas credentials in `backend/.env` (keeping `.env.example` sanitized), tested `/api/health`, `POST /api/engineers`, `PATCH` task toggle, and `400`/`409` error paths via PowerShell `Invoke-RestMethod`, and committed to `main`.
3. **Task #3 — React Frontend (`frontend/`)**
   - *Generated:* Vite + React dashboard featuring the cohort summary bar, role/status/search filters, engineer cards, add-engineer modal, interactive grouped checklist panel, and `frontend/.env.example`.
   - *Human Verification:* Connected `frontend/.env` to `http://localhost:5000/api`, verified live creation, task toggling, custom task creation, filtering, and persistence across refreshes at `http://localhost:5173/`.

---

## 9. Future Enhancements

- **Authentication & Role-Based Access Control:** Add mentor/admin login (JWT or OAuth) so only assigned mentors or engineering managers can delete engineers or modify templates.
- **Editable Role Templates UI:** Allow engineering leads to customize default starter checklists per role directly from a settings view rather than editing `roleTemplates.js`.
- **Due Dates & Slack/Email Reminders:** Add target completion dates per onboarding milestone (`Day 1`, `Week 1`, `Day 30`) with automated overdue notifications.
---
### Video Walkthrough


https://github.com/user-attachments/assets/d845277d-42c3-41e3-ba19-7276e005f699


---
## Screenshots

### Cohort Dashboard & Filters
<!-- Paste or drag-and-drop your dashboard screenshot right below this line --><img width="1914" height="967" alt="Screenshot (620)" src="https://github.com/user-attachments/assets/0d4f5555-5389-44e3-97e6-c25560fc272f" />


### Interactive Checklist Drawer (`access`, `setup`, `codebase`)
<!-- Paste or drag-and-drop your checklist drawer screenshot right below this line --><img width="1920" height="965" alt="Screenshot (621)" src="https://github.com/user-attachments/assets/fb5bb779-fdee-4ce5-9acd-10c263b63e36" />



### Add Engineer Modal & Validation
<!-- Paste or drag-and-drop your add-engineer modal screenshot right below this line --><img width="1920" height="965" alt="Screenshot (622)" src="https://github.com/user-attachments/assets/d0c2710d-e9f0-4c80-af1c-ffee13c916bc" />

