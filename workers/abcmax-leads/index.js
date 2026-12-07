var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.ts
var TO = "office@abcmax.net";
var FROM = "leads@abcmax.net";
var MAX_CV_BYTES = 8 * 1024 * 1024;
var CV_TYPES = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
};
var ALLOWED_ORIGINS = /* @__PURE__ */ new Set([
  "https://abcmax.net",
  "https://www.abcmax.net",
  "https://abcmax.pages.dev",
  "https://click2leads.com",
  "https://www.click2leads.com",
  "https://click2leads-v2.pages.dev",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:8080",
  "http://127.0.0.1:8080"
]);
var SITES = {
  abcmax: "AbcMax",
  click2leads: "Click2Leads"
};
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/lead" && url.pathname !== "/job-apply") {
      return json({ error: "Not found" }, 404, request);
    }
    if (request.method === "OPTIONS") {
      return cors(new Response(null, { status: 204 }), request);
    }
    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405, request);
    }
    const origin = request.headers.get("Origin");
    if (!origin || !ALLOWED_ORIGINS.has(origin)) {
      return json({ error: "Forbidden" }, 403, request);
    }
    if (url.pathname === "/job-apply") {
      return handleJob(request, env);
    }
    return handleLead(request, env);
  }
};
async function handleLead(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request" }, 400, request);
  }
  const lead = parseLead(body);
  if (!lead) {
    return json({ error: "Check the form and try again." }, 400, request);
  }
  const turnstileOk = await verifyTurnstile(request, env, lead.turnstileToken, "contact");
  if (!turnstileOk) {
    return json({ error: "Forbidden" }, 403, request);
  }
  const siteName = SITES[lead.site];
  const fullName = `${lead.firstName} ${lead.lastName}`;
  try {
    await env.EMAIL.send({
      to: TO,
      from: { email: FROM, name: siteName },
      replyTo: lead.email,
      subject: `[${siteName}] ${fullName}`,
      text: textBody(siteName, lead),
      html: htmlBody(siteName, lead)
    });
  } catch (error) {
    console.error("email send failed", error instanceof Error ? error.message : "unknown");
    return json({ error: "Something went wrong. Please try again." }, 502, request);
  }
  return json({ ok: true }, 200, request);
}
__name(handleLead, "handleLead");
async function handleJob(request, env) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ error: "Invalid request" }, 400, request);
  }
  const application = parseApplication(form);
  if (!application) {
    return json({ error: "Check the form and attach a CV (PDF, DOC, or DOCX, up to 8 MB)." }, 400, request);
  }
  const turnstileOk = await verifyTurnstile(request, env, application.turnstileToken, "job-apply");
  if (!turnstileOk) {
    return json({ error: "Forbidden" }, 403, request);
  }
  const siteName = SITES[application.site];
  const fullName = `${application.firstName} ${application.lastName}`;
  try {
    await env.EMAIL.send({
      to: TO,
      from: { email: FROM, name: siteName },
      replyTo: application.email,
      subject: `[${siteName}] Job application \u2014 ${fullName} \u2014 ${application.job}`,
      text: jobText(siteName, application),
      html: jobHtml(siteName, application),
      attachments: [
        {
          content: await application.cv.arrayBuffer(),
          filename: application.filename,
          type: application.contentType,
          disposition: "attachment"
        }
      ]
    });
  } catch (error) {
    console.error("job email send failed", error instanceof Error ? error.message : "unknown");
    return json({ error: "Something went wrong. Please try again." }, 502, request);
  }
  return json({ ok: true }, 200, request);
}
__name(handleJob, "handleJob");
function parseLead(body) {
  if (body.site !== "abcmax" && body.site !== "click2leads") return null;
  const firstName = clean(body.firstName, 80);
  const lastName = clean(body.lastName, 80);
  const phone = clean(body.phone, 40);
  const email = clean(body.email, 200);
  const question = clean(body.question, 4e3);
  const turnstileToken = typeof body.turnstileToken === "string" ? body.turnstileToken.trim() : "";
  if (!firstName || !lastName || !phone || !question) return null;
  if (!email || !EMAIL_RE.test(email)) return null;
  if (!turnstileToken || turnstileToken.length > 2048) return null;
  return {
    site: body.site,
    firstName,
    lastName,
    phone,
    email,
    question,
    turnstileToken
  };
}
__name(parseLead, "parseLead");
function clean(value, max) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}
__name(clean, "clean");
function parseApplication(form) {
  const site = form.get("site");
  if (site !== "abcmax" && site !== "click2leads") return null;
  const firstName = clean(form.get("firstName"), 80);
  const lastName = clean(form.get("lastName"), 80);
  const phone = clean(form.get("phone"), 40);
  const email = clean(form.get("email"), 200);
  const job = clean(form.get("job"), 120);
  const turnstileToken = clean(form.get("turnstileToken"), 2048);
  const cv = form.get("cv");
  if (!firstName || !lastName || !phone || !job) return null;
  if (!email || !EMAIL_RE.test(email)) return null;
  if (!turnstileToken) return null;
  if (!(cv instanceof File) || cv.size === 0 || cv.size > MAX_CV_BYTES) return null;
  const extension = cv.name.split(".").pop()?.toLowerCase() ?? "";
  const contentType = CV_TYPES[extension];
  if (!contentType) return null;
  return {
    site,
    firstName,
    lastName,
    phone,
    email,
    job,
    turnstileToken,
    cv,
    filename: safeFilename(cv.name, extension),
    contentType
  };
}
__name(parseApplication, "parseApplication");
function safeFilename(name, extension) {
  const base = name.split(/[/\\]/).pop() ?? "";
  const cleaned = base.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[-.]+/, "").slice(0, 80);
  if (!cleaned || cleaned === extension) return `cv.${extension}`;
  return cleaned.toLowerCase().endsWith(`.${extension}`) ? cleaned : `${cleaned}.${extension}`;
}
__name(safeFilename, "safeFilename");
function jobText(siteName, application) {
  return [
    `Site: ${siteName}`,
    `Name: ${application.firstName} ${application.lastName}`,
    `Phone: ${application.phone}`,
    `Email: ${application.email}`,
    `Job: ${application.job}`,
    `CV: ${application.filename}`
  ].join("\n");
}
__name(jobText, "jobText");
function jobHtml(siteName, application) {
  const row = /* @__PURE__ */ __name((label, value) => `<tr><td style="padding:4px 12px 4px 0;color:#5c6b76;">${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`, "row");
  return `<div style="font-family:sans-serif;font-size:15px;color:#14202b;">
<p style="margin:0 0 12px;">Job application from <strong>${escapeHtml(siteName)}</strong>.</p>
<table style="border-collapse:collapse;">
${row("Name", `${application.firstName} ${application.lastName}`)}
${row("Phone", application.phone)}
${row("Email", application.email)}
${row("Job", application.job)}
${row("CV", application.filename)}
</table>
</div>`;
}
__name(jobHtml, "jobHtml");
async function verifyTurnstile(request, env, token, action) {
  const expectedHostnames = new Set(
    env.TURNSTILE_HOSTNAMES.split(",").map((hostname) => hostname.trim()).filter(Boolean)
  );
  if (expectedHostnames.size === 0 || !env.TURNSTILE_SECRET) return false;
  let result;
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(1e4),
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: token,
        remoteip: request.headers.get("CF-Connecting-IP") ?? ""
      })
    });
    if (!response.ok) return false;
    result = await response.json();
  } catch {
    return false;
  }
  return result.success === true && result.action === action && typeof result.hostname === "string" && expectedHostnames.has(result.hostname);
}
__name(verifyTurnstile, "verifyTurnstile");
function textBody(siteName, lead) {
  return [
    `Site: ${siteName}`,
    `Name: ${lead.firstName} ${lead.lastName}`,
    `Phone: ${lead.phone}`,
    `Email: ${lead.email}`,
    "",
    "Question:",
    lead.question
  ].join("\n");
}
__name(textBody, "textBody");
function htmlBody(siteName, lead) {
  const row = /* @__PURE__ */ __name((label, value) => `<tr><td style="padding:4px 12px 4px 0;color:#5c6b76;">${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`, "row");
  return `<div style="font-family:sans-serif;font-size:15px;color:#14202b;">
<p style="margin:0 0 12px;">New inquiry from <strong>${escapeHtml(siteName)}</strong>.</p>
<table style="border-collapse:collapse;">
${row("Name", `${lead.firstName} ${lead.lastName}`)}
${row("Phone", lead.phone)}
${row("Email", lead.email)}
</table>
<p style="margin:16px 0 4px;color:#5c6b76;">Question</p>
<p style="margin:0;white-space:pre-wrap;">${escapeHtml(lead.question)}</p>
</div>`;
}
__name(htmlBody, "htmlBody");
function escapeHtml(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
__name(escapeHtml, "escapeHtml");
function json(data, status, request) {
  return cors(
    new Response(JSON.stringify(data), {
      status,
      headers: { "Content-Type": "application/json" }
    }),
    request
  );
}
__name(json, "json");
function cors(response, request) {
  const origin = request.headers.get("Origin");
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Vary", "Origin");
    response.headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    response.headers.set("Access-Control-Allow-Headers", "Content-Type");
  }
  return response;
}
__name(cors, "cors");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map
