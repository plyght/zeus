export function getMonorepoFiles(
  projectName: string,
  includeAuth: boolean,
  includeDb: boolean,
  includeUI: boolean,
): Record<string, string> {
  const files: Record<string, string> = {};

  files['package.json'] = JSON.stringify(
    {
      name: projectName,
      version: '0.1.0',
      private: true,
      workspaces: ['apps/*', 'packages/*'],
      scripts: {
        dev: 'turbo run dev',
        build: 'turbo run build',
        lint: 'turbo run lint',
        format: 'biome format --write .',
        typecheck: 'turbo run typecheck',
        clean: 'turbo run clean && rm -rf node_modules',
      },
      devDependencies: {
        '@biomejs/biome': '^1.9.4',
        turbo: '^2.3.3',
        typescript: '^5.7.2',
      },
    },
    null,
    2,
  );

  files['turbo.json'] = JSON.stringify(
    {
      $schema: 'https://turbo.build/schema.json',
      globalDependencies: ['**/.env.*local'],
      tasks: {
        build: {
          dependsOn: ['^build'],
          outputs: ['.next/**', '!.next/cache/**', 'dist/**'],
        },
        dev: {
          cache: false,
          persistent: true,
        },
        lint: {},
        typecheck: {},
        clean: {
          cache: false,
        },
      },
    },
    null,
    2,
  );

  files['biome.json'] = JSON.stringify(
    {
      $schema: 'https://biomejs.dev/schemas/1.9.4/schema.json',
      organizeImports: {
        enabled: true,
      },
      linter: {
        enabled: true,
        rules: {
          recommended: true,
        },
      },
      formatter: {
        enabled: true,
        indentStyle: 'space',
        indentWidth: 2,
        lineWidth: 100,
      },
      javascript: {
        formatter: {
          quoteStyle: 'single',
          semicolons: 'always',
        },
      },
    },
    null,
    2,
  );

  const webPackage: any = {
    name: 'web',
    version: '0.1.0',
    private: true,
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
      lint: 'biome lint .',
      typecheck: 'tsc --noEmit',
    },
    dependencies: {
      next: '^15.1.6',
      react: '^19.0.0',
      'react-dom': '^19.0.0',
    },
    devDependencies: {
      '@types/node': '^22.10.2',
      '@types/react': '^19.0.2',
      '@types/react-dom': '^19.0.2',
      typescript: '^5.7.2',
    },
  };

  if (includeUI) {
    webPackage.dependencies['@radix-ui/react-slot'] = '^1.1.1';
    webPackage.dependencies['class-variance-authority'] = '^0.7.1';
    webPackage.dependencies.clsx = '^2.1.1';
    webPackage.dependencies['tailwind-merge'] = '^2.7.0';
    webPackage.devDependencies.tailwindcss = '^3.4.17';
    webPackage.devDependencies.postcss = '^8.4.49';
    webPackage.devDependencies.autoprefixer = '^10.4.20';
  }

  if (includeAuth) {
    webPackage.dependencies['better-auth'] = '^1.3.1';
  }

  files['apps/web/package.json'] = JSON.stringify(webPackage, null, 2);

  files['apps/web/tsconfig.json'] = JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2022',
        lib: ['dom', 'dom.iterable', 'esnext'],
        allowJs: true,
        skipLibCheck: true,
        strict: true,
        noEmit: true,
        esModuleInterop: true,
        module: 'esnext',
        moduleResolution: 'bundler',
        resolveJsonModule: true,
        isolatedModules: true,
        jsx: 'preserve',
        incremental: true,
        plugins: [
          {
            name: 'next',
          },
        ],
        paths: {
          '@/*': ['./src/*'],
        },
      },
      include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'],
      exclude: ['node_modules'],
    },
    null,
    2,
  );

  files['apps/web/next.config.ts'] = `import type { NextConfig } from 'next';

const nextConfig: NextConfig = {};

export default nextConfig;
`;

  files['apps/web/src/app/layout.tsx'] = `import type { Metadata } from 'next';
${includeUI ? "import './globals.css';" : ''}

export const metadata: Metadata = {
  title: '${projectName}',
  description: 'Full-stack TypeScript app',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>${includeUI ? '{children}' : '<main>{children}</main>'}</body>
    </html>
  );
}
`;

  files['apps/web/src/app/page.tsx'] = `export default function Home() {
  return (
    <div${includeUI ? ' className="flex min-h-screen items-center justify-center"' : ''}>
      <div${includeUI ? ' className="text-center"' : ''}>
        <h1${includeUI ? ' className="text-4xl font-bold"' : ''}>Welcome to ${projectName}</h1>
        <p${includeUI ? ' className="mt-4 text-gray-600"' : ''}>
          Full-stack TypeScript with Next.js, Hono, and Bun
        </p>
      </div>
    </div>
  );
}
`;

  if (includeUI) {
    files['apps/web/src/app/globals.css'] = `@tailwind base;
@tailwind components;
@tailwind utilities;
`;

    files['apps/web/tailwind.config.ts'] = `import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
`;

    files['apps/web/postcss.config.mjs'] = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`;
  }

  const apiPackage: any = {
    name: 'api',
    version: '0.1.0',
    private: true,
    scripts: {
      dev: 'bun run --watch src/index.ts',
      build: 'bun build src/index.ts --outdir dist --target bun',
      start: 'bun run dist/index.js',
      lint: 'biome lint .',
      typecheck: 'tsc --noEmit',
    },
    dependencies: {
      hono: '^4.7.10',
    },
    devDependencies: {
      '@types/bun': 'latest',
      typescript: '^5.7.2',
    },
  };

  if (includeAuth) {
    apiPackage.dependencies['better-auth'] = '^1.3.1';
  }

  if (includeDb) {
    apiPackage.dependencies['drizzle-orm'] = '^0.38.3';
    apiPackage.dependencies['@supabase/supabase-js'] = '^2.49.2';
    apiPackage.devDependencies['drizzle-kit'] = '^0.29.1';
  }

  files['apps/api/package.json'] = JSON.stringify(apiPackage, null, 2);

  files['apps/api/tsconfig.json'] = JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        lib: ['ES2022'],
        moduleResolution: 'bundler',
        types: ['bun-types'],
        strict: true,
        esModuleInterop: true,
        skipLibCheck: true,
        resolveJsonModule: true,
        paths: {
          '@/*': ['./src/*'],
        },
      },
      include: ['src/**/*'],
    },
    null,
    2,
  );

  files['apps/api/src/index.ts'] = `import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';

const app = new Hono();

app.use('*', cors());
app.use('*', logger());

app.get('/', (c) => {
  return c.json({ message: 'Hello from Hono + Bun!' });
});

app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default {
  port: process.env.PORT || 3001,
  fetch: app.fetch,
};

console.log('API server running on http://localhost:3001');
`;

  if (includeDb) {
    files['.env.example'] = `DATABASE_URL=postgresql://user:password@localhost:5432/dbname
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
`;
  }

  return files;
}
