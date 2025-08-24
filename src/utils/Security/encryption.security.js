import CryptoJS from "crypto-js";

export const generateEncryption = async ({
  planText = "",
  secretKey = process.env.ENC_SECRET,
} = {}) => {
  return CryptoJS.AES.encrypt(planText, secretKey).toString();
};

export const decryptEncryption = async ({
  cipherText = "",
  secretKey = process.env.ENC_SECRET,
} = {}) => {
  return CryptoJS.AES.decrypt(cipherText, secretKey).toString(
    CryptoJS.enc.Utf8
  );
};
