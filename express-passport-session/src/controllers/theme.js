import { themeCookieOptions, THEME_COOKIE_NAME } from "../config/security.js";

import { validateTheme } from "../utils/validation.js";

function getThemeHandler(req, res) {
    const currentTheme = res.locals.theme ?? "light";
    const isAuth = Boolean(res.locals.isAuth);

    return res.status(200).send(`
        <!DOCTYPE html>
        <html lang="uk">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Налаштування теми</title>
            <link rel="icon" href="/favicon.ico">
            <link rel="stylesheet" href="/css/styles.css">
        </head>

        <body class="${currentTheme}">
            <main class="container">
                <div class="card">
                    <div class="card-header">
                        <h1>🎨 Налаштування теми</h1>
                    </div>

                    <div class="card-body">
                        <p>Поточна тема: <strong>${currentTheme}</strong></p>
                        <p>Оберіть бажану тему оформлення:</p>

                        <div class="navigation">
                            <form action="/theme/dark" method="POST">
                                <button type="submit" class="nav-link">
                                    Увімкнути темну тему
                                </button>
                            </form>

                            <form action="/theme/light" method="POST">
                                <button type="submit" class="nav-link">
                                    Увімкнути світлу тему
                                </button>
                            </form>
                        </div>

                        <nav class="navigation">
                            <a href="/articles" class="nav-link">📚 Всі статті</a>
                            <a href="/users" class="nav-link">👥 Користувачі</a>

                            ${
                                isAuth
                                    ? `
                                        <a href="/protected" class="nav-link">
                                            🔒 Захищений розділ
                                        </a>
                                        <form action="/logout" method="POST">
                                            <button type="submit" class="nav-link">
                                                Вийти
                                            </button>
                                        </form>
                                    `
                                    : `
                                        <a href="/login" class="nav-link">🔑 Увійти</a>
                                        <a href="/register" class="nav-link">📝 Реєстрація</a>
                                    `
                            }

                            <a href="/" class="nav-link">🏠 На головну</a>
                        </nav>
                    </div>
                </div>
            </main>
        </body>
        </html>
    `);
}

function setTheme(res, theme) {
    const validatedTheme = validateTheme(theme);

    res.cookie(THEME_COOKIE_NAME, validatedTheme, themeCookieOptions);

    res.redirect(303, "/theme");
}

function getThemeDarkHandler(req, res) {
    return setTheme(res, "dark");
}

function getThemeLightHandler(req, res) {
    return setTheme(res, "light");
}

export { getThemeHandler, getThemeDarkHandler, getThemeLightHandler };
