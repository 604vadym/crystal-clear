import { Buffer } from "node:buffer";

process.env.NODE_ENV = "test";
process.env.PORT = "3001";
process.env.TRUST_PROXY = "0";

process.env.SESSION_SECRET = Buffer.alloc(64, 7).toString("base64");
process.env.SESSION_MAX_AGE_MS = "86400000";

process.env.COOKIE_SECURE = "false";
process.env.COOKIE_SAME_SITE = "lax";

process.env.AUTH_LOGIN_WINDOW_MS = "900000";
process.env.AUTH_LOGIN_MAX_ATTEMPTS = "10";

process.env.SMTP_HOST = "";
process.env.SMTP_USER = "";
process.env.SMTP_PASSWORD = "";
process.env.SMTP_FROM = "";
process.env.SMTP_PORT = "587";
process.env.SMTP_SECURE = "false";

process.env.APP_BASE_URL = "http://localhost:3000";

process.env.PASSWORD_RESET_TOKEN_TTL_MS = "900000";
process.env.PASSWORD_RESET_WINDOW_MS = "900000";
process.env.PASSWORD_RESET_REQUEST_MAX_ATTEMPTS = "100";
process.env.PASSWORD_RESET_MAX_ATTEMPTS = "100";

process.env.GOOGLE_CLIENT_ID = "";
process.env.GOOGLE_CLIENT_SECRET = "";
