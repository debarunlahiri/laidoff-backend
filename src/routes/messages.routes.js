import { Router } from "express";
import {
  maxAttachments,
  attachmentUpload,
  getMessages,
  createMessages,
  getMessagesByIdMessages,
  getMessagesByIdAttachmentsByAttachmentId,
  createMessagesByIdMessages,
  putMessagesByIdRead,
} from "../controllers/messages.controller.js";

export const messages = Router();
messages.get("/", getMessages);
messages.post("/", createMessages);
messages.get("/:id/messages", getMessagesByIdMessages);
messages.get(
  "/:id/attachments/:attachmentId",
  getMessagesByIdAttachmentsByAttachmentId,
);
messages.post(
  "/:id/messages",
  attachmentUpload.array("files", maxAttachments),
  createMessagesByIdMessages,
);
messages.put("/:id/read", putMessagesByIdRead);
