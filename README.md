N.B : I will keep the .env and .dev.vars variables in the repo in order to facilitate the tests.
But for production apps, i will delete this files and use .env.example to define all the environement variables
# Odyssey — Restaurant Operations Platform
A fullstack restaurant management dashboard built with a modern monorepo stack.
## Stack
Monorepo   : pnpm workspaces + Turborepo
Frontend : Expo + React Native Web 
Backend : Hono 
Database  : PostgreSQL (Neon) + Drizzle ORM 
Validation : Zod + drizzle-zod 
API Contract : OpenAPI (via @hono/zod-openapi) 
Generated Client : Orval + React Query 
Testing  : Vitest  


## Repository Structure

```text
ody/
├── apps/
│   └── dashboard/          # Expo + React Native Web app
├── services/
│   └── backend/            # Hono API on Cloudflare Workers
├── packages/
│   ├── api-client/         # Orval-generated hooks and types
│   ├── shared/             # UI components, tokens, utilities
│  
├── turbo.json
└── pnpm-workspace.yaml
```

## Prerequisites
- Node.js 18+
- pnpm 8+
- turborepo
- A Neon PostgreSQL database

## Local Setup
### 1. Clone and install
```bash
git clone https://github.com/ayyoubiyouness/Odyssey.git 
cd ody
pnpm install
turbo dev
```
N.B : I had problems starting with Turbo on windows. Turbo exits silently. 
To debug see  [this](https://stackoverflow.com/questions/79682044/turborepo-pnpm-turbo-run-dev-exits-silently-after-setting-up-monorepo-on-new-pc) 
then try this command : 
```bash
npm config delete script-shell 
```

### 2. Configure environment variables
**Backend** 
— create `services/backend/.dev.vars`:

```env
DATABASE_URL=postgresql://neondb_owner:npg_Na5giV6rPJRT@ep-jolly-dust-apcmhooi-pooler.c-7.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

— create `services/backend/.env`:

```env
DATABASE_URL='postgresql://neondb_owner:npg_Na5giV6rPJRT@ep-jolly-dust-apcmhooi-pooler.c-7.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require'
```

### 3. Run database migrations
```bash
cd services/backend
pnpm db:generate
pnpm db:migrate
```
### 4. Seed the database
the file is in src/db/seed.ts
```bash
pnpm db:seed
```


### 5. Start development servers
 run from the repo root : 
 ```bash
pnpm dev
```

if you have have any poblem. Try to run each one : 
```bash
pnpm dev:backend
pnpm dev:dashboard
```

## Regenerating the API Client
Whenever you change a backend route or schema, regenerate the frontend client:

```bash
# Backend must be running
pnpm gen:contract
```

open `http://localhost:8787/openapi.json` to see the routes and `http://localhost:8787/docs` to see the Swager UI



## Testing
```bash
cd services/backend
pnpm test
```

## Design System

Tokens are centralized in `packages/shared/tokens.ts`:

- **Colors** — brand, neutral, success, warning, error, info scales
- **Typography** — font size and weight scales
- **Spacing** — 4px base spacing scale
- **Radius** — sm, md, lg, xl, full
- **Shadows** — elevation levels

Reusable primitives in `packages/shared/components/ui/`:
`Button`, `Card`, `Badge`, `Skeleton`, `Toast`, 

## Tradeoffs 
N.B : the code contains a lot of comments at the top of each file. I will recommand reading this comments 
- Authentification : all routes are public. For real deployement, I will protect the routes and also define the roles ( user, admin). Maybe using JWT tokens
- Pagination : for now i fetch all the data (orders, customers, menu) from the server. For orders, pagination is done on client. It's recommended to use pagination on the server side 
- Components architecture  : Some files contains a lot of code. I will divide this files to have small components. Also i will add more components in the shared package and use them in the dashbaord app 
- Settinp Page : refactor this page and also validate data in the backend. Opening hours are stored as a JSON string in a text column. The better approach is to have an other table opening_hours and store the data.
- Validation : I defined schemas to validate data in the backend. I will add more validations especially for the setting routes 
