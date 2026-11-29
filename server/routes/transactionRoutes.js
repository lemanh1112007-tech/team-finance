import express from 'express';
import {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
} from '../controllers/transactionController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { validateObjectId } from '../middlewares/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .post(createTransaction)
  .get(getTransactions);

router.route('/:id')
  .get(validateObjectId, getTransactionById)
  .put(validateObjectId, updateTransaction)
  .delete(validateObjectId, deleteTransaction);

export default router;