import { Buffer } from "node:buffer";

process.env.NODE_ENV = "test";
process.env.PORT = "3001";
process.env.TRUST_PROXY = "0";

process.env.JWT_SECRET = Buffer.alloc(64, 7).toString("base64");
process.env.JWT_ACCESS_TOKEN_TTL = "30m";
process.env.JWT_ISSUER = "express-hw03";
process.env.JWT_AUDIENCE = "express-hw03-client";

process.env.COOKIE_SECURE = "false";
process.env.COOKIE_SAME_SITE = "lax";

process.env.AUTH_LOGIN_WINDOW_MS = "900000";
process.env.AUTH_LOGIN_MAX_ATTEMPTS = "10";
