
import { HttpError } from "../utils/http-error.js";

const USERNAME_MAX_LENGTH = 100;
const ARTICLE_TITLE_MAX_LENGTH = 200;

function validateUserData(req, res, next) {
    const name = req.body?.name;

    if (typeof name !== "string" || name.trim().length === 0) {
        return next(
            new HttpError(400, "Некоректний запит: ім'я обов'язкове."),
        );
    }

    const normalizedName = name.trim();

    if (normalizedName.length > USERNAME_MAX_LENGTH) {
        return next(
            new HttpError(
                400,
                `Некоректний запит: максимальна довжина імені — ${USERNAME_MAX_LENGTH} символів.`,
            ),
        );
    }

    req.body.name = normalizedName;

    next();
}

function validateArticleData(req, res, next) {
    const title = req.body?.title;

    if (typeof title !== "string" || title.trim().length === 0) {
        return next(
            new HttpError(400, "Некоректний запит: заголовок обов'язковий."),
        );
    }

    const normalizedTitle = title.trim();

    if (normalizedTitle.length > ARTICLE_TITLE_MAX_LENGTH) {
        return next(
            new HttpError(
                400,
                `Некоректний запит: максимальна довжина заголовка — ${ARTICLE_TITLE_MAX_LENGTH} символів.`,
            ),
        );
    }

    req.body.title = normalizedTitle;

    next();
}

export { validateUserData, validateArticleData };
