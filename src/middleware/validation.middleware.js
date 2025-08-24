import { Types } from "mongoose";
import { asyncHandler } from "../utils/response.js";
import joi from "joi";
import { genderEnum } from "../DB/models/User.model.js";
import { fileValidation } from "../utils/Multer/local.multer.js";

export const generalFields = {
  fullName: joi.string().min(2).max(25),

  firstName: joi.string().min(2).max(25),
  lastName: joi.string().min(2).max(25),

  email: joi.string().email({
    minDomainSegments: 2,
    maxDomainSegments: 3,
    tlds: { allow: ["com"] },
  }),

  password: joi.string(),
  // .pattern(new RegExp(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/)),

  confirmPassword: joi.string().valid(joi.ref("password")),

  phone: joi.string().pattern(new RegExp(/^(002|\+2)?01[0125][0-9]{8}$/)),

  gender: joi.string().valid(...Object.values(genderEnum)),

  otp: joi.string().pattern(new RegExp(/^\d{6}$/)),

  // userId: joi.string().hex().length(24).required(),
  // custom validation on id >> is this id from mongoDb or not
  id: joi.string().custom((value, helpers) => {
    // console.log({ value }, { helpers });
    return Types.ObjectId.isValid(value)
      ? true
      : helpers.message("In-valid mongo-Db Id");
  }),
  // file uploads
  file: {
    fieldname: joi.string().required(),
    originalname: joi.string().required(),
    encoding: joi.string().required(),
    mimetype: joi.string().required(),
    finalPath: joi.string().required(),
    destination: joi.string().required(),
    filename: joi.string().required(),
    path: joi.string().required(),
    size: joi.number().positive().required(),
  },
};

// validation schema { body - query - params - headers } by joi
export const validation = (schema) => {
  return asyncHandler(async (req, res, next) => {
    // console.log(schema);
    // console.log(Object.keys(schema));
    const validationErrors = [];
    for (const key of Object.keys(schema)) {
      // console.log(key); /* key > clg >  body , query , params , headers */
      const validationResult = schema[key].validate(req[key], {
        abortEarly: false,
      });
      if (validationResult.error) {
        validationErrors.push({
          key,
          details: validationResult.error?.details,
        });
      }
    }
    if (validationErrors.length) {
      return res
        .status(400)
        .json({ err_message: " validation error ", error: validationErrors });
    }

    return next();
  });
};
