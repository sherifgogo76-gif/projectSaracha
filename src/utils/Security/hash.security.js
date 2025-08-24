import bcrypt from "bcryptjs";

export const generateHash = async ({
  planeText = "",
  saltRound = process.env.SALT,
} = {}) => {
  return bcrypt.hashSync(planeText, parseInt(saltRound));
};

export const compareHash = async ({ planeText = "", hashValue = "" } = {}) => {
  return bcrypt.compareSync(planeText, hashValue);
};
