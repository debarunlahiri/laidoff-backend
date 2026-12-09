import { Router } from "express";
import {
  createReports,
  getInsights,
  getReports,
} from "../controllers/insights.controller.js";

export const insights = Router();
insights.post("/reports", createReports);
insights.get("/", getInsights);
insights.get("/reports", getReports);
