export class PasswordResetRepository {
    #tokens = new Map();

    create({ accountId, tokenHash, expiresAt } = {}) {
        if (
            typeof accountId !== "string" ||
            accountId.length === 0 ||
            typeof tokenHash !== "string" ||
            tokenHash.length === 0 ||
            !Number.isSafeInteger(expiresAt) ||
            expiresAt <= Date.now()
        ) {
            throw new TypeError("Invalid password reset token data.");
        }

        this.deleteByAccountId(accountId);

        const token = Object.freeze({
            accountId,
            tokenHash,
            expiresAt,
        });

        this.#tokens.set(tokenHash, token);

        return token;
    }

    findByTokenHash(tokenHash) {
        if (typeof tokenHash !== "string") {
            return null;
        }

        this.deleteExpired();

        return this.#tokens.get(tokenHash) ?? null;
    }

    deleteByTokenHash(tokenHash) {
        if (typeof tokenHash !== "string") {
            return false;
        }

        return this.#tokens.delete(tokenHash);
    }

    deleteByAccountId(accountId) {
        if (typeof accountId !== "string") {
            return false;
        }

        let deleted = false;

        for (const [tokenHash, token] of this.#tokens) {
            if (token.accountId === accountId) {
                this.#tokens.delete(tokenHash);
                deleted = true;
            }
        }

        return deleted;
    }

    deleteExpired() {
        const now = Date.now();
        let deleted = 0;

        for (const [tokenHash, token] of this.#tokens) {
            if (token.expiresAt <= now) {
                this.#tokens.delete(tokenHash);
                deleted++;
            }
        }

        return deleted;
    }

    clear() {
        this.#tokens.clear();
    }
}

export const passwordResetRepository = new PasswordResetRepository();
