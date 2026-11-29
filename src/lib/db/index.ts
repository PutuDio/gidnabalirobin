import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

const databaseUrl = process.env.DATABASE_URL || 'postgresql://placeholder:placeholder@localhost/placeholder';

if (!process.env.DATABASE_URL && process.env.NODE_ENV === 'production' && typeof window === 'undefined') {
  console.warn('DATABASE_URL is not configured; using build placeholder');
}

export const db = drizzle(neon(databaseUrl), { schema });
