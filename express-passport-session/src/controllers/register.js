import { authService } from "../services/auth-service.js";
import { asyncHandler } from "../middleware/async-handler.js";

export const getRegisterHandler = (req, res) => {
    return res.render("ejs/register.ejs", {
        theme: res.locals.theme ?? "light",
    });
};

export const postRegisterHandler = asyncHandler(async (req, res, next) => {
    const account = await authService.register(req.body);

    req.logIn(account, (loginError) => {
        if (loginError) {
            return next(loginError);
        }

        req.session.save((saveError) => {
            if (saveError) {
                return next(saveError);
            }

            return res.redirect(303, "/protected");
        });
    });
});
