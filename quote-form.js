// Shared quote form for AllStar Insurance coverage pages.
// Fills every .quote-slot on the page with the same quote form used on
// the Contact page, pre-selecting the coverage from data-coverage.
// The injected markup is wrapped in the site's standard section/shell
// structure with a heading, so it lines up with the other sections.
// Fails silently if there is no slot or the DOM is unavailable, so the
// page's existing CTA band (which links to /contact/) stays usable.
(function () {
  var ENDPOINT = "https://formsubmit.co/ajax/quotes@insurewithsunny.ca";
  var ACTION = "https://formsubmit.co/quotes@insurewithsunny.ca";
  var SUBJECT = "New quote request from AllStar Insurance website";
  var SUCCESS_TEXT = "Thanks, your request was sent. We will get back to you. If you need a faster answer, call 416 456 1010.";
  var ERROR_TEXT = "Something went wrong sending your request. Please call Dilbag at 416 456 1010 or email him directly.";

  var COVERAGE_OPTIONS = [
    "Home Insurance",
    "Auto Insurance",
    "Condo Insurance",
    "Renters Insurance",
    "Motorcycle Insurance",
    "Business Insurance",
    "Commercial Insurance",
    "Commercial Auto Insurance",
    "Life and Financial Services",
    "Travel Insurance",
    "Bundle (Home + Auto)",
    "Not sure yet"
  ];

  var SOURCE_OPTIONS = [
    "Prefer not to say",
    "Google search",
    "ChatGPT / AI search",
    "Referral",
    "Other"
  ];

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildFormHtml(preselectedCoverage) {
    var article = preselectedCoverage && /^[AEIOUaeiou]/.test(preselectedCoverage) ? "an" : "a";
    var heading = preselectedCoverage ? "Get " + article + " " + preselectedCoverage + " quote" : "Get a quote";
    var coverageOptions = '<option value=""' + (preselectedCoverage ? "" : " selected") + ">Choose one</option>";
    if (preselectedCoverage && COVERAGE_OPTIONS.indexOf(preselectedCoverage) === -1) {
      coverageOptions += '<option selected>' + escapeHtml(preselectedCoverage) + "</option>";
    }
    COVERAGE_OPTIONS.forEach(function (option) {
      coverageOptions += '<option' + (option === preselectedCoverage ? " selected" : "") + ">" + escapeHtml(option) + "</option>";
    });
    var sourceOptions = "";
    SOURCE_OPTIONS.forEach(function (option, index) {
      sourceOptions += "<option" + (index === 0 ? " selected" : "") + ">" + escapeHtml(option) + "</option>";
    });
    return (
      '<section class="section-block"><div class="page-shell">' +
      "<h2>" + escapeHtml(heading) + "</h2>" +
      "<p>Fill in the form and your request is sent to AllStar Insurance by email. We will get back to you about your quote.</p>" +
      '<form class="quote-form" action="' + ACTION + '" method="POST">' +
      '<input type="hidden" name="_subject" value="' + escapeHtml(SUBJECT) + '">' +
      '<input type="hidden" name="_template" value="table">' +
      '<input type="hidden" name="_captcha" value="false">' +
      '<input type="text" name="_honey" class="hp-field" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div class="form-row">' +
      '<label>Full name</label>' +
      '<input name="name" type="text" autocomplete="name" required>' +
      "</div>" +
      '<div class="form-row">' +
      "<label>Phone</label>" +
      '<input name="phone" type="tel" autocomplete="tel" required>' +
      "</div>" +
      '<div class="form-row">' +
      "<label>Email</label>" +
      '<input name="email" type="email" autocomplete="email" required>' +
      "</div>" +
      '<div class="form-row">' +
      "<label>Coverage type</label>" +
      '<select name="coverage" required>' + coverageOptions + "</select>" +
      "</div>" +
      '<div class="form-row">' +
      "<label>How did you hear about us?</label>" +
      '<select name="source">' + sourceOptions + "</select>" +
      "</div>" +
      '<div class="form-row">' +
      "<label>Details (optional)</label>" +
      '<textarea name="message" rows="5" placeholder="e.g. Renewal coming up in 60 days, 2 cars + home in Mississauga\u2026"></textarea>' +
      "</div>" +
      '<button class="btn" type="submit">Send quote request</button>' +
      "</form>" +
      '<p class="form-status" role="status" aria-live="polite"></p>' +
      '<p class="form-note">Your details are sent to AllStar Insurance so we can respond to your quote request.</p>' +
      "</div></section>"
    );
  }

  function attachSubmit(form, status) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var data = {
        name: (fd.get("name") || "").toString().trim(),
        phone: (fd.get("phone") || "").toString().trim(),
        email: (fd.get("email") || "").toString().trim(),
        coverage: (fd.get("coverage") || "").toString(),
        source: (fd.get("source") || "").toString(),
        message: (fd.get("message") || "").toString().trim(),
        _subject: SUBJECT,
        _template: "table",
        _captcha: "false",
        _honey: (fd.get("_honey") || "").toString()
      };
      if (!data.name || !data.phone || !data.email || !data.coverage) {
        status.textContent = "Please fill in your name, phone, email, and coverage type.";
        status.className = "form-status error";
        return;
      }
      var btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      btn.textContent = "Sending...";
      status.textContent = "";
      status.className = "form-status";
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data),
        keepalive: true
      }).then(function (res) { return res.json(); }).then(function (out) {
        if (out && (out.success === true || out.success === "true")) {
          // Already confirmed below; nothing to change.
        } else {
          form.style.display = "";
          btn.disabled = false;
          btn.textContent = "Send quote request";
          status.textContent = (out && out.message) ? out.message + " If this keeps happening, call Dilbag at 416 456 1010 or email him directly." : ERROR_TEXT;
          status.className = "form-status error";
        }
      }).catch(function () {
        form.style.display = "";
        btn.disabled = false;
        btn.textContent = "Send quote request";
        status.textContent = ERROR_TEXT;
        status.className = "form-status error";
      });
      // Confirm instantly. The request is sent with keepalive, so the
      // browser finishes sending it even if the visitor closes the tab.
      form.style.display = "none";
      status.textContent = SUCCESS_TEXT;
      status.className = "form-status success";
    });
  }

  function init() {
    try {
      var slots = document.querySelectorAll(".quote-slot");
      if (!slots || slots.length === 0) return;
      Array.prototype.forEach.call(slots, function (slot) {
        try {
          var coverage = slot.getAttribute("data-coverage") || "";
          slot.innerHTML = buildFormHtml(coverage);
          var form = slot.querySelector(".quote-form");
          var status = slot.querySelector(".form-status");
          if (!form || !status) return;
          attachSubmit(form, status);
        } catch (err) {
          // Leave this slot untouched; the page CTA band still works.
        }
      });
    } catch (err) {
      // Fail silently; the page's existing CTA band stays usable.
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
