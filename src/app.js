import { applicationQueries } from "./queries/application.queries.js";
import { requestLogging } from "./middleware/request-logging.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { config } from "./config/config.js";
import { query } from "./db/db.js";
import { authenticate } from "./middleware/auth.js";
import { issueTicket } from "./services/realtime.js";
import { HttpError } from "./utils/http.js";
import { createAuthenticationRouter } from "./routes/auth.routes.js";
import { people } from "./routes/people.routes.js";
import { posts } from "./routes/posts.routes.js";
import { referrals } from "./routes/referrals.routes.js";
import { messages } from "./routes/messages.routes.js";
import { insights } from "./routes/insights.routes.js";
import { uploads } from "./routes/uploads.routes.js";
import { search } from "./routes/search.routes.js";
import { admin } from "./routes/admin.routes.js";
import { support } from "./routes/support.routes.js";
import { agent } from "./routes/agent.routes.js";
import { seo } from "./routes/seo.routes.js";
import { enforceVerification } from "./middleware/verification-gate.js";
import { cacheResponses } from "./middleware/response-cache.js";
import { notifications } from "./routes/notifications.routes.js";
import { dailyReminder } from "./routes/daily-reminder.routes.js";
import { errorHandler } from "./middleware/error-handler.js";
export function createApp({ verifyGoogle } = {}) {
  const app = express();
  app.disable("x-powered-by");
  if (config.TRUST_PROXY === "true") app.set("trust proxy", 1);
  app.use(requestLogging);
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || config.origins.includes(origin))
          return callback(null, true);
        callback(new HttpError(403, "Origin not allowed"));
      },
      methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      exposedHeaders: ["X-Request-Id"],
    }),
  );
  // Public agent API: keyed by API key instead of a member session, and it parses
  // its own bodies so every error (even bad JSON) uses the { error: { code } } shape.
  app.use(
    "/api/v1/agent",
    rateLimit({
      windowMs: 60000,
      limit: 120,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: {
        error: { code: "RATE_LIMITED", message: "Too many requests" },
      },
    }),
    agent,
  );
  app.use(express.json({ limit: "256kb" }));
  app.use(
    rateLimit({
      windowMs: 60000,
      limit: 300,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { error: { message: "Too many requests" } },
    }),
  );
  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/ready", async (_req, res) => {
    await query(applicationQueries.checkDatabase);
    res.json({ status: "ready" });
  });
  app.use(
    "/uploads",
    express.static(config.uploadDir, {
      dotfiles: "deny",
      index: false,
      immutable: true,
      maxAge: "7d",
    }),
  );
  const authLimiter = rateLimit({
    windowMs: 15 * 60000,
    limit: 30,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: { message: "Too many authentication attempts" } },
  });
  app.use(
    "/api/v1/auth",
    authLimiter,
    createAuthenticationRouter({ verifyGoogle }),
  );
  app.use("/api/v1", async (req, res, next) => {
    const publicRead =
      req.method === "GET" &&
      /^(\/daily-reminder|\/seo\/sitemap|\/search|\/posts(?:\/topics|\/topic-options|\/[a-zA-Z0-9-]+(?:\/comments)?)?|\/referrals|\/companies(?:\/[a-zA-Z0-9-]+)?|\/users(?:\/[a-zA-Z0-9_-]+(?:\/stats)?)?|\/insights(?:\/[-a-zA-Z0-9_]+)*)\/?$/.test(
        req.path,
      );
    if (publicRead && !req.headers.authorization) {
      req.user = { id: null };
      return next();
    }
    let signedIn = false;
    await authenticate(req, res, () => (signedIn = true));
    if (!signedIn) return;
    // Unverified members: read-only for the grace period, then locked out.
    await enforceVerification(req);
    next();
  });
  // Same answer for everyone, so a short shared cache removes repeat database work.
  app.use("/api/v1/insights", cacheResponses(60000));
  app.use("/api/v1/seo", cacheResponses(900000), seo);
  app.use("/api/v1/posts/topic-options", cacheResponses(300000));
  app.use("/api/v1/daily-reminder", cacheResponses(300000));
  // One-time ticket for opening the WebSocket (see realtime.js).
  app.post("/api/v1/ws-ticket", (req, res) => {
    res.json({ ticket: issueTicket(req.user.id), expiresIn: 30 });
  });
  app.use("/api/v1/daily-reminder", dailyReminder);
  app.use("/api/v1/admin", admin);
  app.use("/api/v1/support", support);
  app.use("/api/v1", people);
  app.use("/api/v1/posts", posts);
  app.use("/api/v1/referrals", referrals);
  app.use("/api/v1/conversations", messages);
  app.use("/api/v1/insights", insights);
  app.use("/api/v1/uploads", uploads);
  app.use(
    "/api/v1/search",
    rateLimit({
      windowMs: 60000,
      limit: 120,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { error: { message: "Too many searches. Slow down a little." } },
    }),
    search,
  );
  app.use("/api/v1/notifications", notifications);
  app.use((_req, res) =>
    res.status(404).json({ error: { message: "Route not found" } }),
  );
  app.use(errorHandler);
  return app;
}
