import express from "express";
import path from "node:path";
import cookieParser from "cookie-parser";
import ejs from "ejs";
import session from "express-session";
import passport from "passport";

import router from "./routes/index.js";

import { notFoundHandler, errorHandler } from "./middleware/error.js";

import { logRequests } from "./middleware/log.js";
import { optionalAuth } from "./middleware/optional-auth.js";

import { config } from "./config/env.js";

import {
    SESSION_COOKIE_NAME,
    sessionCookieOptions,
} from "./config/security.js";

import { configurePassport } from "./config/passport.js";

configurePassport();

const app = express();

app.disable("x-powered-by");

app.set("trust proxy", config.trustProxy);

app.set("views", path.join(import.meta.dirname, "views"));

app.set("view engine", "pug");

app.engine("ejs", ejs.renderFile);

app.use(logRequests);

app.use(
    express.static(path.join(import.meta.dirname, "public"), {
        index: false,
        dotfiles: "deny",
        fallthrough: true,
        maxAge: config.isProduction ? "1d" : 0,
    }),
);

app.use(
    express.json({
        limit: "16kb",
    }),
);

app.use(
    express.urlencoded({
        extended: true,
        limit: "16kb",
        parameterLimit: 100,
    }),
);

app.use(cookieParser());

app.use(
    session({
        name: SESSION_COOKIE_NAME,
        secret: config.session.secret,
        resave: false,
        saveUninitialized: false,
        rolling: true,
        cookie: sessionCookieOptions,
    }),
);

app.use(passport.initialize());

app.use(passport.session());

app.use(optionalAuth());

app.use(router);

app.use(notFoundHandler);

app.use(errorHandler);

export { app };
