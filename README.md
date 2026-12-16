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

### Code0 tasks
TODO: fill in only with work you actually did in Code0.

| Task | How Code0 helped | What I verified myself | Outcome |
|---|---|---|---|
| 1. | | | |
| 2. | | | |
| 3. | | | |
