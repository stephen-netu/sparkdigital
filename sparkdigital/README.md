# SparkDigital

SparkDigital is the marketing site for an AI-driven digital agency. It runs on TanStack Start (React) with Nitro server output.

## Stack

- React 19 + React Compiler
- TanStack Start (Router + Query) with Nitro server output
- Tailwind CSS + shadcn/ui + Base UI
- Vite 8 beta
- Drizzle ORM + PostgreSQL
- Better Auth

## Getting Started

1. Install deps:

```bash
pnpm install
```

2. Copy envs:

```bash
cp .env.example .env
```

Fill values for DB/auth keys as needed.

3. (Optional) Push schema if using a local Postgres instance:

```bash
pnpm db push
```

4. Run dev server:

```bash
pnpm dev
```

App runs at http://localhost:3000.

## Scripts (pnpm)

- `dev` — start Vite dev server
- `build` — production build (Nitro server output goes to `.output/`)
- `preview` — preview build
- `start` — run built server (`node .output/server/index.mjs`)
- `lint`, `format`, `check-types`, `check`
- `test`, `test:run`
- `db` — drizzle-kit CLI
- `ui` — shadcn/ui CLI
- `auth:generate` — regenerate Better Auth schema

## Deployment

Build produces Nitro output in `.output/`. Suitable for Vercel (Nitro serverless by default) or other Nitro hosts; see [vite.config.ts](./vite.config.ts) for the Nitro plugin configuration.

## License

Proprietary and Confidential. See [LICENSE](./LICENSE).
