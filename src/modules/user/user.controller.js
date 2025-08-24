import { Router } from "express";
import {
  freezeAccount,
  getNewLoginCredentials,
  hardDeleteAccount,
  logout,
  profile,
  profileCoverImage,
  profileCoverImageCloud,
  profileImage,
  profileImageCloud,
  restoreAccount,
  shareProfile,
  updateBasicInfo,
  updatePassword,
} from "./user.service.js";
import {
  auth,
  authentication,
  authorization,
} from "../../middleware/authentication.middleware.js";
import { tokenTypeEnum } from "../../utils/Security/token.security.js";
import { roleEnum } from "../../DB/models/User.model.js";
import {
  coverImage_validation,
  coverImageCloud_validation,
  freezeAccount_validation,
  hardDeleteAccount_validation,
  logout_validation,
  profileImage_validation,
  profileImageCloud_validation,
  restoreAccount_validation,
  shareProfile_validation,
  updateBasicInfo_validation,
  updatePassword_validation,
} from "./user.validation.js";
import { validation } from "../../middleware/validation.middleware.js";
import {
  fileValidation,
  localFileUpload,
} from "../../utils/Multer/local.multer.js";
import { cloudFileUpload } from "../../utils/Multer/cloud.multer.js";

const router = Router({
  caseSensitive: true,
  strict: true,
});

// getProfile -- need access token only
router.get(
  "/",
  // auth({ accessRoles: [roleEnum.user] }), /* if use auth method only */
  // authorization({ accessRoles: [roleEnum.admin] }),
  authentication(),
  profile
);

// refresh token only
router.get(
  "/refresh-token",
  authentication({ tokenType: tokenTypeEnum.refresh }),
  getNewLoginCredentials
);

// share-profile
router.get(
  "/:userId/share-profile",
  validation(shareProfile_validation),
  shareProfile
);

// update-basic-information
router.patch(
  "/",
  authentication(),
  validation(updateBasicInfo_validation),
  updateBasicInfo
);

// update-Password
router.patch(
  "/update-password",
  authentication(),
  validation(updatePassword_validation),
  updatePassword
);

// freeze Account - soft delete
router.delete(
  "{/:userId}/freeze-account", // userId >> is option
  authentication(),
  validation(freezeAccount_validation),
  freezeAccount
);

// restore Account
router.patch(
  "/:userId/restore-account",
  auth({ accessRoles: [roleEnum.admin] }),
  validation(restoreAccount_validation),
  restoreAccount
);

// delete Account - Hard delete
router.delete(
  "/:userId/hard-delete-account", // userId >> is option
  auth({ accessRoles: [roleEnum.admin] }),
  validation(hardDeleteAccount_validation),
  hardDeleteAccount
);

// logout from one device
router.post("/logout", authentication(), validation(logout_validation), logout);

// upload single file hard-disk storage
router.patch(
  "/profile-image",
  authentication(),
  localFileUpload({
    customPath: "User",
    validation: fileValidation.image,
  }).single("image"),
  validation(profileImage_validation),
  profileImage
);

// upload single file cloudinary storage
router.patch(
  "/profile-image-cloud",
  authentication(),
  cloudFileUpload({
    validation: fileValidation.image,
  }).single("image"),
  validation(profileImageCloud_validation),
  profileImageCloud
);

// upload more files -- cover image --hardDisk
router.patch(
  "/profile-cover-images",
  authentication(),
  // localFileUpload({
  //   customPath: "User",
  //   validation: [...fileValidation.image, fileValidation.document[0]],
  // }).fields([
  //   { name: "image", maxCount: 1 },
  //   { name: "certificate", maxCount: 2 },
  // ]),
  localFileUpload({
    customPath: "User",
    validation: fileValidation.image,
  }).array("images", 2),
  validation(coverImage_validation),
  profileCoverImage
);

// upload more files -- cover image--cloudinary storage
router.patch(
  "/profile-cover-images-cloud",
  authentication(),
  // localFileUpload({
  //   customPath: "User",
  //   validation: [...fileValidation.image, fileValidation.document[0]],
  // }).fields([
  //   { name: "image", maxCount: 1 },
  //   { name: "certificate", maxCount: 2 },
  // ]),
  cloudFileUpload({
    validation: fileValidation.image,
  }).array("images", 2),
  validation(coverImageCloud_validation),
  profileCoverImageCloud
);

export default router;
