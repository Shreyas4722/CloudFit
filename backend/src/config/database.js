import Database from 'better-sqlite3';
import pg from 'pg';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbType = process.env.DATABASE_TYPE || (process.env.DATABASE_URL ? 'postgres' : 'sqlite');
let sqliteDb = null;
let pgPool = null;

if (dbType === 'postgres') {
  console.log('[DB] Connecting to PostgreSQL database...');
  pgPool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });
} else {
  const dbDir = path.resolve(__dirname, '../../../database');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  const dbPath = path.resolve(dbDir, 'cloudfit.db');
  console.log(`[DB] Using embedded SQLite database at: ${dbPath}`);
  sqliteDb = new Database(dbPath);
  sqliteDb.pragma('journal_mode = WAL');
}

export const initDb = async () => {
  if (dbType === 'postgres') {
    const client = await pgPool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS cloud_providers (
          id VARCHAR(32) PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          pricing JSONB NOT NULL,
          scores JSONB NOT NULL,
          sla JSONB NOT NULL,
          services JSONB NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS recommendations (
          id VARCHAR(64) PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          raw_prompt TEXT,
          application_type VARCHAR(50) NOT NULL,
          users_per_day BIGINT NOT NULL,
          peak_multiplier NUMERIC(5,2) NOT NULL,
          database_gb NUMERIC(10,2) NOT NULL,
          budget_inr NUMERIC(15,2) NOT NULL,
          availability VARCHAR(10) NOT NULL,
          security_level INT NOT NULL,
          weights JSONB NOT NULL,
          recommended_provider VARCHAR(50) NOT NULL,
          estimated_cost_inr NUMERIC(15,2) NOT NULL,
          is_within_budget BOOLEAN NOT NULL,
          cost_breakdown JSONB NOT NULL,
          provider_comparison JSONB NOT NULL,
          ai_verdict JSONB,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS workload_templates (
          id VARCHAR(64) PRIMARY KEY,
          name VARCHAR(150) NOT NULL,
          description TEXT,
          application_type VARCHAR(50) NOT NULL,
          users_per_day BIGINT NOT NULL,
          peak_multiplier NUMERIC(5,2) NOT NULL,
          database_gb NUMERIC(10,2) NOT NULL,
          budget_inr NUMERIC(15,2) NOT NULL,
          availability VARCHAR(10) NOT NULL,
          security_level INT NOT NULL,
          weights JSONB NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);
      console.log('[DB] PostgreSQL schema verified.');
    } finally {
      client.release();
    }
  } else {
    sqliteDb.exec(`
      CREATE TABLE IF NOT EXISTS cloud_providers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        pricing TEXT NOT NULL,
        scores TEXT NOT NULL,
        sla TEXT NOT NULL,
        services TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS recommendations (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        raw_prompt TEXT,
        application_type TEXT NOT NULL,
        users_per_day INTEGER NOT NULL,
        peak_multiplier REAL NOT NULL,
        database_gb REAL NOT NULL,
        budget_inr REAL NOT NULL,
        availability TEXT NOT NULL,
        security_level INTEGER NOT NULL,
        weights TEXT NOT NULL,
        recommended_provider TEXT NOT NULL,
        estimated_cost_inr REAL NOT NULL,
        is_within_budget INTEGER NOT NULL,
        cost_breakdown TEXT NOT NULL,
        provider_comparison TEXT NOT NULL,
        ai_verdict TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS workload_templates (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        application_type TEXT NOT NULL,
        users_per_day INTEGER NOT NULL,
        peak_multiplier REAL NOT NULL,
        database_gb REAL NOT NULL,
        budget_inr REAL NOT NULL,
        availability TEXT NOT NULL,
        security_level INTEGER NOT NULL,
        weights TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('[DB] SQLite schema verified.');
  }
};

export const db = {
  isPostgres: dbType === 'postgres',

  async query(sql, params = []) {
    if (dbType === 'postgres') {
      const res = await pgPool.query(sql, params);
      return res.rows;
    } else {
      const stmt = sqliteDb.prepare(sql);
      return stmt.all(...params);
    }
  },

  async get(sql, params = []) {
    if (dbType === 'postgres') {
      const res = await pgPool.query(sql, params);
      return res.rows[0] || null;
    } else {
      const stmt = sqliteDb.prepare(sql);
      return stmt.get(...params) || null;
    }
  },

  async run(sql, params = []) {
    if (dbType === 'postgres') {
      const res = await pgPool.query(sql, params);
      return { rowCount: res.rowCount };
    } else {
      const stmt = sqliteDb.prepare(sql);
      const info = stmt.run(...params);
      return { changes: info.changes, lastInsertRowid: info.lastInsertRowid };
    }
  }
};

export default db;
