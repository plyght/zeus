#!/usr/bin/env node
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { confirm, intro, outro, select, spinner, text } from '@clack/prompts';
import pc from 'picocolors';
import { scaffold } from './scaffold';

async function main() {
  console.clear();

  intro(pc.bgCyan(pc.black(' @plyght/zeus ')));

  const projectName = await text({
    message: 'Project name?',
    placeholder: 'my-app',
    validate: (value) => {
      if (!value) return 'Project name is required';
      if (!/^[a-z0-9-]+$/.test(value))
        return 'Project name must be lowercase alphanumeric with hyphens';
    },
  });

  if (typeof projectName === 'symbol') {
    outro(pc.red('Cancelled'));
    process.exit(0);
  }

  const projectPath = resolve(process.cwd(), projectName);

  if (existsSync(projectPath)) {
    outro(pc.red(`Directory ${projectName} already exists`));
    process.exit(1);
  }

  const structure = await select({
    message: 'Project structure?',
    options: [
      {
        value: 'monorepo',
        label: 'Monorepo (Next.js + Hono API + shared packages)',
      },
      { value: 'single', label: 'Single app (Next.js with API routes)' },
    ],
  });

  if (typeof structure === 'symbol') {
    outro(pc.red('Cancelled'));
    process.exit(0);
  }

  const includeAuth = await confirm({
    message: 'Include authentication (better-auth)?',
    initialValue: true,
  });

  if (typeof includeAuth === 'symbol') {
    outro(pc.red('Cancelled'));
    process.exit(0);
  }

  const includeDb = await confirm({
    message: 'Include database (Drizzle + Supabase)?',
    initialValue: true,
  });

  if (typeof includeDb === 'symbol') {
    outro(pc.red('Cancelled'));
    process.exit(0);
  }

  const includeUI = await confirm({
    message: 'Include UI library (Tailwind + shadcn/ui)?',
    initialValue: true,
  });

  if (typeof includeUI === 'symbol') {
    outro(pc.red('Cancelled'));
    process.exit(0);
  }

  const s = spinner();
  s.start('Scaffolding project...');

  try {
    mkdirSync(projectPath, { recursive: true });

    await scaffold({
      projectPath,
      projectName,
      structure: structure as 'monorepo' | 'single',
      includeAuth: includeAuth as boolean,
      includeDb: includeDb as boolean,
      includeUI: includeUI as boolean,
    });

    s.stop('Project created!');

    outro(
      pc.green(`
Success! Created ${projectName} at ${projectPath}

Next steps:
  cd ${projectName}
  ${structure === 'monorepo' ? 'bun install' : 'bun install'}
  ${includeDb ? 'cp .env.example .env (and fill in your Supabase credentials)' : ''}
  bun dev

Documentation: https://github.com/plyght/zeus
`),
    );
  } catch (error) {
    s.stop('Failed to create project');
    outro(pc.red(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`));
    process.exit(1);
  }
}

main().catch(console.error);
