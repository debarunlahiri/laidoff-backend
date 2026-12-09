import { Router } from "express";
import {
  getNotificationSummary,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../controllers/notifications.controller.js";

export const notifications = Router();
notifications.get("/summary", getNotificationSummary);
notifications.get("/", getNotifications);
notifications.put("/read", markAllNotificationsRead);
notifications.put("/:id/read", markNotificationRead);
