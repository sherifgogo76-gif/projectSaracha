import joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";
// signup-Validation
export const signup_validation = {
  body: joi
    .object()
    .keys({
      fullName: generalFields.fullName.required(),
      email: generalFields.email.required(),
      password: generalFields.password.required(),

      // confirmPassword: generalFields.confirmPassword.required(),
      phone: generalFields.phone.required(),
    })
    .required(),
  query: joi
    .object()
    .keys({
      lang: joi.string().valid("en", "ar"),
    })
    .required(),
};

// login-Validation
export const login_validation = {
  body: joi
    .object()
    .keys({
      email: generalFields.email.required(),
      password: generalFields.password.required(),
    })
    .required(),
};

// confirmEmail-Validation
export const confirmEmail_validation = {
  body: joi
    .object()
    .keys({
      email: generalFields.email.required(),
      otp: generalFields.otp.required(),
    })
    .required(),
};

// forgotPassword_Validation
export const forgotPassword_validation = {
  body: joi
    .object()
    .keys({
      email: generalFields.email.required(),
    })
    .required(),
};

// verifyForgotPassword_Validation
export const verifyForgotPassword_validation = {
  body: forgotPassword_validation.body.append({
    otp: generalFields.otp.required(),
  }),
};

// resetPassword_Validation
export const resetPassword_validation = {
  body: verifyForgotPassword_validation.body.append({
    password: generalFields.password.required(),
    confirmPassword: generalFields.confirmPassword.required(),
  }),
};

// signupWithGmail-Validation
export const signupWithGmail_validation = {
  body: joi
    .object()
    .keys({
      idToken: joi.string().required(),
    })
    .required(),
};
