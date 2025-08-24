import { asyncHandler } from "../utils/response.js";
import {
  decodedToken,
  tokenTypeEnum,
} from "../utils/Security/token.security.js";

// authentication
export const authentication = ({ tokenType = tokenTypeEnum.access } = {}) => {
  return asyncHandler(async (req, res, next) => {
    const { user, decoded } =
      (await decodedToken({
        authorization: req.headers.authorization,
        tokenType,
        next,
      })) || {};
    req.user = user;
    req.decoded = decoded;
    return next();
  });
};

// authorization
export const authorization = ({ accessRoles = [] } = {}) => {
  return asyncHandler(async (req, res, next) => {
    // console.log({
    //   accessRoles,
    //   currentRole: req.user.role,
    //   match: accessRoles.includes(req.user.role),
    // });
    // if any one allow to authorized {admin or user}
    if (accessRoles.length === 0) {
      return next();
    }

    if (!accessRoles.includes(req.user.role)) {
      return next(new Error("Not Authorized Account", { cause: 403 }));
    }
    return next();
  });
};

// authentication and authorization in one method
export const auth = ({
  tokenType = tokenTypeEnum.access /* authentication */,
  accessRoles = [] /* authorization */,
} = {}) => {
  return asyncHandler(async (req, res, next) => {
    // authentication
    const { user, decoded } =
      (await decodedToken({
        authorization: req.headers.authorization,
        tokenType,
        next,
      })) || {};
    req.user = user;
    req.decoded = decoded;
    // authorization

    // console.log({
    //   accessRoles,
    //   currentRole: req.user.role,
    //   match: accessRoles.includes(req.user.role),
    // });

    if (!accessRoles.includes(req.user.role)) {
      return next(new Error("Not Authorized Account", { cause: 403 }));
    }
    return next();
  });
};
