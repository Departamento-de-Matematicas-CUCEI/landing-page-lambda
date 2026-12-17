/**
 * LAMBDA — contact form endpoint (Google Apps Script web app).
 *
 * Each valid submission sends TWO emails:
 *   1. Incoming request → LAMBDA_EMAIL (replyTo = the sender).
 *   2. Confirmation     → the sender (generic text; never repeats free text typed by the user).
 *
 * Setup: see apps-script/README.md.
 *
 * The site posts JSON with Content-Type text/plain to avoid a CORS preflight.
 * Responses are always JSON: { ok: boolean, error?: string }.
 */

// Must match CONTACT_REASONS labels in src/data/content.ts.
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

var SITE_URL = 'https://example.com'; // Replace with the public URL of the landing page.
var LAB_NAME = 'Laboratorio LAMBDA';
var TIMEZONE = 'America/Mexico_City';
var SUBJECT_NAME_MAX = 60;

var EMAIL_COOLDOWN_SECONDS = 300; // One submission per address every 5 minutes.
var GLOBAL_MAX_PER_HOUR = 30; // Total submissions per hour, whatever the address.

// Landing palette (navy + accent).
var C_NAVY = '#0a1b2e';
var C_NAVY_MID = '#1b3b5a';
var C_ACCENT = '#4191d9';
var C_BG = '#f2f6fb';
var C_TEXT = '#112a46';
var C_MUTED = '#557392';

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Honeypot or too-fast submissions: acknowledge without sending anything.
    if (body.website || Number(body.elapsedMs) < MIN_FILL_MS) return json_({ ok: true });

    var data = {
      name: line_(body.name, LIMITS.name),
      email: line_(body.email, LIMITS.email),
      institution: line_(body.institution, LIMITS.institution),
      reason: line_(body.reason, 80),
      message: clean_(body.message, LIMITS.message),
    };

    if (data.name.length < 2) return json_({ ok: false, error: 'invalid_name' });
    if (!EMAIL_RE.test(data.email)) return json_({ ok: false, error: 'invalid_email' });
    if (REASONS.indexOf(data.reason) === -1) return json_({ ok: false, error: 'invalid_reason' });
    if (data.message.length < 20) return json_({ ok: false, error: 'invalid_message' });

    var props = PropertiesService.getScriptProperties();
    var to = props.getProperty('LAMBDA_EMAIL') || props.getProperty('CONTACT_TO');
    if (!to) {
      console.error('LAMBDA_EMAIL (or CONTACT_TO) is not set in Script Properties.');
      return json_({ ok: false, error: 'server_error' });
    }

    // Per-address limit.
    var cache = CacheService.getScriptCache();
    var key = 'rl_' + digest_(data.email.toLowerCase());
    if (cache.get(key)) return json_({ ok: false, error: 'rate_limited' });

    // Global cap: stops someone who changes address on every submission.
    if (!takeGlobalSlot_()) {
      console.warn('Global hourly cap reached (' + GLOBAL_MAX_PER_HOUR + ').');
      return json_({ ok: false, error: 'server_error' });
    }

    var when = Utilities.formatDate(new Date(), TIMEZONE, 'dd/MM/yyyy HH:mm');

    // 1) Incoming request to LAMBDA. If this fails, no confirmation is sent.
    try {
      MailApp.sendEmail({
        to: to,
        replyTo: data.email,
        name: LAB_NAME + ' (formulario web)',
        subject: '[LAMBDA] Nueva solicitud: ' + data.reason + ' — ' + truncate_(data.name, SUBJECT_NAME_MAX),
        body: requestText_(data, when),
        htmlBody: requestHtml_(data, when),
      });
    } catch (err) {
      console.error('Failed to send request email: ' + err);
      return json_({ ok: false, error: 'server_error' });
    }
    cache.put(key, '1', EMAIL_COOLDOWN_SECONDS);

    // 2) Confirmation to the sender. A failure here is logged but never shown to the user.
    try {
      MailApp.sendEmail({
        to: data.email,
        replyTo: to,
        name: LAB_NAME,
        subject: 'Recibimos tu mensaje — Laboratorio LAMBDA',
        body: confirmationText_(data.reason),
        htmlBody: confirmationHtml_(data.reason),
      });
    } catch (err) {
      console.error('Failed to send confirmation email: ' + err);
    }

    return json_({ ok: true });
  } catch (err) {
    console.error('doPost error: ' + err);
    return json_({ ok: false, error: 'server_error' });
  }
}

/* ---------- Rate limiting ---------- */

/** Reserves one submission in the current hour. Returns false once the cap is reached. */
function takeGlobalSlot_() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return false;
  try {
    var props = PropertiesService.getScriptProperties();
    var bucket = String(Math.floor(Date.now() / 3600000));
    var parts = (props.getProperty('GLOBAL_WINDOW') || '').split(':');
    var count = parts[0] === bucket ? Number(parts[1]) || 0 : 0;
    if (count >= GLOBAL_MAX_PER_HOUR) return false;
    props.setProperty('GLOBAL_WINDOW', bucket + ':' + (count + 1));
    return true;
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Email templates ---------- */

function requestText_(d, when) {
  return (
    'Nueva solicitud desde el formulario de contacto\n\n' +
    'Fecha: ' + when + ' (' + TIMEZONE + ')\n' +
    'Nombre: ' + d.name + '\n' +
    'Correo: ' + d.email + '\n' +
    'Institución: ' + (d.institution || 'No indicada') + '\n' +
    'Motivo: ' + d.reason + '\n\n' +
    'Mensaje:\n' + d.message + '\n'
  );
}

function requestHtml_(d, when) {
  var row = function (label, value) {
    return (
      '<tr><td style="padding:6px 16px 6px 0;color:' + C_MUTED + ';white-space:nowrap;vertical-align:top;">' + label + '</td>' +
      '<td style="padding:6px 0;color:' + C_TEXT + ';">' + value + '</td></tr>'
    );
  };
  var emailEsc = esc_(d.email);
  var inner =
    '<h1 style="margin:0 0 16px;font-size:20px;color:' + C_NAVY + ';">Nueva solicitud</h1>' +
    '<table role="presentation" style="border-collapse:collapse;font-size:15px;line-height:1.5;">' +
    row('Fecha', esc_(when) + ' (' + TIMEZONE + ')') +
    row('Nombre', esc_(d.name)) +
    row('Correo', '<a href="mailto:' + emailEsc + '" style="color:' + C_ACCENT + ';">' + emailEsc + '</a>') +
    row('Institución', d.institution ? esc_(d.institution) : 'No indicada') +
    row('Motivo', esc_(d.reason)) +
    '</table>' +
    '<h2 style="margin:24px 0 8px;font-size:16px;color:' + C_NAVY + ';">Mensaje</h2>' +
    '<div style="padding:14px 16px;background:#ffffff;border-left:3px solid ' + C_ACCENT + ';font-size:15px;line-height:1.6;color:' + C_TEXT + ';">' +
    esc_(d.message).replace(/\r?\n/g, '<br>') +
    '</div>' +
    '<p style="margin:20px 0 0;font-size:13px;color:' + C_MUTED + ';">Responde a este correo para escribir directamente a quien envió el formulario.</p>';
  return layout_(inner);
}

function confirmationText_(reason) {
  return (
    'Hola:\n\n' +
    'Recibimos tu mensaje. El equipo del laboratorio lo revisará y te responderá al correo con el que escribiste.\n\n' +
    'Motivo seleccionado: ' + reason + '\n\n' +
    'Recuerda que el laboratorio no brinda atención médica. Si eres paciente, acude a tu servicio de salud.\n\n' +
    'Si no enviaste este mensaje, puedes ignorar este correo.\n\n' +
    'Atentamente,\n' + LAB_NAME + '\n' + SITE_URL + '\n'
  );
}

function confirmationHtml_(reason) {
  var p = 'margin:0 0 14px;font-size:15px;line-height:1.6;color:' + C_TEXT + ';';
  var inner =
    '<h1 style="margin:0 0 16px;font-size:20px;color:' + C_NAVY + ';">Recibimos tu mensaje</h1>' +
    '<p style="' + p + '">Hola:</p>' +
    '<p style="' + p + '">Recibimos tu mensaje. El equipo del laboratorio lo revisará y te responderá al correo con el que escribiste.</p>' +
    '<p style="' + p + '"><span style="color:' + C_MUTED + ';">Motivo seleccionado:</span><br><strong>' + esc_(reason) + '</strong></p>' +
    '<p style="' + p + '">Recuerda que el laboratorio no brinda atención médica. Si eres paciente, acude a tu servicio de salud.</p>' +
    '<p style="margin:0;font-size:13px;line-height:1.6;color:' + C_MUTED + ';">Si no enviaste este mensaje, puedes ignorar este correo.</p>';
  return layout_(inner, true);
}

/** Shared shell: navy header, light body, footer with the lab name and site link. */
function layout_(innerHtml, showFooterLink) {
  var site = esc_(SITE_URL);
  return (
    '<!DOCTYPE html><html lang="es"><body style="margin:0;padding:0;background:' + C_BG + ';font-family:Arial,Helvetica,sans-serif;">' +
    '<table role="presentation" width="100%" style="border-collapse:collapse;background:' + C_BG + ';"><tr><td align="center" style="padding:24px 12px;">' +
    '<table role="presentation" width="100%" style="max-width:600px;border-collapse:collapse;">' +
    '<tr><td style="background:' + C_NAVY + ';padding:20px 28px;border-radius:8px 8px 0 0;">' +
    '<span style="font-size:22px;font-weight:bold;letter-spacing:2px;color:#ffffff;">LAMBDA</span>' +
    '<span style="display:block;margin-top:2px;font-size:12px;color:#a1b2c4;">Departamento de Matemáticas · CUCEI · Universidad de Guadalajara</span>' +
    '</td></tr>' +
    '<tr><td style="background:' + C_BG + ';padding:28px;border:1px solid #e1e8f0;border-top:0;">' + innerHtml + '</td></tr>' +
    '<tr><td style="background:' + C_NAVY_MID + ';padding:14px 28px;border-radius:0 0 8px 8px;font-size:12px;color:#c4d2e1;">' +
    esc_(LAB_NAME) + (showFooterLink ? ' · <a href="' + site + '" style="color:#6fd5f2;">' + site + '</a>' : '') +
    '</td></tr></table></td></tr></table></body></html>'
  );
}

/* ---------- Helpers ---------- */

/** Escapes every user-provided value before it goes into HTML. */
function esc_(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Multi-line text (the message): drops control characters except tab and newlines. */
function clean_(value, max) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n?/g, '\n')
    .trim()
    .slice(0, max);
}

/** Single-line fields (also used in subjects): whitespace and line breaks collapse to one space. */
function line_(value, max) {
  return clean_(value, max * 2).replace(/\s+/g, ' ').trim().slice(0, max);
}

function truncate_(text, max) {
  return text.length > max ? text.slice(0, max - 1) + '…' : text;
}

function digest_(text) {
  return Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8)
  );
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
