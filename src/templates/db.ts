export function getDbFiles(structure: 'monorepo' | 'single'): Record<string, string> {
  const files: Record<string, string> = {};

  if (structure === 'monorepo') {
    files['packages/db/package.json'] = JSON.stringify(
      {
        name: 'db',
        version: '0.1.0',
        private: true,
        exports: {
          '.': './src/index.ts',
        },
        scripts: {
          'db:generate': 'drizzle-kit generate',
          'db:migrate': 'drizzle-kit migrate',
          'db:studio': 'drizzle-kit studio',
        },
        dependencies: {
          'drizzle-orm': '^0.38.3',
          '@supabase/supabase-js': '^2.49.2',
          postgres: '^3.4.5',
        },
        devDependencies: {
          'drizzle-kit': '^0.29.1',
          typescript: '^5.7.2',
        },
      },
      null,
      2,
    );

    files['packages/db/tsconfig.json'] = JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          lib: ['ES2022'],
          moduleResolution: 'bundler',
          strict: true,
          esModuleInterop: true,
          skipLibCheck: true,
        },
        include: ['src/**/*'],
      },
      null,
      2,
    );

    files['packages/db/drizzle.config.ts'] = `import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/schema.ts',
  out: './migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
`;

    files['packages/db/src/index.ts'] = `import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString);

export const db = drizzle(client, { schema });

export * from './schema';
`;

    files['packages/db/src/schema.ts'] =
      `import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
`;
  } else {
    files['drizzle.config.ts'] = `import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/lib/db/schema.ts',
  out: './migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
`;

    files['src/lib/db/index.ts'] = `import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString);

export const db = drizzle(client, { schema });

export * from './schema';
`;

    files['src/lib/db/schema.ts'] =
      `import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
`;
  }

  return files;
}
