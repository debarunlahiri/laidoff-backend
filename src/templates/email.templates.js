import {
  BRAND,
  MUTED,
  appUrl,
  featureIcon,
  escapeHtml,
  firstNameOf,
  fill,
  rich,
  plain,
  paragraphs,
  button,
  h1,
  layout,
  verificationLink,
} from "./email-layout.templates.js";
import { warningReasons, warningTypes } from "./email-content.templates.js";
import { config } from "../config/config.js";

export function emailVariables({
  name,
  email = "",
  token = "SAMPLE_TOKEN",
  hours,
}) {
  return {
    name,
    firstName: firstNameOf(name),
    email,
    link: verificationLink(token),
    appUrl: appUrl(),
    hours: hours ?? config.EMAIL_VERIFICATION_HOURS,
  };
}

// Pure render: content (defaults + overrides) + variables -> { subject, html, text }.
export function renderEmail(key, content, vars, { verified = false } = {}) {
  const subject = plain(content.subject, vars).replace(/\s+/g, " ").trim();
  if (content.htmlOverride?.trim()) {
    const safe = Object.fromEntries(
      Object.entries(vars).map(([k, v]) => [k, escapeHtml(v)]),
    );
    const html = fill(content.htmlOverride, safe);
    return {
      subject,
      html,
      text: html
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    };
  }
  if (key === "welcome") {
    const features = (content.features ?? [])
      .map(
        (f) =>
          `<tr><td width="48" valign="top" style="padding:0 0 18px"><div style="width:40px;height:40px;line-height:40px;text-align:center;font-size:20px;background:#eef2ff;border-radius:10px">${featureIcon(f.icon)}</div></td><td valign="top" style="padding:0 0 18px 6px"><div style="font-weight:700;font-size:16px">${rich(f.title, vars)}</div><div style="color:${MUTED};font-size:15px;line-height:1.55;margin-top:2px">${rich(f.text, vars)}</div></td></tr>`,
      )
      .join("");
    const steps = (content.steps ?? [])
      .map(
        (s, i) =>
          `<tr><td width="36" valign="top" style="padding:0 0 14px"><div style="width:26px;height:26px;line-height:26px;text-align:center;border-radius:50%;background:${BRAND};color:#fff;font-weight:700;font-size:13px">${i + 1}</div></td><td valign="top" style="padding:0 0 14px 4px;font-size:15px;line-height:1.55"><strong>${rich(s.title, vars)}.</strong> <span style="color:${MUTED}">${rich(s.text, vars)}</span></td></tr>`,
      )
      .join("");
    const notice =
      verified || !content.notice?.trim()
        ? ""
        : `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px"><tr><td style="background:#fff8e6;border:1px solid #f0d28a;border-radius:10px;padding:14px 16px;font-size:14px;line-height:1.55;color:#6b4a00">${rich(content.notice, vars)}</td></tr></table>`;
    const html = layout({
      preheader: plain(content.preheader, vars),
      bodyHtml: `${h1(rich(content.heading, vars))}
<div style="margin:0 0 22px">${paragraphs(content.intro, vars)}</div>
${notice}
${features ? `<h2 style="margin:0 0 16px;font-size:18px">${rich(content.featuresTitle, vars)}</h2><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${features}</table>` : ""}
${steps ? `<h2 style="margin:12px 0 16px;font-size:18px">${rich(content.stepsTitle, vars)}</h2><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${steps}</table>` : ""}
${content.buttonLabel ? button(plain(content.buttonLabel, vars), vars.appUrl) : ""}
<p style="margin:20px 0 0;color:${MUTED};font-size:14px">${rich(content.signoff, vars)}</p>`,
    });
    const text = [
      plain(content.heading, vars),
      "",
      plain(content.intro, vars),
      "",
      !verified && content.notice?.trim()
        ? `${plain(content.notice, vars)}\n`
        : "",
      plain(content.featuresTitle, vars) + ":",
      ...(content.features ?? []).map(
        (f) => `- ${plain(f.title, vars)}: ${plain(f.text, vars)}`,
      ),
      "",
      plain(content.stepsTitle, vars) + ":",
      ...(content.steps ?? []).map(
        (s, i) => `${i + 1}. ${plain(s.title, vars)}. ${plain(s.text, vars)}`,
      ),
      "",
      `${plain(content.buttonLabel, vars)}: ${vars.appUrl}`,
      "",
      plain(content.signoff, vars),
    ].join("\n");
    return { subject, html, text };
  }
  // verification + reminder
  const footer = `This link expires in ${escapeHtml(vars.hours)} hours. Button not working? Paste this address into your browser:<br><a href="${escapeHtml(vars.link)}" style="color:${BRAND};word-break:break-all">${escapeHtml(vars.link)}</a>${content.footerNote?.trim() ? `<br><br>${rich(content.footerNote, vars)}` : ""}`;
  const html = layout({
    preheader: plain(content.preheader, vars),
    bodyHtml: `${h1(rich(content.heading, vars))}
${paragraphs(content.intro, vars)}
${button(plain(content.buttonLabel, vars), vars.link)}`,
    footer,
  });
  const text = `${plain(content.heading, vars)}\n\n${plain(content.intro, vars)}\n\n${plain(content.buttonLabel, vars)}: ${vars.link}\n\nThis link expires in ${vars.hours} hours.${content.footerNote?.trim() ? `\n${plain(content.footerNote, vars)}` : ""}`;
  return { subject, html, text };
}

export function renderWarningEmail({
  name,
  reason,
  excerpt,
  note,
  type = "warning",
}) {
  const kind = warningTypes[type] ?? warningTypes.warning;
  const info = warningReasons[reason] ?? warningReasons.other;
  const first = firstNameOf(name);
  const guidelines = `${appUrl()}/community-guidelines`;
  const quote = String(excerpt ?? "")
    .trim()
    .slice(0, 280);
  const subject = kind.subject;
  const html = layout({
    preheader: kind.preheader,
    bodyHtml: `${h1(`A quick note, ${escapeHtml(first)}`)}
<p style="margin:0 0 14px">We're writing about a recent post of yours. <strong>${escapeHtml(info.label)}</strong></p>
<p style="margin:0 0 14px">${escapeHtml(info.text)}</p>
${
  quote
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 18px"><tr><td style="background:#f3f5f9;border-left:4px solid ${BRAND};border-radius:6px;padding:12px 14px;font-size:14px;color:${MUTED}">${escapeHtml(quote)}${String(excerpt).trim().length > 280 ? "…" : ""}</td></tr></table>`
    : ""
}
${note?.trim() ? `<p style="margin:0 0 14px"><strong>A note from our team:</strong><br>${escapeHtml(note.trim()).replace(/\n/g, "<br>")}</p>` : ""}
<p style="margin:0 0 14px">${escapeHtml(kind.closing)}</p>
${button("Read the community guidelines", guidelines)}
<p style="margin:20px 0 0;color:${MUTED};font-size:14px">Thank you for helping keep the circle a kind place,<br>The LaidOffCircle team</p>`,
  });
  const text = [
    `A quick note, ${first}`,
    "",
    `We're writing about a recent post of yours. ${info.label}`,
    info.text,
    quote ? `\n"${quote}"` : "",
    note?.trim() ? `\nA note from our team: ${note.trim()}` : "",
    "",
    kind.closing,
    `Community guidelines: ${guidelines}`,
    "",
    "Thank you for helping keep the circle a kind place,",
    "The LaidOffCircle team",
  ].join("\n");
  return { subject, html, text };
}

// Security notice sent whenever a password changes. `by` is "user" (the member
// changed it themselves) or "admin" (an administrator set a new one). The
// password itself is never included.
export function renderPasswordChangedEmail({ name, by = "user" }) {
  const first = firstNameOf(name);
  const byAdmin = by === "admin";
  const subject = byAdmin
    ? "An administrator changed your LaidOffCircle password"
    : "Your LaidOffCircle password was changed";
  const what = byAdmin
    ? "A LaidOffCircle administrator set a new password for your account. You have been signed out on all devices."
    : "The password for your LaidOffCircle account was just changed. Your other devices have been signed out.";
  const next = byAdmin
    ? "Sign in with the new password you were given. If you were not expecting this, reply to this email so we can look into it."
    : "If this was you, there is nothing more to do. If it was not, reply to this email right away so we can secure your account.";
  const when = `${new Date().toUTCString()}`;
  const html = layout({
    preheader: subject,
    bodyHtml: `${h1(`Your password was changed, ${escapeHtml(first)}`)}
<p style="margin:0 0 14px">${escapeHtml(what)}</p>
<p style="margin:0 0 14px;color:${MUTED};font-size:14px">${escapeHtml(when)}</p>
<p style="margin:0 0 14px">${escapeHtml(next)}</p>
${button("Sign in", `${appUrl()}/login`)}
<p style="margin:20px 0 0;color:${MUTED};font-size:14px">The LaidOffCircle team</p>`,
  });
  const text = [
    `Your password was changed, ${first}`,
    "",
    what,
    when,
    "",
    next,
    `Sign in: ${appUrl()}/login`,
    "",
    "The LaidOffCircle team",
  ].join("\n");
  return { subject, html, text };
}
