import { Buffer } from "node:buffer";
import { beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";

import { app } from "../app.js";
import { config } from "../config/env.js";
import { authService } from "../services/auth-service.js";
import { JWT_COOKIE_NAME } from "../config/security.js";

let account;
let validToken;

function createTestToken({
    secret = config.jwt.secret,
    issuer = config.jwt.issuer,
    audience = config.jwt.audience,
    expiresIn = "1h",
} = {}) {
    return jwt.sign(
        {
            username: account.username,
        },
        secret,
        {
            algorithm: config.jwt.algorithm,
            expiresIn,
            issuer,
            audience,
            subject: account.id,
        },
    );
}

function expectAuthenticationCookieCleared(response) {
    const cookies = response.headers["set-cookie"] ?? [];

    expect(cookies).toEqual(
        expect.arrayContaining([
            expect.stringMatching(
                new RegExp(`^${JWT_COOKIE_NAME}=;`),
            ),
        ]),
    );
}

beforeAll(async () => {
    const result = await authService.register({
        username: "jwt_integration_test",
        password: "TestPassword123!",
    });

    account = result.account;
    validToken = result.token;
});

describe("JWT authentication", () => {
    it("rejects access without an authentication cookie", async () => {
        const response = await request(app)
            .get("/protected");

        expect(response.status).toBe(401);
    });

    it("allows access with a valid JWT", async () => {
        const response = await request(app)
            .get("/protected")
            .set(
                "Cookie",
                `${JWT_COOKIE_NAME}=${validToken}`,
            );

        expect(response.status).toBe(200);
        expect(response.text).toContain(account.username);
    });

    it("rejects a malformed JWT and clears the cookie", async () => {
        const response = await request(app)
            .get("/protected")
            .set(
                "Cookie",
                `${JWT_COOKIE_NAME}=not-a-valid-jwt`,
            );

        expect(response.status).toBe(401);
        expectAuthenticationCookieCleared(response);
    });

    it("rejects an expired JWT and clears the cookie", async () => {
        const expiredToken = createTestToken({
            expiresIn: -1,
        });

        const response = await request(app)
            .get("/protected")
            .set(
                "Cookie",
                `${JWT_COOKIE_NAME}=${expiredToken}`,
            );

        expect(response.status).toBe(401);
        expectAuthenticationCookieCleared(response);
    });

    it("rejects a JWT with an invalid signature", async () => {
        const invalidSignatureToken = createTestToken({
            secret: Buffer.alloc(64, 8).toString("base64"),
        });

        const response = await request(app)
            .get("/protected")
            .set(
                "Cookie",
                `${JWT_COOKIE_NAME}=${invalidSignatureToken}`,
            );

        expect(response.status).toBe(401);
        expectAuthenticationCookieCleared(response);
    });

    it("rejects a JWT with an incorrect issuer", async () => {
        const invalidIssuerToken = createTestToken({
            issuer: "unexpected-issuer",
        });

        const response = await request(app)
            .get("/protected")
            .set(
                "Cookie",
                `${JWT_COOKIE_NAME}=${invalidIssuerToken}`,
            );

        expect(response.status).toBe(401);
        expectAuthenticationCookieCleared(response);
    });

    it("rejects a JWT with an incorrect audience", async () => {
        const invalidAudienceToken = createTestToken({
            audience: "unexpected-audience",
        });

        const response = await request(app)
            .get("/protected")
            .set(
                "Cookie",
                `${JWT_COOKIE_NAME}=${invalidAudienceToken}`,
            );

        expect(response.status).toBe(401);
        expectAuthenticationCookieCleared(response);
    });
});
