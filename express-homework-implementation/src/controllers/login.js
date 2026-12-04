import { authService } from "../services/auth-service.js";
import { jwtCookieOptions, JWT_COOKIE_NAME } from "../config/security.js";
import { asyncHandler } from "../middleware/async-handler.js";

export const getLoginHandler = (req, res) => {
    return res.render("ejs/login.ejs", {
        theme: res.locals.theme ?? "light",
    });
};

export const postLoginHandler = asyncHandler(async (req, res) => {
    const { token } = await authService.login(req.body);

    res.cookie(JWT_COOKIE_NAME, token, jwtCookieOptions);

    return res.redirect(303, "/protected");
});
