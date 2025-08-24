import multer from "multer";

export const fileValidation = {
  image: ["image/jpeg", "image/png", "image/gif"],
  document: ["application/pdf", "application/msword", "text/plain"],
};
export const cloudFileUpload = ({ validation = [] } = {}) => {
  const storage = multer.diskStorage({});

  const fileFilter = function (req, file, callback) {
    if (validation.includes(file.mimetype)) {
      return callback(null, true);
    }
    return callback("invalid file formate", false);
  };

  return multer({ fileFilter, storage });
};
