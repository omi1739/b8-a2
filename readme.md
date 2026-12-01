# EventHive API

EventHive is a REST API for managing events and ticket bookings. Users can sign up as attendees or organizers, organizers can create and manage their own events, and authenticated users can book and cancel tickets.

The API is built with Express 5, TypeScript, PostgreSQL, JWT authentication, and bcrypt password hashing. All database access uses parameterized SQL through the `pg` connection pool.

## Project Links

- **Repository:** https://github.com/omi1739/b8-a2
- **Live API:** `<ADD_YOUR_LIVE_DEPLOYMENT_URL>`
- **Interview Video:** `<ADD_YOUR_VIDEO_LINK>`
- **Local API:** `http://localhost:8000`

> Replace the two placeholders above before submitting.

## Features

### Authentication

- User registration and login.
- Passwords hashed with bcrypt.
- JWT authentication with `id` and `role` in the token payload.
- Role-based access for attendees and organizers.
- Authentication through `Authorization: Bearer <token>` or `Authorization: <token>`.

### Events

- Organizers can create events.
- Public event listing and case-insensitive search on title or description.
- Public event details with organizer information.
- Organizers can update and delete their own events.
- Seat capacity is validated and `available_seats` is recalculated when `total_seats` changes.
- Events with confirmed bookings cannot be deleted.
- Cancelled bookings are removed automatically when their event is deleted.

### Bookings

- Authenticated users can book event tickets.
- Organizers cannot book their own events.
- Past events cannot be booked.
- Available seat count is checked before booking.
- Total price is calculated from the current event price.
- Users can view their own booking history.
- Users can cancel their own bookings and restore the reserved seats.
- Cancelled bookings cannot be cancelled again.

## Technology Stack

- **Runtime:** Node.js 22 LTS
- **Language:** TypeScript with `strict: true`
- **Framework:** Express 5
- **Database:** PostgreSQL
- **Database Driver:** `pg` (`Pool`)
- **Authentication:** `jsonwebtoken`
- **Password Hashing:** `bcrypt`
- **Development Runner:** `tsx`

No ORM is used. All queries are written as parameterized SQL.

## Project Structure

```text
src/
├── app.ts
├── server.ts
├── config/
│   └── index.ts
├── db/
│   └── index.ts
├── error/
│   └── error.ts
├── middleware/
│   ├── auth.ts
│   ├── role.ts
│   ├── globalErrorHandler.ts
│   └── index.d.ts
└── modules/
    ├── auth/
    │   ├── auth.route.ts
    │   ├── auth.controller.ts
    │   └── auth.service.ts
    ├── event/
    │   ├── event.route.ts
    │   ├── event.controller.ts
    │   ├── event.service.ts
    │   └── event.interface.ts
    └── booking/
        ├── booking.route.ts
        ├── booking.controller.ts
        ├── booking.service.ts
        └── booking.interface.ts
```

## Getting Started

### Requirements

- Node.js 22 or newer
- PostgreSQL database
- npm

### Installation

```bash
git clone https://github.com/omi1739/b8-a2.git
cd b8-a2
npm install
```

### Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Fill in the values:

```env
PORT=8000
DATABASE_URL=postgresql://user:password@host:5432/database
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRES_IN=7d
```

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | HTTP port. Defaults to `8000`. |
| `DATABASE_URL` | Yes | PostgreSQL connection string. |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs. |
| `JWT_EXPIRES_IN` | No | Token lifetime. Defaults to `7d`. |

The database tables are created automatically when the server starts.

### Development

```bash
npm run dev
```

The API runs at `http://localhost:8000` by default.

### Production Build

```bash
npm run build
npm start
```

`npm run build` compiles TypeScript into `dist/`. `npm start` runs `dist/server.js`, so the build step must be completed first.

### Type Checking

```bash
npm run typecheck
```

## Database Schema

### `users`

| Column | Type | Notes |
|---|---|---|
| `id` | `SERIAL` | Primary key |
| `name` | `VARCHAR(255)` | Required |
| `email` | `VARCHAR(255)` | Required, unique |
| `password` | `VARCHAR(255)` | Required, bcrypt hash |
| `role` | `VARCHAR(25)` | `attendee` or `organizer`, defaults to `attendee` |
| `created_at` | `TIMESTAMPTZ` | Created automatically |
| `updated_at` | `TIMESTAMPTZ` | Created automatically |

### `events`

| Column | Type | Notes |
|---|---|---|
| `id` | `SERIAL` | Primary key |
| `title` | `VARCHAR(255)` | Required |
| `description` | `TEXT` | Required |
| `category` | `VARCHAR(100)` | Required |
| `date` | `TIMESTAMPTZ` | Required |
| `location` | `VARCHAR(255)` | Required |
| `total_seats` | `INTEGER` | Must be greater than 0 |
| `available_seats` | `INTEGER` | Between 0 and `total_seats` |
| `price` | `NUMERIC(10, 2)` | Must be 0 or greater |
| `organizer_id` | `INTEGER` | References `users.id` |
| `created_at` | `TIMESTAMPTZ` | Created automatically |
| `updated_at` | `TIMESTAMPTZ` | Updated when the event changes |

### `bookings`

| Column | Type | Notes |
|---|---|---|
| `id` | `SERIAL` | Primary key |
| `attendee_id` | `INTEGER` | References `users.id` |
| `event_id` | `INTEGER` | References `events.id`, cascade delete |
| `tickets_booked` | `INTEGER` | Must be greater than 0 |
| `total_price` | `NUMERIC(10, 2)` | Calculated at booking time |
| `status` | `VARCHAR(20)` | `confirmed` or `cancelled` |
| `created_at` | `TIMESTAMPTZ` | Created automatically |
| `updated_at` | `TIMESTAMPTZ` | Updated when the booking changes |

> If you have an existing database created before these timestamp definitions were added, apply the schema changes manually because `CREATE TABLE IF NOT EXISTS` does not modify existing tables.

## API Documentation

### Base URL

Local:

```text
http://localhost:8000/api/v1
```

Live:

```text
<ADD_YOUR_LIVE_DEPLOYMENT_URL>/api/v1
```

### Authentication Header

Protected endpoints accept either format:

```http
Authorization: Bearer <JWT_TOKEN>
```

```http
Authorization: <JWT_TOKEN>
```

Missing, malformed, expired, or invalid tokens return `401 Unauthorized`.

### Response Format

Successful response:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "Something went wrong"
}
```

### Common Status Codes

| Status | Meaning |
|---|---|
| `200` | Successful `GET`, `PATCH`, or `DELETE` |
| `201` | Resource created |
| `400` | Validation failure, invalid input, insufficient seats, past event, invalid seat update, or blocked deletion |
| `401` | Missing, expired, or invalid token |
| `403` | Wrong role, not the resource owner, or organizer booking their own event |
| `404` | Event, booking, or route not found |
| `409` | Duplicate email or conflicting booking state |
| `500` | Unexpected server or database error |

### Health Check

#### `GET /`

Returns a simple API status message.

---

## Authentication

### 1. User Registration

**`POST /api/v1/auth/signup`**

Access: Public

Request body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional and defaults to `attendee`. Accepted values are `attendee` and `organizer`.

Success response: `201 Created`

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Errors:

- `400` — missing or invalid fields, invalid email, or invalid role
- `409` — email already registered

---

### 2. User Login

**`POST /api/v1/auth/login`**

Access: Public

Request body:

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

Errors:

- `400` — missing email or password
- `401` — invalid email or password

---

## Events

### 3. Create Event

**`POST /api/v1/events`**

Access: Protected, organizer only

Headers:

```http
Authorization: Bearer <JWT_TOKEN>
```

Request body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

`organizer_id` is taken from the JWT, not from the request body. `available_seats` is initialized to `total_seats`.

Success response: `201 Created`

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors:

- `400` — missing or invalid event fields
- `401` — missing or invalid token
- `403` — caller is not an organizer

---

### 4. Get All Events

**`GET /api/v1/events`**

**`GET /api/v1/events?search=TypeScript`**

Access: Public

Query parameters:

| Parameter | Required | Description |
|---|---|---|
| `search` | No | Case-insensitive partial match on `title` or `description` |

When `search` is omitted, all events are returned ordered by `created_at` descending.

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

An empty result returns `200` with `"data": []`.

Errors:

- `400` — invalid search parameter

---

### 5. Get Single Event

**`GET /api/v1/events/:id`**

Access: Public

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors:

- `400` — invalid event id
- `404` — event not found

---

### 6. Update Event

**`PATCH /api/v1/events/:id`**

Access: Protected, organizer who created the event

Headers:

```http
Authorization: Bearer <JWT_TOKEN>
```

Updatable fields:

`title`, `description`, `category`, `date`, `location`, `total_seats`, `price`

At least one valid field is required.

Request body example:

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Seat rules:

- Only the supplied fields are updated.
- When `total_seats` is supplied, confirmed tickets are counted and `available_seats` is set to `new_total_seats - confirmed_tickets`.
- If the new total is lower than the number of confirmed tickets, the request returns `400`.
- When `total_seats` is not supplied, `available_seats` is unchanged.
- Changing `price` affects future bookings only. Existing bookings keep their original `total_price`.

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

Errors:

- `400` — validation failure, empty body, invalid fields, invalid date, invalid price, or `total_seats` below confirmed tickets
- `401` — missing or invalid token
- `403` — caller is not the event owner
- `404` — event not found

---

### 7. Delete Event

**`DELETE /api/v1/events/:id`**

Access: Protected, organizer who created the event

Headers:

```http
Authorization: Bearer <JWT_TOKEN>
```

An event with confirmed bookings cannot be deleted. Cancelled bookings are removed together with the event.

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Errors:

- `400` — event has confirmed bookings
- `401` — missing or invalid token
- `403` — caller is not the event owner
- `404` — event not found

---

## Bookings

### 8. Book Event Tickets

**`POST /api/v1/bookings`**

Access: Protected, any authenticated user

Headers:

```http
Authorization: Bearer <JWT_TOKEN>
```

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Business rules:

- The event must exist.
- An organizer cannot book their own event.
- The event date must not have passed.
- `available_seats` must be at least `tickets_booked`.
- `total_price` is calculated as `tickets_booked * event.price`.
- `available_seats` is decremented and the booking is created with status `confirmed`.

Success response: `201 Created`

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

Errors:

- `400` — invalid request, insufficient seats, or event already passed
- `401` — missing or invalid token
- `403` — organizer booking their own event
- `404` — event not found

---

### 9. Get User Bookings

**`GET /api/v1/bookings`**

Access: Protected, any authenticated user

Headers:

```http
Authorization: Bearer <JWT_TOKEN>
```

Returns only the authenticated user's bookings, newest first.

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

An empty result returns `200` with `"data": []`.

Errors:

- `401` — missing or invalid token

---

### 10. Cancel Booking

**`PATCH /api/v1/bookings/:id/cancel`**

Access: Protected, owner of the booking

Headers:

```http
Authorization: Bearer <JWT_TOKEN>
```

Business rules:

- The booking must exist.
- The booking must belong to the authenticated user.
- An already-cancelled booking returns `409`.
- A booking cannot be cancelled after the event date has passed.
- Cancelling restores `tickets_booked` to the event's `available_seats` and refreshes `updated_at`.

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

Errors:

- `400` — invalid booking id or event already passed
- `401` — missing or invalid token
- `403` — booking belongs to another user
- `404` — booking not found
- `409` — booking is already cancelled

---

## Deployment

### Render

Create a Node Web Service and set:

```text
Build Command: npm install && npm run build
Start Command: npm start
```

Environment variables:

```env
DATABASE_URL=postgresql://...
JWT_SECRET=your_secret
JWT_EXPIRES_IN=7d
```

Render provides `PORT` automatically. Do not commit the `.env` file.

The server creates the required tables automatically when it starts.

### Health Check

Use `GET /` as the health check endpoint.

## Security Notes

- Passwords are hashed with bcrypt before storage.
- Password hashes are never returned in API responses.
- JWTs are verified by authentication middleware.
- Role and ownership checks protect event and booking operations.
- All SQL queries use parameters; user input is never concatenated into SQL.
- Booking and seat updates run inside database transactions.
- Unexpected errors return a generic `500` response without stack traces.

## Author

**Siyam Islam Omi**

- GitHub: https://github.com/omi1739

## License

This project was developed as part of an academic backend development assignment.
