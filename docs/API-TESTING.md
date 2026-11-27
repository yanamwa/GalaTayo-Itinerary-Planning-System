# GalaTayo API Testing Guide

Use this guide to repeat the Traveler rehearsal in Postman and verify the same itinerary in MySQL. The [Postman collection](../postman/GalaTayo.postman_collection.json) contains the requests and response checks.

## Prepare the demo

1. Start the MySQL instance configured in your local `.env`. Follow the [README](../README.md#local-setup) when setting up a new schema or demo accounts.
2. Run `npm.cmd run start:dev` from the GalaTayo folder. Wait for the API ready message at `http://localhost:3000/api/v1`.
3. Open the collection in Postman Desktop Local mode. Set the local `travelerEmail` and `travelerPassword` values from your setup. Login stores `travelerToken`, and Create itinerary stores `itineraryId`. Set **Body → raw → JSON** for requests that have a JSON body.
4. Open **1. Video demo** and send requests individually. Pause after PATCH to run the first database check.

## Run the demo requests

Replace `{{itineraryId}}` with the POST response's numeric ID if you are building the requests manually. Use `{{travelerToken}}` as the token value in **Authorization → Bearer Token** for protected requests.

| Order | Method | Full URL | Authorization | Expected response |
| --- | --- | --- | --- | --- |
| 1 | GET | `http://localhost:3000/api/v1/destinations` | No Auth | `200 OK` with a JSON array |
| 2 | POST | `http://localhost:3000/api/v1/auth/login` | No Auth | `200 OK` with `accessToken` and a traveler profile |
| 3 | POST | `http://localhost:3000/api/v1/itineraries/preview` | Bearer Token | `200 OK` with suggested visits, estimated expenses, and remaining budget |
| 4 | POST | `http://localhost:3000/api/v1/itineraries` | Bearer Token | `201 Created` with a numeric `itineraryId` |
| 5 | GET | `http://localhost:3000/api/v1/itineraries/{{itineraryId}}` | Bearer Token | `200 OK` with the same ID and a budget of `500` |
| 6 | PUT | `http://localhost:3000/api/v1/itineraries/{{itineraryId}}` | Bearer Token | `200 OK` with the new name and a budget of `650` |
| 7 | PATCH | `http://localhost:3000/api/v1/itineraries/{{itineraryId}}` | Bearer Token | `200 OK` with a budget of `700` and the name from PUT |
| 8 | DELETE | `http://localhost:3000/api/v1/itineraries/{{itineraryId}}` | Bearer Token | `204 No Content` with an empty body |
| 9 | GET | `http://localhost:3000/api/v1/itineraries/{{itineraryId}}` | Bearer Token | `404 Not Found` |
| 10 | GET | `http://localhost:3000/api/v1/itineraries` | No Auth | `401 Unauthorized` |

Set **Body → none** for GET and DELETE. Check the status code and response contents before continuing. Postman also displays the response time.

## Raw JSON bodies

### Login

```json
{"email":"{{travelerEmail}}","password":"{{travelerPassword}}"}
```

### Itinerary preview

```json
{
  "categoryIds": [1, 2],
  "cityMunicipality": "Tagaytay",
  "startDate": "2027-01-16",
  "endDate": "2027-01-17",
  "totalBudget": 200
}
```

The default categories `1` and `2` are Nature and Culture. Verify that the preview estimates fit the budget. The preview returns suggestions in `details`. Use the create endpoint to save an itinerary.

### Create itinerary

```json
{
  "itineraryName": "Cavite Weekend Demo",
  "startDate": "2027-01-16",
  "endDate": "2027-01-17",
  "totalBudget": 500
}
```

### Replace itinerary

```json
{
  "itineraryName": "Cavite Weekend Full Update",
  "startDate": "2027-01-16",
  "endDate": "2027-01-17",
  "totalBudget": 650
}
```

### Patch itinerary

```json
{"totalBudget":700}
```

## Verify the changes in MySQL

Open MySQL Workbench and connect using the same database host, port and credentials as the API. Replace `14` with the actual ID from the create response. If you changed `DB_NAME`, replace `galatayo` with your configured schema.

```sql
SELECT itineraryId, userId, itineraryName, startDate, endDate, totalBudget
FROM galatayo.itineraries
WHERE itineraryId = 14;
```

Run the query once after PATCH and once after DELETE. After PATCH, expect one row with `Cavite Weekend Full Update` and a budget of `700.00`. After DELETE, expect zero rows. Use the same ID for both queries.

## Run the other collection folders

| Folder | What to check |
| --- | --- |
| **2. Profiles and catalog** | Verify public reads, own-profile access, admin catalog writes, and `403` when a traveler attempts a catalog write. Configure the local admin email and password before running this folder. Catalog writes add synthetic rows. |
| **3. Planning and scheduled visits** | Verify preview, itinerary listing, and creation, reading, updating, and deletion of a scheduled visit. This folder creates its own itinerary and removes it at the end. |
