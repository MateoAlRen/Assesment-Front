# Proyectos - Frontend quick test

This small frontend interacts with a backend running at `http://localhost:8080`.

API endpoints used:
- `POST /api/projects` - create project (body: `{ "name": "..." }`)
- `GET /api/projects` - list projects
- `PUT /api/projects/{id}` - update project name (body: `{ "name": "..." }`)
- `DELETE /api/projects/{id}` - delete project
- `PATCH /api/projects/{id}/activate` - activate project
- `GET /api/projects/{id}/tasks` - list tasks for a project
- `POST /api/projects/{id}/tasks` - create a task for a project (body: `{ "name": "..." }`)

Note: tasks are shown in the UI only for projects with status `ACTIVE`.

Replace `<TOKEN>` with a valid JWT and `<PROJECT_ID>` with the project's UUID.

Examples using `curl`:

Create:
```bash
curl -X POST http://localhost:8080/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"name":"Mi proyecto curl"}' -v
```

List:
```bash
curl -X GET http://localhost:8080/api/projects \
  -H "Authorization: Bearer <TOKEN>" -v
```

Update:
```bash
curl -X PUT http://localhost:8080/api/projects/<PROJECT_ID> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"name":"Nombre actualizado"}' -v
```

Delete:
```bash
curl -X DELETE http://localhost:8080/api/projects/<PROJECT_ID> \
  -H "Authorization: Bearer <TOKEN>" -v
```

Activate:
```bash
curl -X PATCH http://localhost:8080/api/projects/<PROJECT_ID>/activate \
  -H "Authorization: Bearer <TOKEN>" -v
```

List tasks for a project:
```bash
curl -X GET http://localhost:8080/api/projects/<PROJECT_ID>/tasks \
  -H "Authorization: Bearer <TOKEN>" -v
```

Create a task for a project:
```bash
curl -X POST http://localhost:8080/api/projects/<PROJECT_ID>/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  ```markdown
  # Projects - Frontend

  This is a small frontend application for managing projects and tasks.
  It expects a backend API running on `http://localhost:8080` (JWT authentication).

  Summary
   - Frontend files: `index.html`, `dashboard.html`, `view.html`, `view.js` and `auth/` scripts.
   - Main frontend script for authenticated pages: `auth/projects.js`.

  Project structure
   - `index.html` — Login / landing page (public).
   - `dashboard.html` — Projects list and task UI (uses `auth/projects.js`).
   - `view.html`, `view.js` — Additional view (depends on your app).
   - `auth/` — Authenticated JS helpers and `projects.js` (main UI logic).

  API endpoints used by the frontend
   - `POST /api/projects` — Create a project (body: `{ "name": "..." }`).
   - `GET /api/projects` — List projects.
   - `PUT /api/projects/{id}` — Update project name (body: `{ "name": "..." }`).
   - `DELETE /api/projects/{id}` — Delete project.
   - `PATCH /api/projects/{id}/activate` — Activate project.
   - `POST /api/projects/{id}/tasks` — Create a task for a project (body: `{ "title": "..." }`).
   - `GET /api/tasks/project/{projectId}` — List tasks for a project (note: client expects this path).
   - `PATCH /api/tasks/{taskId}/complete` — Mark a task completed.

  Notes about endpoints
   - The frontend lists tasks by calling `GET /api/tasks/project/{projectId}` (controller mapping: `@GetMapping("/project/{projectId}")`).
   - Task creation still uses `POST /api/projects/{projectId}/tasks` (this is how the backend was structured in this project).
   - Authentication: all API calls include an `Authorization: Bearer <JWT>` header. Store a valid token in `localStorage` as `token`.

  How to run the frontend
   1. Start your backend server on `http://localhost:8080`.
   2. Serve the frontend files (opening `dashboard.html` directly in the browser is fine for quick testing if CORS is not an issue).
   3. Make sure you have a valid JWT in `localStorage` under key `token` before using authenticated pages.

  Quick curl examples (replace `<TOKEN>`, `<PROJECT_ID>`, `<TASK_ID>`)

  Create a project
  ```bash
  curl -X POST http://localhost:8080/api/projects \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer <TOKEN>" \
    -d '{"name":"My project"}' -v
  ```

  List projects
  ```bash
  curl -X GET http://localhost:8080/api/projects \
    -H "Authorization: Bearer <TOKEN>" -v
  ```

  Create a task for a project
  ```bash
  curl -X POST http://localhost:8080/api/projects/<PROJECT_ID>/tasks \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer <TOKEN>" \
    -d '{"title":"My task"}' -v
  ```

  List tasks for a project (client expects this endpoint)
  ```bash
  curl -X GET http://localhost:8080/api/tasks/project/<PROJECT_ID> \
    -H "Authorization: Bearer <TOKEN>" -v
  ```

  Complete a task
  ```bash
  curl -X PATCH http://localhost:8080/api/tasks/<TASK_ID>/complete \
    -H "Authorization: Bearer <TOKEN>" -v
  ```

  Developer notes
   - Main script: `auth/projects.js` contains the UI logic for listing projects, creating/updating/deleting projects, and listing/creating/completing tasks.
   - If your server uses a different path for task listing, adjust `TASKS_API` and calls in `auth/projects.js` (look for the constant `TASKS_API` near the top).
   - UI strings were translated to English; feel free to revert to Spanish or add i18n support.

  Troubleshooting
   - If you get 401 responses, clear `localStorage.token` and re-login to obtain a valid token.
   - If tasks do not appear, check the browser console for network errors and verify the backend endpoint `GET /api/tasks/project/{projectId}` is implemented.

  Contact
   - If you want me to adjust endpoints, translate strings back to Spanish, or add a build/serve script, tell me which behavior you prefer.

  ``` 
