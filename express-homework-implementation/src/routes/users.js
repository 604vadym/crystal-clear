
import express from "express";
import {
    getUsersHandler,
    postUserHandler,
    getUserByIdHandler,
    putUserByIdHandler,
    deleteUserByIdHandler,
} from "../controllers/users.js";
import { demoAuth, strictAuth } from "../middleware/auth.js";
import { validateUserData } from "../middleware/validate.js";
import { checkUserExists } from "../middleware/exist.js";

const router = express.Router();

router
    .route("/")
    .get(getUsersHandler)
    .post(
        demoAuth,
        strictAuth(),
        validateUserData,
        postUserHandler,
    );

router
    .route("/:userId")
    .get(checkUserExists, getUserByIdHandler)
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

router.route("/strict").post(
    demoAuth,
    strictAuth({ required: true }),
    validateUserData,
    postUserHandler,
);

export default router;
