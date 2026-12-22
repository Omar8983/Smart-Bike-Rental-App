# Milestone 4 — React application and PWA

## What was added

The Milestone 4 frontend is a React single-page application built with Vite. It calls the existing Express API and keeps the PostgreSQL database behind that API. The browser never connects directly to PostgreSQL.

```mermaid
flowchart LR
  Rider[ Rider or Admin browser ] --> SPA[ React PWA<br/>Vite build ]
  SPA -->|Bearer token and JSON over /api| API[ Express REST API ]
  API -->|parameterized SQL| DB[(PostgreSQL)]
  SPA -. cached map tiles .-> OSM[OpenStreetMap tiles]
```

## Page and component map

```mermaid
flowchart TD
  App --> Auth[Login and registration]
  App --> Guard[JWT protected routes]
  Guard --> Layout[Navigation, offline banner, install button]
  Layout --> Stations[Stations and availability]
  Layout --> Bikes[Bike fleet]
  Layout --> Unlock[QR scan and plan selection]
  Layout --> Ride[Active rental, location map, return]
  Layout --> Summary[Trip summary]
  Layout --> History[Ride history]
  Layout --> Profile[Profile and rider stats]
  Layout --> Report[Damage report]
  Guard --> Admin[Admin dashboard]
  Admin --> Fleet[Stations, bike status and reports]
```

## Login and route protection

1. Registration creates a rider account through `POST /api/auth/register`; it does not allow self-assignment of an administrator role.
2. Login uses `POST /api/auth/login`. The API returns a signed token and the account details.
3. The frontend stores the token in browser local storage and adds it as a Bearer token to API requests.
4. Protected routes send signed-out users to login. Admin pages require the `admin` or `company` role. A rider who visits an admin page is sent back to stations.
5. If the API returns 401, the app clears the saved login and returns to the sign-in page.

## Bike unlock and return

1. The rider scans the bike QR code with the phone camera or enters the bike number and scanned QR text.
2. The rider chooses a pricing plan. The app sends `POST /api/bikes/:id/unlock` with `qr_payload` and `pricing_plan_id`.
3. The API checks the QR, bike, plan and active rental before creating a ride. A 400 response means the details were invalid; 409 means the bike or rider cannot start another ride in its current state.
4. While the ride screen is open, the app checks `GET /api/bikes/:id/location` every 15 seconds. It ends the ride with `POST /api/rentals/:id/end` and the selected `station_id`.
5. The returned ride summary shows cost, distance and estimated environmental/fitness values.

## PWA and offline behavior

A Progressive Web App is a website that can be installed like an app and can keep its basic interface available when a network connection drops. The manifest provides the app name, colors, display mode and icons. The service worker stores the built app shell so navigation can open offline. The offline page explains which actions need a connection.

| Resource | Offline behavior | Reason |
| --- | --- | --- |
| Built app shell and offline page | Pre-cached | Lets the app open without a connection |
| Stations and bikes, signed-in account profile and ride history GET requests | Network-first with a short timeout; successful responses may be saved per account | Prefer fresh data, while allowing previously loaded read-only screens to appear offline |
| OpenStreetMap tiles | Previously loaded tiles may be reused while refreshed in the background | Improves continuity on the ride map |
| Unlock, end ride, profile edits and reports (POST/PATCH) | Never cached; show a connection/API error | Prevents an offline screen from implying an action succeeded |

The PWA runtime cache only matches the specified read-only GET paths. The user cache key is derived from the JWT subject and the token itself is not placed in the cache URL. Cache storage is local to the browser profile. Do not use this browser cache as a source of truth for a rental's current status.

## 60-second presentation script

“SmartBike is a bike-rental web app that can be installed on a phone or computer. A rider signs in, checks nearby stations, and scans the QR label on a bike. The app sends the scan to our API, which checks that the bike is available and creates the rental in PostgreSQL. During a ride, the app can show the bike's latest reported location. At the destination, the rider selects a return station and ends the trip; the API calculates the summary. The service worker keeps the interface and some previously loaded read-only information available offline. Any action that changes a rental or account still needs the server, so the app clearly asks the user to reconnect. Administrators have protected tools for station and fleet operations.”

## Evaluation and local run

1. Start PostgreSQL and make sure the database and tables from the Milestone 3 setup are present.
2. From the project folder, run `npm install` once. Copy `.env.example` to `.env` and enter the PostgreSQL password on your own computer. Keep `.env` private; the shareable project archive must not contain it.
3. Run `npm start`. This builds the React app and starts the API. Open `http://localhost:3000` (not a direct `.html` file). `/health` should show `{"status":"ok"}`.
4. Register a rider account, sign in, view stations and bikes, scan or enter a bike QR, view ride history/profile and submit a report. For ending a ride, choose a station on the Active Ride page.
5. To show admin screens, sign in using an account that was assigned `admin` or `company` by a database administrator. Registration intentionally creates only rider accounts.
6. In Chrome or Edge DevTools → Application, show the manifest and service worker. Load stations once, switch DevTools Network to Offline and reload to demonstrate the cached shell/read-only data. Try a write action while offline to show that it fails clearly and is not presented as complete.
7. For installability on a phone, serve the app from HTTPS. Browsers allow installation from `localhost` during local evaluation.

## Requirements that need the team's own account

The course brief also asks for evidence from the team's Copilot session, team-authored Git commits/pull requests, and a hosted deployment link. Those account-specific artifacts are not generated or represented as completed here. Add genuine screenshots/links from your team before submitting if the instructor expects them.
