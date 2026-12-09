import { calculateRecommendation } from '../utils/scoringEngine.js';
import { ProviderModel } from '../models/providerModel.js';
import { RecommendationModel } from '../models/recommendationModel.js';

export class RecommendationController {
  static async calculate(req, res, next) {
    try {
      const requirements = req.body.requirements || req.body;
      const save = req.body.save !== false; // default save to history
      const title = req.body.title;
      const rawPrompt = req.body.rawPrompt;

      const providerCatalog = await ProviderModel.getAll();
      const result = calculateRecommendation(requirements, providerCatalog);

      let savedRecord = null;
      if (save) {
        savedRecord = await RecommendationModel.create({
          title,
          rawPrompt,
          requirements: result.requirements,
          recommended: result.recommended,
          providerComparison: result.providerComparison,
          aiVerdict: null
        });
      }

      res.status(200).json({
        success: true,
        data: {
          ...result,
          id: savedRecord ? savedRecord.id : null
        }
      });
    } catch (err) {
      next(err);
    }
  }

  static async getHistory(req, res, next) {
    try {
      const limit = parseInt(req.query.limit, 10) || 20;
      const offset = parseInt(req.query.offset, 10) || 0;
      const history = await RecommendationModel.list({ limit, offset });

      res.status(200).json({
        success: true,
        data: history
      });
    } catch (err) {
      next(err);
    }
  }

  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      const record = await RecommendationModel.findById(id);

      if (!record) {
        return res.status(404).json({
          success: false,
          message: `Recommendation with ID "${id}" was not found.`
        });
      }

      res.status(200).json({
        success: true,
        data: record
      });
    } catch (err) {
      next(err);
    }
  }

  static async deleteById(req, res, next) {
    try {
      const { id } = req.params;
      await RecommendationModel.delete(id);

      res.status(200).json({
        success: true,
        message: 'Recommendation successfully deleted.'
      });
    } catch (err) {
      next(err);
    }
  }
}
