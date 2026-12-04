
import users from "../model/users.js";
import { acceptsHtml } from "../utils/accepts-html.js";

function getUsersHandler(req, res) {
    const usersRes = users.get();

    if (acceptsHtml(req)) {
        return res.render("pug/users", {
            users: usersRes,
            theme: res.locals.theme ?? "light",
            isAuth: Boolean(res.locals.isAuth),
        });
    }

    return res.status(200).json(usersRes);
}

function postUserHandler(req, res) {
    return res.status(201).json(users.post(req.body));
}

function getUserByIdHandler(req, res) {
    const user = users.getItem(req.params.userId);

    if (acceptsHtml(req)) {
        return res.render("pug/user-detail", {
            user,
            theme: res.locals.theme ?? "light",
            isAuth: Boolean(res.locals.isAuth),
        });
    }

    return res.status(200).json(user);
}

function putUserByIdHandler(req, res) {
    const user = users.put(req.params.userId, req.body);
    return res.status(200).json(user);
}

function deleteUserByIdHandler(req, res) {
    users.delete(req.params.userId);
    return res.status(204).send();
}

function getUsersHandlerAPI(req, res) {
    return res.status(200).json(users.get());
}

function getUserByIdHandlerAPI(req, res) {
    const user = users.getItem(req.params.userId);
    return res.status(200).json(user);
}

export {
    getUsersHandler,
    postUserHandler,
    getUserByIdHandler,
    putUserByIdHandler,
    deleteUserByIdHandler,
    getUsersHandlerAPI,
    getUserByIdHandlerAPI,
};