# ApplyTrack – Job Application Tracker

ApplyTrack is a MERN stack web application that helps users organize and track their job applications in one place. It provides a centralized dashboard to monitor application progress, manage job details, and keep track of different application statuses.

## Features

- **Dashboard:** View total applications and application statistics.
- **Add Applications:** Record company name, job role, location, application date, job type, and other details.
- **Manage Applications:** View, edit, and delete job application records.
- **Status Tracking:** Track applications as Applied, Interview, Selected, or Rejected.
- **Search:** Search applications by company name or job role.
- **Filter:** Filter applications according to their current status.
- **Application Details:** View individual application information.
- **Data Validation:** Validate application details and handle invalid requests.
- **REST API:** Communicate between the React frontend and Express backend.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| API | REST API |
| Testing | Jest, Supertest |
| Version Control | Git, GitHub |
| AI Coding Assistant | Code0 (VS Code extension) |

## Project Architecture

ApplyTrack follows a client-server architecture.

1. **Frontend:** React components and pages provide the user interface and communicate with the backend through API requests.
2. **Backend:** Express.js handles API routes, request validation, application management, and error handling.
3. **Database:** MongoDB stores application records, with Mongoose managing schemas and database operations.

### Project Structure

```text
FriggaAssessment/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── screenshots/
│   ├── dashboard.png
│   ├── applications.png
│   ├── add-application.png
│   ├── application.png
│   └── applicationdetails.png
│
├── .gitignore
└── README.md
```

## Screenshots

### 1. Dashboard

![ApplyTrack Dashboard](screenshots/dashboard.png)

### 2. Applications List

![Applications List](screenshots/applications.png)

### 3. Add Application

![Add Application](screenshots/add-application.png)

### 4. Application View

![Application View](screenshots/application.png)

### 5. Application Details

![Application Details](screenshots/applicationdetails.png)

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB running locally or a MongoDB connection URI
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/RitikaThakur11/ApplyTrack.git
cd ApplyTrack
```

### 2. Set Up the Backend

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the environment variables according to your local setup:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/applytrack
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:

```bash
npm start
```

Backend URL:

`http://localhost:5000`

### 3. Set Up the Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file using the frontend `.env.example` file as a reference.

Configure the API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the application in your browser:

`http://localhost:5173`

## API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API and database health |
| GET | `/applications` | Retrieve all applications |
| GET | `/applications/stats` | Retrieve application statistics |
| GET | `/applications/:id` | Retrieve an application by ID |
| POST | `/applications` | Create a new application |
| PUT | `/applications/:id` | Update an existing application |
| DELETE | `/applications/:id` | Delete an application |

### Application Fields

- `companyName`
- `jobRole`
- `jobLocation`
- `applicationDate`
- `jobType`
- `status`
- `jobDescription`
- `jobPostingUrl`
- `notes`

The applications endpoint also supports searching, status filtering, and sorting.

## Testing

Backend tests are implemented using Jest and Supertest.

Run the test suite:

```bash
cd server
npm test
```

**Test Results: 8 passed, 0 failed, 0 skipped.**

The test coverage includes:

- API health checks.
- Creating and retrieving applications.
- Input validation.
- Searching, filtering, and sorting.
- Updating applications.
- Deleting applications.
- Application statistics.
- Invalid IDs, missing records, and unknown routes.

The application was also manually tested through the frontend, including adding, editing, searching, filtering, and deleting applications.

## Code0 Usage

Code0, the VS Code extension required for this assessment, was used as an AI-assisted development and verification tool.

The following activities were performed with Code0 assistance:

### Activity 1: Project Structure and Code Review

- Inspected the existing frontend and backend project structure.
- Reviewed React components, API services, Express routes, controllers, and database models.
- Checked the files in the VS Code workspace.

**Outcome:** Understood the application architecture and identified the main frontend-backend integration points.

### Activity 2: Frontend and Backend API Compatibility

- Reviewed frontend API requests and compared them with backend endpoints.
- Checked request fields, response structures, and CRUD operations.

**Outcome:** Confirmed compatibility between the frontend API service and backend implementation.

### Activity 3: Database Connectivity Verification

- Used Code0 assistance to check the local MongoDB connection.
- Verified the database connection and API health endpoint.

**Outcome:** Confirmed that the backend connected successfully to the local MongoDB database.

### Activity 4: Backend Testing

- Used Code0 assistance to run and review the backend Jest and Supertest test suite.
- Reviewed the API and validation test results.

**Outcome:** All 8 backend tests passed.

### Activity 5: Functional Verification

- Independently tested the application through the browser.
- Verified adding, editing, searching, filtering, and deleting application records.

**Outcome:** Confirmed that the main application workflows were functioning correctly.

*Code0 was used for code inspection, compatibility checks, and testing assistance. The existing project files were not rewritten by Code0 during these verification activities.*

## Limitations and Future Improvements

### Current Limitations

- The application requires a running MongoDB instance.
- Frontend and backend need to be started separately during local development.
- A publicly deployed demo is not yet available.

### Future Improvements

- User authentication and personalized application tracking.
- Cloud deployment.
- Resume and job-description analysis.
- Email reminders for application follow-ups.
- Advanced analytics and reporting.



*Built as part of the Frigga technical assessment.*
