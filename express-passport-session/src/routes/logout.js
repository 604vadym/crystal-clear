import express from "express";

import { postLogoutHandler } from "../controllers/logout.js";
import { requireSameOrigin } from "../middleware/csrf-protection.js";

const router = express.Router();

router.post("/", requireSameOrigin, postLogoutHandler);

export default router;