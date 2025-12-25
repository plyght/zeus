export function getSingleAppFiles(
  projectName: string,
  includeAuth: boolean,
  includeDb: boolean,
  includeUI: boolean,
): Record<string, string> {
  const files: Record<string, string> = {};

  const packageJson: any = {
    name: projectName,
    version: '0.1.0',
    private: true,
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
      lint: 'biome lint .',
      format: 'biome format --write .',
      typecheck: 'tsc --noEmit',
    },
    dependencies: {
      next: '^15.1.6',
      react: '^19.0.0',
      'react-dom': '^19.0.0',
      hono: '^4.7.10',
    },
    devDependencies: {
      '@biomejs/biome': '^1.9.4',
      '@types/node': '^22.10.2',
      '@types/react': '^19.0.2',
      '@types/react-dom': '^19.0.2',
      typescript: '^5.7.2',
    },
  };

  if (includeUI) {
    packageJson.dependencies['@radix-ui/react-slot'] = '^1.1.1';
    packageJson.dependencies['class-variance-authority'] = '^0.7.1';
    packageJson.dependencies.clsx = '^2.1.1';
    packageJson.dependencies['tailwind-merge'] = '^2.7.0';
    packageJson.devDependencies.tailwindcss = '^3.4.17';
    packageJson.devDependencies.postcss = '^8.4.49';
    packageJson.devDependencies.autoprefixer = '^10.4.20';
  }

  if (includeAuth) {
    packageJson.dependencies['better-auth'] = '^1.3.1';
  }

  if (includeDb) {
    packageJson.dependencies['drizzle-orm'] = '^0.38.3';
    packageJson.dependencies['@supabase/supabase-js'] = '^2.49.2';
    packageJson.devDependencies['drizzle-kit'] = '^0.29.1';
  }

  files['package.json'] = JSON.stringify(packageJson, null, 2);

  files['tsconfig.json'] = JSON.stringify(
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

  files['next.config.ts'] = `import type { NextConfig } from 'next';

const nextConfig: NextConfig = {};

export default nextConfig;
`;

  files['src/app/layout.tsx'] = `import type { Metadata } from 'next';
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

  files['src/app/page.tsx'] = `export default function Home() {
  return (
    <div${includeUI ? ' className="flex min-h-screen items-center justify-center"' : ''}>
      <div${includeUI ? ' className="text-center"' : ''}>
        <h1${includeUI ? ' className="text-4xl font-bold"' : ''}>Welcome to ${projectName}</h1>
        <p${includeUI ? ' className="mt-4 text-gray-600"' : ''}>
          Full-stack TypeScript with Next.js and Hono
        </p>
      </div>
    </div>
  );
}
`;

  files['src/app/api/[[...route]]/route.ts'] = `import { Hono } from 'hono';
import { handle } from 'hono/vercel';

const app = new Hono().basePath('/api');

app.get('/hello', (c) => {
  return c.json({ message: 'Hello from Hono!' });
});

app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export const GET = handle(app);
export const POST = handle(app);
export const PUT = handle(app);
export const DELETE = handle(app);
`;

  if (includeUI) {
    files['src/app/globals.css'] = `@tailwind base;
@tailwind components;
@tailwind utilities;
`;

    files['tailwind.config.ts'] = `import type { Config } from 'tailwindcss';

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

    files['postcss.config.mjs'] = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`;
  }

  if (includeDb) {
    files['.env.example'] = `DATABASE_URL=postgresql://user:password@localhost:5432/dbname
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
`;
  }

  return files;
}
