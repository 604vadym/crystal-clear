import { randomUUID } from "node:crypto";

export class AccountRepository {
    #accounts = new Map();
    #accountsByEmail = new Map();
    #accountsByUsername = new Map();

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

        const account = {
            id: randomUUID(),
            email,
            username,
            passwordHash,
            sessionVersion: 0,
            createdAt: new Date().toISOString(),
        };

        this.#accounts.set(account.id, account);
        this.#accountsByEmail.set(emailKey, account.id);
        this.#accountsByUsername.set(usernameKey, account.id);

        return this.#toPublicAccount(account);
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

        return true;
    }

    clear() {
        this.#accounts.clear();
        this.#accountsByEmail.clear();
        this.#accountsByUsername.clear();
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
