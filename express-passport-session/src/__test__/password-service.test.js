import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "../services/password-service.js";

describe("Password service", () => {
    it("generates a salted scrypt hash", async () => {
        const hash = await hashPassword("TestPassword123!");

        expect(hash).toMatch(
            /^scrypt\$32768\$8\$1\$[a-f0-9]{32}\$[a-f0-9]{128}$/,
        );
    });

    it("generates different hashes for the same password", async () => {
        const firstHash = await hashPassword("TestPassword123!");
        const secondHash = await hashPassword("TestPassword123!");

        expect(firstHash).not.toBe(secondHash);
    });

    it("verifies the correct password and rejects an incorrect one", async () => {
        const hash = await hashPassword("TestPassword123!");

        await expect(verifyPassword("TestPassword123!", hash)).resolves.toBe(
            true,
        );

        await expect(verifyPassword("WrongPassword123!", hash)).resolves.toBe(
            false,
        );
    });

    it("rejects malformed or unsupported password hashes", async () => {
        await expect(
            verifyPassword("TestPassword123!", "invalid-hash"),
        ).resolves.toBe(false);

        await expect(verifyPassword("TestPassword123!", null)).resolves.toBe(
            false,
        );

        await expect(
            verifyPassword(
                "TestPassword123!",
                "scrypt$16384$8$1$0123456789abcdef0123456789abcdef$" +
                    "a".repeat(128),
            ),
        ).resolves.toBe(false);
    });
});
