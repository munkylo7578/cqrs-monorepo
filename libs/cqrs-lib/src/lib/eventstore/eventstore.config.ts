export interface EventStoreConfig {
  connectionString?: string;
  hostname?: string;
  port?: number;
  username?: string;
  password?: string;
  insecure?: boolean;
}

export const defaultEventStoreConfig: EventStoreConfig = {
  hostname: process.env['KURRENTDB_HOSTNAME'] || 'localhost',
  port: parseInt(process.env['KURRENTDB_PORT'] || '2113', 10),
  username: process.env['KURRENTDB_USERNAME'] || 'admin',
  password: process.env['KURRENTDB_PASSWORD'] || 'changeit',
  insecure: process.env['KURRENTDB_INSECURE'] === 'true' || true,
};
