import mongoose from "mongoose";

const connectDb = async () => {
  try {
    console.log("DB_URI from env =>", process.env.DB_URI);
    console.log("Trying to connect to DB...🛠");
    const uri = process.env.DB_URI;
    const result = await mongoose.connect(uri, {
      // serverSelectionTimeoutMS: 3000,
    });
    // console.log(result.models);
    console.log(`successfully to connect DB ❤`);
  } catch (error) {
    console.log(`fail to connect DB 😢`, error);
  }
};
export default connectDb;
