import { FactoryProvider } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

export const DRIZZLE_PROVIDER = 'DRIZZLE_PROVIDER';

export const DrizzleProvider: FactoryProvider = {
  provide: DRIZZLE_PROVIDER,
  useFactory: async () => {
    const connectionString =
      process.env['DATABASE_URL'] ||
      'postgresql://admin:admin123@localhost:5432/appdb';

    console.log('Connecting to database:', connectionString.replace(/:[^:]*@/, ':***@')); // Log without password

    const pool = new Pool({
      connectionString,
    });

    return drizzle(pool, { schema });
  },
};
