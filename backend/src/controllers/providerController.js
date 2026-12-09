import { ProviderModel } from '../models/providerModel.js';
import { APPLICATION_TYPES, APPLICATION_AFFINITY, DEFAULT_WEIGHTS } from '../config/constants.js';

export class ProviderController {
  static async getCatalog(req, res, next) {
    try {
      const providers = await ProviderModel.getAll();
      const templates = await ProviderModel.getTemplates();

      res.status(200).json({
        success: true,
        data: {
          providers,
          templates,
          applicationTypes: APPLICATION_TYPES,
          affinities: APPLICATION_AFFINITY,
          defaultWeights: DEFAULT_WEIGHTS
        }
      });
    } catch (err) {
      next(err);
    }
  }
}
