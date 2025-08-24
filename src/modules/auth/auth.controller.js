import { Router } from "express";
import {
  confirmEmail,
  forgotPassword,
  login,
  resetPassword,
  signup,
  signupWithGmail,
  verifyForgotPassword,
} from "./auth.service.js";
import { validation } from "../../middleware/validation.middleware.js";
import {
  confirmEmail_validation,
  forgotPassword_validation,
  login_validation,
  resetPassword_validation,
  signup_validation,
  signupWithGmail_validation,
  verifyForgotPassword_validation,
} from "./auth.validation.js";

const router = Router({
  caseSensitive: true,
  strict: true,
});

// signup by normal
router.post("/signup", validation(signup_validation), signup);

// Confirmation Email by OTP code
router.patch(
  "/confirm-email",
  validation(confirmEmail_validation),
  confirmEmail
);

// forgot-password
router.patch(
  "/forgot-password",
  validation(forgotPassword_validation),
  forgotPassword
);

// verify-forgot-password
router.patch(
  "/verify-forgot-password",
  validation(verifyForgotPassword_validation),
  verifyForgotPassword
);

// reset-password
router.patch(
  "/reset-password",
  validation(resetPassword_validation),
  resetPassword
);

// login by normal
router.post("/login", validation(login_validation), login);

// signup and login by Gmail
router.post(
  "/signup/gmail",
  validation(signupWithGmail_validation),
  signupWithGmail
);

export default router;
