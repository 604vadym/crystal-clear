import { beforeEach, describe, expect, it } from "vitest";

import { AccountRepository } from "../repositories/account-repository.js";

describe("AccountRepository", () => {
    let repository;

    beforeEach(() => {
        repository = new AccountRepository();
    });

    describe("createGoogleAccount", () => {
        it("creates a Google-only account", () => {
            const account = repository.createGoogleAccount({
                email: "john.doe@example.com",
                googleId: "google-123",
            });

            expect(account).toMatchObject({
                email: "john.doe@example.com",
                username: "john.doe",
            });

            expect(account.id).toBeTypeOf("string");
            expect(account.createdAt).toBeTypeOf("string");
            expect(account).not.toHaveProperty("passwordHash");
            expect(account).not.toHaveProperty("googleId");

            expect(repository.findByEmail(account.email)).toMatchObject({
                id: account.id,
                passwordHash: null,
            });

            expect(repository.findByGoogleId("google-123")).toEqual(account);
        });

        it("rejects duplicate email addresses regardless of letter case", () => {
            repository.createGoogleAccount({
                email: "john@example.com",
                googleId: "google-123",
            });

            expect(
                repository.createGoogleAccount({
                    email: "JOHN@example.com",
                    googleId: "google-456",
                }),
            ).toBeNull();
        });

        it("rejects duplicate Google IDs", () => {
            repository.createGoogleAccount({
                email: "john@example.com",
                googleId: "google-123",
            });

            expect(
                repository.createGoogleAccount({
                    email: "jane@example.com",
                    googleId: "google-123",
                }),
            ).toBeNull();
        });

        it("generates a unique username when the email prefix is already taken", () => {
            repository.create({
                email: "john@example.com",
                username: "john",
                passwordHash: "password-hash",
            });

            const account = repository.createGoogleAccount({
                email: "john.doe@example.com",
                googleId: "google-123",
            });

            expect(account.username).toBe("john.doe");
        });

        it("adds a suffix when the generated username is already taken", () => {
            repository.create({
                email: "john@example.com",
                username: "john",
                passwordHash: "password-hash",
            });

            repository.create({
                email: "john.doe@example.com",
                username: "john.doe",
                passwordHash: "password-hash",
            });

            const account = repository.createGoogleAccount({
                email: "john.doe@gmail.com",
                googleId: "google-123",
            });

            expect(account.username).toBe("john.doe_1");
        });

        it("rejects invalid account data", () => {
            expect(() =>
                repository.createGoogleAccount({
                    email: "",
                    googleId: "google-123",
                }),
            ).toThrow(TypeError);

            expect(() =>
                repository.createGoogleAccount({
                    email: "john@example.com",
                    googleId: "",
                }),
            ).toThrow(TypeError);
        });
    });

    describe("Google account linking", () => {
        it("links a Google ID to an existing local account", () => {
            const account = repository.create({
                email: "john@example.com",
                username: "john",
                passwordHash: "password-hash",
            });

            expect(repository.linkGoogleAccount(account.id, "google-123")).toBe(
                true,
            );

            expect(repository.findByGoogleId("google-123")).toEqual(account);
        });

        it("does not link a Google ID already assigned to another account", () => {
            const first = repository.create({
                email: "john@example.com",
                username: "john",
                passwordHash: "password-hash",
            });

            const second = repository.create({
                email: "jane@example.com",
                username: "jane",
                passwordHash: "password-hash",
            });

            repository.linkGoogleAccount(first.id, "google-123");

            expect(repository.linkGoogleAccount(second.id, "google-123")).toBe(
                false,
            );
        });

        it("does not replace an existing Google ID", () => {
            const account = repository.create({
                email: "john@example.com",
                username: "john",
                passwordHash: "password-hash",
            });

            repository.linkGoogleAccount(account.id, "google-123");

            expect(repository.linkGoogleAccount(account.id, "google-456")).toBe(
                false,
            );

            expect(repository.findByGoogleId("google-123")).toEqual(account);
            expect(repository.findByGoogleId("google-456")).toBeNull();
        });

        it("allows linking the same Google ID more than once", () => {
            const account = repository.create({
                email: "john@example.com",
                username: "john",
                passwordHash: "password-hash",
            });

            expect(repository.linkGoogleAccount(account.id, "google-123")).toBe(
                true,
            );

            expect(repository.linkGoogleAccount(account.id, "google-123")).toBe(
                true,
            );
        });

        it("returns false when the account does not exist", () => {
            expect(
                repository.linkGoogleAccount("unknown-id", "google-123"),
            ).toBe(false);
        });
    });

    describe("delete and clear", () => {
        it("removes the Google ID index when deleting an account", () => {
            const account = repository.createGoogleAccount({
                email: "john@example.com",
                googleId: "google-123",
            });

            expect(repository.delete(account.id)).toBe(true);
            expect(repository.findByGoogleId("google-123")).toBeNull();
        });

        it("clears all Google account indexes", () => {
            repository.createGoogleAccount({
                email: "john@example.com",
                googleId: "google-123",
            });

            repository.clear();

            expect(repository.findByGoogleId("google-123")).toBeNull();
            expect(repository.findByEmail("john@example.com")).toBeNull();
        });
    });
});
