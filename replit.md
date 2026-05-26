# UdyamSetu — Women Empowerment Marketplace

A premium ecommerce platform connecting rural Indian women from Self Help Groups (SHGs) with buyers across India and the world. Features QR-based virtual shopping, Digital India alignment, and handmade village products.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/udyamsetu run dev` — run the frontend (port 21560)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, TailwindCSS, shadcn/ui, Framer Motion, Wouter routing
- API: Express 5, contract-first via OpenAPI + Orval codegen
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth for all API types)
- `lib/db/src/schema/` — Drizzle ORM table definitions (users, shg_groups, products, cart, orders)
- `artifacts/api-server/src/routes/` — Express route handlers (products, shg, users, cart, orders, summary)
- `artifacts/udyamsetu/src/` — React frontend
  - `src/pages/` — Page components (Home, Products, ShgGroups, About, Orders)
  - `src/components/` — UI components (Navbar, HeroSlider, ProductCard, FeaturedProducts, QrShoppingSection, etc.)
  - `src/context/AuthContext.tsx` — Auth state management (token, user, cart count)

## Architecture decisions

- Contract-first API: OpenAPI spec gates codegen which gates the frontend — spec is the single source of truth
- Token-based auth stored in localStorage (`udyamsetu_token`) with in-memory token store on server (dev only)
- QR codes generated dynamically using `api.qrserver.com` pointing to product URLs
- Cart is user-scoped; unauthenticated users see an empty cart
- Password hashing uses SHA-256 with a fixed salt (dev only — use bcrypt in production)

## Product

- **Homepage** — Hero slider, stats strip (animated counters), category grid, featured products with QR codes, QR shopping feature section, SHG groups preview, testimonials, footer
- **Products** — Searchable/filterable product listing with Add to Cart
- **SHG Groups** — Directory of Self Help Groups with member/product counts
- **About** — Mission and Digital India story
- **Orders** — User's purchase history (auth-gated)
- **Login/Register modals** — Full auth flow with client-side validation

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `lib/api-spec/openapi.yaml`
- Always run `pnpm run typecheck:libs` after changing `lib/db/src/schema/` before typechecking server
- Token store is in-memory — server restart clears all sessions (use a DB-backed session store in production)
- The `products/featured` route must come before `products/:id` in the router to avoid Express matching it as an ID

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
