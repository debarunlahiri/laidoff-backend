import { Router } from "express";
import {
  getLookupsUsers,
  getLookupsCompanies,
  getCompanies,
  getCompaniesById,
  createCompanies,
  putCompaniesById,
  createUsers,
  createPosts,
  createReferrals,
  createWorkforce,
  getReportOptions,
  getReportOptionsById,
  createReportOptions,
  putReportOptionsById,
  createReportOptionsReorder,
  deleteReportOptionsById,
  getHashtagCatalog,
  getHashtagCatalogByTag,
  createHashtagCatalog,
  putHashtagCatalogByTag,
  deleteHashtagCatalogByTag,
} from "../controllers/admin-manage.controller.js";

// Admin "create" and catalog-management endpoints. Mounted by admin-console.js,
// so every route already requires an administrator and is audited.
export const adminManage = Router();
// ---------- Pickers ----------
adminManage.get("/lookups/users", getLookupsUsers);
adminManage.get("/lookups/companies", getLookupsCompanies);
adminManage.get("/companies", getCompanies);
adminManage.get("/companies/:id", getCompaniesById);
adminManage.post("/companies", createCompanies);
adminManage.put("/companies/:id", putCompaniesById);
// ---------- Users ----------
adminManage.post("/users", createUsers);
// ---------- Posts ----------
adminManage.post("/posts", createPosts);
// ---------- Referrals ----------
adminManage.post("/referrals", createReferrals);
// ---------- Layoff / workforce reports ----------
adminManage.post("/workforce", createWorkforce);
adminManage.get("/report-options", getReportOptions);
adminManage.get("/report-options/:id", getReportOptionsById);
adminManage.post("/report-options", createReportOptions);
adminManage.put("/report-options/:id", putReportOptionsById);
adminManage.post("/report-options/reorder", createReportOptionsReorder);
adminManage.delete("/report-options/:id", deleteReportOptionsById);
adminManage.get("/hashtag-catalog", getHashtagCatalog);
adminManage.get("/hashtag-catalog/:tag", getHashtagCatalogByTag);
adminManage.post("/hashtag-catalog", createHashtagCatalog);
adminManage.put("/hashtag-catalog/:tag", putHashtagCatalogByTag);
adminManage.delete("/hashtag-catalog/:tag", deleteHashtagCatalogByTag);
