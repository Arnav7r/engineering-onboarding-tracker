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
