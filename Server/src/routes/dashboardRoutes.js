import express from "express";

import {
  dashboardSummary,
  dashboardCashFlow,
  dashboardRecentTransactions,
} from "../controllers/dashboardController.js";

import { authMiddleware } from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validateMiddleware.js";

import {
  dashboardSummarySchema,
  cashFlowSchema,
  recentTransactionsSchema,
} from "../validations/dashboardValidation.js";

const dashboard = express.Router();

// Seluruh endpoint wajib menggunakan JWT
dashboard.use(authMiddleware);

// Ringkasan dashboard
dashboard.get(
  "/summary",
  validate(dashboardSummarySchema, "query"),
  dashboardSummary,
);

// Grafik arus kas
dashboard.get(
  "/cash-flow",
  validate(cashFlowSchema, "query"),
  dashboardCashFlow,
);

// Transaksi terbaru
dashboard.get(
  "/recent-transactions",
  validate(recentTransactionsSchema, "query"),
  dashboardRecentTransactions,
);

export default dashboard;
