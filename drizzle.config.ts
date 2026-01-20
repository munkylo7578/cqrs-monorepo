import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './libs/cqrs-lib/src/drizzle/schema/*',
  out: './drizzle/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});

