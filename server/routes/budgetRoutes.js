import express from "express";
import {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
} from "../controllers/budgetController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// kiểm tra token trước khi đăng nhập có token mới được thao tác với phần ngân sách
router.use(protect);

router.route("/")
  .get(getBudgets)
  .post(createBudget);

router.route("/:id")
  .put(updateBudget)
  .delete(deleteBudget);

export default router;