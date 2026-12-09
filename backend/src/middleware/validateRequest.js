/**
 * Request Validation Middleware
 */

export const validateCalculate = (req, res, next) => {
  const { users, peak, db, budget } = req.body;

  if (users !== undefined && (isNaN(users) || Number(users) < 0)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid "users" parameter: must be a positive number.'
    });
  }

  if (peak !== undefined && (isNaN(peak) || Number(peak) < 1 || Number(peak) > 50)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid "peak" parameter: must be between 1 and 50.'
    });
  }

  if (db !== undefined && (isNaN(db) || Number(db) < 0)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid "db" parameter: database size must be positive.'
    });
  }

  if (budget !== undefined && (isNaN(budget) || Number(budget) < 0)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid "budget" parameter: monthly budget must be positive.'
    });
  }

  next();
};

export const validateParsePrompt = (req, res, next) => {
  const { prompt } = req.body;
  if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'The "prompt" field is required and must be a non-empty string.'
    });
  }
  next();
};

export const validateAskAdvisor = (req, res, next) => {
  const { question } = req.body;
  if (!question || typeof question !== 'string' || question.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'The "question" field is required.'
    });
  }
  next();
};
