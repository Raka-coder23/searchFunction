# CodeVector Internship — Product Browser

Simple MERN project: browse 200,000 products (newest first), filter by category, paginate fast and correctly even when new products are added.

## Folder structure

```
CodeVector/
├── backend/
│   └── src/
│       ├── index.js          # Express server
│       ├── seed.js           # Creates 200k products (batch insert)
│       ├── models/Product.js # MongoDB schema + indexes
│       └── routes/products.js# API routes
└── frontend/
    └── src/
        ├── App.jsx           # Simple browse UI
        └── main.jsx
```

## How to run

**1. Install**

```bash
cd backend && npm install
cd ../frontend && npm install
```

**2. Start MongoDB** (local or use MongoDB Atlas free tier)

Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` if needed.

**3. Seed data (one time)**

```bash
cd backend
npm run seed
```

**4. Run backend** (terminal 1)

```bash
cd backend
npm run dev
```

API: http://localhost:5000/api/products

**5. Run frontend** (terminal 2)

```bash
cd frontend
npm run dev
```

UI: http://localhost:3000

---

## API

| Endpoint | What it does |
|----------|--------------|
| `GET /api/products` | List products (newest first). Params: `category`, `cursor`, `limit` |
| `GET /api/products/categories` | List all categories |

**Example**

```
GET /api/products?category=Books&limit=20
GET /api/products?category=Books&cursor=eyJjcmVhdGVkX2F0...&limit=20
```

Response:

```json
{
  "products": [...],
  "nextCursor": "...",
  "hasMore": true
}
```

---

## Main idea (what to explain in interview)

### Problem
Offset pagination (`page=2`) breaks when new products are added at the top — user sees duplicates or misses items.

### Solution: Cursor pagination
1. Sort by `created_at` (newest first), use `_id` as tie-breaker
2. Return a **cursor** = last item's `created_at` + `id`
3. Next page = "give me items older than this cursor"
4. New inserts at top don't affect pages already loaded

### Speed
- Compound indexes on `(created_at, _id)` and `(category, created_at, _id)`
- MongoDB uses index instead of scanning all 200k rows

### Seed script
- `insertMany` in batches of 10,000 — not 200k single inserts

See [SUBMISSION.md](./SUBMISSION.md) for your submission note.
