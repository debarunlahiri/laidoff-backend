import { Router } from "express";
import { query } from "../db/db.js";
import { seoQueries } from "../queries/seo.queries.js";

export const seo = Router();

// Feeds the web apps' sitemap.xml. Public, cached, and limited to indexable rows.
seo.get("/sitemap", async (_req, res) => {
  const [profiles, posts, referrals] = await Promise.all([
    query(seoQueries.profiles(5000)),
    query(seoQueries.posts(20000)),
    query(seoQueries.referrals(5000)),
  ]);
  res.json({ profiles, posts, referrals });
});
