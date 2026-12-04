import express from "express";
import { getRootHandler } from "../controllers/root.js";

const router = express.Router();

router.route("/").get(getRootHandler);

export default router;
