export function getProtectedHandler(req, res) {
    if (!req.auth?.username) {
        return res.status(401).send("Authentication is required.");
    }

    res.render("ejs/protected.ejs", {
        theme: res.locals.theme ?? "light",
        username: req.auth.username,
    });
}