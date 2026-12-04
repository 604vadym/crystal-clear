import { randomUUID } from "node:crypto";

export class AccountRepository {
    #accounts = new Map();
    #accountsByUsername = new Map();

    create({ username, passwordHash } = {}) {
        if (
            typeof username !== "string" ||
            username.length === 0 ||
            typeof passwordHash !== "string" ||
            passwordHash.length === 0
        ) {
            throw new TypeError("Invalid account data.");
        }

        const usernameKey = username.toLowerCase();

        if (this.#accountsByUsername.has(usernameKey)) {
            return null;
        }

        const account = {
            id: randomUUID(),
            username,
            passwordHash,
            createdAt: new Date().toISOString(),
        };

        this.#accounts.set(account.id, account);
        this.#accountsByUsername.set(usernameKey, account.id);

        return this.#toPublicAccount(account);
    }

    findByUsername(username) {
        if (typeof username !== "string") {
            return null;
        }

        const accountId = this.#accountsByUsername.get(username.toLowerCase());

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

    delete(id) {
        if (typeof id !== "string") {
            return false;
        }

        const account = this.#accounts.get(id);

        if (!account) {
            return false;
        }

        this.#accounts.delete(id);
        this.#accountsByUsername.delete(account.username.toLowerCase());

        return true;
    }

    clear() {
        this.#accounts.clear();
        this.#accountsByUsername.clear();
    }

    #toPublicAccount(account) {
        return Object.freeze({
            id: account.id,
            username: account.username,
            createdAt: account.createdAt,
        });
    }
}

export const accountRepository = new AccountRepository();
