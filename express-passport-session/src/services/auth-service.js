import { randomBytes } from "node:crypto";

import { accountRepository } from "../repositories/account-repository.js";
import { passwordResetService } from "./password-reset-service.js";

import { hashPassword, verifyPassword } from "./password-service.js";

import {
    validateEmail,
    validateLoginCredentials,
    validateRegistrationCredentials,
    validatePassword,
} from "../utils/validation.js";

import { HttpError } from "../utils/http-error.js";

let dummyPasswordHashPromise;

function getDummyPasswordHash() {
    if (!dummyPasswordHashPromise) {
        const dummyPassword = randomBytes(32).toString("hex");

        dummyPasswordHashPromise = hashPassword(dummyPassword);
    }

    return dummyPasswordHashPromise;
}

export class AuthService {
    #repository;
    #passwordResetService;

    constructor(
        repository = accountRepository,
        resetService = passwordResetService,
    ) {
        this.#repository = repository;
        this.#passwordResetService = resetService;
    }

    async register(body) {
        const { email, username, password } =
            validateRegistrationCredentials(body);

        if (this.#repository.findByEmail(email)) {
            throw new HttpError(409, "Email is already registered.");
        }

        const passwordHash = await hashPassword(password);

        const account = this.#repository.create({
            email,
            username,
            passwordHash,
        });

        if (!account) {
            throw new HttpError(
                409,
                "Email or username is already registered.",
            );
        }

        return account;
    }

    async login(body) {
        const { email, password } = validateLoginCredentials(body);

        const storedAccount = this.#repository.findByEmail(email);

        if (!storedAccount || !storedAccount.passwordHash) {
            const dummyHash = await getDummyPasswordHash();

            await verifyPassword(password, dummyHash);

            throw new HttpError(401, "Invalid email or password.");
        }

        const passwordIsValid = await verifyPassword(
            password,
            storedAccount.passwordHash,
        );

        if (!passwordIsValid) {
            throw new HttpError(401, "Invalid email or password.");
        }

        const account = this.#repository.findById(storedAccount.id);

        if (!account) {
            throw new HttpError(401, "Invalid email or password.");
        }

        return account;
    }

    loginWithGoogle({ googleId, email, emailVerified } = {}) {
        if (
            typeof googleId !== "string" ||
            googleId.length === 0 ||
            typeof email !== "string" ||
            email.length === 0 ||
            emailVerified !== true
        ) {
            throw new HttpError(401, "Google account verification failed.");
        }

        const normalizedEmail = validateEmail(email);

        const googleAccount = this.#repository.findByGoogleId(googleId);

        if (googleAccount) {
            return googleAccount;
        }

        const existingAccount = this.#repository.findByEmail(normalizedEmail);

        if (existingAccount) {
            const linked = this.#repository.linkGoogleAccount(
                existingAccount.id,
                googleId,
            );

            if (!linked) {
                throw new HttpError(
                    409,
                    "Google account cannot be linked to this account.",
                );
            }

            const account = this.#repository.findById(existingAccount.id);

            if (!account) {
                throw new HttpError(401, "Google authentication failed.");
            }

            return account;
        }

        const account = this.#repository.createGoogleAccount({
            email: normalizedEmail,
            googleId,
        });

        if (!account) {
            throw new HttpError(409, "Google account could not be created.");
        }

        return account;
    }

    createPasswordReset(email) {
        const normalizedEmail = validateEmail(email);
        const account = this.#repository.findByEmail(normalizedEmail);

        if (!account) {
            return null;
        }

        const tokenData = this.#passwordResetService.createToken(account.id);

        return Object.freeze({
            email: account.email,
            ...tokenData,
        });
    }

    async resetPassword(token, password) {
        const resetToken = this.#passwordResetService.verifyToken(token);

        if (!resetToken || !this.#repository.findById(resetToken.accountId)) {
            throw new HttpError(400, "Invalid or expired password reset link.");
        }

        const newPassword = validatePassword(password, {
            registration: true,
        });

        const newPasswordHash = await hashPassword(newPassword);

        const consumedToken = this.#passwordResetService.consumeToken(token);

        if (!consumedToken) {
            throw new HttpError(400, "Invalid or expired password reset link.");
        }

        const updated = this.#repository.updatePasswordHash(
            consumedToken.accountId,
            newPasswordHash,
        );

        if (!updated) {
            throw new HttpError(400, "Invalid or expired password reset link.");
        }

        return true;
    }

    verifyPasswordResetToken(token) {
        const resetToken = this.#passwordResetService.verifyToken(token);

        if (!resetToken) {
            return false;
        }

        return Boolean(this.#repository.findById(resetToken.accountId));
    }

    findAccountById(id) {
        return this.#repository.findById(id);
    }

    findSessionIdentity(id) {
        return this.#repository.findSessionIdentity(id);
    }
}

export const authService = new AuthService();
