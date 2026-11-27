# GalaTayo

**GalaTayo: A Personalized Tourist Destination Itinerary Planning System** is the ITEC 116 Systems Integration Backend Prototype. Travelers browse the local catalog, preview visits based on their trip preferences, and manage their own itineraries and scheduled visits. Admins add destination categories and add or replace destination information.

The project uses Node.js 22+, NestJS, TypeORM, MySQL 8, bcrypt, JWT, Zod, Postman and Git. GitHub is the submission destination.

- [Final project documentation (PDF)](docs/Final-Project-Documentation.pdf)
- [Editable final documentation (Word)](docs/Final-Project-Documentation.docx)
- [Postman and MySQL testing guide](docs/API-TESTING.md)

## If you used MediConnect

The backend follows the same Controller → Service → Repository → TypeORM → MySQL flow. For the five-method Postman demo, use a GalaTayo itinerary the same way you used an appointment in MediConnect. Sign in to get the bearer token, then reuse the ID from POST for GET, PUT, PATCH and DELETE. GalaTayo puts the backend at the project root and uses `http://localhost:3000/api/v1` for its API. Start MySQL separately before running the backend.

## Local setup

1. Start MySQL 8. In Workbench, connect as a local database administrator and execute the following statements. Replace the placeholder with a new local password.

   ```sql
   CREATE DATABASE IF NOT EXISTS galatayo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'galatayo_app'@'127.0.0.1' IDENTIFIED BY '<your local database password>';
   GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, REFERENCES
     ON galatayo.* TO 'galatayo_app'@'127.0.0.1';
   ```

   Reuse your configured database account if you already have one. The application connects to the schema and database account in `.env`.

2. In PowerShell from the project directory, install dependencies and create the local environment file.

   ```powershell
   npm.cmd ci
   Copy-Item .env.example .env
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   Put the generated value in `JWT_SECRET`. Enter your MySQL password in `DB_PASSWORD` and choose separate demo passwords for `DEMO_TRAVELER_PASSWORD` and `DEMO_ADMIN_PASSWORD`. Demo passwords require at least 12 characters and at most 72 UTF-8 bytes. Set the database port to match Workbench.

   To use Gmail for the classroom demo, set `DEMO_TRAVELER_EMAIL` and `DEMO_ADMIN_EMAIL` to two aliases you control, such as the +traveler and +admin variants of your Gmail address. Keep them in your local `.env`. Gmail addresses are login identifiers for this local prototype, and the backend does not send mail.

3. In the project directory, initialize and start the backend.

   ```powershell
   npm.cmd run db:setup
   npm.cmd run start:dev
   ```

   `npm.cmd run dev` is also available as an alias for `start:dev`.

   Setup imports [the SQL export](database/galatayo.sql), inserts a synthetic destination catalog and provisions the demo accounts with bcrypt hashes. If the optional email settings are blank, the defaults are `traveler@example.test` and `admin@example.test`. Rerun setup to switch an existing default demo account to its configured address while keeping its user ID, password and itineraries. For subsequent email changes, update your own profile through the PATCH endpoint and match the new address in `.env`. Keep the two `DEMO_*_PASSWORD` values available if you plan to rerun setup.

4. Import [the Postman collection](postman/GalaTayo.postman_collection.json) in Postman Desktop Local mode. Set the local `travelerPassword` and `adminPassword` variables. If you customized the emails, set the local `travelerEmail` and `adminEmail` variables to match `.env`. Login requests capture `travelerToken`, `adminToken`, and user IDs. Create requests capture record IDs. The **Video demo** folder follows the recording order from the catalog check and login through preview, the five HTTP methods, and the deletion and authorization checks. Send the requests individually for the recording so you can query MySQL after PATCH and again after DELETE. The other two folders cover profiles, catalog administration and scheduled visits. Running the catalog folder adds synthetic rows.

The API defaults to `http://localhost:3000/api/v1` and binds to IPv4 loopback. After initial dependency installation and Postman setup, login, catalog reads, planning and CRUD operate locally. To enable local HTTPS, set `TLS_CERT_FILE` and `TLS_KEY_FILE`, trust the certificate in the client, and update `baseUrl` to HTTPS. The demonstration uses Postman as the client.

## API reference

URIs use the `/api/v1` prefix, plural lowercase resource names, hyphens for compound names, positive integer path IDs, and one level of nesting. Lists return raw JSON arrays. Records return raw JSON objects. Successful deletes return an empty body. Use `Content-Type: application/json` for JSON bodies and `Authorization: Bearer <token>` for protected requests.

| Method | Path after /api/v1 | Access | Success |
| --- | --- | --- | --- |
| POST | /auth/login | Public | 200 |
| GET | /users/:userId | Owner or admin | 200 |
| PATCH | /users/:userId | Owner | 200 |
| GET | /destination-categories | Public | 200 |
| POST | /destination-categories | Admin | 201 |
| GET | /destinations | Public | 200 |
| POST | /destinations | Admin | 201 |
| GET | /destinations/:destinationId | Public | 200 |
| PUT | /destinations/:destinationId | Admin | 200 |
| GET | /itineraries | Traveler | 200 |
| POST | /itineraries | Traveler | 201 |
| POST | /itineraries/preview | Traveler | 200 |
| GET | /itineraries/:itineraryId | Traveler owner | 200 |
| PUT | /itineraries/:itineraryId | Traveler owner | 200 |
| PATCH | /itineraries/:itineraryId | Traveler owner | 200 |
| DELETE | /itineraries/:itineraryId | Traveler owner | 204 |
| GET | /itineraries/:itineraryId/details | Traveler owner | 200 |
| POST | /itineraries/:itineraryId/details | Traveler owner | 201 |
| GET | /itineraries/:itineraryId/details/:detailId | Traveler owner | 200 |
| PATCH | /itineraries/:itineraryId/details/:detailId | Traveler owner | 200 |
| DELETE | /itineraries/:itineraryId/details/:detailId | Traveler owner | 204 |

List routes support `page` (default 1) and `limit` (default 20, max 100). Destination listing also accepts `categoryId`, `cityMunicipality`, `search`, `sortBy=destinationName|estimatedCost`, and `order=asc|desc`. Request bodies, access settings, expected statuses, and example responses are in the collection.

- Profile edits accept one or more of `fullName`, `username`, `email`.
- Itinerary POST and PUT require `itineraryName`, `startDate`, `endDate`, `totalBudget`. PATCH accepts one or more of those fields. The signed-in user's ID supplies ownership.
- Visit creation takes `destinationId`, `visitDate`, `arrivalTime`, `departureTime`, `visitOrder`, `estimatedExpense`, and optional `notes`. Create also accepts the Lab 5 example's `destination` spelling as an alias for `destinationId`. All responses use `destinationId`. PATCH accepts canonical fields. Times use `HH:mm:ss`, dates use `YYYY-MM-DD`, and money is a JSON number in PHP.
- Invalid input returns 400, missing or invalid JWT returns 401, and role or profile access denial returns 403. Missing resources return 404, including trips someone else owns. Duplicate unique values, overlapping visits, and trip edits that would invalidate saved visits return 409.

```json
{
  "success": false,
  "statusCode": 401,
  "message": "Authentication is required",
  "errors": ["The access token is missing, invalid, or expired"],
  "timestamp": "2027-01-01T00:00:00.000Z"
}
```

## Personalized itinerary preview

The traveler sends `categoryIds` (interests), `cityMunicipality`, `startDate`, `endDate` and `totalBudget`. The date range is inclusive and the preview accepts up to 31 days. It selects matching catalog entries, sorted by lowest stored cost and then by destination ID. For each day, it assigns at most one visit per slot (09:00–10:00, 11:00–12:00 and 14:00–15:00), checks known opening and closing times, and counts each destination at most once. The sum of selected visit estimates fits the budget. The response includes proposed details, total estimated expense and remaining budget. Save the itinerary and selected details with the regular POST endpoints. The seed catalog uses synthetic places and sample costs. Slots are planning suggestions based on stored hours and fixed visit durations.

Manual visits must fall inside the itinerary dates, use increasing arrival/departure times, avoid overlaps, use unique visit order within the itinerary, and keep total visit expenses within the itinerary budget. Deleting an itinerary cascades to its scheduled visits.

## Trace a request

1. [ItinerariesController](src/itineraries/itineraries.controller.ts) receives `POST /api/v1/itineraries`. The [auth guard](src/auth/auth.guard.ts) verifies the bearer JWT and allows the traveler role. The controller validates the JSON and forwards the actor's ID and parsed fields.
2. [ItinerariesService](src/itineraries/itineraries.service.ts) checks the date range, assigns the owner and creation timestamp, and calls the repository.
3. [ItinerariesRepository](src/itineraries/itineraries.repository.ts) calls TypeORM `create()` and `save()`. The [Itinerary entity](src/database/entities.ts) maps the object to the `itineraries` table. MySQL enforces the foreign key and generates the itinerary ID.
4. TypeORM returns the saved object and Nest sends HTTP 201 with the generated `itineraryId`. The collection stores that ID for GET, PUT, PATCH and DELETE.

In Workbench, use the same host, port and database as the backend. Plug the returned ID into the following queries after PATCH and again after DELETE.

```sql
USE galatayo;
SET @trip_id = 14; -- Replace with the itineraryId returned by POST.
SELECT itineraryId, userId, itineraryName, startDate, endDate, totalBudget, dateCreated
FROM itineraries WHERE itineraryId = @trip_id;
SELECT detailId, itineraryId, destinationId, visitDate, visitOrder
FROM itinerary_details WHERE itineraryId = @trip_id;
```

## Laboratory alignment

- Lab 4 supplies the five entities and four one-to-many relationships. SQL and entities use the existing Lab 5 camelCase field spellings. Decimal scales were specified for money and coordinates. A unique visit-order constraint enforces the role of `visitOrder` within a trip.
- Lab 5 supplies fifteen routes. The endpoint summary's plural URI forms are canonical. Six additions satisfy the final-project endpoint count and demo requirements: login, single destination read, single itinerary read, full itinerary replacement, single visit read, and preview.
- Lab 6 supplies local email/password login, JWT, traveler/admin authorization and ownership rules. Passwords are hashed at provisioning and excluded from profile responses. JWTs expire after one hour. Signing keys and passwords stay in local configuration. Queries use bound parameters and request schemas reject unknown fields.
