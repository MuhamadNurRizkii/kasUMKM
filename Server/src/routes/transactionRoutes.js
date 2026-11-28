import express from "express";

import {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "../controllers/transactionController.js";

import { authMiddleware } from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validateMiddleware.js";

import {
  createTransactionSchema,
  updateTransactionSchema,
  transactionIdSchema,
  transactionQuerySchema,
} from "../validations/transactionValidation.js";

const transaction = express.Router();

// Semua endpoint transaksi wajib menggunakan JWT
transaction.use(authMiddleware);

// GET seluruh transaksi + filter + pagination
transaction.get(
  "/",
  validate(transactionQuerySchema, "query"),
  getTransactions,
);

// GET detail transaksi
transaction.get(
  "/:id",
  validate(transactionIdSchema, "params"),
  getTransaction,
);

// POST transaksi
transaction.post("/", validate(createTransactionSchema), createTransaction);

// PUT transaksi
transaction.put(
  "/:id",
  validate(transactionIdSchema, "params"),
  validate(updateTransactionSchema),
  updateTransaction,
);

// DELETE transaksi
transaction.delete(
  "/:id",
  validate(transactionIdSchema, "params"),
  deleteTransaction,
);

export default transaction;
