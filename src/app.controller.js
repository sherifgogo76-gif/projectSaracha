import path from "node:path";
import * as dotenv from "dotenv";
// dotenv.config({ path: path.join("./src/config/.env.dev") });
dotenv.config({});
import express from "express";
import authConnection from "./modules/auth/auth.controller.js";
import userConnection from "./modules/user/user.controller.js";
import messageConnection from "./modules/message/message.controller.js";
import connectDb from "./DB/connection.db.js";
import { globalErrorHandling } from "./utils/response.js";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { error } from "node:console";

const bootstrap = async () => {
  const app = express();
  const port = process.env.PORT || 5000;

  // rate limiter
  const limiter = rateLimit({
    windowMs: 60 * 60 * 1000, // Time taken to renew 1h
    limit: 500, // Number of requests to use in time
    message: {
      error: "Sorry it is too many request please try after 3 minutes 😩",
    },
  });
  app.use(limiter);

  // solve cors Error
  // var whitelist = process.env.ORIGINS.split(",");
  // var corsOptions = {
  //   origin: function (origin, callback) {
  //     if (whitelist.indexOf(origin) !== -1) {
  //       callback(null, true);
  //     } else {
  //       callback(new Error("Not allowed by CORS"));
  //     }
  //   },
  // };
  // app.use(cors(corsOptions));
  app.use(cors());

  // helmet
  app.use(helmet());

  // DB
  await connectDb();

  // morgan to know real details of request (time - post get .... )
  app.use(morgan("dev"));

  // file uploads -- hardDisk
  app.use("/uploads", express.static(path.resolve("./src/uploads")));

  // convert data buffer
  app.use(express.json());

  // app-routing
  app.use("/auth", authConnection);
  app.use("/user", userConnection);
  app.use("/message", messageConnection);
  app.get("/", (req, res) => res.send("Hello World! ❤ ❤"));
  app.all("{/*dummy}", (req, res, next) => {
    res.status(404).json({ message: "in-valid routing 404 ❌" });
  });

  // global error handling middle ware
  app.use(globalErrorHandling);

  app.listen(port, () =>
    console.log(`Example app listening on port ${port}! ❤ ✔`)
  );
};

export default bootstrap;
