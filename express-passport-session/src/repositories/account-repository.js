import { randomUUID } from "node:crypto";

export class AccountRepository {
    #accounts = new Map();
    #accountsByEmail = new Map();
    #accountsByUsername = new Map();
    #accountsByGoogleId = new Map();

    create({ email, username, passwordHash } = {}) {
        if (
            typeof email !== "string" ||
            email.length === 0 ||
            typeof username !== "string" ||
            username.length === 0 ||
            typeof passwordHash !== "string" ||
            passwordHash.length === 0
        ) {
            throw new TypeError("Invalid account data.");
        }

        const emailKey = email.toLowerCase();
        const usernameKey = username.toLowerCase();

        if (
            this.#accountsByEmail.has(emailKey) ||
            this.#accountsByUsername.has(usernameKey)
        ) {
            return null;
        }

        return this.#storeAccount({
            email,
            username,
            passwordHash,
            googleId: null,
        });
    }

    createGoogleAccount({ email, googleId } = {}) {
        if (
            typeof email !== "string" ||
            email.length === 0 ||
            typeof googleId !== "string" ||
            googleId.length === 0
        ) {
            throw new TypeError("Invalid Google account data.");
        }

        const emailKey = email.toLowerCase();

        if (
            this.#accountsByEmail.has(emailKey) ||
            this.#accountsByGoogleId.has(googleId)
        ) {
            return null;
        }

        const username = this.#generateUsername(email);

        return this.#storeAccount({
            email,
            username,
            passwordHash: null,
            googleId,
        });
    }

    findByEmail(email) {
        if (typeof email !== "string") {
            return null;
        }

        const accountId = this.#accountsByEmail.get(email.toLowerCase());

        if (!accountId) {
            return null;
        }

        const account = this.#accounts.get(accountId);

        return account ? Object.freeze({ ...account }) : null;
    }

    findByGoogleId(googleId) {
        if (typeof googleId !== "string") {
            return null;
        }

        const accountId = this.#accountsByGoogleId.get(googleId);

        if (!accountId) {
            return null;
        }

        const account = this.#accounts.get(accountId);

        return account ? this.#toPublicAccount(account) : null;
    }

    linkGoogleAccount(id, googleId) {
        if (
            typeof id !== "string" ||
            typeof googleId !== "string" ||
            googleId.length === 0
        ) {
            throw new TypeError("Invalid Google account link data.");
        }

        const account = this.#accounts.get(id);

        if (!account) {
            return false;
        }

        if (
            account.googleId === googleId ||
            (account.googleId === null &&
                !this.#accountsByGoogleId.has(googleId))
        ) {
            if (account.googleId === googleId) {
                return true;
            }

            account.googleId = googleId;
            this.#accountsByGoogleId.set(googleId, id);

            return true;
        }

        return false;
    }

    findById(id) {
        if (typeof id !== "string") {
            return null;
        }

        const account = this.#accounts.get(id);

        return account ? this.#toPublicAccount(account) : null;
    }

    findSessionIdentity(id) {
        if (typeof id !== "string") {
            return null;
        }

        const account = this.#accounts.get(id);

        if (!account) {
            return null;
        }

        return Object.freeze({
            id: account.id,
            sessionVersion: account.sessionVersion,
        });
    }

    updatePasswordHash(id, passwordHash) {
        if (
            typeof id !== "string" ||
            typeof passwordHash !== "string" ||
            passwordHash.length === 0
        ) {
            throw new TypeError("Invalid password update data.");
        }

        const account = this.#accounts.get(id);

        if (!account) {
            return false;
        }

        account.passwordHash = passwordHash;
        account.sessionVersion++;

        return true;
    }

    delete(id) {
        if (typeof id !== "string") {
            return false;
        }

        const account = this.#accounts.get(id);

        if (!account) {
            return false;
        }

        this.#accounts.delete(id);
        this.#accountsByEmail.delete(account.email.toLowerCase());
        this.#accountsByUsername.delete(account.username.toLowerCase());

        if (account.googleId) {
            this.#accountsByGoogleId.delete(account.googleId);
        }

        return true;
    }

    clear() {
        this.#accounts.clear();
        this.#accountsByEmail.clear();
        this.#accountsByUsername.clear();
        this.#accountsByGoogleId.clear();
    }

    #storeAccount({ email, username, passwordHash, googleId }) {
        const account = {
            id: randomUUID(),
            email,
            username,
            passwordHash,
            googleId,
            sessionVersion: 0,
            createdAt: new Date().toISOString(),
        };

        this.#accounts.set(account.id, account);
        this.#accountsByEmail.set(email.toLowerCase(), account.id);
        this.#accountsByUsername.set(username.toLowerCase(), account.id);

        if (googleId) {
            this.#accountsByGoogleId.set(googleId, account.id);
        }

        return this.#toPublicAccount(account);
    }

    #generateUsername(email) {
        const baseUsername = email
            .split("@")[0]
            .replace(/[^a-zA-Z0-9_.-]/g, "")
            .slice(0, 30)
            .padEnd(3, "_");

        let username = baseUsername;
        let suffix = 1;

        while (this.#accountsByUsername.has(username.toLowerCase())) {
            const suffixText = `_${suffix++}`;
            username =
                baseUsername.slice(0, 30 - suffixText.length) + suffixText;
        }

        return username;
    }

    #toPublicAccount(account) {
        return Object.freeze({
            id: account.id,
            email: account.email,
            username: account.username,
            createdAt: account.createdAt,
        });
    }
}

export const accountRepository = new AccountRepository();
