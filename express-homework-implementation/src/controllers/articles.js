
import articles from "../model/articles.js";
import { acceptsHtml } from "../utils/accepts-html.js";

function getArticlesHandler(req, res) {
    const articlesRes = articles.get();

    if (acceptsHtml(req)) {
        return res.render("ejs/articles.ejs", {
            articles: articlesRes,
            theme: res.locals.theme ?? "light",
            isAuth: Boolean(res.locals.isAuth),
        });
    }

    return res.status(200).json(articlesRes);
}

function postArticleHandler(req, res) {
    return res.status(201).json(articles.post(req.body));
}

function getArticleByIdHandler(req, res) {
    const article = articles.getItem(req.params.articleId);

    if (acceptsHtml(req)) {
        return res.render("ejs/article-detail.ejs", {
            article,
            theme: res.locals.theme ?? "light",
            isAuth: Boolean(res.locals.isAuth),
        });
    }

    return res.status(200).json(article);
}

function putArticleByIdHandler(req, res) {
    const article = articles.put(req.params.articleId, req.body);
    return res.status(200).json(article);
}

function deleteArticleByIdHandler(req, res) {
    articles.delete(req.params.articleId);
    return res.status(204).send();
}

function getArticlesHandlerAPI(req, res) {
    return res.status(200).json(articles.get());
}

function getArticleByIdHandlerAPI(req, res) {
    const article = articles.getItem(req.params.articleId);
    return res.status(200).json(article);
}

export {
    getArticlesHandler,
    postArticleHandler,
    getArticleByIdHandler,
    putArticleByIdHandler,
    deleteArticleByIdHandler,
    getArticlesHandlerAPI,
    getArticleByIdHandlerAPI,
};