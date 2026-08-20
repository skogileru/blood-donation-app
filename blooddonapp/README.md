# Blood Donation App

A web application for managing blood donors, donation records, blood inventory, and blood requests. When a new donor registers, they receive a confirmation email; when a request is placed, matching donors nearby are automatically notified.

## Tech Stack

- **Frontend:** HTML, CSS, vanilla JavaScript
- **Backend:** Node.js, Express
- **Database:** MySQL
- **Email:** Nodemailer (Gmail SMTP)

## Project Structure

```
blooddonapp/
├── backend/          # Express server and API routes
│   ├── server.js
│   ├── package.json
│   └── .env.example  # Template — copy to .env with your own values
├── frontend/         # Static HTML/CSS/JS pages
└── database/         # (Schema goes here — see setup below)
```

## Setup

### 1. Prerequisites

- Node.js (v18 or later)
- MySQL Server
- A Gmail account with an [App Password](https://myaccount.google.com/apppasswords) enabled

### 2. Database

Create a MySQL database named `blood_donation`. The backend expects tables for donors, locations, donations, inventory, and requests — check `backend/server.js` for the exact columns each query uses.

### 3. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and fill in your MySQL password, Gmail address, and Gmail app password. Then start the server:

```bash
npm start
```

The server runs on `http://localhost:3000` by default.

### 4. Frontend

Open `frontend/landing.html` in your browser, or serve the `frontend/` folder with any static file server.

## Features

- Donor registration with automatic email confirmation
- Blood inventory tracking
- Blood request handling with automatic donor notifications by blood group and location
- Dashboard view of donations, donors, and requests

## Notes

This project was built as a learning exercise. Contributions and feedback welcome.
