import express from 'express';
import recommendationRoutes from './recommendationRoutes.js';
import aiRoutes from './aiRoutes.js';
import providerRoutes from './providerRoutes.js';
import healthRoutes from './healthRoutes.js';

const router = express.Router();

router.use('/', healthRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/ai', aiRoutes);
router.use('/providers', providerRoutes);

export default router;
