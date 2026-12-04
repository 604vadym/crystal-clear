import { config } from "../config/env.js";

import { authService } from "../services/auth-service.js";
import { sendMail } from "../services/mail-service.js";

import { asyncHandler } from "../middleware/async-handler.js";
import { HttpError } from "../utils/http-error.js";

function renderForgotPassword(req, res, message = null) {
  return res.render("ejs/forgot-password.ejs", {
    theme: res.locals.theme ?? "light",
    message,
  });
}

export const getForgotPasswordHandler = (req, res) => {
  return renderForgotPassword(req, res);
};

export const postForgotPasswordHandler = asyncHandler(async (req, res) => {
  const resetData = authService.createPasswordReset(req.body?.email);

  if (resetData) {
    const resetUrl = new URL("/reset-password", config.app.baseUrl);

    resetUrl.searchParams.set("token", resetData.token);

    const link = resetUrl.toString();

    try {
      await sendMail({
        to: resetData.email,
        subject: "Password reset",
        text: [
          "You requested a password reset.",
          "",
          `Open this link to reset your password: ${link}`,
          "",
          "The link expires soon and can only be used once.",
          "If you did not request this, ignore this email.",
        ].join("\n"),
        html: `
                        <h1>Password reset</h1>
                        <p>You requested a password reset.</p>
                        <p>
                            <a href="${link}">Reset your password</a>
                        </p>
                        <p>
                            The link expires soon and can only be used once.
                        </p>
                        <p>
                            If you did not request this, ignore this email.
                        </p>
                    `,
      });
    } catch (error) {
      console.error(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          requestId: req.requestId ?? null,
          event: "password_reset_email_failed",
          errorCode: error.code ?? null,
        }),
      );
    }
  }

  return renderForgotPassword(
    req,
    res,
    "If an account with that email exists, a password reset link has been sent.",
  );
});

export const getResetPasswordHandler = (req, res, next) => {
  const token = req.query.token;

  if (!authService.verifyPasswordResetToken(token)) {
    return next(new HttpError(400, "Invalid or expired password reset link."));
  }

  res.set({
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
  });

  return res.render("ejs/reset-password.ejs", {
    theme: res.locals.theme ?? "light",
    token,
  });
};

export const postResetPasswordHandler = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body?.token, req.body?.password);

  return res.redirect(303, "/login");
});
