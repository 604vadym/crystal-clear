import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";

let app;
let config;

const originalGoogleClientId = process.env.GOOGLE_CLIENT_ID;
const originalGoogleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

beforeAll(async () => {
    process.env.GOOGLE_CLIENT_ID = "test-google-client-id";
    process.env.GOOGLE_CLIENT_SECRET = "test-google-client-secret";

    const configModule = await import("../config/env.js");
    const appModule = await import("../app.js");

    config = configModule.config;
    app = appModule.app;
});

afterAll(() => {
    if (originalGoogleClientId === undefined) {
        delete process.env.GOOGLE_CLIENT_ID;
    } else {
        process.env.GOOGLE_CLIENT_ID = originalGoogleClientId;
    }

    if (originalGoogleClientSecret === undefined) {
        delete process.env.GOOGLE_CLIENT_SECRET;
    } else {
        process.env.GOOGLE_CLIENT_SECRET = originalGoogleClientSecret;
    }
});

describe("Enabled Google authentication", () => {
    it("enables Google authentication when both credentials are configured", () => {
        expect(config.google.enabled).toBe(true);
    });

    it("renders the Google authentication link", async () => {
        const response = await request(app).get("/login");

        expect(response.status).toBe(200);
        expect(response.text).toContain('href="/auth/google"');
        expect(response.text).toContain("Увійти через Google");
    });

    it("redirects to Google with the expected OAuth parameters", async () => {
        const response = await request(app).get("/auth/google");

        expect(response.status).toBe(302);
        expect(response.headers.location).toBeDefined();

        const redirectUrl = new URL(response.headers.location);

        expect(redirectUrl.hostname).toBe("accounts.google.com");
        expect(redirectUrl.pathname).toBe("/o/oauth2/v2/auth");

        expect(redirectUrl.searchParams.get("client_id")).toBe(
            "test-google-client-id",
        );

        expect(redirectUrl.searchParams.get("redirect_uri")).toBe(
            config.google.callbackUrl,
        );

        expect(redirectUrl.searchParams.get("response_type")).toBe("code");

        const scopes = redirectUrl.searchParams.get("scope").split(" ");

        expect(scopes).toContain("profile");
        expect(scopes).toContain("email");

        expect(redirectUrl.searchParams.get("state")).toBeTruthy();
    });

    it("redirects to login when the user denies Google authorization", async () => {
        const response = await request(app).get(
            "/auth/google/callback?error=access_denied",
        );

        expect(response.status).toBe(303);
        expect(response.headers.location).toBe("/login?error=google");
    });
});
