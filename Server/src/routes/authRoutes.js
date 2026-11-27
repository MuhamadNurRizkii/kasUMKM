import express from "express";

import { register, login, getMe } from "../controllers/authController.js";

import validate from "../middlewares/validateMiddleware.js";

import { registerSchema, loginSchema } from "../validations/authValidation.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const auth = express.Router();

auth.post("/auth/register", validate(registerSchema), register);
auth.post("/auth/login", validate(loginSchema), login);
auth.get("/auth/me", authMiddleware, getMe);

export default auth;
