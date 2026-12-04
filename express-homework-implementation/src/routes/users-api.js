
import express from "express";
import {
    getUsersHandlerAPI,
    postUserHandler,
    getUserByIdHandlerAPI,
    putUserByIdHandler,
    deleteUserByIdHandler,
} from "../controllers/users.js";
import { demoAuth, strictAuth } from "../middleware/auth.js";
import { validateUserData } from "../middleware/validate.js";
import { checkUserExists } from "../middleware/exist.js";

const router = express.Router();

router
    .route("/")
    .get(getUsersHandlerAPI)
    .post(
        demoAuth,
        strictAuth(),
        validateUserData,
        postUserHandler,
    );

router
    .route("/:userId")
    .get(checkUserExists, getUserByIdHandlerAPI)
    .put(
        demoAuth,
        strictAuth(),
        checkUserExists,
        validateUserData,
        putUserByIdHandler,
    )
    .delete(
        demoAuth,
        strictAuth(),
        checkUserExists,
        deleteUserByIdHandler,
    );

export default router;
