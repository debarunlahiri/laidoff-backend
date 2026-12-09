import { query } from "../db/db.js";
import { adminQueries as sql } from "../queries/admin.queries.js";
import { defaultTemplates } from "../templates/email-content.templates.js";
import { emailVariables, renderEmail } from "../templates/email.templates.js";

export * from "../templates/email-content.templates.js";
export * from "../templates/email.templates.js";
export {
  firstNameOf,
  verificationLink,
} from "../templates/email-layout.templates.js";

// ---- Stored overrides (cached briefly) ----
let cache = null;
let loadedAt = 0;
export const clearTemplateCache = () => (cache = null);
export async function loadStoredTemplates() {
  if (cache && Date.now() - loadedAt < 15000) return cache;
  let rows = [];
  try {
    rows = await query(sql.listTemplates);
  } catch {
    // Table missing or database unavailable: use built-in defaults.
  }
  cache = Object.fromEntries(
    rows.map((row) => [
      row.key,
      { content: row.content, updatedAt: row.updatedAt },
    ]),
  );
  loadedAt = Date.now();
  return cache;
}
export const effectiveContent = (key, stored = {}) => ({
  ...defaultTemplates[key],
  ...stored,
});

// Loads any admin overrides and renders. Used when actually sending.
export async function buildEmail(key, user, options = {}) {
  const stored = (await loadStoredTemplates())[key]?.content;
  const vars = emailVariables({
    name: user.name,
    email: user.email,
    token: options.token,
    hours: options.hours,
  });
  return renderEmail(key, effectiveContent(key, stored), vars, options);
}
