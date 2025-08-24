import jwt from "jsonwebtoken";
import * as DBService from "../../DB/db.service.js";
import { roleEnum, UserModel } from "../../DB/models/User.model.js";
import { nanoid } from "nanoid";
import { TokenModel } from "../../DB/models/Token.model.js";

export const signatureLevelEnum = { bearer: "Bearer", system: "System" };
export const tokenTypeEnum = { access: "access", refresh: "refresh" };
export const logoutEnum = {
  logoutFromAll: "logoutFromAll",
  logout: "logout",
  stayLoggedIn: "stayLoggedIn",
};

export const generateToken = async ({
  payload = {},
  secret = process.env.ACCESS_USER_SIGNATURE,
  options = {
    expiresIn: Number(process.env.ACCESS_EXPIRES_IN),
  },
} = {}) => {
  return jwt.sign(payload, secret, options);
};

export const verifyToken = async ({
  token = "",
  secret = process.env.ACCESS_USER_SIGNATURE,
} = {}) => {
  return jwt.verify(token, secret);
};

export const getSignatures = async ({
  signatureLevel = signatureLevelEnum.bearer,
} = {}) => {
  let signatures = { accessSignature: undefined, refreshSignature: undefined };
  switch (signatureLevel) {
    case signatureLevelEnum.system:
      signatures.accessSignature = process.env.ACCESS_SYSTEM_SIGNATURE;
      signatures.refreshSignature = process.env.REFRESH_SYSTEM_SIGNATURE;
      break;

    default:
      signatures.accessSignature = process.env.ACCESS_USER_SIGNATURE;
      signatures.refreshSignature = process.env.REFRESH_USER_SIGNATURE;
      break;
  }
  return signatures;
};

export const decodedToken = async ({
  next,
  authorization = "",
  tokenType = tokenTypeEnum.access,
} = {}) => {
  // console.log(authorization);
  // console.log(authorization.split(" "));
  // { bearer, token };
  const [bearer, token] = authorization.split(" ") || [];
  if (!bearer || !token) {
    return next(new Error("missing token parts", { cause: 401 }));
  }
  // console.log({ bearer, token });
  // getSignatures (Bearer or System)
  let signatures = await getSignatures({ signatureLevel: bearer });
  // verifyToken
  const decoded = await verifyToken({
    token,
    secret:
      tokenType === tokenTypeEnum.access
        ? signatures.accessSignature
        : signatures.refreshSignature,
  });
  // console.log({ decoded });
  // if jti of token find in DB >> you already is logged out
  if (
    decoded.jti &&
    (await DBService.findOne({
      model: TokenModel,
      filter: {
        jti: decoded.jti,
      },
    }))
  ) {
    return next(new Error("in-valid login Credentials", { cause: 401 }));
  }

  // get user
  const user = await DBService.findById({
    model: UserModel,
    id: decoded._id,
  });
  if (!user) {
    return next(new Error("Not register account", { cause: 404 }));
  }
  // add user to req to use it in profile or another route
  // req.user = user;
  // console.log({
  //   user: user?.changeCredentialsTime?.getTime(),
  //   decoded: decoded?.iat * 1000,
  // });
  if (user?.changeCredentialsTime?.getTime() > decoded?.iat * 1000) {
    return next(new Error("in-valid login credentials", { cause: 401 }));
  }
  return { user, decoded };
};

export const generateLoginCredentials = async ({ user } = {}) => {
  // get Signatures
  let signatures = await getSignatures({
    signatureLevel:
      user.role != roleEnum.user
        ? signatureLevelEnum.system
        : signatureLevelEnum.bearer,
  });

  const jwtid = nanoid();

  // generate access token
  const access_token = await generateToken({
    payload: { _id: user._id },
    secret: signatures.accessSignature,
    options: {
      jwtid,
      expiresIn: Number(process.env.ACCESS_EXPIRES_IN),
    },
  });

  // generate refresh token
  const refresh_token = await generateToken({
    payload: { _id: user._id },
    secret: signatures.refreshSignature,
    options: {
      jwtid,
      expiresIn: Number(process.env.REFRESH_EXPIRES_IN),
    },
  });
  return { access_token, refresh_token };
};

export const createRevokeToken = async ({ req } = {}) => {
  await DBService.create({
    model: TokenModel,
    data: [
      {
        jti: req.decoded.jti,
        expiresIn: req.decoded.iat + Number(process.env.REFRESH_EXPIRES_IN),
        userId: req.decoded._id,
      },
    ],
  });
  return true;
};
