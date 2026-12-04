
import users from "../model/users.js";
import articles from "../model/articles.js";
import { validateResourceId } from "../utils/validation.js";
import { HttpError } from "../utils/http-error.js";

function checkUserExists(req, res, next) {
    let userId;

    try {
        userId = validateResourceId(req.params.userId);
    } catch (error) {
        return next(error);
    }

    if (!users.isExists(userId)) {
        return next(
            new HttpError(404, "Користувача не знайдено."),
        );
    }

    req.resource = Object.freeze({
        type: "user",
        id: userId,
    });

    next();
}

function checkArticleExists(req, res, next) {
    let articleId;

    try {
        articleId = validateResourceId(req.params.articleId);
    } catch (error) {
        return next(error);
    }

    if (!articles.isExists(articleId)) {
        return next(
            new HttpError(404, "Статтю не знайдено."),
        );
    }

    req.resource = Object.freeze({
        type: "article",
        id: articleId,
    });

    next();
}

export { checkUserExists, checkArticleExists };
