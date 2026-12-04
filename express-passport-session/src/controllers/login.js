import passport from "passport";

import { config } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";

export const getLoginHandler = (req, res) => {
    return res.render("ejs/login.ejs", {
        theme: res.locals.theme ?? "light",
        googleAuthEnabled: config.google.enabled,
        googleAuthError: req.query.error === "google",
    });
};

export function postLoginHandler(req, res, next) {
    passport.authenticate("local", (error, account) => {
        if (error) {
            return next(error);
        }

        if (!account) {
            return next(new HttpError(401, "Invalid email or password."));
        }

        req.logIn(account, (loginError) => {
            if (loginError) {
                return next(loginError);
            }

            req.session.save((saveError) => {
                if (saveError) {
                    return next(saveError);
                }

                return res.redirect(303, "/protected");
            });
        });
    })(req, res, next);
}
