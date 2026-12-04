import {
    randomBytes,
    scrypt as scryptCallback,
    timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

const SCRYPT_OPTIONS = Object.freeze({
    N: 32768,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
});

const HASH_VERSION = "scrypt";

const HASH_PATTERN =
    /^scrypt\$(\d+)\$(\d+)\$(\d+)\$([a-f0-9]{32})\$([a-f0-9]{128})$/;

export async function hashPassword(password) {
    if (typeof password !== "string") {
        throw new TypeError("Password must be a string.");
    }

    const salt = randomBytes(SALT_LENGTH);

    const derivedKey = await scrypt(password, salt, KEY_LENGTH, SCRYPT_OPTIONS);

    return [
        HASH_VERSION,
        SCRYPT_OPTIONS.N,
        SCRYPT_OPTIONS.r,
        SCRYPT_OPTIONS.p,
        salt.toString("hex"),
        derivedKey.toString("hex"),
    ].join("$");
}

export async function verifyPassword(password, storedHash) {
    if (typeof password !== "string" || typeof storedHash !== "string") {
        return false;
    }

    const match = storedHash.match(HASH_PATTERN);

    if (!match) {
        return false;
    }

    const [, n, r, p, saltHex, hashHex] = match;

    const options = {
        N: Number(n),
        r: Number(r),
        p: Number(p),
        maxmem: SCRYPT_OPTIONS.maxmem,
    };

    if (
        options.N !== SCRYPT_OPTIONS.N ||
        options.r !== SCRYPT_OPTIONS.r ||
        options.p !== SCRYPT_OPTIONS.p
    ) {
        return false;
    }

    const salt = Buffer.from(saltHex, "hex");
    const expectedHash = Buffer.from(hashHex, "hex");

    if (salt.length !== SALT_LENGTH || expectedHash.length !== KEY_LENGTH) {
        return false;
    }

    const actualHash = await scrypt(password, salt, KEY_LENGTH, options);

    return timingSafeEqual(actualHash, expectedHash);
}
