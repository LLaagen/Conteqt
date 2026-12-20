(function () {
  "use strict";

  var commonTop = `
  <header class="site-header"><div class="container nav-wrap"><a class="logo" href="index.html" aria-label="Conteqt AB - startsida"><img src="img/logo.jpg" alt="Conteqt AB"></a><nav class="desktop-nav" aria-label="Huvudmeny"><a class="nav-link" href="tjanster.html">Tjänster</a><a class="nav-link" data-mega-trigger href="inspiration.html">Inspiration</a><a class="nav-link" href="recensioner.html">Recensioner</a><a class="nav-link" href="om-oss.html">Om oss</a><a class="nav-link" href="kontakta-oss.html">Kontakt</a></nav><a class="header-cta" href="offert.html">Be om offert <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a><button class="menu-toggle" aria-label="Öppna meny" aria-expanded="false"><span></span><span></span><span></span></button></div></header>
  <div class="mega-menu" aria-label="Inspiration och undermeny"><div class="container mega-inner"><div class="mega-links"><div><h3>Conteqt AB</h3><a href="om-oss.html">Om oss</a><a href="platser.html">Hitta hit</a><a href="kontakta-oss.html">Kontakt</a></div><div><h3>Service</h3><a href="offert.html">Offert</a><a href="#" data-callback>Bli uppringd</a></div><div><h3>Inspiration</h3><a href="recensioner.html">Recensioner</a><a href="inspiration.html">Blogg</a><a href="inspiration.html">Nyheter</a><a href="inspiration.html">Inspiration</a><a href="tjanster.html">Tjänster & priser</a></div></div><div class="mega-cards"><a class="mega-card" href="artikel.html"><img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=700&q=85" alt=""><h3>Så väljer du rätt lösning</h3></a><a class="mega-card" href="artikel.html"><img src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=700&q=85" alt=""><h3>Modern designguide</h3></a><a class="mega-card" href="artikel.html"><img src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=700&q=85" alt=""><h3>Underhåll som lönar sig</h3></a></div></div></div>
  <aside class="drawer" aria-label="Mobilmeny"><div class="drawer-head"><a class="logo" href="index.html" aria-label="Conteqt AB - startsida"><img src="img/logo.jpg" alt="Conteqt AB"></a><button class="drawer-close" data-close-drawer aria-label="Stäng meny">×</button></div><a href="tjanster.html">Tjänster</a><a href="inspiration.html">Inspiration</a><a href="recensioner.html">Recensioner</a><a href="om-oss.html">Om oss</a><a href="kontakta-oss.html">Kontakt</a><a href="offert.html">Be om offert</a><a href="#" data-callback>Bli uppringd</a></aside>`;
  var commonHtml = `
  <footer class="site-footer"><div class="container footer-grid">
    <div class="footer-col footer-brand"><a class="logo" href="index.html" aria-label="Conteqt AB - startsida"><img src="img/logo.jpg" alt="Conteqt AB"></a><p>Org.nr <span data-config-text="company.orgNumber">559423-9575</span></p><p data-config-text="company.address">Lärlingsgatan 18, 904 22 Umeå</p><p>Copyright © 2026 Conteqt AB. All rights reserved.</p><p><a data-config-href="company.phoneHref" data-config-text="company.phone" href="tel:+46906907062">090-690 70 62</a><a data-config-href="company.emailHref" data-config-text="company.email" href="mailto:conteqtab@gmail.com">conteqtab@gmail.com</a></p></div>
    <div class="footer-col"><h3>Conteqt AB</h3><a href="om-oss.html">Om oss</a><a href="kontakta-oss.html">Kontakta oss</a><a href="inspiration.html">Inspiration</a><a href="tjanster.html">Tjänster</a></div>
    <div class="footer-col"><h3>Service</h3><a href="offert.html">Offert</a><button data-callback>Bli uppringd</button><a href="kontakta-oss.html">Kontakta oss</a><a href="platser.html">Hitta hit</a></div>
    <div class="footer-col"><h3>Platser</h3><a href="platser.html">Umeå</a><a href="platser.html">Vännäs</a><a href="platser.html">Vindeln</a><a href="platser.html">Holmsund</a></div>
    <div class="footer-col footer-cta"><a class="btn btn--light" href="offert.html">Offertförfrågan</a><button class="btn btn--outline" data-callback>Bli uppringd</button></div>
  </div><div class="container footer-bottom"><div class="socials"><a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></svg></a><a href="#" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8h3V4h-3c-3 0-5 2-5 5v3H6v4h3v4h4v-4h3l1-4h-4V9c0-.6.4-1 1-1z"/></svg></a><a href="#" aria-label="LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 8H2v14h3V8zM3.5 2A2 2 0 100 4a2 2 0 003.5-2zM22 13c0-4-2-6-5-6-2 0-3 1-4 2V8H9v14h4v-7c0-2 1-3 3-3s2 1 2 3v7h4v-9z"/></svg></a></div><div class="legal-links"><a href="integritetspolicy.html">Integritetspolicy</a><a href="cookiepolicy.html">Cookiepolicy</a><button data-open-cookie-settings>Cookieinställningar</button></div></div></footer>
  <div class="modal" id="callback-modal" role="dialog" aria-modal="true" aria-labelledby="callback-title" aria-hidden="true"><div class="modal-panel"><button class="modal-close" data-close-modal aria-label="Stäng">×</button><p class="eyebrow">Vi hör av oss</p><h2 id="callback-title">Bli uppringd</h2><form data-callback-form action="api/contact.php" method="post"><div class="form-grid"><div class="field"><label for="cb-name">Namn *</label><input id="cb-name" name="name" required autocomplete="name"><span class="error"></span></div><div class="field"><label for="cb-phone">Telefon *</label><input id="cb-phone" name="phone" required autocomplete="tel"><span class="error"></span></div><div class="field full"><label for="cb-time">Önskad tid</label><select id="cb-time" name="time"><option>När som helst</option><option>Förmiddag</option><option>Eftermiddag</option></select></div><label class="check-field"><input type="checkbox" name="gdpr" required><span>Jag godkänner behandlingen enligt <a href="integritetspolicy.html">integritetspolicyn</a>. *</span></label><div class="field honeypot"><label>Webbplats</label><input name="website" tabindex="-1" autocomplete="off"></div></div><button class="btn btn--dark" type="submit">Skicka förfrågan</button><div class="confirmation" role="status">Tack! Vi kommer att ringa dig inom 24 timmar.</div></form></div></div>
  <div class="cookie-banner" id="cookie-banner" role="region" aria-label="Samtycke till cookies"><div><strong>Vi värnar om din integritet</strong><p>Vi använder nödvändiga cookies och ber om ditt samtycke innan externa eller analysbaserade funktioner aktiveras.</p></div><div class="cookie-actions"><button class="btn btn--light" data-cookie-action="accept">Acceptera alla</button><button class="btn btn--outline" data-cookie-action="necessary">Endast nödvändiga</button><button class="btn btn--outline" data-cookie-action="preferences">Anpassa inställningar</button></div></div>
  <div class="modal" id="cookie-modal" role="dialog" aria-modal="true" aria-labelledby="cookie-title" aria-hidden="true"><div class="modal-panel cookie-prefs"><button class="modal-close" data-cookie-action="close" aria-label="Stäng">×</button><h2 id="cookie-title">Cookieinställningar</h2><div class="toggle-row"><div><strong>Nödvändiga</strong><p>Alltid aktiva för grundläggande funktioner.</p></div><input type="checkbox" checked disabled></div><div class="toggle-row"><div><strong>Statistik/Analys</strong></div><input type="checkbox" data-toggle="analytics"></div><div class="toggle-row"><div><strong>Marknadsföring</strong></div><input type="checkbox" data-toggle="marketing"></div><div class="toggle-row"><div><strong>Externa tjänster / Kartor</strong></div><input type="checkbox" data-toggle="external"></div><button class="btn btn--dark" data-cookie-action="save">Spara inställningar</button></div></div>`;

  if (!document.querySelector(".site-header")) {
    document.body.insertAdjacentHTML("afterbegin", commonTop);
  }
  document.body.insertAdjacentHTML("beforeend", commonHtml);

  document.addEventListener("DOMContentLoaded", function () {
    var header = document.querySelector(".site-header");
    var isHome = document.body.classList.contains("home");

    function updateHeader() {
      if (header) header.classList.toggle("scrolled", !isHome || window.scrollY > 50);
    }
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });

    var megaTrigger = document.querySelector("[data-mega-trigger]");
    var megaMenu = document.querySelector(".mega-menu");
    if (megaTrigger && megaMenu) {
      var megaTimer;
      function openMega() {
        clearTimeout(megaTimer);
        megaMenu.classList.add("open");
      }
      function closeMega() {
        megaTimer = setTimeout(function () { megaMenu.classList.remove("open"); }, 160);
      }
      megaTrigger.addEventListener("mouseenter", openMega);
      megaTrigger.addEventListener("mouseleave", closeMega);
      megaMenu.addEventListener("mouseenter", openMega);
      megaMenu.addEventListener("mouseleave", closeMega);
      megaTrigger.addEventListener("focus", openMega);
    }

    var drawer = document.querySelector(".drawer");
    var menuToggle = document.querySelector(".menu-toggle");
    function closeDrawer() {
      if (drawer) drawer.classList.remove("open");
      if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("locked");
    }
    if (menuToggle && drawer) {
      menuToggle.addEventListener("click", function () {
        drawer.classList.add("open");
        menuToggle.setAttribute("aria-expanded", "true");
        document.body.classList.add("locked");
      });
      document.querySelectorAll("[data-close-drawer]").forEach(function (button) {
        button.addEventListener("click", closeDrawer);
      });
    }

    var callbackModal = document.getElementById("callback-modal");
    document.querySelectorAll("[data-callback]").forEach(function (button) {
      button.addEventListener("click", function (event) {
        event.preventDefault();
        if (callbackModal) {
          callbackModal.classList.add("open");
          callbackModal.setAttribute("aria-hidden", "false");
          document.body.classList.add("locked");
          var first = callbackModal.querySelector("input");
          if (first) first.focus();
        }
      });
    });
    document.querySelectorAll("[data-close-modal]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (callbackModal) {
          callbackModal.classList.remove("open");
          callbackModal.setAttribute("aria-hidden", "true");
        }
        document.body.classList.remove("locked");
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        if (callbackModal) callbackModal.classList.remove("open");
        closeDrawer();
        document.body.classList.remove("locked");
      }
    });

    function submitConteqtForm(form, formType) {
      var submitButton = form.querySelector("[type=\"submit\"]");
      var confirmation = form.querySelector(".confirmation");
      var payload = {};
      new FormData(form).forEach(function (value, key) {
        payload[key] = value;
      });
      payload.formType = formType;
      payload.gdpr = !!form.querySelector("[name=\"gdpr\"]").checked;
      if (submitButton) submitButton.disabled = true;

      fetch("api/contact.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (response) {
        return response.json().catch(function () {
          throw new Error("Servern returnerade ett ogiltigt svar.");
        }).then(function (data) {
          if (!response.ok || !data.ok) {
            throw new Error(data.message || "Förfrågan kunde inte skickas.");
          }
          return data;
        });
      }).then(function (data) {
        if (confirmation) {
          confirmation.textContent = data.message || "Förfrågan har skickats.";
          confirmation.classList.add("show");
        }
        form.reset();
      }).catch(function (error) {
        if (confirmation) {
          confirmation.textContent = error.message;
          confirmation.classList.add("show");
        }
      }).finally(function () {
        if (submitButton) submitButton.disabled = false;
      });
    }

    document.querySelectorAll("[data-callback-form]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        if (form.querySelector("[name=\"website\"]").value) return;
        submitConteqtForm(form, "callback");
      });
    });

    document.querySelectorAll("[data-validate-form]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        var honeypot = form.querySelector("[name=\"website\"]");
        if (honeypot && honeypot.value) return;
        var formType = form.closest(".quote-layout") ? "quote" : "contact";
        submitConteqtForm(form, formType);
      });
    });

    document.querySelectorAll(".faq-question").forEach(function (button) {
      button.addEventListener("click", function () {
        var item = button.closest(".faq-item");
        var open = item.classList.toggle("open");
        button.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });

    document.querySelectorAll(".filter-pill").forEach(function (button) {
      button.addEventListener("click", function () {
        document.querySelectorAll(".filter-pill").forEach(function (pill) { pill.classList.remove("active"); });
        button.classList.add("active");
        var category = button.dataset.filter;
        document.querySelectorAll("[data-category]").forEach(function (card) {
          card.hidden = category !== "alla" && card.dataset.category !== category;
        });
      });
    });

    var reviewList = document.getElementById("review-list");
    if (reviewList) {
      var reviewSummary = document.getElementById("google-review-summary");
      var reviewEmpty = document.getElementById("review-empty");
      var writeReviewLink = document.getElementById("google-write-review");
      fetch("api/reviews.php", { cache: "no-store" }).then(function (response) {
        if (!response.ok) throw new Error("Recensionerna kunde inte hämtas.");
        return response.json();
      }).then(function (data) {
        if (!data.ok || !Array.isArray(data.reviews)) throw new Error("Recensionerna kunde inte läsas.");

        reviewList.replaceChildren();
        data.reviews.forEach(function (review, index) {
          var card = document.createElement("article");
          card.className = "review-card" + (index === 0 ? " featured" : "");

          var stars = document.createElement("div");
          stars.className = "stars";
          stars.textContent = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
          stars.setAttribute("aria-label", review.rating + " av 5 stjärnor");
          card.appendChild(stars);

          var quote = document.createElement("blockquote");
          quote.textContent = review.text;
          card.appendChild(quote);

          var details = document.createElement("p");
          details.className = "review-meta";
          var author = document.createElement("strong");
          author.textContent = review.author;
          details.appendChild(author);
          var metadata = [review.date, review.source].filter(Boolean).join(" · ");
          if (metadata) {
            details.appendChild(document.createElement("br"));
            details.appendChild(document.createTextNode(metadata));
          }
          card.appendChild(details);

          if (review.url) {
            var sourceLink = document.createElement("a");
            sourceLink.href = review.url;
            sourceLink.target = "_blank";
            sourceLink.rel = "noopener noreferrer";
            sourceLink.textContent = "Visa recension";
            card.appendChild(sourceLink);
          }
          reviewList.appendChild(card);
        });

        if (typeof data.rating === "number") {
          var summaryText = "★ " + data.rating.toFixed(1) + " / 5";
          if (Number.isInteger(data.userRatingCount)) {
            summaryText += " · " + data.userRatingCount + " Google-betyg";
          }
          reviewSummary.textContent = summaryText;
        } else {
          reviewSummary.hidden = true;
        }
        reviewEmpty.hidden = data.reviews.length > 0;
        if (data.write_review_url) {
          writeReviewLink.href = data.write_review_url;
          writeReviewLink.hidden = false;
        }
      }).catch(function () {
        reviewList.replaceChildren();
        reviewSummary.hidden = true;
        reviewEmpty.hidden = false;
      });
    }

    function initializeTestimonialSwipers() {
      if (!window.Swiper) return;
      document.querySelectorAll(".testimonial-swiper").forEach(function (element) {
        if (!element.querySelector(".testimonial-card")) return;
        if (element.swiper) {
          element.swiper.update();
          return;
        }
        new Swiper(element, {
          slidesPerView: 1.08,
          spaceBetween: 12,
          breakpoints: { 700: { slidesPerView: 2.2 }, 1100: { slidesPerView: 3 } },
          navigation: {
            nextEl: element.parentElement.querySelector("[data-next]"),
            prevEl: element.parentElement.querySelector("[data-prev]")
          },
          on: {
            slideChange: function () {
              document.querySelectorAll(".testimonial-card").forEach(function (card, index) {
                card.classList.toggle("active", index === this.activeIndex);
              }.bind(this));
              var segments = element.parentElement.querySelectorAll(".progress-bar span");
              segments.forEach(function (segment, index) {
                segment.classList.toggle("active", index === this.activeIndex);
              }.bind(this));
            }
          }
        });
      });
    }
    initializeTestimonialSwipers();
    window.addEventListener("conteqt:content-updated", initializeTestimonialSwipers);
  });
})();
