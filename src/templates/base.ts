export function getBaseFiles(projectName: string): Record<string, string> {
  return {
    '.gitignore': `node_modules
.DS_Store
dist
.env
.env.local
.turbo
.next
out
build
*.log
`,
    'README.md': `# ${projectName}

Full-stack TypeScript project scaffolded with [@plyght/zeus](https://github.com/plyght/zeus).

## Getting Started

\`\`\`bash
bun install
bun dev
\`\`\`

## Tech Stack

- **Frontend**: Next.js 15
- **Backend**: Hono + Bun
- **Database**: Supabase (Postgres)
- **ORM**: Drizzle
- **Auth**: better-auth
- **Styling**: Tailwind CSS + shadcn/ui

## Development

\`\`\`bash
bun dev          # Start dev servers
bun build        # Build for production
bun lint         # Lint code
bun format       # Format code
bun typecheck    # Type check
\`\`\`
`,
  };
}
