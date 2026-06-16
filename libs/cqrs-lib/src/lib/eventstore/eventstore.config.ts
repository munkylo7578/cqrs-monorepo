export interface EventStoreConfig {
  connectionString?: string;
  hostname?: string;
  port?: number;
  username?: string;
  password?: string;
  insecure?: boolean;
  maxAgeSeconds?: number;
}

export const defaultEventStoreConfig: EventStoreConfig = {
  hostname: process.env['KURRENTDB_HOSTNAME'] || 'localhost',
  port: parseInt(process.env['KURRENTDB_PORT'] || '2113', 10),
  username: process.env['KURRENTDB_USERNAME'] || 'admin',
  password: process.env['KURRENTDB_PASSWORD'] || 'changeit',
  insecure: process.env['KURRENTDB_INSECURE'] === 'true' || true,
  maxAgeSeconds: parseInt(process.env['KURRENTDB_STREAM_MAX_AGE_SECONDS'] || '0', 10) || undefined,
};
