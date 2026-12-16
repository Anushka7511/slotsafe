# SlotSafe

Booking for shared rooms and equipment that cannot double-book a slot.

## Features
- Register and log in (JWT, bcrypt-hashed passwords), with user and admin roles
- Daily schedule of one-hour slots, 09:00 to 18:00 India time
- Book and cancel; users see their own bookings, admins see all
- Admin can add, rename, activate and deactivate resources
- Server-side validation and central error handling

## Technologies
MongoDB, Mongoose, Express 5, React with React Router, Vite, Node.js, node:test, Supertest

## Architecture
React client -> REST API (auth middleware, routes) -> Mongoose -> MongoDB

    client/src/pages   one file per screen
    server/src         models, routes, middleware, utils
    server/tests       API tests

Double booking is prevented by a partial unique index on `{resource, date, hour}` for active bookings.
MongoDB rejects the second insert and the API returns 409.

## Setup
Needs Node.js 20.19+ or 22.12+, and MongoDB (local or Atlas).

    cd server
    npm install
    cp .env.example .env      # edit the values (Windows: copy)
    npm run seed
    npm run dev

In a second terminal:

    cd client
    npm install
    npm run dev

Open http://localhost:5173. Log in with the admin values from your `.env`.

## Testing
`cd server && npm test` (needs a local MongoDB; it uses and drops `slotsafe_test`).
Set `TEST_MONGO_URI` to use another disposable database.

## Screenshots
![Login](screenshots/login.png)
![Schedule](screenshots/schedule.png)
![My bookings](screenshots/bookings.png)
![Admin resources](screenshots/admin.png)

## Known limitations
- Fixed one-hour slots and a single time zone
- Token stored in localStorage; no login rate limit or password reset
- No pagination or email notifications
- Deactivating a resource does not cancel its existing bookings
- No automated frontend tests

## AI development experience
The initial code base, tests and documentation draft were generated with Claude (Anthropic).

### CodeZero Tasks

| Task | Prompt / Activity | AI Contribution | My Verification / Outcome |
|---|---|---|---|
| 1. Repository Architecture Analysis | Analyzed the complete SlotSafe repository, including frontend, backend, database and project structure. | Identified the React + Vite frontend, Node.js + Express backend, MongoDB database, API routes, middleware and data models. | Reviewed the project structure and configuration files to understand the overall MERN architecture and component interactions. |
| 2. Booking Flow Analysis | Traced the complete booking creation process from the Schedule page to MongoDB. | Explained frontend API calls, JWT authentication, Express middleware, request validation, Mongoose operations and database-level duplicate booking prevention. | Examined `Schedule.jsx`, `api.js`, `bookings.js`, authentication middleware and booking schema to understand the complete request-response lifecycle. |
| 3. Security and Code Review | Conducted a code review covering API security, authentication, validation, database consistency, frontend handling and performance. | Identified potential vulnerabilities and improvement areas, including JWT storage in localStorage, missing rate limiting, error handling, resource deactivation and input validation. | Reviewed the reported issues against the source code, categorized findings by severity and identified possible improvements without modifying the codebase. |

### Key Learnings

- Understood full-stack application architecture and frontend-backend communication.
- Learned how JWT authentication and authorization middleware work.
- Understood REST API request handling and database operations.
- Learned how MongoDB unique indexes prevent concurrent double bookings.
- Identified security risks such as XSS-related token theft and insufficient rate limiting.
- Used AI-assisted code analysis to identify potential bugs and improve code quality.

**Tools Used:** CodeZero, OpenRouter, Git and GitHub.

**Note:** AI-generated findings were treated as suggestions and reviewed against the source code before being considered valid issues.

