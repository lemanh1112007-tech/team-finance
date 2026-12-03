import express from 'express';
import {
  getSummary,
  getMonthly,
  getCategories,
  getBudgetProgress,
} from '../controllers/statisticsController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/summary', getSummary);
router.get('/monthly', getMonthly);
router.get('/categories', getCategories);
router.get('/budget-progress', getBudgetProgress);

export default router;