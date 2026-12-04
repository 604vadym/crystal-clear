import nodemailer from "nodemailer";

import { config } from "../config/env.js";

let transporter;

function getTransporter() {
    if (!config.mail.host || !config.mail.from) {
        const error = new Error("Email service is not configured.");
        error.code = "MAIL_NOT_CONFIGURED";

        throw error;
    }

    if (!transporter) {
        const options = {
            host: config.mail.host,
            port: config.mail.port,
            secure: config.mail.secure,
        };

        if (config.mail.user && config.mail.password) {
            options.auth = {
                user: config.mail.user,
                pass: config.mail.password,
            };
        }

        transporter = nodemailer.createTransport(options);
    }

    return transporter;
}

export async function sendMail({ to, subject, text, html }) {
    const mailTransporter = getTransporter();

    return mailTransporter.sendMail({
        from: config.mail.from,
        to,
        subject,
        text,
        html,
    });
}
