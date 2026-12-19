# Smart Bike Rental App

**GIU Software Engineering — Milestone 3: Backend APIs & Endpoints**

A Smart Bike Rental System that allows riders to find bike stations, rent bikes using QR codes, return bikes, and report damage. Administrators manage bikes, stations, users, and pricing plans.

This repository extends the Milestone 2 PostgreSQL database design with a Node.js and Express backend API.

## Team Members

| Name | Student ID | Role |
|---|---|---|
| Abdelrahman | 16010024 | Backend Developer & API Integration |
| Nadeen | 13007139 | Database & Documentation |
| Omar | 13007367 | Team Leader & GitHub / Postman Integration |

## Project Scope

Milestone 3 focuses on implementing a backend REST API using:

- Node.js
- Express.js
- PostgreSQL
- JWT Authentication
- Role-based Authorization
- Device Authentication
- Postman API Testing

The milestone covers backend functionality only. Frontend development is outside the scope of this milestone.

## System Architecture

The backend follows a layered architecture:

```text
Client / Postman
       |
       v
     Routes
       |
       v
   Middleware
       |
       v
  Controllers
       |
       v
    Services
       |
       v
   PostgreSQL
```

- **Routes:** Define API endpoints and middleware.
- **Middleware:** Handles authentication, authorization, and device validation.
- **Controllers:** Handle HTTP requests and responses.
- **Services:** Implement business logic and database operations.
- **Database:** Stores users, bikes, stations, rentals, and related information.

## Repository Structure

```text
.
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   └── utils/
├── schema/
│   ├── 01_create_tables.sql
│   ├── 03_seed_data.sql
│   └── 04_milestone3_api.sql
├── postman/
│   └── Smart Bike Rental API.postman_collection.json
├── docs/
│   ├── erd.jpeg
│   └── copilot/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Requirements

- Node.js 20 or newer
- PostgreSQL 14 or newer
- pgAdmin 4
- Postman

## Database Setup

1. Open pgAdmin 4 and connect to your PostgreSQL server.
2. Create a database named `smart_bike_rental`.
3. Open the Query Tool for the new database.
4. Execute the SQL scripts in the following order:

   1. `schema/01_create_tables.sql`
   2. `schema/03_seed_data.sql`
   3. `schema/04_milestone3_api.sql`

**Important:** The initial table creation script drops and recreates the core tables. Use it only when setting up a fresh development database or when intentionally resetting the database.

## Backend Setup

Install the project dependencies:

```bash
npm install
```

Create your environment file from the example:

```bash
cp .env.example .env
```

Configure the following environment variables in `.env`:

```env
PORT=3000
DATABASE_URL=postgres://postgres:<password>@localhost:5432/smart_bike_rental
JWT_SECRET=<your-secret-key>
DEVICE_KEY=<your-device-key>
```

Replace the placeholder values with your local configuration.

Start the development server:

```bash
npm run dev
```

The API is configured to run at:

```text
http://localhost:3000
```

Health check:

```text
GET /health
```

## API Endpoints

The API endpoints are organized into the following modules.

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
- **Role-based Authorization:** Restricts protected operations based on user roles.
- **Device Authentication:** Validates bike device requests using a device key.
- **Password Hashing:** Uses bcrypt to securely hash user passwords.
- **Input Validation:** Validates request parameters and data.
- **Environment Variables:** Keeps sensitive configuration outside the source code.

The `.env` file and `node_modules/` directory must not be committed to GitHub.

## Postman API Testing

The Postman collection is located at:

`postman/Smart Bike Rental API.postman_collection.json`

It contains requests organized by API module, including authentication, users, stations, bikes, rentals, pricing, and reports.

The collection uses environment or collection variables for values such as:

- `baseUrl`
- `riderToken`
- `adminToken`
- `deviceKey`
- `bikeId`
- `qrPayload`

**Postman shared collection link:** To be added after publishing the collection through Postman Share.

Run the collection using Postman's Collection Runner to verify the API requests and their expected responses.

## Expected HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |

## Security and Configuration Notes

- Never commit `.env`.
- Keep `.env.example` with placeholder values only.
- Do not commit `node_modules/`.
- Use valid database credentials and secure JWT/device secrets.
- Protected endpoints require the appropriate authentication.

## Milestone 3 Deliverables

- Layered Node.js and Express backend.
- PostgreSQL database migration for Milestone 3.
- Authentication and authorization middleware.
- REST API endpoints.
- Postman collection JSON.
- Backend setup and documentation.

## Project Repository

GitHub Repository:

https://github.com/Omar8983/Smart-Bike-Rental-App
