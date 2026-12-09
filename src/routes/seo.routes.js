import { Router } from "express";
import { getSitemap } from "../controllers/seo.controller.js";

export const seo = Router();
// Feeds the web apps' sitemap.xml. Public, cached, and limited to indexable rows.
seo.get("/sitemap", getSitemap);
