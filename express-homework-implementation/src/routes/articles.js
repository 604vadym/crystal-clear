
import express from "express";
import {
    getArticlesHandler,
    postArticleHandler,
    getArticleByIdHandler,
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
    .get(getArticlesHandler)
    .post(
        demoAuth,
        demoArticleAccess(),
        validateArticleData,
        postArticleHandler,
    );

router
    .route("/:articleId")
    .get(checkArticleExists, getArticleByIdHandler)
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

router.route("/strict").post(
    demoAuth,
    demoArticleAccess({ required: true }),
    validateArticleData,
    postArticleHandler,
);

export default router;
