import express from "express";

import { requireAuth } from "../middleware/require-auth.js";
import { getProtectedHandler } from "../controllers/protected.js";

const router = express.Router();

router.get("/", requireAuth, getProtectedHandler);

export default router;
