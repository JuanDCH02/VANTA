# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

VANTA is an e-commerce platform (clothing, footwear, accessories) targeting Argentina (Mercado Pago payments, province-based addresses). Currently only `Backend/` exists — an Express 5 + Mongoose 9 + TypeScript REST API. Code comments and user-facing messages are written in Spanish; keep that convention.

## Commands

All commands run from `Backend/`:

```
npm run dev     # tsx watch index.ts — dev server with reload
npm start       # tsx index.ts
npm run build   # tsc (outputs to dist/)
```

There are no tests or linters configured.

Requires a `Backend/.env` with `PORT` and `MONGO_URI` (MongoDB Atlas). The server exits on startup if `MONGO_URI` is missing or the connection fails.

## Architecture

Entry point is `Backend/index.ts`: loads dotenv, configures Express (cors + json), connects to MongoDB via `src/config/db.ts`, then listens.

The project is ESM (`"type": "module"`) run via tsx. Relative imports between `src/` files use the `.js` extension (e.g. `import { slugify } from '../helpers/index.js'`).

`src/` layout follows models → controllers → routes → middlewares. **The Mongoose models are the source of truth and the only finished layer** — `controllers/`, `routes/`, and `middlewares/` files exist but are empty stubs waiting to be implemented against the model contracts.

### Model conventions (`src/models/`)

- Enums are `as const` string arrays with a derived union type, both exported (e.g. `USER_ROLES`/`UserRole`, `ORDER_STATUSES`/`OrderStatus`, `PRODUCT_TYPES`/`ProductType`, `PAYMENT_METHODS`/`PaymentMethod`). Use these exports rather than re-declaring literals.
- Every model exports its TypeScript interface (`IUser`, `IProduct`, etc.) and uses `{ timestamps: true }`.
- Soft delete via `isActive: boolean` — never hard-delete products/categories/users; historical orders reference them.
- Slugs are auto-generated in `pre('validate')` hooks using `slugify` from `src/helpers` (Product: `brand + name`, Category: `name`).

### Domain notes

- **User**: `password` has `select: false` (stored as bcrypt hash) — queries needing it must opt in explicitly. Embeds `addresses` and `cart` (cart items track `addedAt` for abandoned-cart metrics). Roles: `customer` | `admin`.
- **Product**: stock lives per-size in `variants[]` (`"S".."XXL"` for clothing, `"38".."45"` for footwear, `"unique"` for accessories). `discount` is a 0–100 percentage; final price is computed in controllers/frontend, not stored. Has a text index on name/brand/model and dashboard metrics (`salesCount`, `viewsCount`, `rating`).
- **Order**: items are denormalized snapshots (name, brand, image, size, `unitPrice` with discount already applied) so historical orders survive product changes. `orderNumber` is auto-generated as `VNT-YYYY-NNNNN` in `pre('validate')`, and the initial status is pushed to `statusHistory` in `pre('save')`.
- **Category**: supports one-level nesting via `parent` (null = root).
