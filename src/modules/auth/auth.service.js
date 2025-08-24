import * as DBService from "../../DB/db.service.js";
import { providerEnum, UserModel } from "../../DB/models/User.model.js";
import { asyncHandler, successResponse } from "../../utils/response.js";
import {
  compareHash,
  generateHash,
} from "../../utils/Security/hash.security.js";
import { generateEncryption } from "../../utils/Security/encryption.security.js";
import { generateLoginCredentials } from "../../utils/Security/token.security.js";
import { OAuth2Client } from "google-auth-library";
import { customAlphabet } from "nanoid";
import { emailEvent } from "../../utils/Events/email.event.js";

// sign up Normal
export const signup = asyncHandler(async (req, res, next) => {
  const { fullName, email, password, phone } = req.body;

  // find user in DB
  if (await DBService.findOne({ model: UserModel, filter: { email } })) {
    return next(new Error("Email Exist 😢", { cause: 409 }));
  }

  // hashing password
  const hashPassword = await generateHash({ planeText: password });

  // encryption phone
  const encPhone = await generateEncryption({ planText: phone });

  // create otp code
  const otp = customAlphabet("0123456789", 6)();

  // hashing OTP
  const hashOtp = await generateHash({ planeText: otp });

  // console.log({ encPhone });
  const [user] = await DBService.create({
    model: UserModel,
    data: [
      {
        fullName,
        email,
        password: hashPassword,
        phone: encPhone,
        confirmEmailOtp: hashOtp,
        // assignment otp
        otpCreatedAt: Date.now(),
      },
    ],
  });

  emailEvent.emit("sendConfirmEmail", {
    email,
    otp,
    title: "confirm email from - signup",
  });

  return successResponse({ res, status: 201, data: { user } });
});

// confirm-email
export const confirmEmail = asyncHandler(async (req, res, next) => {
  const { email, otp } = req.body;
  // find user
  const user = await DBService.findOne({
    model: UserModel,
    filter: {
      email,
      provider: providerEnum.system,
      confirmEmail: { $exists: false },
      confirmEmailOtp: { $exists: true },
    },
  });
  if (!user) {
    return next(new Error("in-valid account 😢", { cause: 404 }));
  }
  // assignment route -- otp code expire after 4 minutes
  const expireTime = new Date(user.otpCreatedAt).getTime() + 4 * 60 * 1000;
  if (Date.now() > expireTime) {
    return next(new Error("OTP expired 😔", { cause: 400 }));
  }

  // compare hash otp
  const match = await compareHash({
    planeText: otp,
    hashValue: user.confirmEmailOtp,
  });
  if (!match) {
    return next(new Error("invalid OTP", { cause: 400 }));
  }

  // if every thing done remove otp from DB
  await DBService.updateOne({
    model: UserModel,
    filter: { email },
    data: {
      $set: { confirmEmail: Date.now() },
      $unset: { confirmEmailOtp: 1 },
    },
  });

  return successResponse({ res });
});

// login Normal
export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  // find user
  const user = await DBService.findOne({
    model: UserModel,
    filter: { email, provider: providerEnum.system },
  });
  if (!user) {
    return next(
      new Error("in-valid login data or provider 😢", { cause: 404 })
    );
  }

  if (!user.confirmEmail) {
    return next(
      new Error("please verify your account first 👌", { cause: 400 })
    );
  }

  if (user.deletedAt) {
    return next(new Error("Account was deleted 😮", { cause: 400 }));
  }

  // compare hash password
  const match = await compareHash({
    planeText: password,
    hashValue: user.password,
  });
  // console.log({ FE: password, DB: user.password, match });
  if (!match) {
    return next(new Error("invalid login Data", { cause: 404 }));
  }

  // start token
  const credentials = await generateLoginCredentials({ user });

  return successResponse({ res, data: { credentials } });
});

// forgot Password
export const forgotPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body;
  const otp = customAlphabet("0123456789", 6)();
  const user = await DBService.findOneAndUpdate({
    model: UserModel,
    filter: {
      email,
      provider: providerEnum.system,
      confirmEmail: { $exists: true },
      deletedAt: { $exists: false },
    },
    data: {
      forgotPasswordOtp: await generateHash({ planeText: otp }),
    },
  });
  if (!user) {
    return next(
      new Error("In-valid account -from forgot password ", { cause: 404 })
    );
  }
  emailEvent.emit("sendForgotPassword", {
    email,
    otp,
    title: "Reset-Password",
  });
  return successResponse({ res });
});

// verify forgot Password
export const verifyForgotPassword = asyncHandler(async (req, res, next) => {
  const { email, otp } = req.body;
  const user = await DBService.findOne({
    model: UserModel,
    filter: {
      email,
      provider: providerEnum.system,
      forgotPasswordOtp: { $exists: true },
      confirmEmail: { $exists: true },
      deletedAt: { $exists: false },
    },
  });
  if (!user) {
    return next(
      new Error("In-valid account -from forgot password ", { cause: 404 })
    );
  }

  const match = await compareHash({
    planeText: otp,
    hashValue: user.forgotPasswordOtp,
  });
  if (!match) {
    return next(new Error("in-valid otp", { cause: 400 }));
  }

  return successResponse({ res });
});

// reset forgot Password
export const resetPassword = asyncHandler(async (req, res, next) => {
  const { email, otp, password } = req.body;
  const user = await DBService.findOne({
    model: UserModel,
    filter: {
      email,
      provider: providerEnum.system,
      forgotPasswordOtp: { $exists: true },
      confirmEmail: { $exists: true },
      deletedAt: { $exists: false },
    },
  });
  if (!user) {
    return next(
      new Error("In-valid account -from forgot password ", { cause: 404 })
    );
  }

  const match = await compareHash({
    planeText: otp,
    hashValue: user.forgotPasswordOtp,
  });
  if (!match) {
    return next(new Error("in-valid otp", { cause: 400 }));
  }

  await DBService.updateOne({
    model: UserModel,
    filter: {
      email,
    },
    data: {
      password: await generateHash({ planeText: password }),
      changeCredentialsTime: new Date(),
      $unset: {
        forgotPasswordOtp: 1,
      },
    },
  });

  return successResponse({ res });
});

/*  start login with Gmail  */

// with Gmail
async function verifyGoogleAccount({ idToken } = {}) {
  const client = new OAuth2Client();
  const ticket = await client.verifyIdToken({
    idToken,
    audience: process.env.WEB_CLIENT_IDS.split(","),
  });
  const payload = ticket.getPayload();
  return payload;
}

// signup and login in one method
export const signupWithGmail = asyncHandler(async (req, res, next) => {
  const { idToken } = req.body;
  const { name, email, email_verified, picture } = await verifyGoogleAccount({
    idToken,
  });
  if (!email_verified) {
    return next(new Error("not verified account", { cause: 400 }));
  }
  const user = await DBService.findOne({
    model: UserModel,
    filter: { email },
  });
  if (user) {
    // login with gmail in one method
    if (user.provider === providerEnum.google) {
      // credentials to return access and refresh token
      const credentials = await generateLoginCredentials({ user });
      return successResponse({ res, status: 200, data: { credentials } });
    }

    return next(new Error("Email Exist", { cause: 409 }));
  }

  const newUser = await DBService.create({
    model: UserModel,
    data: [
      {
        fullName: name,
        email,
        provider: providerEnum.google,
        confirmEmail: Date.now(),
        picture,
      },
    ],
  });

  const credentials = await generateLoginCredentials({ user: newUser });
  return successResponse({ res, status: 201, data: { credentials } });
});
