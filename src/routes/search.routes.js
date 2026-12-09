import { Router } from "express";
import { getSearch } from "../controllers/search.controller.js";

export const search = Router();
// Global search across people, posts, referrals, companies and topics.
search.get("/", getSearch);
