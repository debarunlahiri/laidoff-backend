import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { adminSupport } from "./support.routes.js";
import { adminConsole } from "./admin-console.routes.js";
import {
  routeNotFound,
  getOverview,
  getEmailTemplates,
  putEmailTemplatesByKey,
  deleteEmailTemplatesByKey,
  createEmailTemplatesByKeyPreview,
  createEmailTemplatesByKeyTest,
  getEmailSettings2,
  putEmailSettings,
  deleteEmailSettings,
  getEmailLogs,
  getUsers,
  updateUsersById,
  createUsersByIdSendVerification,
  createUsersByIdSendWelcome,
  deleteUsersById,
} from "../controllers/admin.controller.js";

export const admin = Router();
// Every admin route needs an active administrator account. Everyone else gets the
// exact response an unknown URL gets, so the admin API's existence isn't revealed.
admin.use(
  rateLimit({
    windowMs: 60000,
    limit: 120,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: { message: "Too many requests" } },
  }),
  routeNotFound,
);
admin.use("/support", adminSupport);
admin.use(adminConsole);
// ---------- Overview ----------
admin.get("/overview", getOverview);
// ---------- Templates ----------
admin.get("/email/templates", getEmailTemplates);
admin.put("/email/templates/:key", putEmailTemplatesByKey);
admin.delete("/email/templates/:key", deleteEmailTemplatesByKey);
admin.post("/email/templates/:key/preview", createEmailTemplatesByKeyPreview);
admin.post("/email/templates/:key/test", createEmailTemplatesByKeyTest);
// ---------- Settings ----------
admin.get("/email/settings", getEmailSettings2);
admin.put("/email/settings", putEmailSettings);
admin.delete("/email/settings", deleteEmailSettings);
// ---------- Delivery log ----------
admin.get("/email/logs", getEmailLogs);
// ---------- Users ----------
admin.get("/users", getUsers);
admin.patch("/users/:id", updateUsersById);
admin.post("/users/:id/send-verification", createUsersByIdSendVerification);
admin.post("/users/:id/send-welcome", createUsersByIdSendWelcome);
// Permanently removes the user and all their content (cascade).
admin.delete("/users/:id", deleteUsersById);
