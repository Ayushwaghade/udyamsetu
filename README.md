# UdyamSetu

UdyamSetu is a marketplace and order management platform built for Self-Help Groups (SHGs). This monorepo contains the React/Vite frontend, the Node.js API server, and a PostgreSQL database layer.

## Requirements

- **Node.js** (v18+)
- **pnpm** (Package manager)
- **PostgreSQL** (Database)

## Project Structure

This project uses `pnpm` workspaces to manage multiple packages:

- `artifacts/udyamsetu`: The React/Vite frontend application.
- `artifacts/api-server`: The backend API server.
- `lib/db`: Database schema, migrations, and Drizzle ORM setup.
- `lib/api-spec`: OpenAPI specification and Orval configuration for generating typed API clients.
- `lib/api-zod`: Generated Zod schemas.
- `lib/api-client-react`: Generated React Query hooks for the frontend.

## Setup Instructions

### 1. Install Dependencies

In the root of the repository, run:
```bash
pnpm install
```

### 2. Environment Variables

You need to set up `.env` files for the different packages. We have provided `.env.example` templates for you.

Copy the templates to actual `.env` files:
- Copy `lib/db/.env.example` to `lib/db/.env`
- Copy `artifacts/api-server/.env.example` to `artifacts/api-server/.env`
- Copy `artifacts/udyamsetu/.env.example` to `artifacts/udyamsetu/.env`

**Important:** Edit these `.env` files and update the `DATABASE_URL` with your actual PostgreSQL connection string.

### 3. Database Setup

Ensure your PostgreSQL instance is running and the database specified in your `DATABASE_URL` exists. Then, push the schema to the database:

```bash
pnpm --filter db push
```

*(Optional)* If you need to seed an initial admin user:
```bash
npx tsx scripts/seed-admin.ts
```

### 4. Generate API Clients

Generate the React Query hooks and Zod schemas from the OpenAPI specification:

```bash
pnpm --filter @workspace/api-spec run codegen
```

## Running the Application

To run the full stack locally, you need to start both the frontend and the API server in separate terminal windows (or use a tool like `concurrently` if configured).

**Start the API Server:**
```bash
cd artifacts/api-server
pnpm run dev
```

**Start the Frontend:**
```bash
cd artifacts/udyamsetu
pnpm run dev
```

The frontend will typically be available at `http://localhost:3000` and the API server at `http://localhost:5000`.

## Working with OpenAPI

If you make changes to the backend API, update the `lib/api-spec/openapi.yaml` file to reflect those changes. Then, regenerate the frontend clients by running the codegen command again:

```bash
pnpm --filter @workspace/api-spec run codegen
```
