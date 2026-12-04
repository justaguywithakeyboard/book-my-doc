# Book My Doc — Hospital Appointment Booking System

A simple, clean MERN-stack web application for booking and managing hospital appointments.

## Tech Stack
- **Frontend:** React.js (JSX), HTML5, CSS3, Vite, React Router
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`
- **Database:** MongoDB & Mongoose

## Features
- **Patient:** Register/Login, browse doctors, search by specialization, view consultation fee/experience/available timings, book appointments (prevents duplicate bookings for the same doctor, date, and time slot), view upcoming appointments, and cancel appointments.
- **Admin:** Login, add/update/delete doctor profiles, view all appointments, and update appointment status (`Pending`, `Confirmed`, `Completed`, `Cancelled`).

## Local Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# Edit .env and set your MONGO_URI (local MongoDB or MongoDB Atlas)
npm install
npm run seed   # Seeds initial data
npm run dev    # Starts server on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev    # Starts React app on http://localhost:5173
```

## API Testing (Postman)
Import `postman_collection.json` into Postman to test all auth, doctor, and appointment endpoints.

## Deployment
- **Backend (Render):** Deploy the `backend/` folder as a Web Service with `npm install` as build command, `npm start` as start command, and set `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL` in environment variables.
- **Frontend (Vercel):** Deploy the `frontend/` folder with Vite preset and set `VITE_API_URL=https://your-render-app.onrender.com/api`.
