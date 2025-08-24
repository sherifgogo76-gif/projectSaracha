import multer from "multer";
import path from "node:path";
import fs from "node:fs";

export const fileValidation = {
  image: ["image/jpeg", "image/png", "image/gif"],
  document: ["application/pdf", "application/msword", "text/plain"],
};
export const localFileUpload = ({
  customPath = "general",
  validation = [],
} = {}) => {
  let basePath = `uploads/${customPath}`;

  const storage = multer.diskStorage({
    destination: function (req, file, callback) {
      if (req.user?._id) {
        basePath += `/${req.user._id}`;
      }
      const fullPath = path.resolve(`./src/${basePath}`);

      // if path not find << create new path
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
      }
      callback(null, path.resolve(fullPath));
    },
    filename: function (req, file, callback) {
      // console.log(file);
      const uniqueFileName = `${Date.now()}__${Math.random()}__${
        file.originalname
      }`;
      file.finalPath = `${basePath}/${uniqueFileName}`;
      callback(null, uniqueFileName);
    },
  });

  const fileFilter = function (req, file, callback) {
    // console.log({ multerFile: file });
    if (validation.includes(file.mimetype)) {
      return callback(null, true);
    }
    return callback("invalid file formate", false);
  };

  return multer({
    // dest: "./temp",
    fileFilter,
    storage,
  });
};
