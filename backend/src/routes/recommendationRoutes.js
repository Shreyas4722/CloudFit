import express from 'express';
import { RecommendationController } from '../controllers/recommendationController.js';
import { validateCalculate } from '../middleware/validateRequest.js';

const router = express.Router();

router.post('/calculate', validateCalculate, RecommendationController.calculate);
router.get('/history', RecommendationController.getHistory);
router.get('/:id', RecommendationController.getById);
router.delete('/:id', RecommendationController.deleteById);

export default router;
