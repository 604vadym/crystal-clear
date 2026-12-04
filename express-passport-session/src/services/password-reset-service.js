import { createHash, randomBytes } from "node:crypto";

import { passwordResetRepository } from "../repositories/password-reset-repository.js";
import { config } from "../config/env.js";

const TOKEN_BYTES = 32;

function hashToken(token) {
    return createHash("sha256").update(token).digest("hex");
}

export class PasswordResetService {
    #repository;

    constructor(repository = passwordResetRepository) {
        this.#repository = repository;
    }

    createToken(accountId) {
        if (typeof accountId !== "string" || accountId.length === 0) {
            throw new TypeError("Account ID must be a non-empty string.");
        }

        const token = randomBytes(TOKEN_BYTES).toString("hex");
        const tokenHash = hashToken(token);
        const expiresAt = Date.now() + config.auth.passwordResetTokenTtlMs;

        this.#repository.create({
            accountId,
            tokenHash,
            expiresAt,
        });

        return Object.freeze({
            token,
            expiresAt,
        });
    }

    verifyToken(token) {
        if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
            return null;
        }

        const tokenHash = hashToken(token);

        return this.#repository.findByTokenHash(tokenHash);
    }

    consumeToken(token) {
        const resetToken = this.verifyToken(token);

        if (!resetToken) {
            return null;
        }

        const tokenHash = hashToken(token);

        if (!this.#repository.deleteByTokenHash(tokenHash)) {
            return null;
        }

        return resetToken;
    }

    invalidateAccountTokens(accountId) {
        return this.#repository.deleteByAccountId(accountId);
    }
}

export const passwordResetService = new PasswordResetService();
