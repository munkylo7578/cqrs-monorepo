import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './libs/db-lib/src/drizzle/schema/*',
  out: './libs/db-lib/src/drizzle/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || 'postgresql://admin:admin123@localhost:5432/appdb',
  },
});

