import { ZodError } from "zod";
import multer from "multer";
import { config } from "../config/config.js";
import { HttpError } from "../utils/http.js";
import { applicationLog } from "../utils/logger.js";

export function errorHandler(error, _req, res, _next) {
  const safeErrorMessage =
    error instanceof ZodError
      ? "Request validation failed"
      : error.type === "entity.parse.failed"
        ? "Invalid JSON request body"
        : error.message;
  const loggedError = {
    name: error.name,
    code: error.code,
    stack: `${error.name}: ${safeErrorMessage}\n${(error.stack ?? "")
      .split("\n")
      .filter((line) => /^\s+at /.test(line))
      .join("\n")}`,
  };
  void applicationLog(
    (error instanceof HttpError && error.status < 500) ||
      error instanceof ZodError
      ? "warn"
      : "error",
    "http.request.error",
    safeErrorMessage,
    { method: _req.method, path: _req.path, errorCode: error.code ?? null },
    loggedError,
  );
  if (error instanceof ZodError)
    return res.status(400).json({
      error: {
        message: "Validation failed",
        issues: error.issues.map(({ path, message }) => ({
          path,
          message,
        })),
      },
    });
  if (error instanceof multer.MulterError)
    return res
      .status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400)
      .json({ error: { message: "Upload rejected: " + error.message } });
  if (error.code === "23505")
    /* unique_violation */
    return res
      .status(409)
      .json({ error: { message: "This record already exists" } });
  if (error.code === "23503")
    /* foreign_key_violation */
    return res
      .status(400)
      .json({ error: { message: "Referenced record no longer exists" } });
  const status =
    error instanceof HttpError
      ? error.status
      : error.type === "entity.too.large"
        ? 413
        : error.type === "entity.parse.failed"
          ? 400
          : 500;

  // Development only: print and return the real error (never in production).
  const debug =
    status === 500 && config.NODE_ENV === "development"
      ? {
          name: error.name,
          message: error.message,
          code: error.code,
          detail: error.detail,
          constraint: error.constraint,
          stack: (error.stack ?? "").split("\n").slice(0, 12),
        }
      : undefined;
  if (debug)
    console.error(`[dev] ${_req.method} ${_req.originalUrl} -> 500`, error);

  res.status(status).json({
    error: {
      ...(error.appCode && { code: error.appCode }),
      message:
        status === 500
          ? "Internal server error"
          : error.type === "entity.parse.failed"
            ? "Invalid JSON"
            : error.message,
      ...(debug && { debug }),
    },
  });
}
