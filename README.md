# Policy Assessment API

A Node.js and MongoDB backend application developed as a technical assessment.

The application imports policy data from CSV/XLSX files, stores different entities in separate MongoDB collections, provides policy search and aggregation APIs, monitors CPU usage, and supports scheduled messages.

## Features

### Task 1 - Policy Management

- Upload CSV/XLSX policy data
- Import data using Node.js Worker Threads
- Store data in separate MongoDB collections
- Agent management
- User management
- User Account management
- Policy Category / LOB management
- Carrier management
- Policy management
- Search policies by username
- Aggregate policies by user

### Task 2 - System Monitoring & Scheduler

- Monitor Node.js server CPU utilization as a percentage of total logical CPU capacity
- Detect CPU usage above 70%
- Restart the server after CPU usage remains above the configured threshold for three checks
- Schedule messages using day and time
- Store scheduled messages in MongoDB
- Background scheduler checks pending messages
- Mark processed messages as completed

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- Worker Threads
- XLSX
- Multer
- PM2
- pidusage

## Setup

1. Install dependencies: `npm install`
2. Create `.env` with `MONGO_URI=mongodb://127.0.0.1:27017/policy_assessment` and optional `PORT=5000`
3. Start normally with `npm start`, or under an auto-restart supervisor with `npm run pm2`

## API Examples

- Upload a CSV/XLSX: `POST /api/upload` with multipart field `file`
- Search by username: `GET /api/policies/search?username=John`
- Search with a path username: `GET /api/policies/search/John`
- Aggregate policies per user: `GET /api/policies/aggregate`
- Schedule a message: `POST /api/service` with body `{ "message": "Reminder", "day": "2027-01-03", "time": "09:30" }`
- Get a scheduled message: `GET /api/service/:id`

Scheduled-time messages can use `HH:mm` or `HH:mm:ss`.

## Project Structure

```text
policy-assessment/
│
├── src/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── workers/
│   └── ...
│
├── uploads/
├── .env
├── package.json
├── package-lock.json
├── server.js
└── README.md