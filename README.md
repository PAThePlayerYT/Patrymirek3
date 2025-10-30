# Full-Stack Web Application

This project is a full-stack web application built with React, Node.js (Express), and PostgreSQL. It features JWT and OAuth2 (Google) authentication, a clear folder structure, and demonstrates data flow between components.

## Table of Contents

- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Setup and Installation](#setup-and-installation)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Data Flow](#data-flow)
- [Environment Variables](#environment-variables)

## Architecture

- **Frontend**: React, TypeScript, Tailwind CSS, React Query
- **Backend**: Node.js, Express, TypeScript, Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: JWT for local strategy, OAuth2 for Google login (Passport.js)

## Project Structure

The project is organized into two main directories: `backend` and `frontend`.

```
.editorconfig
.gitignore
README.md

backend/
├── src/
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.routes.ts
│   │   ├── auth.service.ts
│   │   └── passport.ts
│   ├── config/
│   │   └── index.ts
│   ├── controllers/
│   │   └── user.controller.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── error.middleware.ts
│   ├── models/
│   │   └── prisma.ts
│   ├── routes/
│   │   ├── index.ts
│   │   └── user.routes.ts
│   ├── types/
│   │   └── express.d.ts
│   └── app.ts
│   └── server.ts
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
├── .env.example
├── package.json
├── tsconfig.json
└── Dockerfile

frontend/
├── public/
├── src/
│   ├── api/
│   │   └── auth.ts
│   ├── components/
│   │   ├── AuthForm.tsx
│   │   └── ProtectedRoute.tsx
│   ├── hooks/
│   │   └── useAuth.ts
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── Home.tsx
│   │   ├── Login.tsx
│   │   └── NotFound.tsx
│   ├── providers/
│   │   └── AuthProvider.tsx
│   ├── types/
│   │   └── user.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env.example
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts

```

## Setup and Installation

### Prerequisites

- Node.js (v18 or higher)
- npm or Yarn
- PostgreSQL database
- Google Cloud Project for OAuth2 credentials

### Backend Setup

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-url>
    cd <your-repo-name>
    ```
2.  **Navigate to the backend directory:**
    ```bash
    cd backend
    ```
3.  **Install dependencies:**
    ```bash
    npm install
    # or yarn install
    ```
4.  **Create a `.env` file** based on `.env.example`:
    ```dotenv
    DATABASE_URL="postgresql://user:password@localhost:5432/mydatabase?schema=public"
    JWT_SECRET="your_jwt_secret_key"
    JWT_EXPIRES_IN="1h"
    GOOGLE_CLIENT_ID="your_google_client_id"
    GOOGLE_CLIENT_SECRET="your_google_client_secret"
    GOOGLE_CALLBACK_URL="http://localhost:5000/api/auth/google/callback"
    FRONTEND_URL="http://localhost:3000"
    PORT=5000
    ```
    *   Replace placeholders with your actual database connection string and Google OAuth2 credentials.
    *   Ensure `GOOGLE_CALLBACK_URL` and `FRONTEND_URL` match your development setup.
5.  **Run Prisma migrations and seed the database:**
    ```bash
    npx prisma migrate dev --name init
    npx prisma db seed
    ```

### Frontend Setup

1.  **Navigate to the frontend directory:**
    ```bash
    cd ../frontend
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    # or yarn install
    ```
3.  **Create a `.env` file** based on `.env.example`:
    ```dotenv
    VITE_API_BASE_URL="http://localhost:5000/api"
    VITE_GOOGLE_AUTH_URL="http://localhost:5000/api/auth/google"
    ```

## Running the Application

1.  **Start the backend server:**
    ```bash
    cd backend
    npm run dev
    # or yarn dev
    ```
    The backend will run on `http://localhost:5000`.

2.  **Start the frontend development server:**
    ```bash
    cd frontend
    npm run dev
    # or yarn dev
    ```
    The frontend will run on `http://localhost:3000`.

## API Endpoints

### Authentication

-   `POST /api/auth/register`: Register a new user.
-   `POST /api/auth/login`: Log in a user with email and password.
-   `GET /api/auth/google`: Initiate Google OAuth2 flow.
-   `GET /api/auth/google/callback`: Google OAuth2 callback URL.
-   `GET /api/auth/me`: Get current authenticated user's profile (protected).
-   `GET /api/auth/logout`: Log out the user (clears cookie).

### Users (Protected)

-   `GET /api/users/profile`: Get the profile of the authenticated user.

## Authentication

-   **Local Strategy (Email/Password)**: Users can register and log in using their email and password. A JWT is issued upon successful login and stored in an HTTP-only cookie.
-   **Google OAuth2**: Users can log in using their Google account. The backend uses Passport.js to handle the OAuth flow and issues a JWT upon successful authentication.

## Data Flow

1.  **Frontend (React)**: User interacts with UI components (e.g., login form, dashboard).
2.  **API Calls**: Frontend uses `axios` (or `fetch`) to send requests to the backend API endpoints.
3.  **Backend (Express)**:
    *   **Routes**: Incoming requests are matched to specific routes.
    *   **Middleware**: Authentication middleware (`auth.middleware.ts`) verifies JWTs for protected routes. Error handling middleware (`error.middleware.ts`) catches and formats errors.
    *   **Controllers**: Handle request logic, interact with services.
    *   **Services**: Contain business logic and interact with the database.
    *   **Prisma**: ORM that connects to PostgreSQL, handles database queries and mutations.
4.  **Database (PostgreSQL)**: Stores user data, session information, etc.
5.  **Response**: Backend sends a JSON response back to the frontend.
6.  **Frontend Update**: Frontend updates its state and UI based on the backend response.

## Environment Variables

Ensure all required environment variables are set in both `.env` files for backend and frontend.

### Backend `.env`

-   `DATABASE_URL`: PostgreSQL connection string.
-   `JWT_SECRET`: Secret key for signing JWTs.
-   `JWT_EXPIRES_IN`: JWT expiration time (e.g., `1h`, `7d`).
-   `GOOGLE_CLIENT_ID`: Your Google OAuth2 Client ID.
-   `GOOGLE_CLIENT_SECRET`: Your Google OAuth2 Client Secret.
-   `GOOGLE_CALLBACK_URL`: The redirect URI configured in your Google Cloud Project.
-   `FRONTEND_URL`: The URL of your frontend application.
-   `PORT`: Port for the backend server (default: `5000`).

### Frontend `.env`

-   `VITE_API_BASE_URL`: Base URL for your backend API (e.g., `http://localhost:5000/api`).
-   `VITE_GOOGLE_AUTH_URL`: URL to initiate Google OAuth flow (e.g., `http://localhost:5000/api/auth/google`).
