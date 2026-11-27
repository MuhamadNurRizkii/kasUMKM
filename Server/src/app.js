import express from "express";
import cors from "cors";
import morgan from "morgan";
import auth from "./routes/authRoutes.js";

const app = express();

// Middleware
app.use(morgan("dev"));
app.use(cors());
app.use(express.json());

// Routes
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "API KasUMKM berhasil dijalankan!",
  });
});

app.use("/api", auth);

export default app;
