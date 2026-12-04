import express from "express";

import {
  getForgotPasswordHandler,
  postForgotPasswordHandler,
  getResetPasswordHandler,
  postResetPasswordHandler,
} from "../controllers/password-reset.js";

import {
  passwordResetRequestRateLimit,
  passwordResetRateLimit,
} from "../middleware/auth-rate-limit.js";

import { requireSameOrigin } from "../middleware/csrf-protection.js";

const router = express.Router();

router.get("/forgot-password", getForgotPasswordHandler);

router.post(
  "/forgot-password",
  requireSameOrigin,
  passwordResetRequestRateLimit,
  postForgotPasswordHandler,
);

router.get("/reset-password", getResetPasswordHandler);

router.post(
  "/reset-password",
  requireSameOrigin,
  passwordResetRateLimit,
  postResetPasswordHandler,
);

export default router;
