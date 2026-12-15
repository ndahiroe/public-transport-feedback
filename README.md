# Public Transport Feedback Portal

A full-stack feedback system for public transport routes.

**Stack:** Django (API) · Supabase PostgreSQL (database) · Next.js (frontend)

---

## Project Structure

```
C:\public-transport-feedback\   ← Django backend
C:\frontend\                    ← Next.js frontend
```

---

## Run Locally

### 1. Backend (Django)

```powershell
cd C:\public-transport-feedback
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
python manage.py runserver
```

API runs at: http://127.0.0.1:8000

### 2. Frontend (Next.js)

```powershell
cd C:\frontend
npm run dev
```

App runs at: http://localhost:3000

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/routes/` | List all routes |
| POST | `/api/routes/` | Create a route |
| GET | `/api/routes/<id>/` | Get a route |
| PATCH | `/api/routes/<id>/` | Update a route |
| DELETE | `/api/routes/<id>/` | Delete a route |
| GET | `/api/feedback/` | List all feedback |
| GET | `/api/feedback/?route_id=1` | Filter feedback by route |
| POST | `/api/feedback/` | Submit feedback |
| GET | `/api/feedback/<id>/` | Get one feedback |
| PATCH | `/api/feedback/<id>/` | Update feedback |
| DELETE | `/api/feedback/<id>/` | Delete feedback |
| GET | `/api/analytics/` | Average rating per route |

---

## curl Commands

### ✅ Success — Get all feedback
```bash
curl http://127.0.0.1:8000/api/feedback/
```

### ✅ Success — Submit feedback
```bash
curl -X POST http://127.0.0.1:8000/api/feedback/ \
  -H "Content-Type: application/json" \
  -d "{\"route_id\": 1, \"user_id\": \"your-uuid\", \"rating\": 4, \"comment\": \"Good service\", \"trip_date\": \"2026-12-10\"}"
```

### ✅ Success — Get analytics
```bash
curl http://127.0.0.1:8000/api/analytics/
```

### ❌ Failure 1 — Rating out of range (returns 400)
```bash
curl -X POST http://127.0.0.1:8000/api/feedback/ \
  -H "Content-Type: application/json" \
  -d "{\"route_id\": 1, \"user_id\": \"your-uuid\", \"rating\": 9, \"comment\": \"Too many stars\", \"trip_date\": \"2026-12-10\"}"
```

Expected response:
```json
{"error": "rating must be an integer between 1 and 5"}
```

### ❌ Failure 2 — Route does not exist (returns 404)
```bash
curl -X POST http://127.0.0.1:8000/api/feedback/ \
  -H "Content-Type: application/json" \
  -d "{\"route_id\": 999, \"user_id\": \"your-uuid\", \"rating\": 3, \"comment\": \"No such route\", \"trip_date\": \"2026-12-10\"}"
```

Expected response:
```json
{"error": "route not found"}
```

---

## Business Rules

- Rating must be between **1 and 5** — returns `400` otherwise
- One feedback per **user per route per day** — returns `400` on duplicate
- Missing records return **404**
- Missing required fields return **400**

---

## 4-Step Flow: Passenger Rates a Trip

```
[Next.js client]
      |
      | POST /api/feedback/  (JSON body)
      ↓
[Django server]
      | validates rating, checks duplicate, saves
      ↓
[Supabase PostgreSQL]
      | stores row in feedback table
      ↓
[Django server]
      | returns 201 + feedback JSON
      ↓
[Next.js client]
      | redirects to feedback list
```

---

## Break-it Challenge

Rate a trip with 9 stars:

```bash
curl -X POST http://127.0.0.1:8000/api/feedback/ \
  -H "Content-Type: application/json" \
  -d "{\"route_id\": 1, \"user_id\": \"your-uuid\", \"rating\": 9, \"comment\": \"test\", \"trip_date\": \"2026-12-10\"}"
```

Server returns:
```json
{"error": "rating must be an integer between 1 and 5"}
```

The validation is enforced in `feedback/views.py`:
```python
if not isinstance(rating, int) or not (1 <= rating <= 5):
    return JsonResponse({"error": "rating must be an integer between 1 and 5"}, status=400)
```

---

## Stretch Goal — Sorting & Pagination

The feedback list endpoint supports `sort` and `page` query parameters.

**Sort options:** `rating`, `-rating`, `trip_date`, `-trip_date`  
**Page size:** 5 results per page

### ✅ Success — Get page 2 sorted by highest rating
```bash
curl "http://127.0.0.1:8000/api/feedback/?sort=-rating&page=2"
```

Expected response:
```json
{"count": 10, "page": 2, "pages": 2, "results": [...]}
```

### ❌ Failure 1 — Invalid sort field (returns 400)
```bash
curl "http://127.0.0.1:8000/api/feedback/?sort=invalid"
```

Expected response:
```json
{"error": "sort must be one of ['-rating', '-trip_date', 'rating', 'trip_date']"}
```

### ❌ Failure 2 — Invalid page number (returns 400)
```bash
curl "http://127.0.0.1:8000/api/feedback/?page=abc"
```

Expected response:
```json
{"error": "page must be an integer"}
```

---

## Demo Checkpoint

**Which tier talks to Supabase?**
→ Only the **Django server** talks to Supabase directly.
The Next.js client never connects to Supabase PostgreSQL — it only calls Django API endpoints.

**Evidence:**
- Network tab: Next.js calls `127.0.0.1:8000/api/feedback/` not Supabase
- Supabase table editor: new rows appear after Django processes the POST request
