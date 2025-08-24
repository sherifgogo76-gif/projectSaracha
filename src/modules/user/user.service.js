import { asyncHandler, successResponse } from "../../utils/response.js";
import {
  decryptEncryption,
  generateEncryption,
} from "../../utils/Security/encryption.security.js";
import {
  createRevokeToken,
  generateLoginCredentials,
  logoutEnum,
} from "../../utils/Security/token.security.js";
import * as DBService from "../../DB/db.service.js";
import { roleEnum, UserModel } from "../../DB/models/User.model.js";
import {
  compareHash,
  generateHash,
} from "../../utils/Security/hash.security.js";
import {
  cloud,
  deleteFolderByPrefix,
  deleteRecourses,
  destroyFile,
  uploadFile,
  uploadFiles,
} from "../../utils/Multer/cloudinary.js";

// get profile (use access token)
export const profile = asyncHandler(async (req, res, next) => {
  // list of all messages
  const user = await DBService.findById({
    model: UserModel,
    id: req.user._id,
    populate: [{ path: "messages" }],
  });
  user.phone = await decryptEncryption({ cipherText: req.user.phone });
  return successResponse({ res, data: { user } });
});

// get share-profile by id
export const shareProfile = asyncHandler(async (req, res, next) => {
  const { userId } = req.params;
  const user = await DBService.findOne({
    model: UserModel,
    filter: { _id: userId },
    select: "-password -role",
  });

  return user
    ? successResponse({ res, data: { user } })
    : next(new Error("Not register account", { cause: 404 }));
});

// update-Basic-information
export const updateBasicInfo = asyncHandler(async (req, res, next) => {
  if (req.body.phone) {
    req.body.phone = await generateEncryption({ planText: req.body.phone });
  }

  const user = await DBService.findOneAndUpdate({
    model: UserModel,
    filter: { _id: req.user._id },
    data: req.body,
  });

  return user
    ? successResponse({ res, data: { user } })
    : next(new Error("In-valid account", { cause: 404 }));
});

// update-password
export const updatePassword = asyncHandler(async (req, res, next) => {
  const { oldPassword, newPassword, flag } = req.body;

  if (
    !(await compareHash({
      planeText: oldPassword,
      hashValue: req.user.password,
    }))
  ) {
    return next(new Error("in-valid old-password", { cause: 400 }));
  }

  /* 
    logout when update password >> 1- logoutFromAll |or| logout only one device 
    |or| stayLoggedIn
  */
  let updateData = {};
  switch (flag) {
    // logout from all devices
    case logoutEnum.logoutFromAll:
      updateData.changeCredentialsTime = new Date();
      break;

    // logout from one devices
    case logoutEnum.logout:
      // revoke token
      await createRevokeToken({ req });
      break;
    // stayLoggedIn
    default:
      break;
  }

  // update password normal
  const user = await DBService.findOneAndUpdate({
    model: UserModel,
    filter: { _id: req.user._id },
    data: {
      password: await generateHash({ planeText: newPassword }),
      ...updateData,
      // $push: { oldPassword: req.user.password },
    },
    // select:"-password"
  });

  return user
    ? successResponse({ res, data: { user } })
    : next(new Error("In-valid account", { cause: 404 }));
});

// freeze-Account || Soft Delete
export const freezeAccount = asyncHandler(async (req, res, next) => {
  const { userId } = req.params;

  if (userId && req.user.role !== roleEnum.admin) {
    return next(new Error("Not Authorized Account", { cause: 403 }));
  }
  const user = await DBService.findOneAndUpdate({
    model: UserModel,
    filter: {
      _id: userId || req.user._id,
      deletedAt: { $exists: false },
    },

    data: {
      $set: {
        deletedAt: Date.now(),
        deletedBy: req.user._id,
        changeCredentialsTime: new Date(),
      },
      $unset: {
        restoredAt: 1,
        restoredBy: 1,
      },
    },
  });
  return user
    ? successResponse({ res, data: { user } })
    : next(new Error("invalid account", { cause: 404 }));
});

// delete-Account || Hard Delete
export const hardDeleteAccount = asyncHandler(async (req, res, next) => {
  const { userId } = req.params;

  const user = await DBService.deleteOne({
    model: UserModel,
    filter: {
      _id: userId,
      deletedAt: { $exists: true },
    },
  });

  if (user?.deletedCount) {
    await deleteFolderByPrefix({ prefix: `user/${userId}` });
  }
  return user?.deletedCount
    ? successResponse({ res, data: { user } })
    : next(new Error("invalid account", { cause: 404 }));
});

// restore-Account
export const restoreAccount = asyncHandler(async (req, res, next) => {
  const { userId } = req.params;

  const user = await DBService.findOneAndUpdate({
    model: UserModel,
    filter: {
      _id: userId,
      deletedAt: { $exists: true },
      deletedBy: { $ne: userId },
    },
    data: {
      $set: {
        restoredAt: Date.now(),
        restoredBy: req.user._id,
      },
      $unset: {
        deletedAt: 1,
        deletedBy: 1,
      },
    },
  });

  return user
    ? successResponse({ res, data: { user } })
    : next(new Error("Invalid Account", { cause: 404 }));
});

// logout
export const logout = asyncHandler(async (req, res, next) => {
  const { flag } = req.body;
  let status = 200;

  switch (flag) {
    // logout from all devices
    case logoutEnum.logoutFromAll:
      await DBService.updateOne({
        model: UserModel,
        filter: {
          _id: req.decoded._id,
        },
        data: {
          changeCredentialsTime: new Date(),
        },
      });

      break;

    default:
      // revoke token
      await createRevokeToken({ req });
      status = 201;
      break;
  }

  return successResponse({
    res,
    status,
    data: {},
  });
});

// getNewLoginCredentials (use refresh token)
export const getNewLoginCredentials = asyncHandler(async (req, res, next) => {
  // start token
  const user = req.user;
  const credentials = await generateLoginCredentials({ user });
  return successResponse({ res, data: { credentials } });
});

// profile-Image -- upload one file ___ multer -- hardDisk
export const profileImage = asyncHandler(async (req, res, next) => {
  const user = await DBService.findOneAndUpdate({
    model: UserModel,
    filter: { _id: req.user._id },
    data: {
      picture: req.file.finalPath,
    },
  });
  return successResponse({ res, data: { user } });
});

// profile-Image -- upload one file ___ multer -- cloud
export const profileImageCloud = asyncHandler(async (req, res, next) => {
  const { secure_url, public_id } = await uploadFile({
    file: req.file,
    path: `user/${req.user._id}`,
  });
  const user = await DBService.findOneAndUpdate({
    model: UserModel,
    filter: { _id: req.user._id },
    data: {
      picture: { secure_url, public_id },
    },
    options: {
      new: false,
    },
  });
  // to replace or destroy old file and upload new file
  if (user?.picture?.public_id) {
    await destroyFile({ public_id: user.picture.public_id });
  }

  return successResponse({ res, data: { user } });
});

// profile-cover-Image -- upload more file ___ multer -- hardDisk
export const profileCoverImage = asyncHandler(async (req, res, next) => {
  const user = await DBService.findOneAndUpdate({
    model: UserModel,
    filter: { _id: req.user._id },
    data: {
      coverImages: req.files.map((file) => file.finalPath),
    },
  });

  return successResponse({ res, data: { user } });
});

// profile-cover-Image -- upload more file ___ multer -- cloud
export const profileCoverImageCloud = asyncHandler(async (req, res, next) => {
  const attachments = await uploadFiles({
    files: req.files,
    path: `user/${req.user._id}/cover`,
  });
  const user = await DBService.findOneAndUpdate({
    model: UserModel,
    filter: { _id: req.user._id },
    data: {
      coverImages: attachments,
    },
    options: {
      new: false,
    },
  });
  if (user?.coverImages?.length) {
    await deleteRecourses({
      public_ids: user.coverImages.map((ele) => ele.public_id),
    });
  }

  return successResponse({ res, data: { user } });
});
