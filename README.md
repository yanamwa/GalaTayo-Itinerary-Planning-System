# GalaTayo

**GalaTayo: A Personalized Tourist Destination Itinerary Planning System**  
**ITEC 116 | Systems Integration Backend Prototype**

GalaTayo is a REST API backend prototype for discovering tourist destinations in Cavite and organizing personalized travel itineraries. Travelers can browse and filter destinations, preview suggested visits based on location, category, dates, and budget, and manage their own itineraries and scheduled visits. Administrators can add destination categories and create or replace destination records.

**Scope:** This submission demonstrates a working backend through **Postman Desktop**. A browser-based frontend, external maps, online booking, and email delivery are **not part of the implemented prototype**. The itinerary preview uses locally stored catalog data and fixed suggested time slots; it is not a live route optimizer.

## Submission resources

- [Final technical documentation (PDF)](docs/Final-Project-Documentation.pdf)
a- [API testing guide](docs/API-TESTING.md)
- [Postman collection](postman/GalaTayo.postman_collection.json)
- [Database SQL](database/galatayo.sql)
- [GitHub repository](https://github.com/yanamwa/GalaTayo-Itinerary-Planning-System)
- [Video demonstration](https://drive.google.com/file/d/15y_4e-YtDvl_Ty-946XplUwf-9dMCcDM/view?usp=drivesdk)

> Check that the linked documentation files exist at these repository paths and that the GitHub and video links are accessible to the evaluator.

## Technology stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| API client | Postman Desktop | Sends requests and verifies responses |
| Backend | Node.js 22+, NestJS, TypeScript | Controllers, services, guards and business rules |
| Data access | TypeORM | Entity mapping and database operations |
| Database | MySQL 8 (local, via XAMPP or equivalent) | Persistent application data |
| Security | JWT, bcrypt, Zod | Authentication, password hashing and input validation |
| Version control | Git and GitHub | Source history and submission |

### Architecture

```text
Postman Desktop
      |
      v
NestJS API (/api/v1)
      |
      v
Authentication / role guard -> Controller -> Service -> Repository
                                                     |
                                                     v
                                                  TypeORM
                                                     |
                                                     v
                                               Local MySQL
```

The backend uses **five entities**: `users`, `destination_categories`, `destinations`, `itineraries`, and `itinerary_details`. A user can own many itineraries; a category can contain many destinations; an itinerary can contain many scheduled visits; and a destination can appear in many scheduled visits.

## Local setup (Windows / PowerShell)

### 1. Prepare MySQL

Start **MySQL** in the XAMPP Control Panel. Apache is only needed if you want to inspect the database in **phpMyAdmin**. You may alternatively use MySQL Workbench to run the SQL below.

```sql
CREATE DATABASE IF NOT EXISTS galatayo
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'galatayo_app'@'127.0.0.1'
  IDENTIFIED BY 'REPLACE_WITH_A_STRONG_LOCAL_PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, REFERENCES
  ON galatayo.* TO 'galatayo_app'@'127.0.0.1';
```

If you already created the database user, reuse its existing credentials. Make sure the database host, port, and user match `.env`. If the setup script requires additional database permissions, follow the project's database setup guide rather than granting unrestricted access.

### 2. Install dependencies and configure environment

From the project root:

```powershell
npm.cmd ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Open `.env` and configure:

```dotenv
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=galatayo
DB_USER=galatayo_app
DB_PASSWORD=YOUR_LOCAL_DATABASE_PASSWORD
JWT_SECRET=YOUR_GENERATED_RANDOM_SECRET
DEMO_TRAVELER_EMAIL=traveler@example.test
DEMO_ADMIN_EMAIL=admin@example.test
DEMO_TRAVELER_PASSWORD=CHOOSE_A_STRONG_DEMO_PASSWORD
DEMO_ADMIN_PASSWORD=CHOOSE_A_DIFFERENT_STRONG_DEMO_PASSWORD
```

Use two distinct email addresses. Demo passwords must be at least 12 characters and at most 72 UTF-8 bytes. The backend uses email addresses as login identifiers; it does not send emails. **Never commit `.env`, real passwords, or access tokens to GitHub.**

### 3. Initialize and run

```powershell
npm.cmd run db:setup
npm.cmd run start:dev
```

`npm.cmd run dev` may also be used if the alias is present in `package.json`. The setup command initializes the local schema and demo data/accounts as configured by the project. Run the API at:

```text
http://localhost:3000/api/v1
```

The sample catalog used for classroom demonstrations may contain synthetic destinations and costs. Do not present these records as verified real-world destination data.

### 4. Import Postman collection

Import `postman/GalaTayo.postman_collection.json` into **Postman Desktop**. Set collection or environment variables to match your local `.env`, especially `travelerEmail`, `travelerPassword`, `adminEmail`, and `adminPassword`. Send the login request first and use the returned bearer token for protected routes. The collection is designed to capture tokens and generated record IDs for subsequent requests.

Use the **Video demo** folder for the presentation sequence. Send requests individually and inspect the database after updates and deletes.

## API reference

**Base URL:** `http://localhost:3000/api/v1`  
**Protected requests:** `Authorization: Bearer <token>`  
**JSON requests:** `Content-Type: application/json`

The documented API contains **21 method-and-path operations**.

| Method | Path | Access | Success |
| --- | --- | --- | --- |
| POST | `/auth/login` | Public | 200 |
| GET | `/users/:userId` | Owner or admin | 200 |
| PATCH | `/users/:userId` | Owner | 200 |
| GET | `/destination-categories` | Public | 200 |
| POST | `/destination-categories` | Admin | 201 |
| GET | `/destinations` | Public | 200 |
| POST | `/destinations` | Admin | 201 |
| GET | `/destinations/:destinationId` | Public | 200 |
| PUT | `/destinations/:destinationId` | Admin | 200 |
| GET | `/itineraries` | Traveler | 200 |
| POST | `/itineraries` | Traveler | 201 |
| POST | `/itineraries/preview` | Traveler | 200 |
| GET | `/itineraries/:itineraryId` | Traveler owner | 200 |
| PUT | `/itineraries/:itineraryId` | Traveler owner | 200 |
| PATCH | `/itineraries/:itineraryId` | Traveler owner | 200 |
| DELETE | `/itineraries/:itineraryId` | Traveler owner | 204 |
| GET | `/itineraries/:itineraryId/details` | Traveler owner | 200 |
| POST | `/itineraries/:itineraryId/details` | Traveler owner | 201 |
| GET | `/itineraries/:itineraryId/details/:detailId` | Traveler owner | 200 |
| PATCH | `/itineraries/:itineraryId/details/:detailId` | Traveler owner | 200 |
| DELETE | `/itineraries/:itineraryId/details/:detailId` | Traveler owner | 204 |

List endpoints support `page` and `limit`; the destination list also supports `categoryId`, `cityMunicipality`, `search`, `sortBy` and `order`. The Postman collection contains request bodies and examples.

### Example: Login

`POST /auth/login`

```json
{
  "email": "traveler@example.test",
  "password": "YOUR_DEMO_TRAVELER_PASSWORD"
}
```

Copy the `accessToken` from the successful response and select **Bearer Token** in Postman authorization.

### Example: Create and manage an itinerary

`POST /itineraries`

```json
{
  "itineraryName": "Cavite Weekend Demo",
  "startDate": "2027-01-16",
  "endDate": "2027-01-17",
  "totalBudget": 500
}
```

Reuse the returned `itineraryId` for the following five-method CRUD demonstration:

| Step | Request | Expected response |
| --- | --- | --- |
| Create | `POST /itineraries` | `201 Created` |
| Read | `GET /itineraries/:itineraryId` | `200 OK` |
| Replace | `PUT /itineraries/:itineraryId` | `200 OK` |
| Partially update | `PATCH /itineraries/:itineraryId` | `200 OK` |
| Delete | `DELETE /itineraries/:itineraryId` | `204 No Content` |

Full replacement body for PUT:

```json
{
  "itineraryName": "Cavite Weekend Full Update",
  "startDate": "2027-01-16",
  "endDate": "2027-01-17",
  "totalBudget": 650
}
```

Partial update body for PATCH:

```json
{
  "totalBudget": 700
}
```

A subsequent GET for the deleted itinerary should return `404 Not Found`.

### Scheduled visits

Create a visit through `POST /itineraries/:itineraryId/details` with `destinationId`, `visitDate`, `arrivalTime`, `departureTime`, `visitOrder`, `estimatedExpense`, and optional `notes`. Dates use `YYYY-MM-DD`; times use `HH:mm:ss`. Visits must be within the itinerary date range, have a valid arrival/departure interval, not overlap, use a unique order within the itinerary, and fit the budget. Deleting an itinerary removes its scheduled visits.

## Personalized itinerary preview

`POST /itineraries/preview` accepts preferred `categoryIds`, `cityMunicipality`, `startDate`, `endDate`, and `totalBudget`. The documented algorithm filters local catalog records, sorts by estimated cost and destination ID, and proposes visits in fixed slots: **09:00–10:00, 11:00–12:00, and 14:00–15:00**. It checks known opening hours, avoids repeating destinations, and stays within the budget. The preview supports date ranges of up to 31 days.

**Important:** Preview suggestions are not automatically saved. Create an itinerary and its scheduled visits using the regular POST endpoints.

## Authentication, authorization and validation

- **JWT:** Successful login returns a signed token with a one-hour lifetime.
- **Password storage:** Demo passwords are stored as bcrypt hashes (cost 12), not plaintext.
- **Access control:** Admins manage the catalog; travelers manage only their own itineraries and scheduled visits.
- **Validation:** Zod validates request fields, IDs, date ranges and other inputs.
- **Data integrity:** Foreign keys, uniqueness rules and transactional operations protect related data.
- **Secrets:** Local database credentials and JWT signing key belong in `.env`, which must be ignored by Git.

| Status | Meaning |
| --- | --- |
| 200 | Successful read, login, preview or update |
| 201 | Resource created |
| 204 | Resource deleted; empty response body |
| 400 | Invalid request data |
| 401 | Missing, invalid or expired authentication |
| 403 | Insufficient role or profile permission |
| 404 | Resource not found or itinerary not owned by requester |
| 409 | Duplicate value or scheduling conflict |
| 500 | Unexpected server error |

Local demonstrations use HTTP on loopback. Production deployment should use HTTPS and consider additional protections such as login rate limiting and token revocation. These are **recommendations**, not claims that those features are already implemented.

## Backend implementation and request flow

```text
src/main.ts                         NestJS bootstrap and /api/v1 prefix
src/auth/                          Login, JWT and authentication guard
src/catalog/                       Destination/category endpoints
src/itineraries/                   Itinerary and visit CRUD, preview
src/database/entities.ts           Five TypeORM entity mappings
src/common/http.ts                 Input and HTTP response helpers
database/galatayo.sql              SQL schema and sample data
postman/GalaTayo.postman_collection.json   Postman tests
```

For `POST /itineraries`, the guard checks the token, the controller validates the body, the service applies trip rules, the repository uses TypeORM to save the record, and MySQL generates its ID. The API returns the created itinerary with HTTP 201.

To inspect the saved data in MySQL, substitute your own ID:

```sql
USE galatayo;
SET @trip_id = 14; -- Replace with the itineraryId returned by POST
SELECT itineraryId, userId, itineraryName, startDate, endDate, totalBudget, dateCreated
FROM itineraries WHERE itineraryId = @trip_id;
SELECT detailId, itineraryId, destinationId, visitDate, visitOrder
FROM itinerary_details WHERE itineraryId = @trip_id;
```

## Alignment with laboratory activities

- **Laboratory 04 (Database Design):** Five entities and four one-to-many relationships, with keys and constraints.
- **Laboratory 05 (REST API Design):** Original fifteen operations, expanded by login, three individual-record reads, itinerary PUT, and itinerary preview to reach 21 documented operations.
- **Laboratory 06 (Authentication and Security):** Traveler/admin roles, local email/password login, JWT authentication and ownership rules. The implemented prototype uses bcrypt; additional production security measures from the proposed design are not all implemented.

## Testing and demonstration

The Postman demonstration should show: public destination listing, traveler login, itinerary preview, itinerary POST, GET, PUT, PATCH, DELETE, a GET after deletion (`404`), and a protected request without a token (`401`). Compare the responses with the actual saved records in MySQL. See [API-TESTING.md](docs/API-TESTING.md) for the detailed sequence.

## Limitations and future improvements

This is a **local backend prototype**, not a deployed travel booking platform. The destination data and cost estimates used for demonstrations may be synthetic. The preview uses stored data and fixed time slots, not live traffic, routing, or real-time opening hours. Future enhancements may include a traveler-facing web interface, verified destination data, map integration, more advanced itinerary recommendations, HTTPS deployment, and additional authentication safeguards.

## Academic context

Developed as the **ITEC 116 Systems Integration final backend project** for the Department of Computer Studies, Cavite State University – Imus Campus (November 2026). The repository is a student project, not an official university service.
