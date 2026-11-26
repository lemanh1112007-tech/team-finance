import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { errorMiddleware } from "./middlewares/errorMiddleware.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import statisticsRoutes from "./routes/statisticsRoutes.js";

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

app.use("/api/transactions", transactionRoutes);
app.use("/api/statistics", statisticsRoutes);

app.use(errorMiddleware);

export default app;