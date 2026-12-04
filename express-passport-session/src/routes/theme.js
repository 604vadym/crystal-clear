import express from "express";
import {
    getThemeHandler,
    getThemeDarkHandler,
    getThemeLightHandler,
} from "../controllers/theme.js";
import { requireSameOrigin } from "../middleware/csrf-protection.js";

const router = express.Router();

router.get("/", getThemeHandler);

router.post("/dark", requireSameOrigin, getThemeDarkHandler);
router.post("/light", requireSameOrigin, getThemeLightHandler);

export default router;