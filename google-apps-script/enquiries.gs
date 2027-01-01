// Atlas DMC enquiry mailer. Paste into https://script.google.com while signed in to the inbox
// that should receive enquiries, then Deploy > New deployment > Web app
// (Execute as: Me, Who has access: Anyone). Put the web app URL in src/assets/js/config.js.
//
// CRM: after pasting, choose the function "setup" in the toolbar and press Run once. It creates the
// "Atlas DMC CRM" spreadsheet in your Drive, emails you its link and turns on a daily follow-up
// reminder. Then Deploy > Manage deployments > edit > New version, which keeps the same URL.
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
    if (!EMAIL.test(from)) return reply(false);
    // Saved before emailing, so a lead is kept even when the daily email quota is used up.
    saveLead(String(data.subject || ''), fields);
    if (MailApp.getRemainingDailyQuota() < 1) return reply(false);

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

var STATUSES = ['New', 'Contacted', 'Quoted', 'Follow-up', 'Won', 'Lost'];
var COLUMNS = ['Received', 'Status', 'Next follow-up', 'Quote value', 'Your notes', 'Reference', 'Type', 'Agency', 'Contact',
  'Email', 'Phone', 'Country', 'Destinations', 'Passengers', 'Arrival', 'Departure', 'Budget', 'Source page', 'All details'];

function setup() {
  var sheet = leadSheet(true);
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'remindFollowUps') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('remindFollowUps').timeBased().everyDays(1).atHour(10).create();
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Your Atlas DMC CRM is ready', sheet.getParent().getUrl());
}

// The Leads tab, created on first use together with a Pipeline summary tab.
function leadSheet(create) {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('CRM_ID');
  if (id) return SpreadsheetApp.openById(id).getSheetByName('Leads');
  if (!create) return null;
  var book = SpreadsheetApp.create('Atlas DMC CRM');
  var sheet = book.getSheets()[0].setName('Leads');
  sheet.appendRow(COLUMNS);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold');
  sheet.getRange('B2:B2000').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build());
  sheet.getRange('C2:C2000').setNumberFormat('d mmm yyyy');
  var summary = book.insertSheet('Pipeline');
  summary.appendRow(['Status', 'Leads', 'Quote value']);
  STATUSES.forEach(function (s, i) {
    var row = i + 2;
    summary.appendRow([s, '=COUNTIF(Leads!B:B,A' + row + ')', '=SUMIF(Leads!B:B,A' + row + ',Leads!D:D)']);
  });
  props.setProperty('CRM_ID', book.getId());
  return sheet;
}

// Visitor text must never run as a spreadsheet formula.
function safe(v) {
  var s = String(v === undefined || v === null ? '' : v).slice(0, 2000);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

// A failure here is logged and never stops the enquiry email.
function saveLead(subject, f) {
  var lock;
  try {
    var sheet = leadSheet(false);
    if (!sheet) return;
    lock = LockService.getScriptLock();
    lock.waitLock(10000);
    var ref = safe(f.Reference);
    if (ref && sheet.getRange(1, 6, sheet.getLastRow(), 2).getValues().some(function (r) { return r[0] === ref; })) return;
    var type = /^Partner/.test(subject) ? 'Partner application' : /^Package/.test(subject) ? 'Package request' : 'Enquiry';
    var pax = f.Passengers || [f.Adults, f.Children].reduce(function (n, x) { return n + (Number(x) || 0); }, 0) || '';
    var now = new Date();
    var details = Object.keys(f).map(function (k) { return k + ': ' + f[k]; }).join('\n');
    sheet.appendRow([now, 'New', new Date(now.getTime() + 2 * 86400000), '', ''].concat([ref, type, f.Agency, f.Contact, f.email, f.Phone, f.Country,
      f.Destinations || f.Package || f['Destinations of interest'], pax, f.Arrival || f.Start, f.Departure || f.End, f.Budget, f.Page, details].map(safe)));
  } catch (err) {
    console.error(err);
  } finally {
    if (lock) lock.releaseLock();
  }
}

// Emails you the open leads whose follow-up date has arrived.
function remindFollowUps() {
  var sheet = leadSheet(false);
  if (!sheet) return;
  var now = new Date();
  var due = sheet.getDataRange().getValues().slice(1).filter(function (r) {
    return r[1] !== 'Won' && r[1] !== 'Lost' && r[2] instanceof Date && r[2] <= now;
  });
  if (!due.length) return;
  var lines = due.map(function (r) { return r[1] + ' | ' + r[7] + ' | ' + r[8] + ' | ' + r[12] + ' | ' + r[9]; });
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), due.length + ' Atlas DMC follow-ups due',
    lines.join('\n') + '\n\n' + sheet.getParent().getUrl());
}
