# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

VANTA is an e-commerce platform (clothing, footwear, accessories) targeting Argentina (Mercado Pago payments, province-based addresses). It's a monorepo with two independent apps:

- `Backend/` — Express 5 + Mongoose 9 + TypeScript REST API (auth, users, categories, products implemented).
- `Frontend/` — React 19 + Vite + TypeScript SPA (storefront; hero + nav + page shells, data wiring in progress).

Code comments and user-facing messages are written in Spanish; keep that convention.

## Commands

Backend (run from `Backend/`):

```
npm run dev     # tsx watch index.ts — dev server with reload
npm start       # tsx index.ts
npm run build   # tsc (outputs to dist/)
npm run seed    # tsx src/seed.ts — wipes & reseeds dev data (see below)
```

Frontend (run from `Frontend/`):

```
npm run dev      # vite dev server
npm run build    # tsc -b && vite build
npm run lint     # eslint .
npm run preview  # serve the production build
```

There are no automated tests. The backend ships a Postman collection: regenerate it with `node postman/build-collection.mjs` (covers every endpoint in success + failure cases).

### Environment

- `Backend/.env`: `PORT`, `MONGO_URI` (MongoDB Atlas), `JWT_SECRET` (**required** — signing/verifying throws without it), optional `JWT_EXPIRES_IN` (default `7d`). The server exits on startup if `MONGO_URI` is missing or the connection fails.
- `Frontend/.env`: `VITE_API_URL` (axios baseURL; falls back to `http://localhost:3000/api`).

## Backend architecture

Entry point `Backend/index.ts`: loads dotenv, configures Express (cors + json), mounts routers, then connects to MongoDB via `src/config/db.ts` and listens. All routers are mounted under the `/api` prefix: `/api/auth`, `/api/users`, `/api/categories`, `/api/products` (this matches the frontend's default `VITE_API_URL` of `http://localhost:3000/api`). `GET /` is a plain health check. `order.controller.ts` + `order.routes.ts` exist but are **not yet mounted**.

The project is ESM (`"type": "module"`) run via tsx. Relative imports between `src/` files use the `.js` extension (e.g. `import { slugify } from '../helpers/index.js'`).

Layering: `models/` → `controllers/` → `routes/`, with cross-cutting concerns in `middlewares/`, `config/`, and `helpers/`. Models are the source of truth; controllers are written against the model contracts.

### Auth & middleware

- JWT in `src/config/jwt.ts`: `signToken({ id, role })` / `verifyToken` → `JwtPayload`. The payload is what lands on `req.user`.
- `src/middlewares/middlewares.ts` exports `protect` (requires a valid `Bearer` token, populates `req.user`), `authorize(...roles)`, and the `requireAdmin = authorize('admin')` shortcut. It also augments Express's `Request` type with `user?: JwtPayload`.
- Public reads vs. admin writes is the norm: e.g. `GET /products` is open, `POST/PUT/PATCH /products` are `protect, requireAdmin` (see `product.routes.ts`).
- `/users` mounts `protect` for the whole router, exposes self-service routes under `/users/me` (profile, **addresses**, **favorites**, **cart** — each backed by its own controller), and gates `/users` + `/users/:id` behind `requireAdmin`. Route order matters: literal paths (`/me/cart`) are declared before param paths (`/me/cart/:itemId`).
- Registration always forces `role: 'customer'` — nobody self-assigns `admin`. Login returns the same message for unknown email vs. wrong password (no info leak).

### Error handling

`src/helpers/http.ts` exports `handleError(res, error)` — the reusable translator from Mongoose errors (`ValidationError` → 400, `CastError` → 400, duplicate-key `11000` → 409) to HTTP responses. Controllers wrap bodies in try/catch and delegate to it. (`auth.controller.ts` predates the helper and keeps a local copy; prefer the shared `handleError` in new controllers.)

### Seed data

`npm run seed` **deletes all categories/products** and recreates two users: `admin@vanta.com` / `Admin123!` and `cliente@vanta.com` / `Cliente123!`. Dev-only.

### Model conventions (`src/models/`)

- Enums are `as const` string arrays with a derived union type, both exported (e.g. `USER_ROLES`/`UserRole`, `ORDER_STATUSES`/`OrderStatus`, `PRODUCT_TYPES`/`ProductType`, `PAYMENT_METHODS`/`PaymentMethod`). Use these exports rather than re-declaring literals.
- Every model exports its TypeScript interface (`IUser`, `IProduct`, etc.) and uses `{ timestamps: true }`.
- Soft delete via `isActive: boolean` — never hard-delete products/categories/users; historical orders reference them.
- Slugs are auto-generated in `pre('validate')` hooks using `slugify` from `src/helpers` (Product: `brand + name`, Category: `name`).

### Domain notes

- **User**: `password` has `select: false` (stored as bcrypt hash) — queries needing it must opt in with `.select('+password')`. Embeds `addresses` and `cart` (cart items track `addedAt` for abandoned-cart metrics). `toJSON` strips the hash. Roles: `customer` | `admin`.
- **Product**: stock lives per-size in `variants[]` (`"S".."XXL"` for clothing, `"38".."45"` for footwear, `"unique"` for accessories). `discount` is a 0–100 percentage; final price is computed in controllers/frontend, not stored. Has a text index on name/brand/model and dashboard metrics (`salesCount`, `viewsCount`, `rating`).
- **Order**: items are denormalized snapshots (name, brand, image, size, `unitPrice` with discount already applied) so historical orders survive product changes. `orderNumber` is auto-generated as `VNT-YYYY-NNNNN` in `pre('validate')`, and the initial status is pushed to `statusHistory` in `pre('save')`.
- **Category**: supports one-level nesting via `parent` (null = root).

## Frontend architecture

React 19 + Vite + TypeScript, Tailwind CSS v4 (via the `@tailwindcss/vite` plugin — no `tailwind.config`), TanStack Query, axios, React Router v7, Zod, and `motion` for animation.

- Path alias `@` → `src/` (configured in both `vite.config.ts` and `tsconfig`). Import as `@/components/...`.
- `src/main.tsx` wraps the app in `QueryClientProvider`; `src/lib/queryClient.ts` holds the shared client (`staleTime` 60s, `retry: 1`, no refetch-on-focus).
- `src/lib/api.ts` is the single axios instance — use it for all backend calls so baseURL/headers stay centralized.
- Routing in `src/App.tsx` via `createBrowserRouter`: `RootLayout` (`src/layouts/`) renders the persistent `Navbar` + `<Outlet/>`; routes are Spanish (`productos`, `deportivos`, `ofertas`, `sucursales`).
- Structure: `components/` (feature folders: `hero/`, `nav/`, `sections/`), `pages/` (route screens), `ui/` (generic primitives: buttons, icons), `hooks/`, `helpers/` (barrel-exported via `helpers/index.ts`, e.g. `cn`, `formatPrice`, `applyDiscount`), `data/` (static content like nav links / hero slides), and `types/`.
