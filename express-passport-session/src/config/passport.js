import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";

import { authService } from "../services/auth-service.js";

export function configurePassport() {
    passport.use(
        "local",
        new LocalStrategy(
            {
                usernameField: "email",
                passwordField: "password",
            },
            async (email, password, done) => {
                try {
                    const account = await authService.login({
                        email,
                        password,
                    });

                    return done(null, account);
                } catch (error) {
                    if (error.statusCode === 401) {
                        return done(null, false);
                    }

                    return done(error);
                }
            },
        ),
    );

    passport.serializeUser((account, done) => {
        done(null, account.id);
    });

    passport.deserializeUser((accountId, done) => {
        try {
            const account = authService.findAccountById(accountId);

            return done(null, account || false);
        } catch (error) {
            return done(error);
        }
    });
}
