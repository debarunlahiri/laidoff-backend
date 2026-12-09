import { query } from "../db/db.js";
import { applicationQueries } from "../queries/application.queries.js";
import { HttpError, page, uuid } from "../utils/http.js";

export const getNotificationSummary = async (req, res) => {
  const [summary] = await query(
    applicationQueries.notificationSummary,
    Array(4).fill(req.user.id),
  );
  res.json(summary);
};

export const getNotifications = async (req, res) => {
  const { limit, offset } = page(req);
  res.json(
    await query(applicationQueries.listNotifications({ limit, offset }), [
      req.user.id,
    ]),
  );
};

export const markAllNotificationsRead = async (req, res) => {
  await query(applicationQueries.markAllNotificationsRead, [req.user.id]);
  res.status(204).end();
};

export const markNotificationRead = async (req, res) => {
  const result = await query(applicationQueries.markNotificationRead, [
    uuid(req.params.id),
    req.user.id,
  ]);
  if (!result.affectedRows) throw new HttpError(404, "Notification not found");
  res.status(204).end();
};
