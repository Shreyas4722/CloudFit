import express from 'express';
import { ProviderController } from '../controllers/providerController.js';

const router = express.Router();

router.get('/catalog', ProviderController.getCatalog);

export default router;
