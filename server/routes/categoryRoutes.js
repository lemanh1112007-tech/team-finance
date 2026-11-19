import express from "express";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// bảo vệ route danh mục bằng JWT token (protect)
router.use(protect);

router.route("/")
  .get(getCategories)
  .post(createCategory);

router.route("/:id")
  .put(updateCategory)
  .delete(deleteCategory);

export default router;