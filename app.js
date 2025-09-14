import express from "express";
import path, { dirname } from "path";
import { fileURLToPath } from "url";
import userRouter from "./routes/user.js";

const app = express();

// Middleware
app.use(express.json());

// Serve frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
app.use(express.static(path.join(__dirname, "public")));

// Routes
app.use("/api/v1/user", userRouter);

export default app;
