import express from "express";
import cors from "cors";
import morgan from "morgan";
import auth from "./routes/authRoutes.js";
import { category } from "./routes/categoryRoutes.js";
import transaction from "./routes/transactionRoutes.js";
import dashboard from "./routes/dashboardRoutes.js";
import projection from "./routes/projectionRoutes.js";
import report from "./routes/reportRoutes.js";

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
app.use("/api/kategori", category);
app.use("/api/transaksi", transaction);
app.use("/api/dashboard", dashboard);
app.use("/api/proyeksi", projection);
app.use("/api/laporan", report);

export default app;
