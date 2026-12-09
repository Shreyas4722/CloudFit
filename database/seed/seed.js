import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env from project root or backend
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../backend/.env') });

import { initDb, db } from '../../backend/src/config/database.js';

async function seed() {
  console.log('[SEED] Initializing database...');
  await initDb();

  const dataPath = path.resolve(__dirname, 'seed_data.json');
  const seedData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

  console.log('[SEED] Seeding cloud providers...');
  for (const provider of seedData.providers) {
    if (db.isPostgres) {
      await db.run(
        `INSERT INTO cloud_providers (id, name, pricing, scores, sla, services, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW())
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           pricing = EXCLUDED.pricing,
           scores = EXCLUDED.scores,
           sla = EXCLUDED.sla,
           services = EXCLUDED.services,
           updated_at = NOW()`,
        [
          provider.id,
          provider.name,
          JSON.stringify(provider.pricing),
          JSON.stringify(provider.scores),
          JSON.stringify(provider.sla),
          JSON.stringify(provider.services)
        ]
      );
    } else {
      await db.run(
        `INSERT INTO cloud_providers (id, name, pricing, scores, sla, services, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           pricing = excluded.pricing,
           scores = excluded.scores,
           sla = excluded.sla,
           services = excluded.services,
           updated_at = CURRENT_TIMESTAMP`,
        [
          provider.id,
          provider.name,
          JSON.stringify(provider.pricing),
          JSON.stringify(provider.scores),
          JSON.stringify(provider.sla),
          JSON.stringify(provider.services)
        ]
      );
    }
  }

  console.log('[SEED] Seeding workload templates...');
  for (const t of seedData.templates) {
    if (db.isPostgres) {
      await db.run(
        `INSERT INTO workload_templates (id, name, description, application_type, users_per_day, peak_multiplier, database_gb, budget_inr, availability, security_level, weights)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         ON CONFLICT (id) DO NOTHING`,
        [
          t.id,
          t.name,
          t.description,
          t.application_type,
          t.users_per_day,
          t.peak_multiplier,
          t.database_gb,
          t.budget_inr,
          t.availability,
          t.security_level,
          JSON.stringify(t.weights)
        ]
      );
    } else {
      await db.run(
        `INSERT INTO workload_templates (id, name, description, application_type, users_per_day, peak_multiplier, database_gb, budget_inr, availability, security_level, weights)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO NOTHING`,
        [
          t.id,
          t.name,
          t.description,
          t.application_type,
          t.users_per_day,
          t.peak_multiplier,
          t.database_gb,
          t.budget_inr,
          t.availability,
          t.security_level,
          JSON.stringify(t.weights)
        ]
      );
    }
  }

  console.log('[SEED] Seeding completed successfully!');
  process.exit(0);
}

seed().catch(err => {
  console.error('[SEED] Error seeding database:', err);
  process.exit(1);
});
