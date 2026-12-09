import { config } from "../config/config.js";

export const BRAND = "#3159df";
export const INK = "#182338";
export const MUTED = "#64748b";
export const font =
  "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
export const appUrl = () => config.APP_URL.replace(/\/+$/, "");

// Icon fonts don't work in email clients, so a feature's icon is the name of a
// PNG served by the web app (public/email-icons/<name>.png). Anything else,
// such as an emoji from an edited template, is shown as plain text.
export const featureIcon = (icon = "") =>
  /^[a-z][a-z0-9-]*$/.test(icon)
    ? `<img src="${appUrl()}/email-icons/${icon}.png" width="20" height="20" alt="" style="display:inline-block;vertical-align:middle;margin-top:-2px;border:0">`
    : escapeHtml(icon);

export const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const firstNameOf = (name) =>
  String(name).trim().split(/\s+/)[0] || "there";

// ---- Text helpers ----
export const fill = (text, vars) =>
  String(text ?? "").replace(/\{\{\s*(\w+)\s*\}\}/g, (_, name) =>
    name in vars ? String(vars[name]) : "",
  );
// Plain text field -> safe HTML: escape, then allow **bold** and line breaks.
export const rich = (text, vars) =>
  escapeHtml(fill(text, vars))
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br>");
export const plain = (text, vars) =>
  fill(text, vars).replace(/\*\*(.+?)\*\*/g, "$1");
export const paragraphs = (text, vars) =>
  fill(text, vars)
    .split(/\n{2,}/)
    .filter((p) => p.trim())
    .map(
      (p) =>
        `<p style="margin:0 0 14px">${escapeHtml(p)
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/\n/g, "<br>")}</p>`,
    )
    .join("");

export const button = (label, url) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 8px"><tr><td style="background:${BRAND};border-radius:10px"><a href="${escapeHtml(url)}" style="display:inline-block;padding:14px 30px;font-family:${font};font-size:16px;font-weight:700;color:#ffffff;text-decoration:none">${escapeHtml(label)}</a></td></tr></table>`;

export function layout({ preheader, bodyHtml, footer }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#f3f5f9;font-family:${font};color:${INK}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:${BRAND};padding:26px 36px">
<div style="font-size:22px;font-weight:800;color:#ffffff;letter-spacing:-0.3px"><img src="${appUrl()}/email-icons/logo-white.png" width="30" height="30" alt="" style="display:inline-block;vertical-align:middle;margin:-4px 10px 0 0;border:0">LaidOffCircle</div>
<div style="font-size:13px;color:#d6defa;margin-top:4px">Laid off, not disconnected.</div>
</td></tr>
<tr><td style="padding:36px 36px 32px;font-size:16px;line-height:1.65">${bodyHtml}</td></tr>
<tr><td style="padding:0 36px 32px;font-size:12px;line-height:1.6;color:${MUTED}">${footer ?? ""}</td></tr>
</table>
<p style="font-size:12px;color:#94a3b8;margin:18px 0 0;line-height:1.6">You're receiving this because an account was created with this email address on LaidOffCircle.<br>This is an automated message, please do not reply.</p>
</td></tr></table></body></html>`;
}

export const verificationLink = (token) =>
  `${appUrl()}/verify-email?token=${encodeURIComponent(token)}`;

export const h1 = (html) =>
  `<h1 style="margin:0 0 14px;font-size:26px;line-height:1.25;letter-spacing:-0.4px">${html}</h1>`;
