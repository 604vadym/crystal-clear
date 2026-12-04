import express from "express";

import {
    getGoogleAuthHandler,
    getGoogleCallbackHandler,
} from "../controllers/google-auth.js";

const router = express.Router();

router.get("/", getGoogleAuthHandler);
router.get("/callback", getGoogleCallbackHandler);

export default router;
