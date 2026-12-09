import { aiService } from '../../../ai/services/aiService.js';
import { RecommendationModel } from '../models/recommendationModel.js';

export class AiController {
  static async parseRequirements(req, res, next) {
    try {
      const { prompt } = req.body;
      const parsed = await aiService.parseRequirements(prompt);

      res.status(200).json({
        success: true,
        data: parsed
      });
    } catch (err) {
      next(err);
    }
  }

  static async getArchitectAdvice(req, res, next) {
    try {
      const { requirements, engine, recommendationId } = req.body;

      if (!requirements || !engine) {
        return res.status(400).json({
          success: false,
          message: 'Both "requirements" and "engine" calculation data are required.'
        });
      }

      const verdict = await aiService.getArchitectAdvice({ requirements, engine });

      // If a saved recommendation ID was provided, attach AI verdict to the database record
      if (recommendationId) {
        await RecommendationModel.updateAiVerdict(recommendationId, verdict).catch(err => {
          console.warn('[AiController] Failed to attach AI verdict to DB record:', err.message);
        });
      }

      res.status(200).json({
        success: true,
        data: verdict
      });
    } catch (err) {
      next(err);
    }
  }

  static async askAdvisor(req, res, next) {
    try {
      const { context, question } = req.body;
      const response = await aiService.askAdvisor(context || {}, question);

      res.status(200).json({
        success: true,
        data: response
      });
    } catch (err) {
      next(err);
    }
  }
}
