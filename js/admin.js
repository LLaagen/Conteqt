(function () {
  "use strict";

  var csrfToken = "";
  var status = document.getElementById("admin-status");
  var googleStatus = document.getElementById("google-status");
  var editor = document.getElementById("admin-editor");
  var contentPanel = document.getElementById("admin-content");
  var priceLabels = {
    standingSeam: "Falsad plåt",
    concreteTiles: "Betongpannor",
    clayTiles: "Lertegel",
    tp20SheetMetal: "TP-20 plåt",
    roofReplacement: "Takbyte",
    roofInstallation: "Takläggning",
    inspection: "Besiktning",
    maintenance: "Underhåll"
  };

  function showStatus(message, isError) {
    status.textContent = message;
    status.classList.toggle("error", !!isError);
  }

  function request(action, payload) {
    return fetch("api/admin.php", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken
      },
      body: JSON.stringify(Object.assign({ action: action }, payload || {}))
    }).then(function (response) {
      return response.json().catch(function () {
        throw new Error("Servern returnerade ett ogiltigt svar.");
      }).then(function (data) {
        if (!response.ok || !data.ok) {
          throw new Error(data.message || "Förfrågan misslyckades.");
        }
        return data;
      });
    });
  }

  function field(labelText, name, value, options) {
    var wrapper = document.createElement("div");
    wrapper.className = "field" + (options && options.full ? " full" : "");
    var label = document.createElement("label");
    var input = options && options.multiline ? document.createElement("textarea") : document.createElement("input");
    var id = "admin-" + name.replace(/[^a-z0-9]/gi, "-") + "-" + Math.random().toString(36).slice(2, 7);
    label.htmlFor = id;
    label.textContent = labelText;
    input.id = id;
    input.name = name;
    input.value = value || "";
    if (options && options.multiline) input.rows = 3;
    if (options && options.type) input.type = options.type;
    if (options && options.min !== undefined) input.min = options.min;
    if (options && options.max !== undefined) input.max = options.max;
    if (options && options.required) input.required = true;
    wrapper.appendChild(label);
    wrapper.appendChild(input);
    return wrapper;
  }

  function addItem(container, kind, item) {
    var card = document.createElement("div");
    card.className = "admin-item";
    var title = document.createElement("h3");
    title.textContent = kind === "project" ? "Projekt" : kind === "review" ? "Recension" : "Omdöme";
    card.appendChild(title);

    if (kind === "project") {
      card.appendChild(field("Projektnamn", "title", item.title));
      card.appendChild(field("Ort", "location", item.location));
      card.appendChild(field("Beskrivning", "description", item.description, { multiline: true, full: true }));
      card.appendChild(field("Bild: img/filnamn.jpg eller fullständig https-URL", "image", item.image, { full: true }));
      card.appendChild(field("Färdigställt (valfritt)", "completedAt", item.completedAt));
    } else if (kind === "review") {
      var id = document.createElement("input");
      id.type = "hidden";
      id.name = "id";
      id.value = item.id || "";
      card.appendChild(id);
      card.appendChild(field("Författare", "author", item.author, { required: true }));
      card.appendChild(field("Betyg (1–5)", "rating", item.rating || "5", { type: "number", min: "1", max: "5", required: true }));
      card.appendChild(field("Recension", "text", item.text, { multiline: true, full: true, required: true }));
      card.appendChild(field("Datum (valfritt)", "date", item.date, { type: "date" }));
      card.appendChild(field("Källa", "source", item.source || "Google"));
      card.appendChild(field("Länk (valfritt)", "url", item.url, { type: "url", full: true }));
      var moveUp = document.createElement("button");
      moveUp.type = "button";
      moveUp.className = "btn btn--outline";
      moveUp.textContent = "Flytta upp";
      moveUp.addEventListener("click", function () {
        var previous = card.previousElementSibling;
        if (previous) container.insertBefore(card, previous);
      });
      card.appendChild(moveUp);
      var moveDown = document.createElement("button");
      moveDown.type = "button";
      moveDown.className = "btn btn--outline";
      moveDown.textContent = "Flytta ned";
      moveDown.addEventListener("click", function () {
        var next = card.nextElementSibling;
        if (next) container.insertBefore(next, card);
      });
      card.appendChild(moveDown);
    } else {
      card.appendChild(field("Kundens omdöme", "quote", item.quote, { multiline: true, full: true }));
      card.appendChild(field("Namn (valfritt)", "name", item.name));
      card.appendChild(field("Ort (valfritt)", "location", item.location));
    }

    var remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn btn--outline";
    remove.textContent = "Ta bort";
    remove.addEventListener("click", function () { card.remove(); });
    card.appendChild(remove);
    container.appendChild(card);
  }

  function fillEditor(content) {
    document.getElementById("company-name").value = content.company.name;
    document.getElementById("project-count").value = content.projectsCompleted;
    document.getElementById("company-phone").value = content.company.phone;
    document.getElementById("company-email").value = content.company.email;
    document.getElementById("company-address").value = content.company.address;
    document.getElementById("company-hours").value = content.company.openingHours;
    document.getElementById("service-areas").value = content.company.serviceAreas.join(", ");
    document.getElementById("maps-link").value = content.company.mapsLink;
    document.getElementById("maps-embed").value = content.company.mapsEmbed;
    document.getElementById("areas-map-link").value = content.company.serviceAreasMapLink;
    document.getElementById("areas-map-embed").value = content.company.serviceAreasMapEmbed;

    var prices = document.getElementById("admin-prices");
    prices.replaceChildren();
    Object.keys(priceLabels).forEach(function (key) {
      prices.appendChild(field(priceLabels[key], "price." + key, content.prices[key]));
    });

    var projects = document.getElementById("admin-projects");
    projects.replaceChildren();
    content.projects.forEach(function (project) { addItem(projects, "project", project); });

    var testimonials = document.getElementById("admin-testimonials");
    testimonials.replaceChildren();
    content.testimonials.forEach(function (testimonial) { addItem(testimonials, "testimonial", testimonial); });

    var reviews = document.getElementById("admin-reviews");
    reviews.replaceChildren();
    (content.reviews || []).forEach(function (review) { addItem(reviews, "review", review); });
  }

  function readItems(container, kind) {
    return Array.prototype.map.call(container.querySelectorAll(".admin-item"), function (card) {
      var item = {};
      card.querySelectorAll("input, textarea").forEach(function (input) {
        item[input.name] = input.value.trim();
      });
      if (kind === "testimonial") {
        return { quote: item.quote, name: item.name, location: item.location };
      }
      if (kind === "review") {
        return {
          id: item.id,
          author: item.author,
          rating: item.rating,
          text: item.text,
          date: item.date,
          source: item.source,
          url: item.url
        };
      }
      return {
        title: item.title,
        location: item.location,
        description: item.description,
        image: item.image,
        completedAt: item.completedAt
      };
    });
  }

  function readEditor() {
    var content = {
      projectsCompleted: document.getElementById("project-count").value,
      prices: {},
      company: {
        name: document.getElementById("company-name").value.trim(),
        phone: document.getElementById("company-phone").value.trim(),
        email: document.getElementById("company-email").value.trim(),
        address: document.getElementById("company-address").value.trim(),
        openingHours: document.getElementById("company-hours").value.trim(),
        serviceAreas: document.getElementById("service-areas").value.split(",").map(function (area) { return area.trim(); }).filter(Boolean),
        mapsLink: document.getElementById("maps-link").value.trim(),
        mapsEmbed: document.getElementById("maps-embed").value.trim(),
        serviceAreasMapLink: document.getElementById("areas-map-link").value.trim(),
        serviceAreasMapEmbed: document.getElementById("areas-map-embed").value.trim()
      },
      projects: readItems(document.getElementById("admin-projects"), "project"),
      testimonials: readItems(document.getElementById("admin-testimonials"), "testimonial"),
      reviews: readItems(document.getElementById("admin-reviews"), "review")
    };
    Object.keys(priceLabels).forEach(function (key) {
      var input = document.querySelector('[name="price.' + key + '"]');
      content.prices[key] = input ? input.value.trim() : "";
    });
    return content;
  }

  document.getElementById("admin-login").addEventListener("submit", function (event) {
    event.preventDefault();
    var password = document.getElementById("admin-password").value;
    fetch("api/admin.php", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "login", password: password })
    }).then(function (response) {
      return response.json().catch(function () {
        throw new Error("Servern returnerade ett ogiltigt svar.");
      }).then(function (data) {
        if (!response.ok || !data.ok) throw new Error(data.message || "Inloggningen misslyckades.");
        return data;
      });
    }).then(function (data) {
      csrfToken = data.csrf;
      return fetch("api/content.php", { credentials: "same-origin" });
    }).then(function (response) {
      if (!response.ok) throw new Error("Kunde inte läsa webbplatsinnehållet.");
      return response.json();
    }).then(function (data) {
      if (!data.ok) throw new Error(data.message || "Kunde inte läsa webbplatsinnehållet.");
      fillEditor(data.content);
      contentPanel.hidden = false;
      document.getElementById("admin-login").hidden = true;
      return request("get-google-settings");
    }).then(function (settings) {
      document.getElementById("google-place-id").value = settings.place_id || "";
      document.getElementById("google-api-key").value = "";
      document.getElementById("google-clear-key").checked = false;
      document.getElementById("google-key-status").textContent = settings.has_api_key
        ? "En API-nyckel är konfigurerad. Den visas aldrig här. Lämna fältet tomt för att behålla nuvarande nyckel."
        : "Ingen API-nyckel är konfigurerad. Nyckeln visas aldrig här.";
      showStatus("Inloggad. Ändringar visas på webbplatsen efter att de sparats.", false);
    }).catch(function (error) {
      showStatus(error.message, true);
    });
  });

  editor.addEventListener("submit", function (event) {
    event.preventDefault();
    request("save", { content: readEditor() }).then(function (data) {
      fillEditor(data.content);
      showStatus("Ändringarna har sparats.", false);
    }).catch(function (error) {
      showStatus(error.message, true);
    });
  });

  document.getElementById("add-project").addEventListener("click", function () {
    addItem(document.getElementById("admin-projects"), "project", {});
  });
  document.getElementById("add-testimonial").addEventListener("click", function () {
    addItem(document.getElementById("admin-testimonials"), "testimonial", {});
  });
  document.getElementById("add-review").addEventListener("click", function () {
    addItem(document.getElementById("admin-reviews"), "review", {});
  });
  document.getElementById("google-settings-form").addEventListener("submit", function (event) {
    event.preventDefault();
    var apiKeyInput = document.getElementById("google-api-key");
    request("save-google-settings", {
      place_id: document.getElementById("google-place-id").value.trim(),
      api_key: apiKeyInput.value.trim(),
      clear_api_key: document.getElementById("google-clear-key").checked
    }).then(function (settings) {
      document.getElementById("google-place-id").value = settings.place_id || "";
      apiKeyInput.value = "";
      document.getElementById("google-clear-key").checked = false;
      document.getElementById("google-key-status").textContent = settings.has_api_key
        ? "En API-nyckel är konfigurerad. Den visas aldrig här. Lämna fältet tomt för att behålla nuvarande nyckel."
        : "Ingen API-nyckel är konfigurerad. Nyckeln visas aldrig här.";
      googleStatus.textContent = "Google-inställningarna har sparats.";
      googleStatus.classList.remove("error");
    }).catch(function (error) {
      googleStatus.textContent = error.message;
      googleStatus.classList.add("error");
    });
  });
  document.getElementById("refresh-google-reviews").addEventListener("click", function (event) {
    var button = event.currentTarget;
    button.disabled = true;
    request("refresh-google-reviews").then(function (result) {
      googleStatus.textContent = result.message;
      googleStatus.classList.toggle("error", !result.refreshed);
    }).catch(function (error) {
      googleStatus.textContent = error.message;
      googleStatus.classList.add("error");
    }).finally(function () {
      button.disabled = false;
    });
  });
  document.getElementById("admin-logout").addEventListener("click", function () {
    request("logout").then(function () {
      window.location.reload();
    }).catch(function (error) {
      showStatus(error.message, true);
    });
  });
})();
