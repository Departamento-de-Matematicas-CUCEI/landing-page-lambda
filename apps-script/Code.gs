/**
 * LAMBDA — contact form endpoint (Google Apps Script web app).
 *
 * Setup:
 * 1. Project Settings → Script Properties: add CONTACT_TO = destination address.
 *    (Optional) CONTACT_SUBJECT_PREFIX, e.g. "[LAMBDA]".
 * 2. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
 * 3. Put the /exec URL in VITE_CONTACT_ENDPOINT (see .env.example) and rebuild the site.
 *
 * The site posts JSON with Content-Type text/plain to avoid a CORS preflight.
 * Responses are always JSON: { ok: boolean, error?: string }.
 */

// Must match CONTACT_REASONS labels in src/data/content.ts. The chosen reason is part of the email subject.
var REASONS = [
  'Planteo un caso o problema clínico',
  'Solicito una base de datos específica',
  'Solicito un artículo o información sobre el laboratorio',
  'Solicito información sobre nuevas líneas de investigación',
  'Otro',
];
var LIMITS = { name: 120, email: 200, institution: 200, message: 4000 };
var MIN_FILL_MS = 3000;
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Honeypot or too-fast submissions: acknowledge without sending anything.
    if (body.website || Number(body.elapsedMs) < MIN_FILL_MS) return json_({ ok: true });

    var data = {
      name: clean_(body.name, LIMITS.name),
      email: clean_(body.email, LIMITS.email),
      institution: clean_(body.institution, LIMITS.institution),
      reason: clean_(body.reason, 80),
      message: clean_(body.message, LIMITS.message),
    };

    if (data.name.length < 2) return json_({ ok: false, error: 'invalid_name' });
    if (!EMAIL_RE.test(data.email)) return json_({ ok: false, error: 'invalid_email' });
    if (REASONS.indexOf(data.reason) === -1) return json_({ ok: false, error: 'invalid_reason' });
    if (data.message.length < 20) return json_({ ok: false, error: 'invalid_message' });

    var cache = CacheService.getScriptCache();
    var key = 'rl_' + Utilities.base64EncodeWebSafe(data.email.toLowerCase()).slice(0, 200);
    if (cache.get(key)) return json_({ ok: false, error: 'rate_limited' });

    var props = PropertiesService.getScriptProperties();
    var to = props.getProperty('CONTACT_TO');
    if (!to) return json_({ ok: false, error: 'not_configured' });
    var prefix = props.getProperty('CONTACT_SUBJECT_PREFIX') || '[LAMBDA]';

    MailApp.sendEmail({
      to: to,
      replyTo: data.email,
      subject: prefix + ' ' + data.reason + ' — ' + data.name,
      body:
        'Nombre: ' + data.name + '\n' +
        'Correo: ' + data.email + '\n' +
        'Institución: ' + (data.institution || '—') + '\n' +
        'Motivo: ' + data.reason + '\n\n' +
        data.message + '\n',
    });

    cache.put(key, '1', 60);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'server_error' });
  }
}

function clean_(value, max) {
  return String(value == null ? '' : value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
