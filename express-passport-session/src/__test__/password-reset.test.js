import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import request from "supertest";

vi.mock("../services/mail-service.js", () => ({
    sendMail: vi.fn(),
}));

import { app } from "../app.js";
import { authService } from "../services/auth-service.js";
import { sendMail } from "../services/mail-service.js";

const TEST_HOST = "example.test";
const TEST_ORIGIN = `http://${TEST_HOST}`;

const TEST_EMAIL = "password-reset@example.test";
const TEST_PASSWORD = "TestPassword123!";
const NEW_PASSWORD = "NewTestPassword456!";

const GENERIC_RESPONSE =
    "If an account with that email exists, a password reset link has been sent.";

let account;

function createFormRequest(agent, path) {
    return agent
        .post(path)
        .set("Host", TEST_HOST)
        .set("Origin", TEST_ORIGIN)
        .set("Accept", "application/json")
        .type("form");
}

function extractResetToken() {
    expect(sendMail).toHaveBeenCalledTimes(1);

    const [{ text }] = sendMail.mock.calls[0];

    const match = text.match(
        /http:\/\/localhost:3000\/reset-password\?token=([a-f0-9]{64})/,
    );

    expect(match).not.toBeNull();

    return match[1];
}

async function requestPasswordReset(email = TEST_EMAIL) {
    return createFormRequest(request(app), "/forgot-password").send({
        email,
    });
}

beforeAll(async () => {
    account = await authService.register({
        email: TEST_EMAIL,
        username: "password_reset_test",
        password: TEST_PASSWORD,
    });
});

beforeEach(() => {
    vi.clearAllMocks();
});

describe("Password reset pages", () => {
    it("renders the forgot password page", async () => {
        const response = await request(app).get("/forgot-password");

        expect(response.status).toBe(200);
        expect(response.text).toContain('action="/forgot-password"');
        expect(response.text).toContain('name="email"');
    });

    it("renders the reset password page for a valid token", async () => {
        await requestPasswordReset();

        const token = extractResetToken();

        const response = await request(app).get(
            `/reset-password?token=${token}`,
        );

        expect(response.status).toBe(200);
        expect(response.text).toContain('action="/reset-password"');
        expect(response.text).toContain('name="token"');
        expect(response.text).toContain('name="password"');
        expect(response.headers["cache-control"]).toContain("no-store");
        expect(response.headers["referrer-policy"]).toBe("no-referrer");
    });

    it("rejects an invalid reset token", async () => {
        const response = await request(app)
            .get("/reset-password?token=invalid")
            .set("Accept", "application/json");

        expect(response.status).toBe(400);
        expect(response.body.error.message).toBe(
            "Invalid or expired password reset link.",
        );
    });
});

describe("Password reset requests", () => {
    it("returns the same response for existing and nonexistent emails", async () => {
        const existingResponse = await requestPasswordReset(TEST_EMAIL);

        expect(existingResponse.status).toBe(200);
        expect(existingResponse.text).toContain(GENERIC_RESPONSE);
        expect(sendMail).toHaveBeenCalledTimes(1);

        vi.clearAllMocks();

        const unknownResponse = await requestPasswordReset(
            "unknown-reset@example.test",
        );

        expect(unknownResponse.status).toBe(200);
        expect(unknownResponse.text).toContain(GENERIC_RESPONSE);
        expect(sendMail).not.toHaveBeenCalled();
    });

    it("sends a reset email with a valid one-time token", async () => {
        const response = await requestPasswordReset();

        expect(response.status).toBe(200);
        expect(sendMail).toHaveBeenCalledTimes(1);

        const [mail] = sendMail.mock.calls[0];

        expect(mail.to).toBe(account.email);
        expect(mail.subject).toBe("Password reset");
        expect(mail.text).toContain("/reset-password?token=");
        expect(mail.html).toContain("Reset your password");

        const token = extractResetToken();

        expect(authService.verifyPasswordResetToken(token)).toBe(true);
    });

    it("keeps the public response generic when email delivery fails", async () => {
        sendMail.mockRejectedValueOnce(
            Object.assign(new Error("SMTP connection failed"), {
                code: "ECONNECTION",
            }),
        );

        const response = await requestPasswordReset();

        expect(response.status).toBe(200);
        expect(response.text).toContain(GENERIC_RESPONSE);
    });
});

describe("Password reset process", () => {
    it("rejects an invalid token when submitting a new password", async () => {
        const response = await createFormRequest(
            request(app),
            "/reset-password",
        ).send({
            token: "invalid",
            password: NEW_PASSWORD,
        });

        expect(response.status).toBe(400);
        expect(response.body.error.message).toBe(
            "Invalid or expired password reset link.",
        );
    });

    it("resets the password, invalidates the token and revokes existing sessions", async () => {
        const oldSession = request.agent(app);

        const loginResponse = await createFormRequest(
            oldSession,
            "/login",
        ).send({
            email: TEST_EMAIL,
            password: TEST_PASSWORD,
        });

        expect(loginResponse.status).toBe(303);

        const protectedResponse = await oldSession.get("/protected");

        expect(protectedResponse.status).toBe(200);

        await requestPasswordReset();

        const token = extractResetToken();

        const resetResponse = await createFormRequest(
            request(app),
            "/reset-password",
        ).send({
            token,
            password: NEW_PASSWORD,
        });

        expect(resetResponse.status).toBe(303);
        expect(resetResponse.headers.location).toBe("/login");

        expect(authService.verifyPasswordResetToken(token)).toBe(false);

        const oldSessionResponse = await oldSession.get("/protected");

        expect(oldSessionResponse.status).toBe(401);

        const newSession = request.agent(app);

        const newLoginResponse = await createFormRequest(
            newSession,
            "/login",
        ).send({
            email: TEST_EMAIL,
            password: NEW_PASSWORD,
        });

        expect(newLoginResponse.status).toBe(303);
        expect(newLoginResponse.headers.location).toBe("/protected");

        const newProtectedResponse = await newSession.get("/protected");

        expect(newProtectedResponse.status).toBe(200);

        const oldPasswordResponse = await createFormRequest(
            request.agent(app),
            "/login",
        ).send({
            email: TEST_EMAIL,
            password: TEST_PASSWORD,
        });

        expect(oldPasswordResponse.status).toBe(401);
        expect(oldPasswordResponse.body.error.message).toBe(
            "Invalid email or password.",
        );

        const reusedTokenResponse = await createFormRequest(
            request(app),
            "/reset-password",
        ).send({
            token,
            password: "AnotherPassword789!",
        });

        expect(reusedTokenResponse.status).toBe(400);
        expect(reusedTokenResponse.body.error.message).toBe(
            "Invalid or expired password reset link.",
        );
    });
});

describe("Password reset CSRF protection", () => {
    it("rejects requests without an Origin header", async () => {
        const response = await request(app)
            .post("/forgot-password")
            .set("Host", TEST_HOST)
            .set("Accept", "application/json")
            .type("form")
            .send({
                email: TEST_EMAIL,
            });

        expect(response.status).toBe(403);
        expect(response.body.error.message).toBe("Origin header is required.");
    });

    it("rejects requests from a different origin", async () => {
        const response = await request(app)
            .post("/reset-password")
            .set("Host", TEST_HOST)
            .set("Origin", "http://evil.example")
            .set("Accept", "application/json")
            .type("form")
            .send({
                token: "invalid",
                password: NEW_PASSWORD,
            });

        expect(response.status).toBe(403);
        expect(response.body.error.message).toBe(
            "Cross-origin request rejected.",
        );
    });
});
