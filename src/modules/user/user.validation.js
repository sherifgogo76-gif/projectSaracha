import joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";
import { logoutEnum } from "../../utils/Security/token.security.js";
import { fileValidation } from "../../utils/Multer/local.multer.js";

// share profile
export const shareProfile_validation = {
  params: joi
    .object()
    .keys({
      userId: generalFields.id.required(),
    })
    .required(),
};

// update basic information
export const updateBasicInfo_validation = {
  body: joi
    .object()
    .keys({
      // fullName: generalFields.fullName,
      firstName: generalFields.firstName,
      lastName: generalFields.lastName,
      phone: generalFields.phone,
      gender: generalFields.gender,
    })
    .required(),
};

// logout
export const logout_validation = {
  body: joi
    .object()
    .keys({
      flag: joi
        .string()
        .valid(...Object.values(logoutEnum))
        .default(logoutEnum.stayLoggedIn),
    })
    .required(),
};

// update password
export const updatePassword_validation = {
  body: logout_validation.body
    .append({
      oldPassword: generalFields.password.required(),
      newPassword: generalFields.password
        .not(joi.ref("oldPassword"))
        .required(),
      confirmPassword: joi.string().valid(joi.ref("newPassword")).required(),
      // confirmPassword: generalFields.confirmPassword.required(),
    })
    .required(),
};

// soft delete || freeze
export const freezeAccount_validation = {
  params: joi
    .object()
    .keys({
      userId: generalFields.id,
    })
    .required(),
};

// restore account
export const restoreAccount_validation = {
  params: joi
    .object()
    .keys({
      userId: generalFields.id.required(),
    })
    .required(),
};

// hard delete || hard
export const hardDeleteAccount_validation = {
  params: joi
    .object()
    .keys({
      userId: generalFields.id.required(),
    })
    .required(),
};

// profile-image-hardDisk // uploads
export const profileImage_validation = {
  file: joi
    .object()
    .keys({
      fieldname: generalFields.file.fieldname.valid("image"),
      originalname: generalFields.file.originalname,
      encoding: generalFields.file.encoding,
      mimetype: generalFields.file.mimetype.valid(
        ...Object.values(fileValidation.image)
      ),
      finalPath: generalFields.file.finalPath,
      destination: generalFields.file.destination,
      filename: generalFields.file.fieldname,
      path: generalFields.file.path,
      size: generalFields.file.size,
    })
    .required(),
};

// profile-image-Cloud // uploads
export const profileImageCloud_validation = {
  file: joi
    .object()
    .keys({
      fieldname: generalFields.file.fieldname.valid("image"),
      originalname: generalFields.file.originalname,
      encoding: generalFields.file.encoding,
      mimetype: generalFields.file.mimetype.valid(
        ...Object.values(fileValidation.image)
      ),
      // finalPath: generalFields.file.finalPath,
      destination: generalFields.file.destination,
      filename: generalFields.file.fieldname,
      path: generalFields.file.path,
      size: generalFields.file.size,
    })
    .required(),
};

// cover-image--hardDisk // uploads
export const coverImage_validation = {
  files: joi
    .array()
    .items(
      joi
        .object()
        .keys({
          fieldname: generalFields.file.fieldname.valid("images"),
          originalname: generalFields.file.originalname,
          encoding: generalFields.file.encoding,
          mimetype: generalFields.file.mimetype.valid(
            ...Object.values(fileValidation.image)
          ),
          finalPath: generalFields.file.finalPath,
          destination: generalFields.file.destination,
          filename: generalFields.file.fieldname,
          path: generalFields.file.path,
          size: generalFields.file.size,
        })
        .required()
    )
    .min(1)
    .max(2)
    .required(),
};

// cover-image--Cloud // uploads
export const coverImageCloud_validation = {
  files: joi
    .array()
    .items(
      joi
        .object()
        .keys({
          fieldname: generalFields.file.fieldname.valid("images"),
          originalname: generalFields.file.originalname,
          encoding: generalFields.file.encoding,
          mimetype: generalFields.file.mimetype.valid(
            ...Object.values(fileValidation.image)
          ),
          // finalPath: generalFields.file.finalPath,
          destination: generalFields.file.destination,
          filename: generalFields.file.fieldname,
          path: generalFields.file.path,
          size: generalFields.file.size,
        })
        .required()
    )
    .min(1)
    .max(2)
    .required(),
};
