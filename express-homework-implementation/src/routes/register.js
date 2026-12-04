import express from "express";

import {
    getRegisterHandler,
    postRegisterHandler,
} from "../controllers/register.js";

import {
    registrationRateLimit,
} from "../middleware/auth-rate-limit.js";

import {
    requireSameOrigin,
} from "../middleware/csrf-protection.js";

const router = express.Router();

router.get("/", getRegisterHandler);

router.post(
    "/",
    requireSameOrigin,
    registrationRateLimit,
    postRegisterHandler,
);

export default router;