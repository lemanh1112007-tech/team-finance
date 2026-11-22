import express from "express";
import {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
} from "../controllers/budgetController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { validateObjectId } from "../middlewares/validateMiddleware.js";

const router = express.Router();

router.use(protect);

router.route("/")
  .get(getBudgets)
  .post(createBudget);

router.route("/:id")
  .put(validateObjectId, updateBudget)
  .delete(validateObjectId, deleteBudget);

export default router;