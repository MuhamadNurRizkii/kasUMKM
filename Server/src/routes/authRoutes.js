import express from "express";

import { register, login } from "../controllers/authController.js";

import validate from "../middlewares/validateMiddleware.js";

import { registerSchema, loginSchema } from "../validations/authValidation.js";

const auth = express.Router();

auth.post("/auth/register", validate(registerSchema), register);
auth.post("/auth/login", validate(loginSchema), login);

export default auth;
