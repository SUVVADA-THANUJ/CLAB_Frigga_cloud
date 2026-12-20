# Campus Lab Issue Tracker

Campus Lab Issue Tracker is a web application where college students can report problems with laboratory equipment and campus facilities. Students can follow the progress of their reports, while administrators can review issues and record status updates and resolution notes.

## Problem statement

Students may encounter problems with computers, software, internet access, projectors, electrical systems, and other laboratory equipment. Reporting issues informally can make it hard to keep track of what was reported or whether it was resolved. This application keeps issue reports and their status in one place for students and administrators.

## Features

### Students

- Register and sign in.
- View a dashboard with counts and recent reports.
- Submit an issue with its category, location, and description.
- View their own issues, search by title or location, and check status.
- Read an administrator's resolution note when one has been added.

### Administrators

- Sign in to an administrator account created with the seed script.
- View dashboard counts and recent issues across users.
- Search issues and filter by status or category.
- Open issue details and update the status and resolution note.

Issue statuses are `Submitted`, `In Progress`, and `Resolved`.

## Technologies

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router, Axios, Tailwind CSS, Lucide React |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (`jsonwebtoken`), password hashing with `bcryptjs`, `express-validator` |
| Development and testing | npm, Vitest, Supertest, MongoDB Memory Server, Oxlint |

These technologies are listed from the project manifests and implementation. Backend packages such as `dotenv`, `cors`, and `express-validator` support configuration, cross-origin requests, and request validation.

## Application architecture

The React client sends HTTP requests to the Express API. The API validates requests, checks authentication and roles, and uses Mongoose models to read and write MongoDB documents.

```mermaid
flowchart LR
    Student[Student browser] -->|React pages and Axios| API[Express REST API]
    Admin[Administrator browser] -->|React pages and Axios| API
    API -->|Mongoose| DB[(MongoDB)]
    API --> Auth[JWT authentication and role checks]
```

The frontend is responsible for the pages, forms, and API calls. Express routes and controllers implement the API. Mongoose defines the stored user and issue records.

## Database structure

Mongoose creates the `users` and `issues` collections from the models. Both models use automatic `createdAt` and `updatedAt` timestamps.

### Users

The `User` model stores `name`, `email`, `password`, and `role`. The email is unique, normalized to lowercase, and trimmed. Passwords are excluded from normal query results and are stored as bcrypt hashes. Roles are `student` or `admin`.

### Issues

The `Issue` model stores `title`, `category`, `location`, `description`, `reportedBy`, `status`, and `resolutionNote`. `reportedBy` is an ObjectId reference to a user. Students see only issues linked to their account; administrators can list all issues. The model defines indexes for reporter, status, title/location text search, and category/status. The current list handler searches title and location with case-insensitive regular expressions.

## Project structure

```text
backend/
  config/       MongoDB connection
  controllers/  Authentication, dashboard, and issue request handlers
  middleware/   Authentication, authorization, and error handling
  models/       Mongoose User and Issue schemas
  routes/       Express API routes and request validation
  scripts/      Administrator seed script
  test/         Backend API tests
  utils/        Application errors and async handler
frontend/
  src/
    components/ Reusable route and status components
    context/    Authentication state
    layouts/    Signed-in application layout
    pages/      Login, dashboard, and issue pages
    services/   Axios API client
docs/           Generated project report
```

## Installation and setup

Required software: Node.js with npm, and either a local MongoDB instance or a MongoDB Atlas database.

1. Clone the repository and enter its folder:

   ```bash
   git clone <repository-url>
   cd <repository-folder>
   ```

2. Install dependencies and create local environment files:

   ```bash
   cd backend
   npm install
   cp .env.example .env
   cd ../frontend
   npm install
   cp .env.example .env
   cd ..
   ```

3. Configure `backend/.env`. The backend reads `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. `FRONTEND_URL` is optional and adds an allowed frontend origin for CORS. Use a private, strong `JWT_SECRET` and administrator password. Set `MONGODB_URI` to your own local or Atlas connection string; do not commit credentials. The frontend reads `VITE_API_URL`.

4. Configure `frontend/.env` so `VITE_API_URL` points to the backend API. The backend example uses port `5000`, while the frontend example currently points to port `5001`; make the values match. For the backend example's default, use:

   ```dotenv
   VITE_API_URL=http://localhost:5000/api
   ```

5. Create or update the administrator account using the configured `ADMIN_*` values:

   ```bash
   cd backend
   npm run seed:admin
   ```

The backend and frontend `.env.example` files contain placeholders for local configuration. Keep real credentials in ignored `.env` files.

## Running the application

Run each command in its own terminal:

```bash
cd backend
npm run dev
```

```bash
cd frontend
npm run dev
```

The backend listens on the configured `PORT` (the backend example uses `http://localhost:5000`). Vite serves the frontend at `http://localhost:5173` by default. The API health check is available at `http://localhost:5000/api/health` when the backend uses port 5000. The backend binds to `127.0.0.1`.

Other backend scripts are `npm start` for a non-watch server and `npm run seed:admin`. Frontend scripts include `npm run build`, `npm run preview`, and `npm run lint`.

## REST API

All API routes use the `/api` prefix. Protected routes require an `Authorization: Bearer <token>` header.

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| GET | `/api/health` | Check that the API is running | Public |
| POST | `/api/auth/register` | Register a student and return a session token | Public |
| POST | `/api/auth/login` | Sign in and return a session token | Public |
| GET | `/api/auth/me` | Return the current user's public profile | Authenticated |
| GET | `/api/dashboard/student` | Return a student's issue counts and recent reports | Student |
| GET | `/api/dashboard/admin` | Return overall issue counts and recent reports | Administrator |
| POST | `/api/issues` | Create an issue for the signed-in user | Authenticated |
| GET | `/api/issues` | List issues; students receive their own, administrators receive all. Supports `search`, `status`, and `category` query parameters. | Authenticated |
| GET | `/api/issues/:id` | Read issue details; students can read only their own | Authenticated |
| PATCH | `/api/issues/:id/status` | Update status and optionally a resolution note | Administrator |

## Validation and error handling

Express Validator checks registration name, email and password; login email and password; and issue title, category, location, description, status and resolution-note length. The Mongoose schemas also define required fields, maximum lengths, enum values, and unique user email.

The API returns `409` for duplicate email registration, `401` for invalid credentials or missing/invalid authentication, and `403` when a user lacks the required role or issue ownership. Invalid issue IDs and validation errors return `400`; missing issues return `404`. The shared error middleware maps MongoDB duplicate-key and schema-validation errors to API responses. Async route errors are forwarded through a shared handler.

## Testing and verification

Backend tests are in `backend/test/app.test.js` and run with:

```bash
cd backend
npm test
```

The suite uses Vitest, Supertest, and MongoDB Memory Server. It covers student registration and duplicate registration, invalid login, a student's access to another student's issue, rejection of an invalid status, and an administrator status update with a resolution note.

In the verification run for this documentation, the backend suite passed: 1 test file and 4 tests. The frontend production build completed successfully. `npm run lint` completed with three warnings (two in `AuthContext.jsx` and one unused `Settings` import in `AppLayout.jsx`).

The development notes supplied for this project also record manual checks of API responses, stored issue documents, displayed data, status updates, and reproduced/fixed errors. These checks are separate from the automated test results above.

## Screenshots and demonstration

No application screenshots or demonstration video were found in the repository. `frontend/src/assets/hero.png` is an application asset, not a screenshot, and is not presented as one here. To complete this section visually, capture genuine screenshots of the login page, student dashboard, report form, administrator dashboard, and issue details/management page. No demo-video link is currently available.

## Code0 AI development experience

The developer reports using **Code0 VS Code Extension — Frigga Cloud** during development. The activities below describe the reported Code0 work and the checks the developer carried out independently. They do not attribute any work to GitHub Copilot.

### Activity 1: Project structure and component development

- **Task:** Organize the frontend and develop its pages and reusable components.
- **Code0 assistance:** Supported project structure and component development.
- **Independent verification:** Folder organization, component functionality, and the frontend build.
- **Outcome:** The frontend is organized into pages, reusable components, authentication context, layout, and API service; the production build succeeds.

### Activity 2: Backend API development

- **Task:** Develop API routes and handlers.
- **Code0 assistance:** Supported API implementation, request validation, and error-handling work.
- **Independent verification:** API responses, request validation, and error handling.
- **Outcome:** The Express API includes authentication, dashboard, and issue routes; automated tests exercise key authentication and issue workflows.

### Activity 3: MongoDB schema and integration

- **Task:** Integrate MongoDB and define the data models.
- **Code0 assistance:** Supported database connection and schema work.
- **Independent verification:** Database connection, schema fields, and actual document storage.
- **Outcome:** Mongoose models define users and issues, and the backend connects using `MONGODB_URI`.

### Activity 4: Frontend and backend integration

- **Task:** Connect frontend workflows to the API.
- **Code0 assistance:** Supported API requests and the display/update flow.
- **Independent verification:** API requests, displayed data, and issue status updates.
- **Outcome:** The frontend Axios client calls the API to load dashboards and issues, submit reports, and save administrator updates.

### Activity 5: Debugging and testing

- **Task:** Reproduce errors, verify fixes, and run tests.
- **Code0 assistance:** Supported debugging and test-related work.
- **Independent verification:** Reproduced errors, checked fixes, and executed test cases.
- **Outcome:** The current backend automated test run passes all four tests; the frontend build succeeds. The lint run completes with the three warnings listed above.

## Known limitations

The issue-list API returns every matching issue in one response and does not implement pagination. This is visible in the current query implementation and may be unsuitable for very large issue collections. No separate project-specific limitation list was found.

## Future improvements

Possible future work, not current functionality:

- Add pagination for issue lists.
- Add password reset and email verification.
- Add file attachments for issue reports.
- Add automated frontend tests and broaden backend test coverage.
- Add an audit history for administrator status changes.
