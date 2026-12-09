import { Router } from "express";
import { adminManage } from "./admin-manage.routes.js";
import {
  getAnalytics,
  getSystem,
  getUsersById,
  createUsersByIdRevokeSessions,
  createUsersByIdSetPassword,
  getAgentKeys,
  createAgentKeys,
  createAgentKeysByIdRevoke,
  getPosts,
  createPostsBulkDelete,
  getPostsById,
  updatePostsById,
  createPostsByIdReportsResolve,
  createPostsByIdWarn,
  deleteCommentsById,
  deletePostsById,
  getReports,
  updateReportsByKindById,
  getWorkforce,
  updateWorkforceById,
  getHashtags,
  getHashtagsByTagPosts,
  getReferrals,
  updateReferralsById,
  getNotes,
  updateNotesById,
  getAudit,
} from "../controllers/admin-console.controller.js";

// Mounted behind the administrator check in admin.js. Every mutation here is
// also written to audit_logs by the request-logging middleware.
export const adminConsole = Router();
// Create / catalog endpoints. Registered first so static paths such as
// /posts/bulk-delete-style routes never fall into a `:id` handler.
adminConsole.use(adminManage);
// ---------- Dashboard ----------
adminConsole.get("/analytics", getAnalytics);
// ---------- System health ----------
adminConsole.get("/system", getSystem);
// ---------- Users ----------
adminConsole.get("/users/:id", getUsersById);
adminConsole.post("/users/:id/revoke-sessions", createUsersByIdRevokeSessions);
adminConsole.post("/users/:id/set-password", createUsersByIdSetPassword);
// ---------- Agent API keys (see AGENT_API.md) ----------
// The key itself is returned once, on creation, as `apiKey` (redacted in logs);
// only its hash is stored, so it can never be shown again.
adminConsole.get("/agent-keys", getAgentKeys);
adminConsole.post("/agent-keys", createAgentKeys);
adminConsole.post("/agent-keys/:id/revoke", createAgentKeysByIdRevoke);
// ---------- Content ----------
adminConsole.get("/posts", getPosts);
adminConsole.post("/posts/bulk-delete", createPostsBulkDelete);
adminConsole.get("/posts/:id", getPostsById);
adminConsole.patch("/posts/:id", updatePostsById);
adminConsole.post("/posts/:id/reports/resolve", createPostsByIdReportsResolve);
// Emails the author a friendly warning about this post (reason + optional note).
adminConsole.post("/posts/:id/warn", createPostsByIdWarn);
adminConsole.delete("/comments/:id", deleteCommentsById);
adminConsole.delete("/posts/:id", deletePostsById);
// ---------- Moderation queue ----------
adminConsole.get("/reports", getReports);
adminConsole.patch("/reports/:kind/:id", updateReportsByKindById);
// ---------- Layoff report verification ----------
adminConsole.get("/workforce", getWorkforce);
adminConsole.patch("/workforce/:id", updateWorkforceById);
// ---------- Hashtags ----------
adminConsole.get("/hashtags", getHashtags);
adminConsole.get("/hashtags/:tag/posts", getHashtagsByTagPosts);
// ---------- Referrals (admin) ----------
adminConsole.get("/referrals", getReferrals);
adminConsole.patch("/referrals/:id", updateReferralsById);
// ---------- Community notes ----------
adminConsole.get("/notes", getNotes);
adminConsole.patch("/notes/:id", updateNotesById);
// ---------- Audit trail ----------
adminConsole.get("/audit", getAudit);
