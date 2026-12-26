/* ==========================================================================
   Dr. Delter Coelho Goldner — Psiquiatra (CRM-ES 11.662 · RQE 11.661)
   Interações leves em Vanilla JS (Zero-Build)
   ========================================================================== */

(function () {
  'use strict';

  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * Dados oficiais verificados das 4 unidades de atendimento no ES
   */
  const CITIES = {
    'nova-venecia': {
      id: 'nova-venecia',
      name: 'Nova Venécia',
      shortName: 'Nova Venécia',
      cityUf: 'Nova Venécia - ES',
      clinic: 'Clínica Schwab',
      address: 'Av. Dr. Antônio Santos Neves, 46 — Margareth',
      whatsappDisplay: '(27) 99959-2980',
      whatsappNumber: '5527999592980',
      landlineDisplay: '(27) 3752-1076',
      landlineHref: 'tel:+552737521076'
    },
    'sao-mateus': {
      id: 'sao-mateus',
      name: 'São Mateus',
      shortName: 'São Mateus',
      cityUf: 'São Mateus - ES',
      clinic: 'Bella Derm',
      address: 'Rua Dr. Raimundo Guilherme Sobrinho, 364 — Centro',
      whatsappDisplay: '(27) 99514-6185',
      whatsappNumber: '5527995146185',
      landlineDisplay: null,
      landlineHref: null
    },
    'linhares': {
      id: 'linhares',
      name: 'Linhares',
      shortName: 'Linhares',
      cityUf: 'Linhares - ES',
      clinic: 'Espaço 146',
      address: 'Espaço 146 — Linhares - ES',
      whatsappDisplay: '(27) 99734-7502',
      whatsappNumber: '5527997347502',
      landlineDisplay: null,
      landlineHref: null
    },
    'sao-gabriel': {
      id: 'sao-gabriel',
      name: 'São Gabriel da Palha',
      shortName: 'São Gabriel',
      cityUf: 'São Gabriel da Palha - ES',
      clinic: 'UNICLIN',
      address: 'Rua Gentil Ribeiro, 97 — Mirante',
      whatsappDisplay: '(27) 99695-6912',
      whatsappNumber: '5527996956912',
      landlineDisplay: null,
      landlineHref: null
    }
  };

  let activeCityId = 'nova-venecia';

  function buildWhatsAppUrl(city, topic) {
    const baseText = topic
      ? `Olá! Gostaria de informar-me sobre horários para uma consulta psiquiátrica (${topic}) com o Dr. Delter Coelho em ${city.name} (${city.clinic}).`
      : `Olá! Gostaria de informar-me sobre horários para consulta com o Dr. Delter Coelho em ${city.name} (${city.clinic}).`;
    return `https://wa.me/${city.whatsappNumber}?text=${encodeURIComponent(baseText)}`;
  }

  /* ========================================================================
     1. Seletor Sincronizado das 4 Cidades
     ======================================================================== */
  const heroPanel = document.querySelector('.active-clinic-panel');
  const heroClinicEl = document.querySelector('[data-hero-clinic]');
  const heroCityUfEl = document.querySelector('[data-hero-city-uf]');
  const heroAddressEl = document.querySelector('[data-hero-address]');
  const heroWhatsappEl = document.querySelector('[data-hero-whatsapp]');
  const heroLandlineWrap = document.querySelector('[data-hero-landline-wrap]');
  const heroLandlineEl = document.querySelector('[data-hero-landline]');
  const cardSummaryEl = document.querySelector('[data-card-active-summary]');
  const ctaClinicEl = document.querySelector('[data-cta-clinic]');
  const ctaAddressEl = document.querySelector('[data-cta-address]');
  const ctaPhoneEl = document.querySelector('[data-cta-phone]');
  const stickyClinicEl = document.querySelector('[data-sticky-clinic]');

  const citySelectButtons = document.querySelectorAll('[data-city-select]');
  const unitCards = document.querySelectorAll('[data-unit-card]');
  const activeWaLinks = document.querySelectorAll('[data-active-wa]');
  const activeCityNameEls = document.querySelectorAll('[data-active-city-name]');
  const activeCityShortEls = document.querySelectorAll('[data-active-city-short]');

  function setCity(cityId, animate) {
    const city = CITIES[cityId];
    if (!city) return;
    activeCityId = cityId;

    if (heroClinicEl) heroClinicEl.textContent = city.clinic;
    if (heroCityUfEl) heroCityUfEl.textContent = city.cityUf;
    if (heroAddressEl) heroAddressEl.textContent = city.address;
    if (heroWhatsappEl) heroWhatsappEl.textContent = city.whatsappDisplay;

    if (heroLandlineWrap && heroLandlineEl) {
      if (city.landlineDisplay && city.landlineHref) {
        heroLandlineWrap.hidden = false;
        heroLandlineEl.textContent = city.landlineDisplay;
        heroLandlineEl.setAttribute('href', city.landlineHref);
      } else {
        heroLandlineWrap.hidden = true;
      }
    }

    if (cardSummaryEl) {
      cardSummaryEl.textContent = `${city.clinic} · ${city.name}`;
    }

    if (ctaClinicEl) {
      ctaClinicEl.textContent = `${city.clinic} · ${city.cityUf}`;
    }

    if (ctaAddressEl) {
      ctaAddressEl.textContent = city.address;
    }

    if (ctaPhoneEl) {
      ctaPhoneEl.textContent = city.landlineDisplay
        ? `WhatsApp: ${city.whatsappDisplay} · Fixo: ${city.landlineDisplay}`
        : `WhatsApp: ${city.whatsappDisplay}`;
    }

    if (stickyClinicEl) {
      stickyClinicEl.textContent = city.clinic;
    }

    activeCityNameEls.forEach(function (el) {
      el.textContent = city.name;
    });

    activeCityShortEls.forEach(function (el) {
      el.textContent = city.shortName;
    });

    activeWaLinks.forEach(function (link) {
      const topic = link.getAttribute('data-topic') || '';
      link.setAttribute('href', buildWhatsAppUrl(city, topic));
    });

    citySelectButtons.forEach(function (btn) {
      const isSelected = btn.getAttribute('data-city-select') === cityId;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');

      if (btn.classList.contains('unit-select-btn')) {
        btn.textContent = isSelected ? 'Selecionada' : 'Escolher cidade';
      }
    });

    unitCards.forEach(function (card) {
      const isSelected = card.getAttribute('data-unit-card') === cityId;
      card.classList.toggle('is-active', isSelected);

      const actionBtn = card.querySelector('.unit-card__actions .btn');
      if (actionBtn) {
        actionBtn.classList.toggle('btn--primary', isSelected);
        actionBtn.classList.toggle('btn--dark', !isSelected);
      }
    });

    if (animate && heroPanel && !REDUCED_MOTION) {
      heroPanel.classList.remove('is-updating');
      void heroPanel.offsetWidth;
      heroPanel.classList.add('is-updating');
    }
  }

  citySelectButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const id = btn.getAttribute('data-city-select');
      if (id && id !== activeCityId) {
        setCity(id, true);
      }
    });
  });

  // Permite clicar na área geral de um card de unidade para selecioná-lo sem interferir em links
  unitCards.forEach(function (card) {
    card.addEventListener('click', function (event) {
      if (event.target.closest('a, button')) return;
      const id = card.getAttribute('data-unit-card');
      if (id && id !== activeCityId) {
        setCity(id, true);
      }
    });
  });

  setCity(activeCityId, false);

  /* ========================================================================
     2. Guia Interativo de Acolhimento (4 Abas Acessíveis)
     ======================================================================== */
  const guideTabs = Array.from(document.querySelectorAll('[data-guide-tab]'));
  const guidePanels = Array.from(document.querySelectorAll('[data-guide-panel]'));

  function activateGuideTab(tabId, focusTab) {
    guideTabs.forEach(function (tab) {
      const isActive = tab.getAttribute('data-guide-tab') === tabId;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
      tab.setAttribute('tabindex', isActive ? '0' : '-1');
      if (isActive && focusTab) {
        tab.focus();
      }
    });

    guidePanels.forEach(function (panel) {
      const isActive = panel.getAttribute('data-guide-panel') === tabId;
      panel.classList.toggle('is-active', isActive);
      panel.hidden = !isActive;
    });
  }

  guideTabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activateGuideTab(tab.getAttribute('data-guide-tab'), false);
    });

    tab.addEventListener('keydown', function (event) {
      let nextIndex = null;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % guideTabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + guideTabs.length) % guideTabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = guideTabs.length - 1;

      if (nextIndex !== null) {
        event.preventDefault();
        const nextTab = guideTabs[nextIndex];
        activateGuideTab(nextTab.getAttribute('data-guide-tab'), true);
      }
    });
  });

  /* ========================================================================
     3. Perguntas Frequentes (Acordeão)
     ======================================================================== */
  const faqTriggers = document.querySelectorAll('.faq-trigger');

  faqTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      const item = trigger.closest('.faq-item');
      const contentId = trigger.getAttribute('aria-controls');
      const content = contentId ? document.getElementById(contentId) : null;
      if (!item || !content) return;

      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      item.classList.toggle('is-open', !isOpen);
      content.hidden = isOpen;
    });
  });

  /* ========================================================================
     4. Menu Mobile Drawer
     ======================================================================== */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    mobileDrawer.hidden = !open;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', function () {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ========================================================================
     5. Staggered Editorial Reveal (Anti-FOUC)
     ======================================================================== */
  const revealEls = document.querySelectorAll('[data-reveal]');

  if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ========================================================================
     6. Traçado SVG Vivo no Scroll (Seção Como Funciona) + Barra Sticky Mobile
     ======================================================================== */
  const journeySection = document.getElementById('como-funciona');
  const journeyPath = document.getElementById('journey-path');
  const heroSection = document.querySelector('.hero');
  const mobileStickyBar = document.getElementById('mobile-sticky-bar');

  let pathLength = 0;
  if (journeyPath && typeof journeyPath.getTotalLength === 'function') {
    pathLength = journeyPath.getTotalLength();
    if (!REDUCED_MOTION) {
      journeyPath.style.strokeDasharray = `${pathLength}`;
      journeyPath.style.strokeDashoffset = `${pathLength}`;
    }
  }

  let ticking = false;

  function updateOnScroll() {
    ticking = false;

    if (journeySection && journeyPath && pathLength > 0 && !REDUCED_MOTION) {
      const rect = journeySection.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (vh * 0.72 + rect.height * 0.35)));
      journeyPath.style.strokeDashoffset = `${pathLength * (1 - progress)}`;
    }

    if (heroSection && mobileStickyBar) {
      const heroBottom = heroSection.getBoundingClientRect().bottom;
      mobileStickyBar.classList.toggle('is-visible', heroBottom < 120);
    }
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    },
    { passive: true }
  );

  updateOnScroll();
})();
