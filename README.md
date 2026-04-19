# HNG Stage 1 — Profile Intelligence Service

A NestJS REST API that enriches a name with predicted gender, age, and nationality by calling the Genderize.io, Agify.io, and Nationalize.io APIs, then persists the result in a PostgreSQL database via Prisma.

---

## Tech Stack

- **Framework:** NestJS (Node.js)
- **Database:** PostgreSQL (Neon) + Prisma ORM
- **External APIs:** Genderize.io · Agify.io · Nationalize.io
- **Docs:** Swagger / Scalar UI at `/docs`

---

## Getting Started

### Prerequisites

- Node.js ≥ 20
- A PostgreSQL database (e.g. [Neon](https://neon.tech))

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DB?sslmode=verify-full"
PORT=3000          # optional, defaults to 3000
```

### Database Setup

```bash
npx prisma migrate deploy
```

### Run

```bash
# development
npm run start:dev

# production
npm run build
npm run start:prod
```

The server starts on `http://localhost:3000` (or `$PORT`).
Interactive API docs are available at `http://localhost:3000/docs`.

---

## API Reference

All routes are prefixed with `/api`.

### Create a Profile

```
POST /api/profiles
```

Calls Genderize, Agify, and Nationalize with the supplied name, stores the enriched profile, and returns it. If a profile for that name already exists it is returned immediately without re-calling the external APIs.

**Request body**

```json
{ "name": "Adeola" }
```

**Responses**

| Status | Meaning |
|--------|---------|
| 201 | Profile created |
| 200 | Profile already existed |
| 400 | No prediction available for the name |
| 502 | An upstream API returned an error |

---

### List Profiles

```
GET /api/profiles
```

Returns all stored profiles. All query parameters are optional.

**Query parameters**

| Param | Type | Example |
|-------|------|---------|
| `gender` | `male` \| `female` | `male` |
| `country_id` | ISO 3166-1 alpha-2 | `NG` |
| `age_group` | `child` \| `teenager` \| `adult` \| `senior` | `adult` |

---

### Get a Profile

```
GET /api/profiles/:id
```

Returns a single profile by its UUID.

**Responses**

| Status | Meaning |
|--------|---------|
| 200 | Profile found |
| 400 | Profile does not exist |

---

### Delete a Profile

```
DELETE /api/profiles/:id
```

Deletes a profile by its UUID.

**Responses**

| Status | Meaning |
|--------|---------|
| 204 | Deleted |
| 400 | Profile does not exist |

---

## Response Shape

All endpoints (except 204) return a consistent envelope:

```json
{
  "status": "success",
  "message": "Profile already exists",
  "count": 1,
  "data": { ... }
}
```

`message` and `count` are omitted when not applicable.

---

## Profile Schema

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `name` | string | Unique name used for prediction |
| `gender` | `male` \| `female` | Predicted gender |
| `gender_probability` | float | Confidence of gender prediction (0–1) |
| `sample_size` | int | Records used for gender prediction |
| `age` | int | Predicted age |
| `age_group` | `child` \| `teenager` \| `adult` \| `senior` | Derived from predicted age |
| `country_id` | string | Most likely country (ISO 3166-1 alpha-2) |
| `country_probability` | float | Confidence of country prediction (0–1) |
| `created_at` | ISO 8601 | Record creation timestamp |