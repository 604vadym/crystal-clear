import { describe, expect, it, beforeEach } from "vitest";

import { AuthService } from "../services/auth-service.js";
import { AccountRepository } from "../repositories/account-repository.js";

describe("Google authentication", () => {
    let repository;
    let authService;

    beforeEach(() => {
        repository = new AccountRepository();

        authService = new AuthService(repository, {
            createToken: () => ({
                token: "test-token",
                expiresAt: Date.now() + 900000,
            }),
            verifyToken: () => null,
            consumeToken: () => null,
        });
    });

    it("creates a Google-only account", () => {
        const account = authService.loginWithGoogle({
            googleId: "google-123",
            email: "google@example.com",
            emailVerified: true,
        });

        expect(account).toMatchObject({
            email: "google@example.com",
            username: "google",
        });

        expect(account).not.toHaveProperty("passwordHash");
        expect(account).not.toHaveProperty("googleId");

        expect(repository.findByGoogleId("google-123")).toEqual(account);
    });

    it("returns an existing account for a linked Google ID", () => {
        const first = authService.loginWithGoogle({
            googleId: "google-123",
            email: "google@example.com",
            emailVerified: true,
        });

        const second = authService.loginWithGoogle({
            googleId: "google-123",
            email: "changed@example.com",
            emailVerified: true,
        });

        expect(second).toEqual(first);
    });

    it("links Google to an existing local account", () => {
        const localAccount = repository.create({
            email: "local@example.com",
            username: "local_user",
            passwordHash: "scrypt$test",
        });

        const account = authService.loginWithGoogle({
            googleId: "google-456",
            email: "LOCAL@example.com",
            emailVerified: true,
        });

        expect(account.id).toBe(localAccount.id);
        expect(repository.findByGoogleId("google-456")).toEqual(account);
    });

    it("rejects an unverified email", () => {
        expect(() =>
            authService.loginWithGoogle({
                googleId: "google-789",
                email: "unverified@example.com",
                emailVerified: false,
            }),
        ).toThrow("Google account verification failed.");
    });

    it("rejects missing Google identity data", () => {
        expect(() =>
            authService.loginWithGoogle({
                email: "google@example.com",
                emailVerified: true,
            }),
        ).toThrow("Google account verification failed.");
    });

    it("rejects invalid email addresses", () => {
        expect(() =>
            authService.loginWithGoogle({
                googleId: "google-123",
                email: "invalid-email",
                emailVerified: true,
            }),
        ).toThrow();
    });

    it("rejects linking a second Google ID to an already linked account", () => {
        const account = repository.create({
            email: "local@example.com",
            username: "local_user",
            passwordHash: "scrypt$test",
        });

        repository.linkGoogleAccount(account.id, "google-existing");

        expect(() =>
            authService.loginWithGoogle({
                googleId: "google-new",
                email: "local@example.com",
                emailVerified: true,
            }),
        ).toThrow("Google account cannot be linked to this account.");

        expect(repository.findByGoogleId("google-existing")).toEqual(account);
        expect(repository.findByGoogleId("google-new")).toBeNull();
    });

    it("rejects local password login for a Google-only account", async () => {
        authService.loginWithGoogle({
            googleId: "google-123",
            email: "google@example.com",
            emailVerified: true,
        });

        await expect(
            authService.login({
                email: "google@example.com",
                password: "SomePassword123!",
            }),
        ).rejects.toMatchObject({
            statusCode: 401,
        });
    });
});
