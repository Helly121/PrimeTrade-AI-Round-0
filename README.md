# PrimeTrade.ai Backend Developer (Intern) Assignment

This repository contains the complete full-stack web application designed for the backend intern assignment. It features a scalable Express/Node.js backend paired with a premium, robust React frontend.

## Features

- **Authentication:** Secure user registration and login with JWT and bcrypt password hashing.
- **Role-Based Access Control (RBAC):** 
  - **Normal Users:** Can only create, view, edit, and delete their *own* personal tasks.
  - **Admins:** Can view all tasks globally, edit any user's task, delete any user's task, and even assign tasks directly to other users by providing a `user` ID in the request body.
- **CRUD Operations:** Complete RESTful APIs to Create, Read, Update, and Delete "Tasks".
- **Caching (Redis):** Implemented caching for the task endpoints to massively improve read performance. Automatically invalidates on updates. (With graceful fallback if Redis is offline).
- **Advanced Logging:** Integrated `winston` and `morgan` for robust, timestamped HTTP and application-level logging.
- **API Documentation:** Integrated Swagger UI for all backend endpoints.
- **Premium Frontend:** A beautiful, responsive user interface built with React and Vanilla CSS (featuring glassmorphism, dynamic animations, and curated colors).

## Tech Stack

- **Backend:** Node.js, Express, MongoDB (Mongoose), Redis
- **Frontend:** React (Vite), Axios, React Router, Lucide Icons
- **Security:** JWT (JSON Web Tokens), bcryptjs
- **Logging:** Winston, Morgan
- **Documentation:** Swagger UI (yamljs)

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── config/       # Database & environment configurations
│   │   ├── controllers/  # API route logic
│   │   ├── middlewares/  # JWT validation, Role checks, Error handling
│   │   ├── models/       # Mongoose schemas (User, Task)
│   │   ├── routes/       # Express route definitions
│   │   ├── utils/        # Utility helpers
│   │   └── index.js      # Main Express application entry point
│   ├── swagger.yaml      # API Documentation schema
│   └── .env              # Environment variables
└── frontend/
    ├── src/
    │   ├── api/          # Axios instance & interceptors
    │   ├── components/   # Reusable UI components (Navbar, Modals)
    │   ├── context/      # React Context for Authentication State
    │   ├── pages/        # Main route pages (Login, Register, Dashboard)
    │   ├── App.jsx       # App routing & Private Routes
    │   ├── main.jsx      # React DOM rendering
    │   └── index.css     # Premium Global CSS System
```

## Getting Started

### 1. Database Setup
Ensure you have MongoDB installed locally or a valid MongoDB URI. By default, it connects to `mongodb://localhost:27017/primetrade_db`.

### 2. Install Dependencies
You can install both backend and frontend dependencies in one go from the root directory:
   ```bash
   npm run install-all
   ```

### 3. Environment Variables
Ensure the `backend/.env` file exists with:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/primetrade_db
   JWT_SECRET=supersecretjwtkey_primetrade2024
   REDIS_HOST=127.0.0.1
   REDIS_PORT=6379
   ```

### 4. Start the Application
You can now start both the backend server and the frontend React app simultaneously with a single command from the root directory:
   ```bash
   npm run dev
   ```
   *The backend will run on http://localhost:5000*
   *The frontend will open in your browser (usually http://localhost:5173)*
   *Swagger documentation is available at http://localhost:5000/api-docs*

## Evaluation Criteria Addressed
✅ **API Design:** Follows REST principles, correct status codes, separated controllers/routes.
✅ **Database Schema:** Mongoose schemas with validation and relation referencing.
✅ **Security:** Proper password hashing (bcrypt), JWT generation/validation, Input validation via Mongoose.
✅ **Frontend:** Clean connection via Axios interceptors, protected routes, aesthetic UI.
✅ **Scalability:** Modular architecture ready for microservices or containerization (see `SCALABILITY.md`).
