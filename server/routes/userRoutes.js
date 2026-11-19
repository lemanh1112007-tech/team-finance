import express from "express";
import {
  getMe,
  updateMe,
  changePassword,
} from "../controllers/userController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/me", getMe);
router.put("/me", updateMe);
router.patch("/me/password", changePassword);

export default router;