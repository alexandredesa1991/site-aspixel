(function () {
  "use strict";

  var data = window.CARDIO_DATA;
  if (!data) return;

  /* ========================================================================
     Ícones SVG Lineares Médicos (Zero dependências externas)
     ======================================================================== */
  var ICONS = {
    shield:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.9-3 8.9-7 10-4-1.1-7-5.1-7-10V6l7-3Z"/><path d="M9.5 12.2l1.8 1.8 3.6-3.8"/></svg>',
    gauge:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.6 17a9 9 0 1 1 14.8 0"/><path d="M12 13l4-4"/><circle cx="12" cy="14" r="1.6"/></svg>',
    pulse:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l2.4-6.2L13 18l2.5-6H21"/></svg>',
    moon:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.4 6.4 0 0 0 10.5 10.5Z"/></svg>',
    stethoscope:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4v5a5 5 0 0 0 10 0V4"/><path d="M10 14v2a4 4 0 0 0 8 0v-2.5"/><circle cx="18" cy="11.5" r="2"/></svg>',
    echo:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2.5"/><path d="M7 11.5h2.2l1.3-3.2 2 5.4 1.3-2.2H17"/><path d="M8 20h8"/></svg>',
    treadmill:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="5.5" r="1.7"/><path d="M9.5 10.5l2.5-1.5 2.5 2.5 2.5.5"/><path d="M11.5 11.5l-1.5 4-2.5 1.5"/><path d="M13 13l2 2.5-.5 2.5"/><path d="M4 20h16"/></svg>',
    ecg:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.4S4 15.2 4 9.5A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20 9.5c0 5.7-8 10.9-8 10.9Z"/><path d="M6.8 11.5h2.6l1.2-2.8 1.6 5.2 1.4-3.4.9 1h2.7"/></svg>',
    clipboard:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5h6V3a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v1.5Z"/><path d="M9 11h6M9 15h4"/></svg>',
    heart:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.2S4 15.1 4 9.6A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20 9.6c0 5.5-8 10.6-8 10.6Z"/></svg>',
  };

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildWhatsAppUrl(message) {
    return (
      "https://wa.me/" +
      data.contact.whatsappDigits +
      "?text=" +
      encodeURIComponent(message || data.contact.defaultMessage)
    );
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el && typeof value === "string") el.textContent = value;
  }

  /* ========================================================================
     1. Hidratação de Conteúdo a partir de content.js
     ======================================================================== */
  function hydrateContent() {
    // Ribbon de prévia
    setText("preview-label", data.preview.label);
    var backLink = document.getElementById("preview-back-link");
    if (backLink) {
      backLink.textContent = data.preview.backLabel;
      backLink.href = data.preview.backHref;
    }

    // Navegação
    var navHtml = data.nav
      .map(function (item) {
        return '<a href="' + escapeHtml(item.href) + '">' + escapeHtml(item.label) + "</a>";
      })
      .join("");
    var desktopNav = document.getElementById("desktop-nav");
    var mobileNav = document.getElementById("mobile-nav");
    if (desktopNav) desktopNav.innerHTML = navHtml;
    if (mobileNav) mobileNav.innerHTML = navHtml;

    // Hero
    setText("hero-eyebrow", data.hero.eyebrow);
    var heroTitle = document.getElementById("hero-title");
    if (heroTitle) {
      heroTitle.innerHTML =
        escapeHtml(data.hero.headlineStart) +
        '<em class="serif">' +
        escapeHtml(data.hero.headlineAccent) +
        "</em>" +
        escapeHtml(data.hero.headlineEnd);
    }
    setText("hero-lead", data.hero.lead);
    setText("hero-badge-text", data.googleRating.badgeShort);

    var credContainer = document.getElementById("hero-credentials");
    if (credContainer) {
      credContainer.innerHTML = data.hero.credentials
        .map(function (c) {
          return (
            '<div class="credential-item">' +
            '<span class="credential-item__label">' +
            escapeHtml(c.label) +
            "</span>" +
            '<span class="credential-item__value">' +
            escapeHtml(c.value) +
            "</span>" +
            "</div>"
          );
        })
        .join("");
    }

    // Na prática
    setText("when-eyebrow", data.whenToSee.eyebrow);
    setText("when-title", data.whenToSee.title);
    setText("when-subtitle", data.whenToSee.subtitle);
    setText("when-ethical-note", data.whenToSee.ethicalNote);

    var practiceGrid = document.getElementById("practice-grid");
    if (practiceGrid) {
      practiceGrid.innerHTML = data.whenToSee.items
        .map(function (item) {
          return (
            '<article class="practice-card" data-reveal>' +
            '<div class="card-icon card-icon--crimson">' +
            (ICONS[item.icon] || ICONS.heart) +
            "</div>" +
            '<span class="practice-card__tag">' +
            escapeHtml(item.tag) +
            "</span>" +
            '<h3 class="practice-card__title">' +
            escapeHtml(item.title) +
            "</h3>" +
            '<p class="practice-card__desc">' +
            escapeHtml(item.description) +
            "</p>" +
            "</article>"
          );
        })
        .join("");
    }

    // Exames e serviços
    setText("services-eyebrow", data.services.eyebrow);
    setText("services-title", data.services.title);
    setText("services-subtitle", data.services.subtitle);

    var servicesGrid = document.getElementById("services-grid");
    if (servicesGrid) {
      servicesGrid.innerHTML = data.services.items
        .map(function (item) {
          return (
            '<article class="service-card" data-reveal>' +
            '<div class="service-card__top">' +
            '<div class="card-icon">' +
            (ICONS[item.icon] || ICONS.heart) +
            "</div>" +
            '<span class="service-card__tag">' +
            escapeHtml(item.tag) +
            "</span>" +
            "</div>" +
            '<h3 class="service-card__title">' +
            escapeHtml(item.title) +
            "</h3>" +
            '<p class="service-card__desc">' +
            escapeHtml(item.description) +
            "</p>" +
            '<button type="button" class="service-card__btn" data-open-modal data-service="' +
            escapeHtml(item.modalService) +
            '" data-note="' +
            escapeHtml(item.modalNote) +
            '">' +
            'Solicitar agendamento <span aria-hidden="true">→</span>' +
            "</button>" +
            "</article>"
          );
        })
        .join("");
    }

    // O Ritmo do Cuidado (Seção Interativa ECG)
    setText("journey-eyebrow", data.journey.eyebrow);
    setText("journey-subtitle", data.journey.subtitle);

    var stagesContainer = document.getElementById("rhythm-stages");
    if (stagesContainer) {
      stagesContainer.innerHTML = data.journey.steps
        .map(function (step, idx) {
          var tagsHtml = (step.tags || [])
            .map(function (t) {
              return '<span class="stage-tag">' + escapeHtml(t) + "</span>";
            })
            .join("");

          return (
            '<article class="stage-card' +
            (idx === 0 ? " is-active" : "") +
            '" data-stage-card="' +
            idx +
            '">' +
            '<div class="stage-card__top">' +
            '<span class="stage-card__kicker">' +
            escapeHtml(step.kicker) +
            "</span>" +
            '<span class="stage-card__indicator" aria-hidden="true"></span>' +
            "</div>" +
            '<h3 class="stage-card__title">' +
            escapeHtml(step.title) +
            "</h3>" +
            '<p class="stage-card__summary">' +
            escapeHtml(step.summary) +
            "</p>" +
            '<p class="stage-card__desc">' +
            escapeHtml(step.description) +
            "</p>" +
            '<div class="stage-card__tags">' +
            tagsHtml +
            "</div>" +
            "</article>"
          );
        })
        .join("");
    }

    // Sobre
    setText("about-eyebrow", data.about.eyebrow);
    setText("about-title", data.about.title);
    setText("about-subtitle", data.about.subtitle);

    var aboutParas = document.getElementById("about-paragraphs");
    if (aboutParas) {
      aboutParas.innerHTML = data.about.paragraphs
        .map(function (p) {
          return "<p>" + escapeHtml(p) + "</p>";
        })
        .join("");
    }

    var aboutPillars = document.getElementById("about-pillars");
    if (aboutPillars) {
      aboutPillars.innerHTML = data.about.pillars
        .map(function (pillar) {
          return (
            '<div class="pillar-item">' +
            '<span class="pillar-item__label">' +
            escapeHtml(pillar.label) +
            "</span>" +
            '<p class="pillar-item__value">' +
            escapeHtml(pillar.value) +
            "</p>" +
            "</div>"
          );
        })
        .join("");
    }

    var aboutIg = document.getElementById("about-instagram");
    if (aboutIg) aboutIg.href = data.contact.instagramUrl;

    // Avaliações & Localização
    setText("google-score-num", data.googleRating.score);
    setText(
      "google-score-caption",
      data.googleRating.count + " avaliações 5 estrelas no Google"
    );

    var highlightsEl = document.getElementById("google-highlights");
    if (highlightsEl) {
      highlightsEl.innerHTML = data.googleRating.highlights
        .map(function (h) {
          return (
            '<div class="highlight-box">' +
            '<h3 class="highlight-box__title">' +
            escapeHtml(h.title) +
            "</h3>" +
            '<p class="highlight-box__text">' +
            escapeHtml(h.text) +
            "</p>" +
            "</div>"
          );
        })
        .join("");
    }

    var reviewsLink = document.getElementById("google-reviews-link");
    if (reviewsLink) reviewsLink.href = data.contact.mapsUrl;

    setText("location-address", data.contact.fullAddress);
    var hoursEl = document.getElementById("location-hours");
    if (hoursEl) {
      hoursEl.innerHTML = data.contact.hoursList
        .map(function (h) {
          return (
            "<li>" +
            "<span>" +
            escapeHtml(h.days) +
            "</span>" +
            '<span class="hours-list__time' +
            (h.open ? "" : " hours-list__time--closed") +
            '">' +
            escapeHtml(h.time) +
            "</span>" +
            "</li>"
          );
        })
        .join("");
    }

    var accessEl = document.getElementById("location-accessibility");
    if (accessEl) {
      accessEl.innerHTML = data.contact.accessibility
        .map(function (item) {
          return "<li>✓ " + escapeHtml(item) + "</li>";
        })
        .join("");
    }

    var mapsBtn = document.getElementById("maps-route-btn");
    if (mapsBtn) mapsBtn.href = data.contact.mapsUrl;

    // FAQ
    setText("faq-eyebrow", data.faq.eyebrow);
    setText("faq-title", data.faq.title);
    setText("faq-subtitle", data.faq.subtitle);

    var faqList = document.getElementById("faq-list");
    if (faqList) {
      faqList.innerHTML = data.faq.items
        .map(function (item, idx) {
          var isFirst = idx === 0;
          var panelId = "faq-panel-" + idx;
          return (
            '<article class="faq-item' +
            (isFirst ? " is-open" : "") +
            '">' +
            '<button type="button" class="faq-trigger" aria-expanded="' +
            (isFirst ? "true" : "false") +
            '" aria-controls="' +
            panelId +
            '">' +
            "<span>" +
            escapeHtml(item.question) +
            "</span>" +
            '<span class="faq-trigger__icon" aria-hidden="true">+</span>' +
            "</button>" +
            '<div class="faq-panel" id="' +
            panelId +
            '"' +
            (isFirst ? "" : " hidden") +
            ">" +
            "<p>" +
            escapeHtml(item.answer) +
            "</p>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");
    }

    // CTA final & Rodapé
    setText("footer-cta-eyebrow", data.footer.ctaEyebrow);
    setText("footer-cta-title", data.footer.ctaTitle);
    setText("footer-cta-text", data.footer.ctaText);
    setText("footer-cta-btn", data.footer.ctaButton);
    setText("footer-cfm", data.footer.cfmNotice);
    setText("footer-credit", data.footer.credit);

    var defaultWa = buildWhatsAppUrl(data.contact.defaultMessage);
    ["wa-float", "footer-phone-link", "footer-wa-link"].forEach(function (id) {
      var link = document.getElementById(id);
      if (link) link.href = defaultWa;
    });
    var footerIg = document.getElementById("footer-ig-link");
    if (footerIg) footerIg.href = data.contact.instagramUrl;

    // Modal
    setText("modal-eyebrow", data.modal.eyebrow);
    setText("modal-title", data.modal.title);
    setText("modal-subtitle", data.modal.subtitle);
    setText("modal-submit-btn", data.modal.submitLabel);
    setText("modal-privacy", data.modal.privacyNote);

    var modalServices = document.getElementById("modal-services");
    if (modalServices) {
      modalServices.innerHTML = data.modal.services
        .map(function (service, idx) {
          return (
            '<label class="option-chip">' +
            '<input type="radio" name="service" value="' +
            escapeHtml(service) +
            '"' +
            (idx === 0 ? " checked" : "") +
            " />" +
            '<span class="option-chip__label">' +
            escapeHtml(service) +
            "</span>" +
            "</label>"
          );
        })
        .join("");
    }

    var modalPeriods = document.getElementById("modal-periods");
    if (modalPeriods) {
      modalPeriods.innerHTML = data.modal.periods
        .map(function (period, idx) {
          return (
            '<label class="option-chip">' +
            '<input type="radio" name="period" value="' +
            escapeHtml(period.label) +
            '"' +
            (idx === 0 ? " checked" : "") +
            " />" +
            '<span class="option-chip__label">' +
            escapeHtml(period.label) +
            "</span>" +
            "</label>"
          );
        })
        .join("");
    }
  }

  /* ========================================================================
     2. Experiência Interativa Scroll-Driven ECG (Topo + Hero + O Ritmo do Cuidado)
     ======================================================================== */
  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function initScrollEcg() {
    var prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var topPath = document.getElementById("scroll-ecg-path");
    var topDot = document.getElementById("scroll-ecg-dot");
    var heroPath = document.getElementById("hero-ecg-path");
    var heroDot = document.getElementById("hero-ecg-dot");
    var rhythmSection = document.getElementById("jornada");
    var rhythmPath = document.getElementById("rhythm-ecg-path");
    var rhythmDot = document.getElementById("rhythm-ecg-dot");
    var ecgHeart = document.getElementById("ecg-heart");
    var stageLabelEl = document.getElementById("ecg-stage-label");
    var progressPctEl = document.getElementById("ecg-progress-pct");
    var stageCards = $$("[data-stage-card]");
    var stageBtns = $$("[data-stage-btn]");

    if (!topPath && !heroPath && !rhythmPath) return;

    function setupPath(pathEl) {
      if (!pathEl || typeof pathEl.getTotalLength !== "function") return null;
      var len = pathEl.getTotalLength();
      pathEl.style.strokeDasharray = String(len);
      return { el: pathEl, len: len };
    }

    var topTrack = setupPath(topPath);
    var heroTrack = setupPath(heroPath);
    var rhythmTrack = setupPath(rhythmPath);

    // Interação clicável dos botões de estágio no monitor ECG
    stageBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = Number(btn.getAttribute("data-stage-btn"));
        var targetCard = stageCards[idx];
        if (targetCard) {
          targetCard.scrollIntoView({
            behavior: prefersReduced ? "auto" : "smooth",
            block: "center",
          });
        }
      });
    });

    // Respeito integral a prefers-reduced-motion: traçados 100% visíveis sem animação
    if (prefersReduced) {
      [topTrack, heroTrack, rhythmTrack].forEach(function (t) {
        if (t) t.el.style.strokeDashoffset = "0";
      });
      if (progressPctEl) progressPctEl.textContent = "100%";
      if (stageLabelEl) {
        stageLabelEl.textContent = "3 ESTÁGIOS · TRAÇADO COMPLETO";
      }
      stageCards.forEach(function (card) {
        card.classList.add("is-active");
      });
      stageBtns.forEach(function (btn) {
        btn.classList.add("is-active");
      });
      return;
    }

    var state = {
      topCurrent: 0.04,
      topTarget: 0.04,
      heroCurrent: 0.36,
      heroTarget: 0.36,
      rhythmCurrent: 0.08,
      rhythmTarget: 0.08,
      activeStage: 0,
      lastPeakIndex: -1,
      beatTimer: null,
      rafId: null,
    };

    var STAGE_LABELS = [
      "ESTÁGIO 01 / 03 · PREVENÇÃO & ESCUTA",
      "ESTÁGIO 02 / 03 · DIAGNÓSTICO PRECISO",
      "ESTÁGIO 03 / 03 · CORAÇÃO EM RITMO SEGURO",
    ];

    function triggerHeartBeat() {
      if (!ecgHeart) return;
      ecgHeart.classList.remove("is-beating");
      // Força reflow mínimo para reiniciar pulso sutil
      void ecgHeart.offsetWidth;
      ecgHeart.classList.add("is-beating");
      if (state.beatTimer) window.clearTimeout(state.beatTimer);
      state.beatTimer = window.setTimeout(function () {
        ecgHeart.classList.remove("is-beating");
      }, 360);
    }

    function applyTrackProgress(track, dotEl, progress, vbW, vbH) {
      if (!track) return;
      var p = clamp(progress, 0, 1);
      var drawLen = track.len * p;
      track.el.style.strokeDashoffset = String(track.len - drawLen);

      if (dotEl && typeof track.el.getPointAtLength === "function") {
        var pt = track.el.getPointAtLength(drawLen);
        dotEl.style.left = ((pt.x / vbW) * 100).toFixed(3) + "%";
        dotEl.style.top = ((pt.y / vbH) * 100).toFixed(3) + "%";
      }
    }

    function updateStageUI(progress) {
      var stageIndex = progress < 0.36 ? 0 : progress < 0.7 ? 1 : 2;

      if (progressPctEl) {
        progressPctEl.textContent = Math.round(clamp(progress, 0, 1) * 100) + "%";
      }

      // Dispara pulsação sutil ao atravessar cada pico R (aprox. 18%, 52%, 85%)
      var peakIndex = progress >= 0.84 ? 2 : progress >= 0.51 ? 1 : progress >= 0.18 ? 0 : -1;
      if (peakIndex !== state.lastPeakIndex && peakIndex >= 0) {
        state.lastPeakIndex = peakIndex;
        triggerHeartBeat();
      } else if (peakIndex < state.lastPeakIndex) {
        state.lastPeakIndex = peakIndex;
      }

      if (stageIndex !== state.activeStage) {
        state.activeStage = stageIndex;
        triggerHeartBeat();
      }

      if (stageLabelEl) {
        stageLabelEl.textContent = STAGE_LABELS[stageIndex];
      }

      stageCards.forEach(function (card, idx) {
        card.classList.toggle("is-active", idx === stageIndex);
        card.classList.toggle("is-passed", idx < stageIndex);
      });

      stageBtns.forEach(function (btn, idx) {
        btn.classList.toggle("is-active", idx === stageIndex);
        btn.classList.toggle("is-passed", idx < stageIndex);
        btn.setAttribute("aria-selected", idx === stageIndex ? "true" : "false");
      });
    }

    function computeTargets() {
      var scrollY = window.scrollY || window.pageYOffset || 0;
      var docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      var pageProgress = docHeight > 0 ? clamp(scrollY / docHeight, 0, 1) : 0;

      // Topo ECG: inicia com 3% e vai até 100%
      state.topTarget = 0.03 + pageProgress * 0.97;
      if (topDot) topDot.classList.toggle("is-active", scrollY > 8);

      // Hero ECG: inicia em 36% e completa ao rolar 460px
      state.heroTarget = clamp(0.36 + (scrollY / 460) * 0.64, 0.36, 1);

      // Seção "O Ritmo do Cuidado": progresso suave de 0 a 1 conforme atravessa a viewport
      if (rhythmSection) {
        var rect = rhythmSection.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        var startOffset = vh * 0.68;
        var totalSpan = rect.height + vh * 0.12;
        var raw = totalSpan > 0 ? (startOffset - rect.top) / totalSpan : 0;
        state.rhythmTarget = clamp(raw, 0.06, 1);
      }
    }

    function tick() {
      var ease = 0.16;
      state.topCurrent += (state.topTarget - state.topCurrent) * ease;
      state.heroCurrent += (state.heroTarget - state.heroCurrent) * ease;
      state.rhythmCurrent += (state.rhythmTarget - state.rhythmCurrent) * ease;

      applyTrackProgress(topTrack, topDot, state.topCurrent, 1440, 24);
      applyTrackProgress(heroTrack, heroDot, state.heroCurrent, 420, 56);
      applyTrackProgress(rhythmTrack, rhythmDot, state.rhythmCurrent, 600, 120);
      updateStageUI(state.rhythmCurrent);

      var stillMoving =
        Math.abs(state.topTarget - state.topCurrent) > 0.0008 ||
        Math.abs(state.heroTarget - state.heroCurrent) > 0.0008 ||
        Math.abs(state.rhythmTarget - state.rhythmCurrent) > 0.0008;

      if (stillMoving) {
        state.rafId = window.requestAnimationFrame(tick);
      } else {
        state.topCurrent = state.topTarget;
        state.heroCurrent = state.heroTarget;
        state.rhythmCurrent = state.rhythmTarget;
        applyTrackProgress(topTrack, topDot, state.topCurrent, 1440, 24);
        applyTrackProgress(heroTrack, heroDot, state.heroCurrent, 420, 56);
        applyTrackProgress(rhythmTrack, rhythmDot, state.rhythmCurrent, 600, 120);
        updateStageUI(state.rhythmCurrent);
        state.rafId = null;
      }
    }

    function requestTick() {
      computeTargets();
      if (!state.rafId) {
        state.rafId = window.requestAnimationFrame(tick);
      }
    }

    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("resize", requestTick, { passive: true });

    // Pintura inicial imediata
    computeTargets();
    state.topCurrent = state.topTarget;
    state.heroCurrent = state.heroTarget;
    state.rhythmCurrent = state.rhythmTarget;
    applyTrackProgress(topTrack, topDot, state.topCurrent, 1440, 24);
    applyTrackProgress(heroTrack, heroDot, state.heroCurrent, 420, 56);
    applyTrackProgress(rhythmTrack, rhythmDot, state.rhythmCurrent, 600, 120);
    updateStageUI(state.rhythmCurrent);
  }

  /* ========================================================================
     3. Modal Interativo de Agendamento (WhatsApp Pré-Qualificado)
     ======================================================================== */
  function initBookingModal() {
    var modal = document.getElementById("booking-modal");
    var closeBtn = document.getElementById("modal-close");
    var form = document.getElementById("booking-form");
    var nameInput = document.getElementById("patient-name");
    var noteInput = document.getElementById("patient-note");
    var nameError = document.getElementById("name-error");
    var lastFocused = null;

    if (!modal || !form) return;

    function openModal(serviceName, noteText) {
      lastFocused = document.activeElement;

      if (serviceName) {
        var matchingRadio = $(
          'input[name="service"][value="' + serviceName.replace(/"/g, '\\"') + '"]',
          form
        );
        if (matchingRadio) matchingRadio.checked = true;
      }

      if (noteInput) {
        noteInput.value = noteText || "";
      }

      if (nameError) nameError.hidden = true;

      modal.hidden = false;
      document.body.classList.add("modal-open");

      window.setTimeout(function () {
        if (nameInput) nameInput.focus();
      }, 40);
    }

    function closeModal() {
      modal.hidden = true;
      document.body.classList.remove("modal-open");
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-open-modal]");
      if (!trigger) return;
      event.preventDefault();
      var service = trigger.getAttribute("data-service") || "Consulta Cardiológica";
      var note = trigger.getAttribute("data-note") || "";
      openModal(service, note);
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }

    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeModal();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });

    if (nameInput) {
      nameInput.addEventListener("input", function () {
        if (nameError && nameInput.value.trim().length > 1) {
          nameError.hidden = true;
        }
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = nameInput ? nameInput.value.trim() : "";
      if (name.length < 2) {
        if (nameError) nameError.hidden = false;
        if (nameInput) nameInput.focus();
        return;
      }

      var selectedService = $('input[name="service"]:checked', form);
      var selectedPeriod = $('input[name="period"]:checked', form);
      var serviceValue = selectedService
        ? selectedService.value
        : "Consulta Cardiológica";
      var periodValue = selectedPeriod
        ? selectedPeriod.value
        : "Manhã · 07h30–12h";
      var noteValue = noteInput ? noteInput.value.trim() : "";

      var lines = [
        "Olá! Gostaria de solicitar agendamento com o Dr. Jonas Ladeira em Nova Venécia.",
        "",
        "• Paciente: " + name,
        "• Atendimento: " + serviceValue,
        "• Período de preferência: " + periodValue,
      ];

      if (noteValue) {
        lines.push("• Observação: " + noteValue);
      }

      lines.push("", "Aguardo a confirmação de horários disponíveis. Obrigado(a)!");

      var waUrl = buildWhatsAppUrl(lines.join("\n"));
      window.open(waUrl, "_blank", "noopener,noreferrer");
      closeModal();
    });
  }

  /* ========================================================================
     4. Menu Mobile, FAQ Accordion, Nav Ativa & Reveal Suave
     ======================================================================== */
  function initMobileMenu() {
    var toggle = document.getElementById("menu-toggle");
    var drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute(
        "aria-label",
        open ? "Fechar menu de navegação" : "Abrir menu de navegação"
      );
      drawer.hidden = !open;
    }

    toggle.addEventListener("click", function () {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!isOpen);
    });

    drawer.addEventListener("click", function (event) {
      if (event.target.closest("a") || event.target.closest("[data-open-modal]")) {
        setOpen(false);
      }
    });
  }

  function initFaq() {
    var list = document.getElementById("faq-list");
    if (!list) return;

    list.addEventListener("click", function (event) {
      var btn = event.target.closest(".faq-trigger");
      if (!btn) return;

      var item = btn.closest(".faq-item");
      var panelId = btn.getAttribute("aria-controls");
      var panel = panelId ? document.getElementById(panelId) : null;
      if (!item || !panel) return;

      var isExpanded = btn.getAttribute("aria-expanded") === "true";

      // Fecha os demais para manter leitura limpa
      $$(".faq-item", list).forEach(function (other) {
        if (other === item) return;
        other.classList.remove("is-open");
        var otherBtn = $(".faq-trigger", other);
        var otherPanel = $(".faq-panel", other);
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        if (otherPanel) otherPanel.hidden = true;
      });

      btn.setAttribute("aria-expanded", isExpanded ? "false" : "true");
      item.classList.toggle("is-open", !isExpanded);
      panel.hidden = isExpanded;
    });
  }

  function initScrollRevealAndNav() {
    var revealEls = $$("[data-reveal]");

    if ("IntersectionObserver" in window) {
      var revealObs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      revealEls.forEach(function (el) {
        revealObs.observe(el);
      });

      // Destaque discreto na pílula de navegação
      var navLinks = $$("#desktop-nav a");
      var sections = navLinks
        .map(function (link) {
          var id = link.getAttribute("href");
          return id && id.charAt(0) === "#" ? $(id) : null;
        })
        .filter(Boolean);

      if (sections.length) {
        var navObs = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (!entry.isIntersecting) return;
              var activeHref = "#" + entry.target.id;
              navLinks.forEach(function (a) {
                a.classList.toggle(
                  "is-current",
                  a.getAttribute("href") === activeHref
                );
              });
            });
          },
          { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
        );
        sections.forEach(function (sec) {
          navObs.observe(sec);
        });
      }
    } else {
      revealEls.forEach(function (el) {
        el.classList.add("is-visible");
      });
    }
  }

  /* ========================================================================
     Inicialização
     ======================================================================== */
  hydrateContent();
  initScrollEcg();
  initBookingModal();
  initMobileMenu();
  initFaq();
  initScrollRevealAndNav();
})();
