/**
 * MIG Events & Productions — Zero-Database Enquiry Handler (Google Sheets + Email)
 *
 * Setup (takes ~2 minutes):
 * 1. Create a Google Sheet (e.g. "MIG Events Enquiries").
 * 2. Open Extensions -> Apps Script, delete any starter code, and paste this entire file.
 * 3. Update RECIPIENT_EMAIL below if you want emails sent to another address (comma-separated for multiple).
 * 4. Click Deploy -> New deployment -> Select type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Authorize when prompted, copy the Web App URL (https://script.google.com/macros/s/.../exec),
 *    and paste it into ENQUIRY_ENDPOINT inside js/app.js.
 */

var RECIPIENT_EMAIL = "info@migeventsandproductions.com";
var SHEET_NAME = "Enquiries";

function getOrCreateSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Timestamp",
      "Name",
      "Phone / WhatsApp",
      "Email",
      "City",
      "Event Category",
      "Page Source"
    ]);
    sheet.getRange(1, 1, 1, 7).setFontWeight("bold");
  }
  return sheet;
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonResponse_({ ok: true, service: "MIG Events Enquiry Endpoint" });
}

function doPost(e) {
  try {
    var p = (e && e.parameter) ? Object.assign({}, e.parameter) : {};
    if ((!p.client_name && !p.phone) && e && e.postData && e.postData.contents) {
      try {
        p = JSON.parse(e.postData.contents);
      } catch (parseErr) {}
    }

    var name = String(p.client_name || "").trim();
    var phone = String(p.phone || "").trim();
    var email = String(p.email || "").trim();
    var city = String(p.city || "").trim();
    var evType = String(p.event_type || "").trim();
    var pageUrl = String(p.page_url || "").trim();
    var now = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");

    if (!name || !phone || !email || !evType) {
      return jsonResponse_({ ok: false, error: "Missing required fields." });
    }

    var sheet = getOrCreateSheet_();
    sheet.appendRow([now, name, phone, email, city, evType, pageUrl]);

    var subject = "New Event Enquiry: " + evType + " — " + name;
    var plainBody = [
      "New Event Enquiry from MIG Events Website",
      "------------------------------------------",
      "Submitted: " + now,
      "Name:      " + name,
      "Phone:     " + phone,
      "Email:     " + email,
      "City:      " + (city || "Not specified"),
      "Category:  " + evType,
      "Page:      " + (pageUrl || "N/A")
    ].join("\n");

    var mailOpts = {
      to: RECIPIENT_EMAIL,
      subject: subject,
      body: plainBody
    };
    if (email && email.indexOf("@") !== -1) {
      mailOpts.replyTo = email;
    }
    MailApp.sendEmail(mailOpts);

    return jsonResponse_({ ok: true, stored: true, emailed: true });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}
