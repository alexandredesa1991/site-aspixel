(() => {
  'use strict';

  const WA_NUMBER = '5527995701008';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Ano atual no footer
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Header scrolled state & Menu Mobile acessível
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    mobileDrawer.hidden = !open;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Reveal suave com IntersectionObserver (com fallback seguro)
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px 40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. Fluxo Circulatório Interativo no Scroll (SVG Vivo + Sticky Section)
     ------------------------------------------------------------------------ */
  const flowSection = document.getElementById('jornada');
  const flowStepsWrap = document.querySelector('.flow-steps');
  const flowSteps = Array.from(document.querySelectorAll('[data-flow-step]'));
  const stagePills = Array.from(document.querySelectorAll('[data-jump-stage]'));
  const flowNodes = Array.from(document.querySelectorAll('[data-node]'));

  const mainPath = document.getElementById('circulatory-path-main');
  const branch1 = document.getElementById('circulatory-branch-1');
  const branch2 = document.getElementById('circulatory-branch-2');
  const pulseDot = document.getElementById('flow-pulse-dot');

  const stageCodeEl = document.getElementById('flow-stage-code');
  const stageBadgeEl = document.getElementById('flow-stage-badge');
  const stageCaptionEl = document.getElementById('flow-stage-caption');
  const progressFillEl = document.getElementById('flow-progress-fill');

  const STAGE_COPY = {
    1: {
      code: 'ETAPA 01 / 03',
      badge: 'AVALIAÇÃO DOPPLER',
      caption: 'Mapeamento da circulação em consultório para identificar a causa real de varizes, vasinhos e sintomas.',
      progress: 0.34,
    },
    2: {
      code: 'ETAPA 02 / 03',
      badge: 'MINIMAMENTE INVASIVO',
      caption: 'Escolha individualizada de técnicas modernas para varizes e vasinhos sem cirurgia convencional ou internação.',
      progress: 0.68,
    },
    3: {
      code: 'ETAPA 03 / 03',
      badge: 'RETORNO À ROTINA',
      caption: 'Recuperação assistida sem longos períodos de repouso, respeitando a evolução de cada paciente.',
      progress: 1.0,
    },
  };

  let mainLen = 0;
  let b1Len = 0;
  let b2Len = 0;

  if (mainPath && typeof mainPath.getTotalLength === 'function') {
    mainLen = mainPath.getTotalLength();
    mainPath.style.strokeDasharray = `${mainLen}`;
    mainPath.style.strokeDashoffset = prefersReducedMotion ? '0' : `${mainLen * 0.68}`;
  }

  if (branch1 && typeof branch1.getTotalLength === 'function') {
    b1Len = branch1.getTotalLength();
    branch1.style.strokeDasharray = `${b1Len}`;
    branch1.style.strokeDashoffset = prefersReducedMotion ? '0' : `${b1Len}`;
  }

  if (branch2 && typeof branch2.getTotalLength === 'function') {
    b2Len = branch2.getTotalLength();
    branch2.style.strokeDasharray = `${b2Len}`;
    branch2.style.strokeDashoffset = prefersReducedMotion ? '0' : `${b2Len}`;
  }

  function applyFlowVisual(progress, stageNum) {
    const clamped = Math.max(0.08, Math.min(1, progress));
    const stageData = STAGE_COPY[stageNum] || STAGE_COPY[1];

    if (stageCodeEl) stageCodeEl.textContent = stageData.code;
    if (stageBadgeEl) stageBadgeEl.textContent = stageData.badge;
    if (stageCaptionEl) stageCaptionEl.textContent = stageData.caption;
    if (progressFillEl) progressFillEl.style.width = `${Math.round(clamped * 100)}%`;

    flowSteps.forEach((step) => {
      const idx = Number(step.getAttribute('data-flow-step'));
      step.classList.toggle('is-active', idx === stageNum);
    });

    stagePills.forEach((pill) => {
      const idx = Number(pill.getAttribute('data-jump-stage'));
      const active = idx === stageNum;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-selected', String(active));
    });

    flowNodes.forEach((node) => {
      const idx = Number(node.getAttribute('data-node'));
      node.classList.toggle('is-reached', idx <= stageNum);
    });

    if (!prefersReducedMotion && mainPath && mainLen > 0) {
      mainPath.style.strokeDashoffset = `${mainLen * (1 - clamped)}`;

      if (pulseDot && typeof mainPath.getPointAtLength === 'function') {
        const pt = mainPath.getPointAtLength(mainLen * clamped);
        pulseDot.setAttribute('cx', pt.x.toFixed(1));
        pulseDot.setAttribute('cy', pt.y.toFixed(1));
      }

      if (branch1 && b1Len > 0) {
        const b1Prog = Math.max(0, Math.min(1, (clamped - 0.25) / 0.22));
        branch1.style.strokeDashoffset = `${b1Len * (1 - b1Prog)}`;
      }

      if (branch2 && b2Len > 0) {
        const b2Prog = Math.max(0, Math.min(1, (clamped - 0.56) / 0.22));
        branch2.style.strokeDashoffset = `${b2Len * (1 - b2Prog)}`;
      }
    } else if (pulseDot && mainPath && mainLen > 0 && typeof mainPath.getPointAtLength === 'function') {
      const pt = mainPath.getPointAtLength(mainLen * stageData.progress);
      pulseDot.setAttribute('cx', pt.x.toFixed(1));
      pulseDot.setAttribute('cy', pt.y.toFixed(1));
    }
  }

  function updateFlowFromScroll() {
    if (!flowSection || !flowStepsWrap) return;
    const rect = flowStepsWrap.getBoundingClientRect();
    const vh = window.innerHeight || 800;

    // Progresso suave do scroll ao longo dos 3 cartões de etapa
    const startOffset = vh * 0.72;
    const totalScrollable = Math.max(1, rect.height - vh * 0.25);
    const raw = (startOffset - rect.top) / totalScrollable;
    const progress = Math.max(0.14, Math.min(1, raw));

    let activeStage = 1;
    if (progress >= 0.72) {
      activeStage = 3;
    } else if (progress >= 0.42) {
      activeStage = 2;
    }

    applyFlowVisual(progress, activeStage);
  }

  stagePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const targetStage = Number(pill.getAttribute('data-jump-stage')) || 1;
      const data = STAGE_COPY[targetStage];
      applyFlowVisual(data.progress, targetStage);

      const stepEl = document.getElementById(`etapa-${targetStage}`);
      if (stepEl && window.innerWidth >= 860) {
        stepEl.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'center',
        });
      }
    });
  });

  // Inicializa o monitor no estágio 1
  applyFlowVisual(0.32, 1);

  /* ------------------------------------------------------------------------
     5. Seletor de Sintoma & Cidade → WhatsApp Pré-Preenchido
     ------------------------------------------------------------------------ */
  const symptomButtons = Array.from(document.querySelectorAll('[data-symptom]'));
  const cityButtons = Array.from(document.querySelectorAll('[data-city]'));
  const cardSymptomTriggers = Array.from(document.querySelectorAll('[data-select-symptom]'));
  const patientNameInput = document.getElementById('patient-name');
  const waPreviewText = document.getElementById('wa-preview-text');
  const waDynamicCta = document.getElementById('wa-dynamic-cta');
  const mobileStickyWa = document.getElementById('mobile-sticky-wa');

  const selectorState = {
    symptom: 'Varizes',
    city: 'Colatina - ES',
    name: '',
  };

  function buildWhatsAppMessage() {
    const cleanName = selectorState.name.trim();
    const intro = cleanName
      ? `Olá! Meu nome é ${cleanName} e gostaria de agendar uma consulta com o Dr. Manoel Felipe (Cirurgião Vascular)`
      : 'Olá! Gostaria de agendar uma consulta com o Dr. Manoel Felipe (Cirurgião Vascular)';
    return `${intro} em ${selectorState.city}. Motivo: Avaliação para ${selectorState.symptom}.`;
  }

  function syncWhatsAppSelector() {
    const message = buildWhatsAppMessage();
    const encoded = encodeURIComponent(message);
    const url = `https://wa.me/${WA_NUMBER}?text=${encoded}`;

    if (waPreviewText) {
      waPreviewText.textContent = message;
    }
    if (waDynamicCta) {
      waDynamicCta.setAttribute('href', url);
    }
    if (mobileStickyWa) {
      mobileStickyWa.setAttribute('href', url);
    }
  }

  function selectSymptom(symptom) {
    selectorState.symptom = symptom;
    symptomButtons.forEach((btn) => {
      const match = btn.getAttribute('data-symptom') === symptom;
      btn.classList.toggle('is-selected', match);
      btn.setAttribute('aria-pressed', String(match));
    });
    syncWhatsAppSelector();
  }

  function selectCity(city) {
    selectorState.city = city;
    cityButtons.forEach((btn) => {
      const match = btn.getAttribute('data-city') === city;
      btn.classList.toggle('is-selected', match);
      btn.setAttribute('aria-pressed', String(match));
    });
    syncWhatsAppSelector();
  }

  symptomButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-symptom');
      if (val) selectSymptom(val);
    });
  });

  cityButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-city');
      if (val) selectCity(val);
    });
  });

  if (patientNameInput) {
    patientNameInput.addEventListener('input', (event) => {
      selectorState.name = event.target.value || '';
      syncWhatsAppSelector();
    });
  }

  cardSymptomTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const val = trigger.getAttribute('data-select-symptom');
      if (val) selectSymptom(val);
      const agendarEl = document.getElementById('agendar');
      if (agendarEl) {
        agendarEl.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    });
  });

  syncWhatsAppSelector();

  /* ------------------------------------------------------------------------
     6. Loop único de Scroll com requestAnimationFrame (Header + Sticky Bar + SVG)
     ------------------------------------------------------------------------ */
  const heroSection = document.querySelector('.hero');
  const mobileStickyBar = document.getElementById('mobile-sticky-bar');
  let ticking = false;

  function onScrollFrame() {
    ticking = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 18);
    }

    if (mobileStickyBar && heroSection) {
      const heroBottom = heroSection.getBoundingClientRect().bottom;
      mobileStickyBar.classList.toggle('is-visible', heroBottom < 120 || scrollY > 460);
    }

    updateFlowFromScroll();
  }

  function requestScrollTick() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }

  window.addEventListener('scroll', requestScrollTick, { passive: true });
  window.addEventListener('resize', requestScrollTick, { passive: true });
  onScrollFrame();
})();
