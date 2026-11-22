import express from 'express';
import {
  getCategoryReport,
  getMonthlyReport,
} from '../controllers/reportController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/by-category', getCategoryReport);
router.get('/monthly', getMonthlyReport);

export default router;