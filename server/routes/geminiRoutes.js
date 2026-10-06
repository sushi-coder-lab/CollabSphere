import express from 'express';
import { explainContent, generateDocs, generateReadme } from '../controllers/geminiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/explain', protect, explainContent);
router.post('/docs', protect, generateDocs);
router.post('/readme', protect, generateReadme);

export default router;
