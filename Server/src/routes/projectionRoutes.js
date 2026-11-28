import express from "express";

import { authMiddleware } from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validateMiddleware.js";

import {
  generateProjectionSchema,
  projectionIdSchema,
} from "../validations/projectionValidation.js";

import {
  generate,
  history,
  latest,
  historyList,
  detail,
} from "../controllers/projectionController.js";

const projection = express.Router();

// Semua endpoint wajib menggunakan JWT
projection.use(authMiddleware);

// Mengambil data historis arus kas
projection.get("/history", history);

// Mengambil proyeksi terbaru
projection.get("/latest", latest);

// Mengambil riwayat proses proyeksi
projection.get("/riwayat", historyList);

// Membuat proyeksi baru
projection.post("/generate", validate(generateProjectionSchema), generate);

// Mengambil detail proyeksi berdasarkan ID
projection.get("/:id", validate(projectionIdSchema, "params"), detail);

export default projection;
