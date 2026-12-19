// Update these values to change the site's photos, service prices, and company details.
(function () {
  "use strict";

  var config = {
    company: {
      name: "Conteqt AB",
      orgNumber: "559423-9575",
      phone: "090-690 70 62",
      phoneHref: "tel:+46906907062",
      email: "conteqtab@gmail.com",
      emailHref: "mailto:conteqtab@gmail.com",
      address: "Lärlingsgatan 18, 904 22 Umeå",
      openingHours: "Mån–Fre 08.00–17.00",
      mapsLink: "https://www.google.com/maps/search/?api=1&query=L%C3%A4rlingsgatan%2018%2C%20904%2022%20Ume%C3%A5",
      mapsEmbed: "https://www.google.com/maps?q=L%C3%A4rlingsgatan%2018%2C%20904%2022%20Ume%C3%A5&output=embed",
      serviceAreasMapLink: "https://www.google.com/maps/search/?api=1&query=Ume%C3%A5regionen",
      serviceAreasMapEmbed: "https://www.google.com/maps?q=Ume%C3%A5%2C+V%C3%A4sterbottens+l%C3%A4n&output=embed"
    },
    prices: {
      standingSeam: "Begär offert",
      concreteTiles: "Begär offert",
      clayTiles: "Begär offert",
      tp20SheetMetal: "Begär offert",
      roofReplacement: "Begär offert",
      roofInstallation: "Begär offert",
      inspection: "Kostnadsfri / platsbesök enligt överenskommelse",
      maintenance: "Begär offert"
    },
    images: {
      roofMaintenance: "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1400&q=85",
      roofingProject: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1400&q=85",
      roofWorkHero: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1400&q=85",
      projectTeam: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1400&q=85",
      teamPortraitLead: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=1400&q=85",
      serviceAreaMap: "https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?auto=format&fit=crop&w=1400&q=85",
      teamPortraitProjectManager: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1400&q=85",
      roofInspection: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1400&q=85",
      roofReferenceProject: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=85",
      roofHomeDetail: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=85",
      homeExterior: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85",
      roofMaintenanceHome: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=85",
      roofingMaterials: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=85",
      roofProjectInspiration: "https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1400&q=85"
    },
    imageAliases: {
      "photo-1484154218962-a197022b5858": "roofMaintenance",
      "photo-1503387762-592deb58ef4e": "roofingProject",
      "photo-1504307651254-35680f356dfd": "roofWorkHero",
      "photo-1551836022-d5d88e9218df": "projectTeam",
      "photo-1560250097-0b93528c311a": "teamPortraitLead",
      "photo-1569336415962-a4bd9f69cd83": "serviceAreaMap",
      "photo-1573496359142-b8d87734a5a2": "teamPortraitProjectManager",
      "photo-1581578731548-c64695cc6952": "roofInspection",
      "photo-1600566753086-00f18fb6b3ea": "roofReferenceProject",
      "photo-1600566753190-17f0baa2a6c3": "roofHomeDetail",
      "photo-1600585154340-be6161a56a0c": "homeExterior",
      "photo-1600585154526-990dced4db0d": "roofMaintenanceHome",
      "photo-1600607687920-4e2a09cf159d": "roofingMaterials",
      "photo-1600607688969-a5bfcd646154": "roofProjectInspiration"
    }
  };

  function getValue(path) {
    return path.split(".").reduce(function (value, key) {
      return value && value[key];
    }, config);
  }

  function updateImages() {
    document.querySelectorAll("img[src], video[poster]").forEach(function (element) {
      var attribute = element.tagName === "VIDEO" ? "poster" : "src";
      var current = element.getAttribute(attribute) || "";
      var match = current.match(/photo-[A-Za-z0-9-]+/);
      var imageName = match && config.imageAliases[match[0]];
      if (imageName && config.images[imageName]) {
        element.setAttribute(attribute, config.images[imageName]);
      }
    });

    document.querySelectorAll("body *").forEach(function (element) {
      var background = window.getComputedStyle(element).backgroundImage;
      if (!background || background === "none" || background.indexOf("images.unsplash.com") === -1) return;
      element.style.backgroundImage = background.replace(/url\((['"]?)(https:\/\/images\.unsplash\.com\/[^'")]+)\1\)/g, function (url, quote, source) {
        var match = source.match(/photo-[A-Za-z0-9-]+/);
        var imageName = match && config.imageAliases[match[0]];
        return imageName && config.images[imageName] ? "url(\"" + config.images[imageName] + "\")" : url;
      });
    });
  }

  function applyConfig() {
    document.querySelectorAll("[data-config-text]").forEach(function (element) {
      var value = getValue(element.getAttribute("data-config-text"));
      if (value !== undefined) element.textContent = value;
    });
    document.querySelectorAll("[data-config-href]").forEach(function (element) {
      var value = getValue(element.getAttribute("data-config-href"));
      if (value !== undefined) element.setAttribute("href", value);
    });
    document.querySelectorAll("[data-config-price]").forEach(function (element) {
      var value = config.prices[element.getAttribute("data-config-price")];
      if (value !== undefined) element.textContent = value;
    });
    updateImages();
  }

  function applyPublicContent(content) {
    if (!content || typeof content !== "object") return;
    if (content.prices) Object.assign(config.prices, content.prices);
    if (content.company) {
      Object.assign(config.company, content.company);
      config.company.phoneHref = "tel:" + String(content.company.phone || "").replace(/[^\d+]/g, "");
      config.company.emailHref = "mailto:" + String(content.company.email || "");
    }
    applyConfig();

    document.querySelectorAll("[data-company-name]").forEach(function (element) {
      element.textContent = config.company.name;
    });

    document.querySelectorAll("[data-content-stat=\"projectsCompleted\"]").forEach(function (element) {
      element.textContent = content.projectsCompleted || "—";
    });

    var projectsSection = document.querySelector("[data-projects-section]");
    var projectList = document.querySelector("[data-projects-list]");
    if (projectsSection && projectList) {
      projectList.replaceChildren();
      (content.projects || []).forEach(function (project) {
        var card = document.createElement("article");
        card.className = "project-card";
        if (project.image) {
          var image = document.createElement("img");
          image.src = project.image;
          image.alt = project.title || "Utfört takprojekt";
          image.loading = "lazy";
          card.appendChild(image);
        }
        var copy = document.createElement("div");
        copy.className = "project-copy";
        var heading = document.createElement("h3");
        heading.textContent = project.title || "";
        copy.appendChild(heading);
        if (project.location) {
          var location = document.createElement("p");
          location.className = "project-location";
          location.textContent = project.location + (project.completedAt ? " · " + project.completedAt : "");
          copy.appendChild(location);
        }
        if (project.description) {
          var description = document.createElement("p");
          description.textContent = project.description;
          copy.appendChild(description);
        }
        card.appendChild(copy);
        projectList.appendChild(card);
      });
      projectsSection.hidden = !content.projects || content.projects.length === 0;
    }

    var testimonialList = document.querySelector("[data-testimonials-list]");
    var testimonialSection = document.querySelector("[data-testimonials-section]");
    if (testimonialList && Array.isArray(content.testimonials)) {
      testimonialList.replaceChildren();
      content.testimonials.forEach(function (testimonial, index) {
        var card = document.createElement("article");
        card.className = "swiper-slide testimonial-card" + (index === 0 ? " active" : "");
        var quote = document.createElement("blockquote");
        quote.textContent = "“" + testimonial.quote + "”";
        var cite = document.createElement("cite");
        cite.textContent = [testimonial.name, testimonial.location].filter(Boolean).join(" · ");
        card.appendChild(quote);
        card.appendChild(cite);
        testimonialList.appendChild(card);
      });
      if (testimonialSection) testimonialSection.hidden = content.testimonials.length === 0;
      var progressBar = document.querySelector("#priser .progress-bar");
      if (progressBar) {
        progressBar.replaceChildren();
        content.testimonials.forEach(function (_, index) {
          var segment = document.createElement("span");
          if (index === 0) segment.className = "active";
          progressBar.appendChild(segment);
        });
      }
    }

    var serviceAreas = document.querySelector("[data-service-areas]");
    if (serviceAreas && Array.isArray(content.company.serviceAreas)) {
      serviceAreas.replaceChildren();
      content.company.serviceAreas.forEach(function (area) {
        var link = document.createElement("a");
        link.className = "city-card";
        link.href = "offert.html";
        var heading = document.createElement("h3");
        heading.textContent = area;
        var text = document.createElement("p");
        text.textContent = "Begär offert →";
        link.appendChild(heading);
        link.appendChild(text);
        serviceAreas.appendChild(link);
      });
    }

    window.dispatchEvent(new CustomEvent("conteqt:content-updated"));
  }

  window.ConteqtConfig = config;
  window.ConteqtApplyPublicContent = applyPublicContent;
  document.addEventListener("DOMContentLoaded", function () {
    applyConfig();
    fetch("api/content.php", { cache: "no-store" }).then(function (response) {
      if (!response.ok) throw new Error("Kunde inte läsa webbplatsinnehåll från servern.");
      return response.json();
    }).then(function (data) {
      if (!data.ok) throw new Error(data.message || "Ogiltigt svar från innehållstjänsten.");
      applyPublicContent(data.content);
    }).catch(function (error) {
      console.error("Conteqt content load failed:", error);
    });
  });
})();
