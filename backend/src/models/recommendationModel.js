import db from '../config/database.js';
import crypto from 'crypto';

export class RecommendationModel {
  static async create(data) {
    const id = 'rec_' + crypto.randomUUID();
    const {
      title,
      rawPrompt,
      requirements,
      recommended,
      providerComparison,
      aiVerdict
    } = data;

    const weightsJson = JSON.stringify(requirements.weights);
    const breakdownJson = JSON.stringify(recommended.costBreakdown);
    const comparisonJson = JSON.stringify(providerComparison);
    const aiJson = aiVerdict ? JSON.stringify(aiVerdict) : null;

    if (db.isPostgres) {
      await db.run(
        `INSERT INTO recommendations (
          id, title, raw_prompt, application_type, users_per_day, peak_multiplier,
          database_gb, budget_inr, availability, security_level, weights,
          recommended_provider, estimated_cost_inr, is_within_budget,
          cost_breakdown, provider_comparison, ai_verdict, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, NOW())`,
        [
          id,
          title || `${requirements.appName || requirements.app} Recommendation`,
          rawPrompt || null,
          requirements.app,
          requirements.u,
          requirements.pk,
          requirements.db,
          requirements.bd,
          requirements.av,
          requirements.sc,
          weightsJson,
          recommended.providerName,
          recommended.monthlyCostINR,
          recommended.withinBudget,
          breakdownJson,
          comparisonJson,
          aiJson
        ]
      );
    } else {
      await db.run(
        `INSERT INTO recommendations (
          id, title, raw_prompt, application_type, users_per_day, peak_multiplier,
          database_gb, budget_inr, availability, security_level, weights,
          recommended_provider, estimated_cost_inr, is_within_budget,
          cost_breakdown, provider_comparison, ai_verdict, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
        [
          id,
          title || `${requirements.appName || requirements.app} Recommendation`,
          rawPrompt || null,
          requirements.app,
          requirements.u,
          requirements.pk,
          requirements.db,
          requirements.bd,
          requirements.av,
          requirements.sc,
          weightsJson,
          recommended.providerName,
          recommended.monthlyCostINR,
          recommended.withinBudget ? 1 : 0,
          breakdownJson,
          comparisonJson,
          aiJson
        ]
      );
    }

    return this.findById(id);
  }

  static async list({ limit = 20, offset = 0 } = {}) {
    const sql = `SELECT * FROM recommendations ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`;
    const rows = await db.query(sql);
    return rows.map(r => this._formatRow(r));
  }

  static async findById(id) {
    const sql = db.isPostgres
      ? 'SELECT * FROM recommendations WHERE id = $1'
      : 'SELECT * FROM recommendations WHERE id = ?';
    const row = await db.get(sql, [id]);
    return row ? this._formatRow(row) : null;
  }

  static async updateAiVerdict(id, aiVerdict) {
    const aiJson = JSON.stringify(aiVerdict);
    const sql = db.isPostgres
      ? 'UPDATE recommendations SET ai_verdict = $1 WHERE id = $2'
      : 'UPDATE recommendations SET ai_verdict = ? WHERE id = ?';
    await db.run(sql, [aiJson, id]);
    return this.findById(id);
  }

  static async delete(id) {
    const sql = db.isPostgres
      ? 'DELETE FROM recommendations WHERE id = $1'
      : 'DELETE FROM recommendations WHERE id = ?';
    return db.run(sql, [id]);
  }

  static _formatRow(row) {
    return {
      id: row.id,
      title: row.title,
      rawPrompt: row.raw_prompt,
      applicationType: row.application_type,
      usersPerDay: Number(row.users_per_day),
      peakMultiplier: Number(row.peak_multiplier),
      databaseGb: Number(row.database_gb),
      budgetInr: Number(row.budget_inr),
      availability: row.availability,
      securityLevel: Number(row.security_level),
      weights: typeof row.weights === 'string' ? JSON.parse(row.weights) : row.weights,
      recommendedProvider: row.recommended_provider,
      estimatedCostInr: Number(row.estimated_cost_inr),
      isWithinBudget: Boolean(row.is_within_budget),
      costBreakdown: typeof row.cost_breakdown === 'string' ? JSON.parse(row.cost_breakdown) : row.cost_breakdown,
      providerComparison: typeof row.provider_comparison === 'string' ? JSON.parse(row.provider_comparison) : row.provider_comparison,
      aiVerdict: row.ai_verdict ? (typeof row.ai_verdict === 'string' ? JSON.parse(row.ai_verdict) : row.ai_verdict) : null,
      createdAt: row.created_at
    };
  }
}
