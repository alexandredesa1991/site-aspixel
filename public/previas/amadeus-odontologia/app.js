/* ==========================================================================
   AMADEUS ODONTOLOGIA — Interações Leves (Zero-Build Vanilla JS)
   - Triagem Rápida do Sorriso (2 Passos -> WhatsApp pré-preenchido)
   - Accordion FAQ acessível
   - Menu mobile + Barra sticky discreta + Reveal progressivo (.js [data-reveal])
   ========================================================================== */

(function () {
  'use strict';

  /**
   * Configuração centralizada de contato.
   * Ao publicar definitivamente, basta substituir o número abaixo pelo
   * WhatsApp comercial utilizado nos anúncios (formato 55 + DDD + número).
   */
  const CLINIC_CONFIG = {
    whatsappNumber: '552737112764',
    clinicName: 'Amadeus Odontologia'
  };

  function buildWhatsAppUrl(message) {
    return (
      'https://wa.me/' +
      CLINIC_CONFIG.whatsappNumber +
      '?text=' +
      encodeURIComponent(message)
    );
  }

  /* ------------------------------------------------------------------------
     1. TRIAGEM RÁPIDA DO SORRISO (2 PASSOS -> WHATSAPP)
     ------------------------------------------------------------------------ */
  const needCards = Array.from(document.querySelectorAll('.need-card'));
  const cityPills = Array.from(document.querySelectorAll('.city-pill'));
  const nameInput = document.getElementById('patient-name');
  const previewEl = document.getElementById('triage-message-preview');
  const triageWaBtn = document.getElementById('triage-wa-btn');
  const mobileStickyWa = document.getElementById('mobile-sticky-wa');
  const step1Item = document.querySelector('[data-step-badge="1"]');
  const step2Item = document.querySelector('[data-step-badge="2"]');
  const step1Num = document.getElementById('step-1-badge');
  const step2Num = document.getElementById('step-2-badge');

  const triageState = {
    needLabel:
      'trocar a dentadura móvel por dentes fixos (Prótese Protocolo sobre Implantes)',
    city: 'Colatina',
    name: '',
    step1Touched: false,
    step2Touched: false
  };

  function composeTriageMessage() {
    const cleanName = triageState.name.trim();
    const greeting = cleanName
      ? 'Olá, equipe da ' + CLINIC_CONFIG.clinicName + '! Meu nome é ' + cleanName + '.'
      : 'Olá, equipe da ' + CLINIC_CONFIG.clinicName + '!';

    const cityPhrase =
      triageState.city === 'outra cidade da região'
        ? 'Moro na região de Colatina'
        : 'Sou de ' + triageState.city;

    return (
      greeting +
      ' ' +
      cityPhrase +
      ' e gostaria de agendar uma avaliação porque quero ' +
      triageState.needLabel +
      '.'
    );
  }

  function updateTriageUI() {
    const message = composeTriageMessage();
    const waUrl = buildWhatsAppUrl(message);

    if (previewEl) {
      previewEl.textContent = message;
    }
    if (triageWaBtn) {
      triageWaBtn.setAttribute('href', waUrl);
    }
    if (mobileStickyWa) {
      mobileStickyWa.setAttribute('href', waUrl);
    }

    if (step1Item && step1Num) {
      if (triageState.step1Touched) {
        step1Item.classList.add('is-done');
        step1Item.classList.remove('is-active');
        step1Num.textContent = '✓';
      } else {
        step1Item.classList.add('is-active');
      }
    }

    if (step2Item && step2Num) {
      if (triageState.step2Touched) {
        step2Item.classList.add('is-done');
        step2Item.classList.remove('is-active');
        step2Num.textContent = '✓';
      } else if (triageState.step1Touched) {
        step2Item.classList.add('is-active');
      }
    }
  }

  needCards.forEach(function (card) {
    card.addEventListener('click', function () {
      needCards.forEach(function (item) {
        item.classList.remove('is-selected');
        item.setAttribute('aria-checked', 'false');
      });

      card.classList.add('is-selected');
      card.setAttribute('aria-checked', 'true');
      triageState.needLabel = card.dataset.needLabel || triageState.needLabel;
      triageState.step1Touched = true;
      updateTriageUI();
    });
  });

  cityPills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      cityPills.forEach(function (item) {
        item.classList.remove('is-selected');
        item.setAttribute('aria-checked', 'false');
      });

      pill.classList.add('is-selected');
      pill.setAttribute('aria-checked', 'true');
      triageState.city = pill.dataset.city || triageState.city;
      triageState.step2Touched = true;
      updateTriageUI();
    });
  });

  if (nameInput) {
    nameInput.addEventListener('input', function () {
      triageState.name = nameInput.value;
      updateTriageUI();
    });
  }

  // Garante links dos cards de tratamento e genéricos sincronizados com CLINIC_CONFIG
  document.querySelectorAll('[data-wa-treatment]').forEach(function (link) {
    const treatment = link.getAttribute('data-wa-treatment');
    if (treatment) {
      const msg =
        'Olá, equipe da ' +
        CLINIC_CONFIG.clinicName +
        '! Gostaria de agendar uma avaliação para ' +
        treatment +
        '.';
      link.setAttribute('href', buildWhatsAppUrl(msg));
    }
  });

  document.querySelectorAll('[data-wa-generic="true"]').forEach(function (link) {
    const msg =
      'Olá, equipe da ' +
      CLINIC_CONFIG.clinicName +
      '! Gostaria de agendar uma avaliação presencial em Colatina.';
    link.setAttribute('href', buildWhatsAppUrl(msg));
  });

  updateTriageUI();

  /* ------------------------------------------------------------------------
     2. FAQ ACCORDION ACESSÍVEL
     ------------------------------------------------------------------------ */
  const faqTriggers = Array.from(document.querySelectorAll('.faq-trigger'));

  faqTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const targetId = trigger.getAttribute('aria-controls');
      const targetPanel = targetId ? document.getElementById(targetId) : null;

      // Fecha os demais para manter leitura limpa e focada (público 40+)
      faqTriggers.forEach(function (other) {
        if (other !== trigger) {
          other.setAttribute('aria-expanded', 'false');
          const otherId = other.getAttribute('aria-controls');
          const otherPanel = otherId ? document.getElementById(otherId) : null;
          if (otherPanel) {
            otherPanel.hidden = true;
          }
        }
      });

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (targetPanel) {
        targetPanel.hidden = isExpanded;
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. MENU MOBILE ACESSÍVEL
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function closeMobileMenu() {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
    mobileDrawer.hidden = true;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', function () {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute(
        'aria-label',
        isOpen ? 'Abrir menu de navegação' : 'Fechar menu de navegação'
      );
      mobileDrawer.hidden = isOpen;
    });

    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeMobileMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. HEADER SCROLL SHADOW + BARRA STICKY DISCRETA NO MOBILE
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('site-header');
  const mobileSticky = document.getElementById('mobile-sticky');
  const heroSection = document.querySelector('.hero');

  function handleScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollY > 12);
    }

    if (mobileSticky && heroSection) {
      const heroBottom = heroSection.offsetTop + heroSection.offsetHeight - 120;
      mobileSticky.classList.toggle('is-visible', scrollY > heroBottom);
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ------------------------------------------------------------------------
     5. REVEAL SUAVE COM FALLBACK SEGURO (Anti-FOUC)
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -40px 0px',
        threshold: 0.08
      }
    );

    revealItems.forEach(function (el) {
      observer.observe(el);
    });
  }
})();
