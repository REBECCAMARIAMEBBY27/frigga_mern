# Internship Application Tracker

A MERN stack application for managing internship applications in one place. Track companies, roles, application stages, deadlines and status history through a simple dashboard.

## Features

- Create, view, edit and delete internship applications.
- Track application stages: Applied, Assessment, Interview, Offer and Rejected.
- Maintain a history of status changes.
- Dashboard displaying total applications and counts by status.
- View upcoming deadlines within the next seven days.
- Search applications by company or role.
- Filter applications by application status.
- Client-side and server-side validation.
- Centralized API error handling.
- Regression tests for asynchronous frontend requests and backend validation.

## Technologies

**Frontend**

- React
- Vite
- JavaScript
- CSS
- Vitest
- React Testing Library

**Backend**

- Node.js
- Express.js
- MongoDB
- Mongoose
- Supertest
- Node.js built-in test runner

## Architecture

The application follows a client-server architecture.

```text
React Frontend
      |
      | HTTP requests
      v
Express REST API
      |
      v
Routes
      |
      v
Controllers
      |
      v
Mongoose Models
      |
      v
MongoDB
```

The backend separates routing, controller logic, database models and centralized error handling.

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- MongoDB Atlas account or a local MongoDB instance

### 1. Clone the repository

```bash
git clone https://github.com/REBECCAMARIAMEBBY27/frigga_mern
cd cd frigga_mern
```

### 2. Configure the backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and configure your MongoDB connection string using the variable specified in the example file.

Start the backend:

```bash
npm run dev
```

The API runs at:

`http://localhost:5000`

### 3. Configure the frontend

Open another terminal from the project root:

```bash
cd client
npm install
npm run dev
```

Open:

`http://localhost:5173`

Keep both development servers running while using the application.

## Running Tests

### Backend

From the `server` directory:

```bash
npm test
```

### Frontend

From the `client` directory:

```bash
npm test
```

Create a production build:

```bash
npm run build
```

### Verified results

- Backend: 8 tests passed.
- Frontend: 2 regression tests passed.
- Frontend production build: successful.
- Browser-tested workflows: create, edit, delete, search and status filtering.

## API Endpoints

| Method | Endpoint                  | Description              |
| ------ | ------------------------- | ------------------------ |
| GET    | `/api/applications`       | List applications        |
| GET    | `/api/applications/stats` | Dashboard statistics     |
| GET    | `/api/applications/:id`   | Retrieve one application |
| POST   | `/api/applications`       | Create an application    |
| PATCH  | `/api/applications/:id`   | Update an application    |
| DELETE | `/api/applications/:id`   | Delete an application    |

The list endpoint supports status filtering and search by company or role.

## Screenshots
### Dashboard
![Dashboard](screenshots/dashboard.png)

### Application List
![Application List](screenshots/applications.png)

### Application Status and History
![Application Status and History](screenshots/status-history.png)


## AI Development Experience — Code0

I used the Code0 VS Code extension during development to understand existing code, investigate bugs, implement improvements and add regression tests.

### Development activities

**1. Understanding the PATCH request flow**

- Asked Code0 to explain how the application handles PATCH requests.
- Traced the route, controller, Mongoose model and error-handling flow.
- Independently reviewed the controller implementation.
- Outcome: understood how editable fields are selected, validated and saved.

**2. Identifying a frontend race condition**

- Asked Code0 to inspect the application loading and filtering logic.
- Identified a situation where an older asynchronous request could finish after a newer request and overwrite its results.
- Outcome: identified a real concurrency issue in the frontend.

**3. Implementing latest-request-wins handling**

- Used Code0 to implement request tracking with React's `useRef`.
- Reviewed the changes to ensure stale requests could not overwrite newer results, errors or loading state.
- Verified the frontend production build.
- Outcome: improved handling of overlapping API requests.

**4. Adding frontend regression tests**

- Used Code0 to configure Vitest, React Testing Library and jsdom.
- Added tests using deferred requests to reproduce stale-response scenarios.
- Ran the frontend test suite and production build.
- Outcome: 2 frontend regression tests passed and the build succeeded.

**5. Improving backend validation and error handling**

- Asked Code0 to review schema validation, controller input handling and error middleware.
- Identified issues involving null statuses and non-object request bodies.
- Used Code0 to implement fixes and add POST/PATCH regression tests.
- Independently ran the backend test suite.
- Outcome: 8 backend tests passed, including the new validation regression tests.

Code0 was used as a development assistant. I reviewed the proposed changes, ran tests and manually exercised the main application workflows.

## Known Limitations

- Authentication and user-specific accounts are not implemented.
- Applications are currently shared by users of the same deployment.
- Pagination is not implemented.
- Deadline calculations use UTC dates.

## Future Improvements

- Add user authentication and authorization.
- Introduce pagination for larger application lists.
- Add deployment and automated CI testing.
