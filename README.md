# Smart Bike Rental App

## GIU Software Engineering — Milestone 3: Backend APIs & Endpoints

A Smart Bike Rental System that allows riders to find bike stations, rent bikes using QR codes, return bikes, and report damage. Administrators manage bikes, stations, users, and pricing plans.

This milestone extends the Milestone 2 PostgreSQL database design with a Node.js and Express REST API.

## Team Members

| Name | Student ID | Role |
|---|---|---|
| Abdelrahman | 16010024 | Team Leader & GitHub / Postman Integration |
| Nadeen | 13007139 | Database & Documentation |
| Omar | 13007367 | Backend Developer & API Integration |

## Project Scope

Milestone 3 implements backend functionality using:

- Node.js
- Express.js
- PostgreSQL
- JWT Authentication
- Role-Based Authorization
- Device Authentication
- REST API Endpoints
- Postman API Testing

Frontend development is outside the scope of this milestone.

## System Architecture

The backend follows a layered architecture:

- **Routes:** Define API endpoints.
- **Controllers:** Handle incoming requests and responses.
- **Services:** Implement business logic.
- **Middleware:** Handle authentication, authorization, and validation.
- **Config:** Manage database connectivity and configuration.

## Prerequisites

- Node.js 20 or newer
- PostgreSQL 14 or newer
- pgAdmin 4 (optional)
- Postman

## Database Setup

Create a PostgreSQL database named:

`smart_bike_rental`

Run the SQL scripts from the project root in the following order:

1. `schema/01_create_tables.sql` — Creates the required database tables.
2. `schema/03_seed_data.sql` — Inserts sample data.
3. `schema/04_milestone3_api.sql` — Applies the database changes required for Milestone 3.

**Important:** Run the first script only on a fresh development database. It drops and recreates core tables and may delete existing data.

## Backend Setup

1. Install dependencies:

   `npm install`

2. Copy `.env.example` to `.env`.

3. Configure the environment variables in `.env`, including:

   - `DATABASE_URL`
   - `JWT_SECRET`
   - `DEVICE_KEY`

4. Start the development server:

   `npm run dev`

The API runs at:

`http://localhost:3000`

Health check:

`GET /health`

## API Endpoints

| Module | Method | Endpoint | Access |
|---|---|---|---|
| Authentication | POST | `/api/auth/register` | Public |
| Authentication | POST | `/api/auth/login` | Public |
| Users | GET | `/api/users/me` | JWT |
| Users | PATCH | `/api/users/me` | JWT |
| Users | GET | `/api/users/me/stats` | JWT |
| Stations | GET | `/api/stations` | JWT |
| Stations | POST | `/api/stations` | Admin |
| Bikes | GET | `/api/bikes` | JWT |
| Bikes | POST | `/api/bikes` | Admin |
| Bikes | PATCH | `/api/bikes/:id/status` | Admin |
| Bikes | POST | `/api/bikes/:id/unlock` | Rider |
| Bikes | GET | `/api/bikes/:id/lock-status` | Device |
| Bikes | POST | `/api/bikes/:id/location` | Device |
| Bikes | GET | `/api/bikes/:id/location` | JWT |
| Rentals | POST | `/api/rentals/:id/end` | JWT |
| Rentals | GET | `/api/rentals/history` | JWT |
| Reports | POST | `/api/reports` | JWT |
| Reports | GET | `/api/reports` | Admin |
| Admin | GET | `/api/admin/stats` | Admin |

## Authentication and Security

The backend uses:

- **JWT Authentication:** Verifies user identity through signed tokens.
- **Role-Based Authorization:** Restricts protected operations according to user roles.
- **Device Authentication:** Validates bike-device requests using a device key.
- **Password Hashing:** Uses bcrypt to securely store passwords.
- **Input Validation:** Validates request parameters and data.
- **Environment Variables:** Keeps sensitive configuration outside the source code.

Never commit `.env` or `node_modules/` to GitHub. Keep `.env.example` with placeholder values only.

## Postman API Testing

The Postman collection is located at:

`postman/Smart Bike Rental API.postman_collection.json`

Set the required collection variables before testing, including:

- `baseUrl`
- `riderToken`
- `adminToken`
- `deviceKey`
- Required station, bike, and rental IDs

Run the SQL scripts and start the backend before executing the collection.

## HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Internal Server Error |

## Project Repository

GitHub Repository:

https://github.com/Omar8983/Smart-Bike-Rental-App
