import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { errorMiddleware } from "./middlewares/errorMiddleware.js";
import transactionRoutes from "./routes/transactionRoutes.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Team Finance API is running",
    data: {},
  });
});

//tạm thời để test api
app.get("/api/test-token", (req, res) => {
  const fakeUserId = new mongoose.Types.ObjectId();
  const fakeCategoryId = new mongoose.Types.ObjectId();
  const token = jwt.sign({ id: fakeUserId }, process.env.JWT_SECRET, { expiresIn: "1d" });
  
  res.status(200).json({
    message: "Hãy dùng thông tin này để test API Transactions",
    token: token,
    fakeCategoryId: fakeCategoryId
  });
});

app.use("/api/transactions", transactionRoutes);

app.use(errorMiddleware);

export default app;