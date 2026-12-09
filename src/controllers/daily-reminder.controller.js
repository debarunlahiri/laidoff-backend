import { query } from "../db/db.js";
import { dailyReminderQueries } from "../queries/daily-reminders.queries.js";

// One reminder per UTC day, rotating through the active rows.
export const getDailyReminder = async (_req, res) => {
  const rows = await query(dailyReminderQueries.listActive);
  if (!rows.length) return res.status(204).end();
  res.json(rows[Math.floor(Date.now() / 86400000) % rows.length]);
};
