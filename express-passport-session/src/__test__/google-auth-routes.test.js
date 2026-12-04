import { describe, expect, it } from "vitest";
import request from "supertest";

import { app } from "../app.js";
import { config } from "../config/env.js";

describe("Google authentication routes", () => {
    it("keeps Google authentication disabled in the test environment", () => {
        expect(config.google.enabled).toBe(false);
    });

    it("returns 404 when Google authentication is disabled", async () => {
        const response = await request(app).get("/auth/google");

        expect(response.status).toBe(404);
    });

    it("returns 404 for the Google callback when authentication is disabled", async () => {
        const response = await request(app).get("/auth/google/callback");

        expect(response.status).toBe(404);
    });

    it("does not render the Google authentication link when disabled", async () => {
        const response = await request(app).get("/login");

        expect(response.status).toBe(200);
        expect(response.text).not.toContain('href="/auth/google"');
    });
});
