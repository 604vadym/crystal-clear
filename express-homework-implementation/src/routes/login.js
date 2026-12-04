import express from "express";

import {
    getLoginHandler,
    postLoginHandler,
} from "../controllers/login.js";

import { loginRateLimit } from "../middleware/auth-rate-limit.js";
import { requireSameOrigin } from "../middleware/csrf-protection.js";

const router = express.Router();

router.get("/", getLoginHandler);

router.post(
    "/",
    requireSameOrigin,
    loginRateLimit,
    postLoginHandler,
);

export default router;