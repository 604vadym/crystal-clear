import { randomBytes } from "node:crypto";
import { accountRepository } from "../repositories/account-repository.js";
import {
    hashPassword,
    verifyPassword,
} from "./password-service.js";
import { createAccessToken } from "./jwt-service.js";
import {
    validateLoginCredentials,
    validateRegistrationCredentials,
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

    constructor(repository = accountRepository) {
        this.#repository = repository;
    }

    async register(body) {
        const { username, password } =
            validateRegistrationCredentials(body);

        if (this.#repository.findByUsername(username)) {
            throw new HttpError(409, "Username is already registered.");
        }

        const passwordHash = await hashPassword(password);

        const account = this.#repository.create({
            username,
            passwordHash,
        });

        if (!account) {
            throw new HttpError(409, "Username is already registered.");
        }

        const token = createAccessToken(account);

        return Object.freeze({
            account,
            token,
        });
    }

    async login(body) {
        const { username, password } =
            validateLoginCredentials(body);

        const storedAccount =
            this.#repository.findByUsername(username);

        if (!storedAccount) {
            const dummyHash = await getDummyPasswordHash();

            await verifyPassword(password, dummyHash);

            throw new HttpError(
                401,
                "Invalid username or password.",
            );
        }

        const passwordIsValid = await verifyPassword(
            password,
            storedAccount.passwordHash,
        );

        if (!passwordIsValid) {
            throw new HttpError(
                401,
                "Invalid username or password.",
            );
        }

        const account = this.#repository.findById(storedAccount.id);

        if (!account) {
            throw new HttpError(
                401,
                "Invalid username or password.",
            );
        }

        const token = createAccessToken(account);

        return Object.freeze({
            account,
            token,
        });
    }

    findAccountById(id) {
        return this.#repository.findById(id);
    }
}

export const authService = new AuthService();