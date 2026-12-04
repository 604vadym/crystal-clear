import passport from "passport";

import { config } from "../config/env.js";

function ensureGoogleAuthEnabled(req, res) {
    if (config.google.enabled) {
        return true;
    }

    res.sendStatus(404);
    return false;
}

export function getGoogleAuthHandler(req, res, next) {
    if (!ensureGoogleAuthEnabled(req, res)) {
        return;
    }

    return passport.authenticate("google", {
        scope: ["profile", "email"],
    })(req, res, next);
}

export function getGoogleCallbackHandler(req, res, next) {
    if (!ensureGoogleAuthEnabled(req, res)) {
        return;
    }

    return passport.authenticate("google", (error, account) => {
        if (error) {
            return next(error);
        }

        if (!account) {
            return res.redirect(303, "/login?error=google");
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
