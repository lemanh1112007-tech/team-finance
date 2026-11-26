import express from "express";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { validateObjectId } from "../middlewares/validateMiddleware.js";

const router = express.Router();

router.use(protect);

router.route("/")
  .get(getCategories)
  .post(createCategory);

router.route("/:id")
  .put(validateObjectId, updateCategory)
  .delete(validateObjectId, deleteCategory);

export default router;