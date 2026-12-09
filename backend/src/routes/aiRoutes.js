import express from 'express';
import { AiController } from '../controllers/aiController.js';
import { validateParsePrompt, validateAskAdvisor } from '../middleware/validateRequest.js';

const router = express.Router();

router.post('/parse-requirements', validateParsePrompt, AiController.parseRequirements);
router.post('/advise', AiController.getArchitectAdvice);
router.post('/ask', validateAskAdvisor, AiController.askAdvisor);

export default router;
