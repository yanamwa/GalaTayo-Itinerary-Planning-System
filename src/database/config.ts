import 'dotenv/config';
import type { MysqlConnectionOptions } from 'typeorm/driver/mysql/MysqlConnectionOptions';
import { entities } from './entities';

export const database: MysqlConnectionOptions = {
  type: 'mysql',
  connectorPackage: 'mysql2',
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME || 'galatayo',
  username: process.env.DB_USER || 'galatayo_app',
  password: process.env.DB_PASSWORD || '',
  charset: 'utf8mb4',
  timezone: 'Z',
  synchronize: false,
  entities,
};

export const demoAccounts = [
  { defaultEmail: 'traveler@example.test', username: 'demo_traveler', fullName: 'Demo Traveler', role: 'traveler',
    emailKey: 'DEMO_TRAVELER_EMAIL', passwordKey: 'DEMO_TRAVELER_PASSWORD' },
  { defaultEmail: 'admin@example.test', username: 'demo_admin', fullName: 'Demo Admin', role: 'admin',
    emailKey: 'DEMO_ADMIN_EMAIL', passwordKey: 'DEMO_ADMIN_PASSWORD' },
] as const;
