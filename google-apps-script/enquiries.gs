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
