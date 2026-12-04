import express from "express";

import rootRouter from "./root.js";
import usersRouter from "./users.js";
import usersAPIRouter from "./users-api.js";
import articlesRouter from "./articles.js";
import articlesAPIRouter from "./articles-api.js";
import themeRouter from "./theme.js";
import loginRouter from "./login.js";
import registerRouter from "./register.js";
import logoutRouter from "./logout.js";
import protectedRouter from "./protected.js";
import passwordResetRouter from "./password-reset.js";
import googleAuthRouter from "./google-auth.js";

const router = express.Router();

router.use("/users", usersRouter);
router.use("/api/users", usersAPIRouter);

router.use("/articles", articlesRouter);
router.use("/api/articles", articlesAPIRouter);

router.use("/theme", themeRouter);

router.use("/login", loginRouter);
router.use("/register", registerRouter);
router.use("/logout", logoutRouter);
router.use("/auth/google", googleAuthRouter);

router.use("/", passwordResetRouter);

router.use("/protected", protectedRouter);

router.use("/", rootRouter);

export default router;
