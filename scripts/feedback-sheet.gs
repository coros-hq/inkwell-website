/**
 * Stores feedback from the website's form in this Google Sheet, and serves the
 * testimonials you approve back to the site.
 *
 * To publish a testimonial, tick its "approved" box. Only rows whose sender also
 * allowed publishing are served, and never their email. Untick to take it down.
 *
 * Setup: create a Sheet, open Extensions → Apps Script, paste this file, then
 * Deploy → New deployment → Web app, with "Execute as: Me" and "Who has access:
 * Anyone". Set the /exec URL as PUBLIC_FEEDBACK_URL for the site.
 * After editing, deploy a new version or the old code keeps running.
 */
const SHEET_NAME = 'Feedback';
const HEADERS = ['received_at', 'message', 'email', 'name', 'role', 'may_publish', 'approved', 'source'];
const MAX_SHOWN = 12;
const MAX_NAME = 80;
const MAX_MESSAGE = 4000;
const MAX_EMAIL = 200;

function doPost(e) {
  const input = (e && e.parameter) || {};
  // Honeypot: people never see this field, so only bots fill it in.
  if (input.website) return reply(true);

  const message = String(input.message || '').trim();
  const email = String(input.email || '').trim();
  if (!message || message.length > MAX_MESSAGE || email.length > MAX_EMAIL) return reply(false);
  const name = String(input.name || '').trim();
  const role = String(input.role || '').trim();
  const mayPublish = input.may_publish === 'yes' ? 'yes' : '';
  // A published testimonial needs a name to go with it.
  if ((mayPublish && !name) || name.length > MAX_NAME || role.length > MAX_NAME) return reply(false);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = book.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = book.insertSheet(SHEET_NAME);
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([new Date(), asText(message), asText(email), asText(name), asText(role), mayPublish]);
    if (mayPublish) sheet.getRange(sheet.getLastRow(), HEADERS.indexOf('approved') + 1).insertCheckboxes();
  } finally {
    lock.releaseLock();
  }
  return reply(true);
}

/** The approved testimonials, newest first. This is public: return nothing private. */
function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const values = sheet ? sheet.getDataRange().getValues() : [[]];
  // Columns are found by header, so the "source" column can sit anywhere.
  const col = (header) => values[0].indexOf(header);
  const [message, name, role, mayPublish, approved, source] =
    ['message', 'name', 'role', 'may_publish', 'approved', 'source'].map(col);
  const testimonials = values
    .slice(1)
    .filter((row) => row[mayPublish] === 'yes' && row[approved] === true)
    .reverse()
    .slice(0, MAX_SHOWN)
    .map((row) => ({
      message: String(row[message]),
      name: String(row[name]),
      role: String(row[role]),
      // "Reddit", "X", or blank/"None" for anonymous.
      source: source < 0 ? '' : String(row[source]).trim().toLowerCase(),
    }));
  return json({ testimonials: testimonials });
}

/** Stops a submitted value from being run as a spreadsheet formula. */
function asText(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function reply(ok) {
  return json({ ok: ok });
}

function json(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
