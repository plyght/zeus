# Zeus

Opinionated full-stack TypeScript scaffolding tool that generates production-ready projects with modern tooling, zero configuration required.

## Overview

Zeus eliminates the repetitive setup work for TypeScript projects by providing a complete, opinionated stack with Bun, Next.js, Hono, and modern tooling pre-configured. Rather than piecing together frameworks, ORMs, auth libraries, and build tools, Zeus generates fully-integrated projects that follow current best practices and are ready for immediate development.

## Features

- **Modern Stack**: Next.js 15, Hono, Bun runtime, TypeScript throughout
- **Flexible Architecture**: Choose monorepo (Turborepo) or single-app structure
- **Database Ready**: Drizzle ORM with Supabase integration, migrations pre-configured
- **Authentication**: better-auth setup with example sign-in flows
- **UI Components**: Tailwind CSS with shadcn/ui component library
- **Fast Tooling**: Biome for linting and formatting (replaces ESLint + Prettier)
- **Type Safety**: End-to-end TypeScript with strict configs
- **Zero Config**: All tooling pre-configured, scripts ready to use

## Installation

```bash
# Via bunx (recommended)
bunx @plyght/zeus my-app

# Or install globally
bun add -g @plyght/zeus
zeus my-app
```

## Usage

```bash
bunx @plyght/zeus my-project
```

Zeus prompts for configuration:

1. **Project Structure**: Monorepo or single app
2. **Authentication**: Include better-auth setup
3. **Database**: Include Drizzle ORM with Supabase
4. **UI Library**: Include Tailwind CSS and shadcn/ui components

After scaffolding:

```bash
cd my-project
bun install
bun dev
```

### Monorepo Structure

```
my-project/
├── apps/
│   ├── web/              # Next.js frontend
│   └── api/              # Hono backend
├── packages/
│   ├── ui/               # Shared components
│   ├── db/               # Drizzle schema and client
│   ├── auth/             # Authentication config
│   └── typescript-config/
├── turbo.json
└── package.json
```

### Single App Structure

```
my-project/
├── src/
│   ├── app/              # Next.js app router
│   ├── components/       # React components
│   ├── lib/              # Utilities, database, auth
│   └── api/              # Hono API routes
├── package.json
└── next.config.ts
```

## Generated Configuration

### Database

Drizzle configuration with example schema:

```typescript
// packages/db/src/schema.ts
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
```

Commands: `bun db:generate`, `bun db:migrate`, `bun db:studio`

### Authentication

better-auth setup with email/password:

```typescript
// packages/auth/src/index.ts
export const auth = betterAuth({
  database: {
    provider: "postgres",
    url: process.env.DATABASE_URL,
  },
  emailAndPassword: { enabled: true },
});
```

Example sign-in page included in generated project.

### API

Hono backend with example routes:

```typescript
// apps/api/src/index.ts
app.get("/health", (c) => {
  return c.json({ status: "ok" });
});
```

Port: 3001 (monorepo) or integrated with Next.js API routes (single app)

## Architecture

- `src/cli.ts`: Interactive prompts using @clack/prompts
- `src/scaffold.ts`: File generation orchestration
- `src/templates/`: Template generators for all project types
  - `base.ts`: Common files (README, gitignore)
  - `monorepo.ts`: Turborepo structure with apps and packages
  - `single.ts`: Single Next.js app with integrated API
  - `auth.ts`: better-auth configuration and example pages
  - `db.ts`: Drizzle setup with example schema
  - `ui.ts`: shadcn/ui components and utilities

## Development

```bash
git clone https://github.com/plyght/zeus.git
cd zeus
bun install
bun run build

# Link for local testing
bun link
zeus test-project
```

Requirements: Bun 1.0+. Key dependencies: @clack/prompts for CLI, picocolors for terminal styling.

### Publishing

```bash
bun run build
bun publish
```

## Technology Decisions

**Bun over npm**: 3x faster installs, native TypeScript support, simpler runtime

**Hono over Express**: 10x+ faster, built for modern runtimes, excellent DX

**Drizzle over Prisma**: Lighter bundle size, faster queries, better TypeScript inference

**Biome over ESLint/Prettier**: Single tool, Rust-fast, zero configuration needed

**better-auth over NextAuth**: Simpler API, more flexible, better type safety

## License

MIT
