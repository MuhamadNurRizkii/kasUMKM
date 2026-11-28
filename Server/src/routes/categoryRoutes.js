import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategory,
  updateCategory,
} from "../controllers/categoryController.js";
import {
  categoryIdSchema,
  createCategorySchema,
  updateCategorySchema,
} from "../validations/categoryValidation.js";
import validate from "../middlewares/validateMiddleware.js";

export const category = express.Router();

category.use(authMiddleware);

// GET seluruh kategori
category.get("/", getCategories);

// GET detail kategori
category.get("/:id", validate(categoryIdSchema, "params"), getCategory);

// POST kategori
category.post("/", validate(createCategorySchema), createCategory);

// PUT kategori
category.put(
  "/:id",
  validate(categoryIdSchema, "params"),
  validate(updateCategorySchema),
  updateCategory,
);

// DELETE kategori
category.delete("/:id", validate(categoryIdSchema, "params"), deleteCategory);
