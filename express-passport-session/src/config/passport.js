import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";

import { config } from "./env.js";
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

    if (config.google.enabled) {
        passport.use(
            "google",
            new GoogleStrategy(
                {
                    clientID: config.google.clientId,
                    clientSecret: config.google.clientSecret,
                    callbackURL: config.google.callbackUrl,
                    scope: ["profile", "email"],
                    state: true,
                },
                async (accessToken, refreshToken, profile, done) => {
                    try {
                        const account = authService.loginWithGoogle({
                            googleId: profile.id,
                            email: profile.emails?.[0]?.value,
                            emailVerified:
                                profile._json?.email_verified === true,
                        });

                        return done(null, account);
                    } catch (error) {
                        return done(error);
                    }
                },
            ),
        );
    }

    passport.serializeUser((account, done) => {
        try {
            const identity = authService.findSessionIdentity(account.id);

            if (!identity) {
                return done(new Error("Account session identity not found."));
            }

            return done(null, identity);
        } catch (error) {
            return done(error);
        }
    });

    passport.deserializeUser((identity, done) => {
        try {
            if (
                !identity ||
                typeof identity !== "object" ||
                typeof identity.id !== "string" ||
                !Number.isSafeInteger(identity.sessionVersion)
            ) {
                return done(null, false);
            }

            const currentIdentity = authService.findSessionIdentity(
                identity.id,
            );

            if (
                !currentIdentity ||
                currentIdentity.sessionVersion !== identity.sessionVersion
            ) {
                return done(null, false);
            }

            const account = authService.findAccountById(identity.id);

            return done(null, account || false);
        } catch (error) {
            return done(error);
        }
    });
}
