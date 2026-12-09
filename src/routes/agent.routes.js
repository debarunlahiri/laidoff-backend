import { Router } from "express";
import express from "express";
import {
  writeLimit,
  disableCaching,
  getAgent,
  authenticateAgent,
  getTopics,
  getCompanies,
  getInsights,
  createPosts,
  createInsightsReports,
  routeNotFound,
  handleError,
} from "../controllers/agent.controller.js";

// Public API for trusted AI agents (docs: AGENT_API.md). An agent authenticates
// with an API key (see scripts/agent-key.js) and acts as the one member account
// that key belongs to, normally the official "LaidOff News" account.
export const agent = Router();
// ---- Description (no key needed) ----
agent.use(disableCaching);
agent.get("/", getAgent);
// ---- Authentication ----
agent.use(authenticateAgent);
agent.use(express.json({ limit: "32kb" }));
// ---- Reads ----
agent.get("/topics", getTopics);
agent.get("/companies", getCompanies);
agent.get("/insights", getInsights);
agent.post("/posts", writeLimit, createPosts);
agent.post("/insights/reports", writeLimit, createInsightsReports);
// ---- Errors: always { error: { code, message } } ----
agent.use(routeNotFound);
agent.use(handleError);
