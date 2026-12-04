import { beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { config } from "../config/env.js";

import { app } from "../app.js";
import { authService } from "../services/auth-service.js";
import { SESSION_COOKIE_NAME } from "../config/security.js";

const TEST_HOST = "example.test";
const TEST_ORIGIN = `http://${TEST_HOST}`;

const TEST_EMAIL = "passport-login@example.test";
const TEST_PASSWORD = "TestPassword123!";

let account;

function createFormRequest(agent, path) {
    return agent
        .post(path)
        .set("Host", TEST_HOST)
        .set("Origin", TEST_ORIGIN)
        .set("Accept", "application/json")
        .type("form");
}

function expectSessionCookie(response) {
    const cookies = response.headers["set-cookie"] ?? [];

    const sessionCookie = cookies.find((cookie) =>
        cookie.startsWith(`${SESSION_COOKIE_NAME}=`),
    );

    expect(sessionCookie).toBeDefined();
    expect(sessionCookie).toMatch(/HttpOnly/i);
    expect(sessionCookie).toMatch(/SameSite=Lax/i);
    expect(sessionCookie).toMatch(/Path=\//i);

    const expiresMatch = sessionCookie.match(/Expires=([^;]+)/i);

    expect(expiresMatch).not.toBeNull();

    const expiresAt = new Date(expiresMatch[1]).getTime();
    const expectedExpiresAt = Date.now() + config.session.maxAgeMs;

    expect(expiresAt).toBeGreaterThan(Date.now());
    expect(Math.abs(expiresAt - expectedExpiresAt)).toBeLessThan(5000);

    return sessionCookie;
}

beforeAll(async () => {
    account = await authService.register({
        email: TEST_EMAIL,
        username: "passport_login_test",
        password: TEST_PASSWORD,
    });
});

describe("Passport session authentication", () => {
    it("rejects access without an authenticated session", async () => {
        const response = await request(app)
            .get("/protected")
            .set("Accept", "application/json");

        expect(response.status).toBe(401);
        expect(response.body.error.statusCode).toBe(401);
        expect(response.body.error.message).toBe("Authentication is required.");
    });

    it("authenticates a user and grants access to protected routes", async () => {
        const agent = request.agent(app);

        const loginResponse = await createFormRequest(agent, "/login").send({
            email: account.email,
            password: TEST_PASSWORD,
        });

        expect(loginResponse.status).toBe(303);
        expect(loginResponse.headers.location).toBe("/protected");

        expectSessionCookie(loginResponse);

        const protectedResponse = await agent.get("/protected");

        expect(protectedResponse.status).toBe(200);
        expect(protectedResponse.text).toContain(account.username);
    });

    it("authenticates an email regardless of letter case", async () => {
        const agent = request.agent(app);

        const response = await createFormRequest(agent, "/login").send({
            email: account.email.toUpperCase(),
            password: TEST_PASSWORD,
        });

        expect(response.status).toBe(303);
        expect(response.headers.location).toBe("/protected");
    });

    it("rejects an incorrect password", async () => {
        const agent = request.agent(app);

        const response = await createFormRequest(agent, "/login").send({
            email: account.email,
            password: "IncorrectPassword123!",
        });

        expect(response.status).toBe(401);
        expect(response.body.error.message).toBe("Invalid email or password.");
    });

    it("rejects a nonexistent email", async () => {
        const agent = request.agent(app);

        const response = await createFormRequest(agent, "/login").send({
            email: "unknown@example.test",
            password: TEST_PASSWORD,
        });

        expect(response.status).toBe(401);
        expect(response.body.error.message).toBe("Invalid email or password.");
    });

    it("registers a user and automatically authenticates the new account", async () => {
        const agent = request.agent(app);

        const response = await createFormRequest(agent, "/register").send({
            email: "passport-register@example.test",
            username: "passport_register_test",
            password: TEST_PASSWORD,
        });

        expect(response.status).toBe(303);
        expect(response.headers.location).toBe("/protected");

        expectSessionCookie(response);

        const protectedResponse = await agent.get("/protected");

        expect(protectedResponse.status).toBe(200);
        expect(protectedResponse.text).toContain("passport_register_test");
    });

    it("destroys the session and denies access after logout", async () => {
        const agent = request.agent(app);

        const loginResponse = await createFormRequest(agent, "/login").send({
            email: account.email,
            password: TEST_PASSWORD,
        });

        expect(loginResponse.status).toBe(303);

        const protectedResponse = await agent.get("/protected");

        expect(protectedResponse.status).toBe(200);

        const logoutResponse = await agent
            .post("/logout")
            .set("Host", TEST_HOST)
            .set("Origin", TEST_ORIGIN)
            .set("Accept", "application/json");

        expect(logoutResponse.status).toBe(303);
        expect(logoutResponse.headers.location).toBe("/");

        const responseAfterLogout = await agent
            .get("/protected")
            .set("Accept", "application/json");

        expect(responseAfterLogout.status).toBe(401);
    });

    it("rejects a session cookie with an invalid signature", async () => {
        const response = await request(app)
            .get("/protected")
            .set("Cookie", `${SESSION_COOKIE_NAME}=s%3Ainvalid.invalid`)
            .set("Accept", "application/json");

        expect(response.status).toBe(401);
    });
});

describe("CSRF protection", () => {
    it("rejects requests from a different origin", async () => {
        const response = await request(app)
            .post("/login")
            .set("Host", TEST_HOST)
            .set("Origin", "http://evil.example")
            .set("Accept", "application/json")
            .type("form")
            .send({
                email: account.email,
                password: TEST_PASSWORD,
            });

        expect(response.status).toBe(403);
        expect(response.body.error.message).toBe(
            "Cross-origin request rejected.",
        );
    });

    it("rejects requests without an Origin header", async () => {
        const response = await request(app)
            .post("/login")
            .set("Host", TEST_HOST)
            .set("Accept", "application/json")
            .type("form")
            .send({
                email: account.email,
                password: TEST_PASSWORD,
            });

        expect(response.status).toBe(403);
        expect(response.body.error.message).toBe("Origin header is required.");
    });

    it("rejects requests marked as cross-site", async () => {
        const response = await request(app)
            .post("/login")
            .set("Host", TEST_HOST)
            .set("Origin", TEST_ORIGIN)
            .set("Sec-Fetch-Site", "cross-site")
            .set("Accept", "application/json")
            .type("form")
            .send({
                email: account.email,
                password: TEST_PASSWORD,
            });

        expect(response.status).toBe(403);
        expect(response.body.error.message).toBe(
            "Cross-site requests are not allowed.",
        );
    });
});
