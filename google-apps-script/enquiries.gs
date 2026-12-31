// Atlas DMC enquiry mailer. Paste into https://script.google.com while signed in to the inbox
// that should receive enquiries, then Deploy > New deployment > Web app
// (Execute as: Me, Who has access: Anyone). Put the web app URL in src/assets/js/config.js.
//
// The web app URL is public, so the acknowledgement contains only fixed text and a checked
// reference. Nothing a visitor types is ever emailed to the address they enter.

var EMAIL = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

function doPost(e) {
  try {
    var raw = e.postData.contents;
    if (raw.length > 20000) return reply(false);
    var data = JSON.parse(raw);
    var fields = data.fields || {};
    if (!plausible(data, fields)) return reply(false);
    var from = String(fields.email || '').trim();
    if (!EMAIL.test(from) || MailApp.getRemainingDailyQuota() < 1) return reply(false);

    var lines = Object.keys(fields).map(function (k) { return k + ': ' + fields[k]; });
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      replyTo: from,
      name: 'Atlas DMC website',
      subject: String(data.subject || 'Website enquiry').replace(/\s+/g, ' ').slice(0, 150),
      body: lines.join('\n')
    });
    return reply(true, acknowledge(from, String(fields.Reference || '')));
  } catch (err) {
    console.error(err);
    return reply(false);
  }
}

// Rejects oversized, link-stuffed or too-fast submissions, then applies hourly limits.
function plausible(data, fields) {
  var keys = Object.keys(fields);
  if (keys.length > 30) return false;
  if (keys.some(function (k) { return k.length > 40 || String(fields[k]).length > 3000; })) return false;
  var text = keys.map(function (k) { return fields[k]; }).join(' ');
  if ((text.match(/https?:\/\//g) || []).length > 3) return false;
  if (data.elapsed !== undefined && Number(data.elapsed) < 3000) return false;
  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    return underLimit('all', 30) && underLimit('from:' + String(fields.email || '').trim().toLowerCase(), 5);
  } finally {
    lock.releaseLock();
  }
}

function underLimit(key, max) {
  var cache = CacheService.getScriptCache();
  var full = 'n:' + key.slice(0, 200) + ':' + Math.floor(Date.now() / 3600000);
  var n = Number(cache.get(full) || 0);
  if (n >= max) return false;
  cache.put(full, String(n + 1), 3600);
  return true;
}

// One acknowledgement per address every 10 minutes. A failure here does not fail the enquiry.
function acknowledge(to, ref) {
  try {
    var cache = CacheService.getScriptCache();
    var key = 'ack:' + to.toLowerCase();
    if (cache.get(key) || MailApp.getRemainingDailyQuota() < 1) return false;
    cache.put(key, '1', 600);
    var valid = /^ATL-\d{4}-\d{5}$/.test(ref);
    MailApp.sendEmail({
      to: to,
      name: 'Atlas DMC',
      subject: 'We have received your request' + (valid ? ' (' + ref + ')' : ''),
      body: 'Hello,\n\nThank you. Atlas DMC has received your request' + (valid ? ', reference ' + ref : '') +
        '.\n\nThis is an acknowledgement only. Nothing is booked or confirmed until we confirm it to you in writing.\n\n' +
        'If you did not send this request, please ignore this email.\n\nAtlas DMC'
    });
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
}

function reply(success, acknowledged) {
  return ContentService.createTextOutput(JSON.stringify({ success: success, acknowledged: Boolean(acknowledged) }))
    .setMimeType(ContentService.MimeType.JSON);
}
