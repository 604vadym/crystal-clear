import { beforeEach, describe, expect, it, vi } from "vitest";

const { createTransport, sendMail } = vi.hoisted(() => ({
    createTransport: vi.fn(),
    sendMail: vi.fn(),
}));

vi.mock("nodemailer", () => ({
    default: { createTransport },
}));

function configureSmtp() {
    process.env.SMTP_HOST = "smtp.example.test";
    process.env.SMTP_PORT = "587";
    process.env.SMTP_SECURE = "false";
    process.env.SMTP_USER = "test-user";
    process.env.SMTP_PASSWORD = "test-password";
    process.env.SMTP_FROM = "noreply@example.test";
}

describe("Mail service", () => {
    beforeEach(() => {
        vi.resetModules();
        vi.clearAllMocks();

        configureSmtp();

        sendMail.mockResolvedValue({
            messageId: "test-message-id",
        });

        createTransport.mockReturnValue({ sendMail });
    });

    it("rejects sending when SMTP is not configured", async () => {
        process.env.SMTP_HOST = "";
        process.env.SMTP_USER = "";
        process.env.SMTP_PASSWORD = "";
        process.env.SMTP_FROM = "";

        const { sendMail: send } = await import("../services/mail-service.js");

        await expect(
            send({
                to: "user@example.test",
                subject: "Test",
                text: "Test message",
            }),
        ).rejects.toMatchObject({
            code: "MAIL_NOT_CONFIGURED",
        });

        expect(createTransport).not.toHaveBeenCalled();
    });

    it("creates an authenticated SMTP transport and sends an email", async () => {
        const { sendMail: send } = await import("../services/mail-service.js");

        const message = {
            to: "user@example.test",
            subject: "Test subject",
            text: "Test message",
            html: "<p>Test message</p>",
        };

        await expect(send(message)).resolves.toEqual({
            messageId: "test-message-id",
        });

        expect(createTransport).toHaveBeenCalledWith({
            host: "smtp.example.test",
            port: 587,
            secure: false,
            auth: {
                user: "test-user",
                pass: "test-password",
            },
        });

        expect(sendMail).toHaveBeenCalledWith({
            from: "noreply@example.test",
            ...message,
        });
    });

    it("reuses the SMTP transport for subsequent emails", async () => {
        const { sendMail: send } = await import("../services/mail-service.js");

        await send({
            to: "first@example.test",
            subject: "First",
            text: "First message",
        });

        await send({
            to: "second@example.test",
            subject: "Second",
            text: "Second message",
        });

        expect(createTransport).toHaveBeenCalledTimes(1);
        expect(sendMail).toHaveBeenCalledTimes(2);
    });

    it("supports SMTP relays without authentication", async () => {
        process.env.SMTP_USER = "";
        process.env.SMTP_PASSWORD = "";

        const { sendMail: send } = await import("../services/mail-service.js");

        await send({
            to: "user@example.test",
            subject: "Test",
            text: "Test message",
        });

        expect(createTransport).toHaveBeenCalledWith({
            host: "smtp.example.test",
            port: 587,
            secure: false,
        });
    });
});
