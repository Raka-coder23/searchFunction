# Submission note (for CodeVector email)

## What I built

- **backend/** — Express + MongoDB API
- **frontend/** — simple React UI to browse products
- **seed.js** — creates 200,000 products using batch `insertMany`

## Key decisions

| Choice | Why |
|--------|-----|
| MERN stack | Node.js backend + MongoDB for large product list |
| Cursor pagination | Correct when new products are added while browsing |
| Indexes on `(created_at, _id)` | Fast sorted queries on 200k rows |
| Batch seed (10k at a time) | Fast — not 200k slow single inserts |

## Cursor pagination (simple explanation)

1. Page 1: get newest 20 products
2. Remember last item: `created_at` + `id` → this is the **cursor**
3. Page 2: get products **older than** that cursor
4. If 50 new products are added at top, user already passed them — no duplicate, no skip

**Why not page numbers?**  
Page 2 with offset 20 shifts when new items are inserted at top.

## What I'd improve with more time

- Tests for cursor pagination edge cases
- Error handling on frontend
- API 

## How I used AI

- Helped scaffold folders and boilerplate
- I reviewed cursor logic
