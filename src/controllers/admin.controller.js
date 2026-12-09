import { z } from "zod";
import { query } from "../db/db.js";
import { HttpError, page, text, uuid } from "../utils/http.js";
import { config } from "../config/config.js";
import { adminQueries as sql } from "../queries/admin.queries.js";
import { emailConfigured, sendMail } from "../services/email.js";
import {
  emailSettingsSchema,
  getEmailSettings,
  resetEmailSettings,
  saveEmailSettings,
} from "../services/email-settings.js";
import {
  clearTemplateCache,
  defaultTemplates,
  effectiveContent,
  emailVariables,
  loadStoredTemplates,
  renderEmail,
  templateKeys,
  templateMeta,
} from "../services/email-templates.js";
import {
  sendVerificationEmail,
  sendWelcomeEmail,
} from "../services/email-verification.js";

export const routeNotFound = async (req, res, next) => {
  const [row] = await query(sql.isAdmin, [req.user.id]);
  if (!row?.isAdmin)
    return res.status(404).json({ error: { message: "Route not found" } });
  next();
};

const like = (value) => `%${value.replace(/[\\%_]/g, "\\$&")}%`;

const templateKey = (value) => {
  if (!templateKeys.includes(value))
    throw new HttpError(404, "Unknown template");
  return value;
};

const str = (max) => z.string().max(max);

const contentSchema = z
  .strictObject({
    subject: str(200),
    preheader: str(200),
    heading: str(200),
    intro: str(3000),
    buttonLabel: str(60),
    footerNote: str(1000),
    notice: str(1000),
    signoff: str(300),
    featuresTitle: str(100),
    stepsTitle: str(100),
    features: z
      .array(z.strictObject({ icon: str(40), title: str(100), text: str(500) }))
      .max(8),
    steps: z.array(z.strictObject({ title: str(100), text: str(500) })).max(6),
    htmlOverride: str(60000),
  })
  .partial();

export const getOverview = async (_req, res) => {
  const [users] = await query(sql.userStats);
  const byStatus = Object.fromEntries(
    (await query(sql.emailStats)).map((r) => [r.status, r.total]),
  );
  res.json({
    users,
    smtpConfigured: emailConfigured(),
    emailsLast7Days: {
      sent: byStatus.sent ?? 0,
      failed: byStatus.failed ?? 0,
      skipped: byStatus.skipped ?? 0,
    },
    sentByTemplate: await query(sql.emailStatsByTemplate),
  });
};

export const getEmailTemplates = async (_req, res) => {
  const stored = await loadStoredTemplates();
  res.json(
    templateKeys.map((key) => ({
      key,
      ...templateMeta[key],
      customized: Boolean(stored[key]),
      updatedAt: stored[key]?.updatedAt ?? null,
      content: effectiveContent(key, stored[key]?.content),
      defaults: defaultTemplates[key],
    })),
  );
};

export const putEmailTemplatesByKey = async (req, res) => {
  const key = templateKey(req.params.key);
  const content = contentSchema.parse(req.body);
  await query(sql.saveTemplate, [key, JSON.stringify(content), req.user.id]);
  clearTemplateCache();
  res.status(204).end();
};

export const deleteEmailTemplatesByKey = async (req, res) => {
  await query(sql.deleteTemplate, [templateKey(req.params.key)]);
  clearTemplateCache();
  res.status(204).end();
};

const sampleVars = (name = "Alex Morgan", email = "alex@example.com") =>
  emailVariables({ name, email });

export const createEmailTemplatesByKeyPreview = async (req, res) => {
  const key = templateKey(req.params.key);
  const body = z
    .object({
      content: contentSchema.optional(),
      verified: z.boolean().optional(),
    })
    .parse(req.body ?? {});
  const stored = (await loadStoredTemplates())[key]?.content;
  res.json(
    renderEmail(
      key,
      effectiveContent(key, body.content ?? stored),
      sampleVars(),
      {
        verified: body.verified ?? false,
      },
    ),
  );
};

export const createEmailTemplatesByKeyTest = async (req, res) => {
  const key = templateKey(req.params.key);
  const body = z
    .object({
      to: z.email().max(254).optional(),
      content: contentSchema.optional(),
    })
    .parse(req.body ?? {});
  const [me] = await query(sql.userEmail, [req.user.id]);
  const to = body.to ?? me.email;
  const stored = (await loadStoredTemplates())[key]?.content;
  const mail = renderEmail(
    key,
    effectiveContent(key, body.content ?? stored),
    sampleVars(me.name, to),
  );
  const sent = await sendMail({
    to,
    template: key,
    userId: req.user.id,
    ...mail,
    subject: `[Test] ${mail.subject}`,
  });
  res.json({ sent, to });
};

export const getEmailSettings2 = async (_req, res) => {
  res.json({
    settings: await getEmailSettings(),
    smtpConfigured: emailConfigured(),
    smtpHost: config.SMTP_HOST,
    smtpUser: config.SMTP_USER,
  });
};

export const putEmailSettings = async (req, res) => {
  const patch = emailSettingsSchema.parse(req.body);
  res.json({ settings: await saveEmailSettings(patch, req.user.id) });
};

export const deleteEmailSettings = async (_req, res) => {
  res.json({ settings: await resetEmailSettings() });
};

export const getEmailLogs = async (req, res) => {
  const { limit, offset } = page(req);
  const filters = z
    .object({
      status: z.enum(["sent", "failed", "skipped"]).optional(),
      search: z.string().max(160).optional(),
    })
    .parse(req.query);
  const conditions = [];
  const params = [];
  if (filters.status) {
    conditions.push(sql.logStatusEquals);
    params.push(filters.status);
  }
  if (filters.search?.trim()) {
    conditions.push(sql.recipientMatches);
    params.push(like(filters.search.trim()));
  }
  const where = conditions.length ? sql.whereClause(conditions) : "";
  const [{ total }] = await query(sql.countLogs(where), params);
  res.json({
    total,
    items: await query(sql.listLogs(where), [...params, limit, offset]),
  });
};

export const getUsers = async (req, res) => {
  const { limit, offset } = page(req);
  const filters = z
    .object({
      search: z.string().max(160).optional(),
      verified: z.enum(["all", "yes", "no"]).default("all"),
      status: z
        .enum(["all", "active", "suspended", "deactivated"])
        .default("all"),
      role: z.enum(["all", "admin", "member"]).default("all"),
      badge: z.enum(["all", "blue", "gold", "none"]).default("all"),
    })
    .parse(req.query);
  const conditions = [];
  const params = [];
  if (filters.search?.trim()) {
    conditions.push(sql.userSearchFilter);
    params.push(like(filters.search.trim()), like(filters.search.trim()));
  }
  if (filters.verified === "yes") conditions.push(sql.emailVerifiedAtPresent);
  if (filters.verified === "no") conditions.push(sql.emailVerifiedAtMissing);
  if (filters.status !== "all") {
    conditions.push(sql.accountStatusEquals);
    params.push(filters.status);
  }
  if (filters.role !== "all")
    conditions.push(`is_admin=${filters.role === "admin"}`);
  if (filters.badge === "none") conditions.push(sql.verifiedBadgeMissing);
  else if (filters.badge !== "all") {
    conditions.push(sql.verifiedBadgeEquals);
    params.push(filters.badge);
  }
  const where = conditions.length ? sql.whereClause(conditions) : "";
  const [{ total }] = await query(sql.countUsers(where), params);
  res.json({
    total,
    items: await query(sql.listUsers(where), [...params, limit, offset]),
  });
};

export const updateUsersById = async (req, res) => {
  const id = uuid(req.params.id);
  const patch = z
    .strictObject({
      name: text(100),
      emailVerified: z.boolean(),
      accountStatus: z.enum(["active", "suspended", "deactivated"]),
      isAdmin: z.boolean(),
      badge: z.enum(["blue", "gold"]).nullable(),
      reminderCount: z.number().int().min(0).max(32767),
    })
    .partial()
    .parse(req.body);
  if (
    id === req.user.id &&
    (patch.isAdmin === false ||
      (patch.accountStatus && patch.accountStatus !== "active"))
  )
    throw new HttpError(
      400,
      "You can't remove your own admin access or suspend yourself",
    );
  const assignments = [];
  const params = [];
  if (patch.name !== undefined)
    (assignments.push(sql.fullNameEquals), params.push(patch.name));
  if (patch.emailVerified !== undefined)
    assignments.push(
      patch.emailVerified
        ? sql.emailVerifiedAtSetIfEmpty
        : "email_verified_at=NULL",
    );
  if (patch.accountStatus !== undefined)
    (assignments.push(sql.accountStatusEquals),
      params.push(patch.accountStatus));
  if (patch.isAdmin !== undefined)
    (assignments.push(sql.isAdminEquals), params.push(patch.isAdmin));
  if (patch.badge !== undefined)
    (assignments.push(sql.verifiedBadgeEquals), params.push(patch.badge));
  if (patch.reminderCount !== undefined)
    (assignments.push(sql.reminderCountEquals),
      params.push(patch.reminderCount));
  if (!assignments.length) throw new HttpError(400, "Nothing to update");
  const result = await query(sql.updateUser(assignments), [...params, id]);
  if (!result.affectedRows) throw new HttpError(404, "User not found");
  const [user] = await query(sql.findUser, [id]);
  res.json(user);
};

async function targetUser(req) {
  const [user] = await query(sql.findUser, [uuid(req.params.id)]);
  if (!user) throw new HttpError(404, "User not found");
  return user;
}

export const createUsersByIdSendVerification = async (req, res) => {
  const user = await targetUser(req);
  if (user.emailVerifiedAt)
    throw new HttpError(400, "This email is already verified");
  res.json({ sent: await sendVerificationEmail(user) });
};

export const createUsersByIdSendWelcome = async (req, res) => {
  const user = await targetUser(req);
  res.json({
    sent: await sendWelcomeEmail(user, Boolean(user.emailVerifiedAt)),
  });
};

export const deleteUsersById = async (req, res) => {
  const id = uuid(req.params.id);
  if (id === req.user.id)
    throw new HttpError(400, "You can't delete your own account");
  const result = await query(sql.deleteUser, [id]);
  if (!result.affectedRows) throw new HttpError(404, "User not found");
  res.json({ deleted: true });
};
