import { Router } from "express";
import {
  documentUpload,
  getReferrals,
  createDocuments,
  getDocumentsByDocId,
  createReferrals,
  updateReferralsById,
  putReferralsByIdShare,
  deleteReferralsById,
  createReferralsByIdRequests,
  getReferralsByIdRequests,
  updateReferralsByIdRequestsByUserId,
  deleteReferralsByIdRequests,
  putReferralsByIdFeedback,
  deleteReferralsByIdFeedback,
} from "../controllers/referrals.controller.js";

export const referrals = Router();
referrals.get("/", getReferrals);
referrals.post(
  "/documents",
  documentUpload.single("document"),
  createDocuments,
);
referrals.get("/documents/:docId", getDocumentsByDocId);
referrals.post("/", createReferrals);
referrals.patch("/:id", updateReferralsById);
referrals.put("/:id/share", putReferralsByIdShare);
referrals.delete("/:id", deleteReferralsById);
referrals.post("/:id/requests", createReferralsByIdRequests);
referrals.get("/:id/requests", getReferralsByIdRequests);
referrals.patch("/:id/requests/:userId", updateReferralsByIdRequestsByUserId);
referrals.delete("/:id/requests", deleteReferralsByIdRequests);
// Only people who asked for this referral can say whether it helped.
referrals.put("/:id/feedback", putReferralsByIdFeedback);
referrals.delete("/:id/feedback", deleteReferralsByIdFeedback);
