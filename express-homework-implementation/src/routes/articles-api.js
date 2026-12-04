
import express from "express";
import {
    getArticlesHandlerAPI,
    postArticleHandler,
    getArticleByIdHandlerAPI,
    putArticleByIdHandler,
    deleteArticleByIdHandler,
} from "../controllers/articles.js";
import { demoAuth } from "../middleware/auth.js";
import { validateArticleData } from "../middleware/validate.js";
import { checkArticleExists } from "../middleware/exist.js";
import { demoArticleAccess } from "../middleware/access.js";

const router = express.Router();

router
    .route("/")
    .get(getArticlesHandlerAPI)
    .post(
        demoAuth,
        demoArticleAccess(),
        validateArticleData,
        postArticleHandler,
    );

router
    .route("/:articleId")
    .get(checkArticleExists, getArticleByIdHandlerAPI)
    .put(
        demoAuth,
        demoArticleAccess(),
        checkArticleExists,
        validateArticleData,
        putArticleByIdHandler,
    )
    .delete(
        demoAuth,
        demoArticleAccess(),
        checkArticleExists,
        deleteArticleByIdHandler,
    );

export default router;
