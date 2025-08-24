import { Router } from "express";
import {
  cloudFileUpload,
  fileValidation,
} from "../../utils/Multer/cloud.multer.js";
import { sendMessage } from "./message.service.js";
import { validation } from "../../middleware/validation.middleware.js";
import { message_validation } from "./message.validation.js";
import { authentication } from "../../middleware/authentication.middleware.js";

const router = Router({
  // in url
  caseSensitive: true,
  strict: true,
});

// normal -- any one send message
router.post(
  "/:receiverId",
  cloudFileUpload({ validation: fileValidation.image }).array("attachments", 2),
  validation(message_validation),
  sendMessage
);
// when receiver and sender has really account and do authentication
router.post(
  "/:receiverId/sender",
  authentication(),
  cloudFileUpload({ validation: fileValidation.image }).array("attachments", 2),
  validation(message_validation),
  sendMessage
);

export default router;
