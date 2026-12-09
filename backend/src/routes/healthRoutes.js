import express from 'express';
import llmAdapter from '../../../ai/models/llmAdapter.js';
import db from '../config/database.js';

const router = express.Router();

router.get('/health', async (req, res) => {
  let dbStatus = 'healthy';
  try {
    await db.query('SELECT 1');
  } catch (err) {
    dbStatus = `degraded: ${err.message}`;
  }

  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    database: {
      type: db.isPostgres ? 'postgresql' : 'sqlite',
      status: dbStatus
    },
    ai: {
      provider: llmAdapter.isConfigured() ? 'gemini' : 'heuristic-fallback',
      model: llmAdapter.modelName,
      status: 'active'
    }
  });
});

export default router;
