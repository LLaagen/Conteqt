(function () {
  "use strict";
  var STORAGE_KEY = "conteqt_consent";
  var VERSION = "1";
  var state = readState();

  function readState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
    } catch (_) {
      return null;
    }
  }

  function save(categories) {
    state = {
      necessary: true,
      analytics: !!categories.analytics,
      marketing: !!categories.marketing,
      external: !!categories.external,
      timestamp: new Date().toISOString(),
      version: VERSION
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    applyConsent();
  }

  function hasConsent(category) {
    if (category === "necessary") return true;
    return !!(state && state[category]);
  }

  function applyConsent() {
    document.querySelectorAll("[data-consent-category]").forEach(function (element) {
      var category = element.getAttribute("data-consent-category");
      element.hidden = !hasConsent(category);
    });
    window.dispatchEvent(new CustomEvent("conteqt:consent-updated", { detail: getConsent() }));
  }

  function getConsent() { return state ? Object.assign({}, state) : null; }

  window.ConteqtConsent = {
    hasConsent: hasConsent,
    getConsent: getConsent,
    openPreferences: openPreferences,
    reset: function () { localStorage.removeItem(STORAGE_KEY); state = null; location.reload(); }
  };

  function openPreferences() {
    var modal = document.getElementById("cookie-modal");
    if (!modal) return;
    ["analytics", "marketing", "external"].forEach(function (key) {
      var input = modal.querySelector("[data-toggle=\"" + key + "\"]");
      if (input) input.checked = hasConsent(key);
    });
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closePreferences() {
    var modal = document.getElementById("cookie-modal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var banner = document.getElementById("cookie-banner");
    var modal = document.getElementById("cookie-modal");
    if (!state && banner) banner.classList.add("open");
    applyConsent();

    document.querySelectorAll("[data-cookie-action]").forEach(function (button) {
      button.addEventListener("click", function () {
        var action = button.getAttribute("data-cookie-action");
        if (action === "accept") save({ analytics: true, marketing: true, external: true });
        if (action === "necessary") save({ analytics: false, marketing: false, external: false });
        if (action === "preferences") openPreferences();
        if (action === "close") closePreferences();
        if (action === "save") {
          save({
            analytics: modal.querySelector("[data-toggle=\"analytics\"]").checked,
            marketing: modal.querySelector("[data-toggle=\"marketing\"]").checked,
            external: modal.querySelector("[data-toggle=\"external\"]").checked
          });
          closePreferences();
        }
        if (action !== "preferences") {
          if (banner) banner.classList.remove("open");
        }
      });
    });

    document.querySelectorAll("[data-open-cookie-settings]").forEach(function (button) {
      button.addEventListener("click", openPreferences);
    });

    document.querySelectorAll("[data-map-approve]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (!hasConsent("external")) {
          openPreferences();
          return;
        }
        var placeholder = button.closest("[data-map-placeholder]");
        if (placeholder) {
          var mapUrl = window.ConteqtConfig && window.ConteqtConfig.company.mapsEmbed;
          if (!mapUrl) {
            throw new Error("Map embed URL is not configured.");
          }
          var iframe = document.createElement("iframe");
          iframe.title = "Karta";
          iframe.src = mapUrl;
          iframe.width = "100%";
          iframe.height = "360";
          iframe.style.border = "0";
          iframe.loading = "lazy";
          placeholder.replaceChildren(iframe);
        }
      });
    });
  });
})();
