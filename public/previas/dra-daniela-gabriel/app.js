/* ==========================================================================
   Dra. Daniela Gabriel — Harmonização Orofacial (CRO-ES 7873)
   Interações leves para 4G: Menu Mobile, Reveal, Barra Sticky & Simulador
   ========================================================================== */

(() => {
  'use strict';

  const WA_NUMBER = '5527998248698';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function buildWaUrl(message) {
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  /* ------------------------------------------------------------------------
     1. Cabeçalho & Menu Mobile
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMenuOpen(isOpen) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    mobileMenu.hidden = !isOpen;
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const next = navToggle.getAttribute('aria-expanded') !== 'true';
      setMenuOpen(next);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Scroll Reveal (Anti-FOUC)
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('[data-reveal]');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     3. Estado do Header & Barra Sticky Mobile
     ------------------------------------------------------------------------ */
  const stickyBar = document.getElementById('mobile-sticky-bar');
  const heroSection = document.querySelector('.hero');

  function handleScrollUI() {
    const y = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle('is-scrolled', y > 16);
    }

    if (stickyBar) {
      stickyBar.classList.toggle('is-visible', y > 360);
    }
  }

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(() => {
          handleScrollUI();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  handleScrollUI();

  /* ------------------------------------------------------------------------
     4. Simulador de Protocolo Personalizado (3 Perguntas Rápidas)
     ------------------------------------------------------------------------ */
  const GOALS = {
    linhas: {
      label: 'Suavizar linhas e prevenir marcas',
      waPhrase: 'suavizar linhas de expressão e prevenir marcas',
      primary: 'Toxina Botulínica Preventiva',
      secondary: 'Possível sinergia: Gerenciamento do Envelhecimento',
      desc:
        'Indicado como ponto de partida na avaliação clínica para suavizar linhas dinâmicas preservando a leveza do olhar e a expressividade natural.'
    },
    colageno: {
      label: 'Recuperar firmeza, viço e colágeno',
      waPhrase: 'recuperar firmeza, viço e estimular colágeno',
      primary: 'Bioestimuladores de Colágeno',
      secondary: 'Possível sinergia: Gerenciamento do Envelhecimento',
      desc:
        'Excelente foco para quem deseja estimular o próprio colágeno, melhorar qualidade da pele e combater a flacidez inicial sem adicionar volume indesejado.'
    },
    equilibrar: {
      label: 'Equilibrar contornos e proporções faciais',
      waPhrase: 'equilibrar contornos e proporções do rosto',
      primary: 'Harmonização Orofacial Natural & Preenchimento',
      secondary: 'Possível sinergia: Bioestimuladores de Colágeno',
      desc:
        'Avaliação estratégica dos pontos de sustentação e contorno facial para devolver leveza, harmonia e elegância com respeito absoluto à sua anatomia.'
    },
    gerenciamento: {
      label: 'Plano de gerenciamento do envelhecimento',
      waPhrase: 'montar um plano de gerenciamento do envelhecimento',
      primary: 'Gerenciamento do Envelhecimento',
      secondary: 'Possível sinergia: Bioestimuladores + Toxina Preventiva',
      desc:
        'Planejamento estruturado de médio e longo prazo combinando prevenção, estímulo de colágeno e cuidados pontuais para envelhecer com naturalidade e segurança.'
    }
  };

  const NATURALITIES = {
    sutileza: {
      label: 'Sutileza absoluta',
      waPhrase: 'sutileza absoluta e aparência descansada',
      note: 'Abordagem conservadora com foco em frescor imperceptível.'
    },
    refinamento: {
      label: 'Refinamento elegante',
      waPhrase: 'refinamento elegante respeitando meus traços',
      note: 'Realce equilibrado de proporções sem excessos.'
    },
    progressivo: {
      label: 'Evolução progressiva',
      waPhrase: 'evolução progressiva focada em saúde e sustentação da pele',
      note: 'Etapas graduais priorizando colágeno e longevidade estética.'
    }
  };

  const STEP_META = {
    1: { label: 'ETAPA 1 DE 3 · PRINCIPAL OBJETIVO', pct: '33%', width: '33.33%' },
    2: { label: 'ETAPA 2 DE 3 · PRIORIDADE DE NATURALIDADE', pct: '66%', width: '66.66%' },
    3: { label: 'ETAPA 3 DE 3 · PREFERÊNCIA DE TURNO', pct: '100%', width: '100%' }
  };

  const state = {
    step: 1,
    goal: 'linhas',
    naturality: 'sutileza',
    shift: 'Manhã',
    interacted: false
  };

  const stepFieldsets = document.querySelectorAll('[data-sim-step]');
  const stepTabs = document.querySelectorAll('[data-step-jump]');
  const optionButtons = document.querySelectorAll('[data-sim-field]');
  const prevBtn = document.getElementById('sim-prev');
  const nextBtn = document.getElementById('sim-next');
  const resetBtn = document.getElementById('sim-reset');

  const stepLabelEl = document.getElementById('sim-step-label');
  const stepPctEl = document.getElementById('sim-step-pct');
  const progressBarEl = document.getElementById('sim-progressbar');
  const progressFillEl = document.getElementById('sim-progress-fill');

  const resultBadgeEl = document.getElementById('sim-result-badge');
  const resultTitleEl = document.getElementById('sim-result-title');
  const resultSecondaryEl = document.getElementById('sim-result-secondary');
  const resultDescEl = document.getElementById('sim-result-desc');
  const sumGoalEl = document.getElementById('sim-sum-goal');
  const sumNatEl = document.getElementById('sim-sum-naturality');
  const sumShiftEl = document.getElementById('sim-sum-shift');
  const waPreviewEl = document.getElementById('sim-wa-preview');
  const waBtnEl = document.getElementById('sim-wa-btn');
  const mobileStickyWa = document.getElementById('mobile-sticky-wa');

  function renderStep() {
    const meta = STEP_META[state.step];

    stepFieldsets.forEach((fs) => {
      const isCurrent = Number(fs.getAttribute('data-sim-step')) === state.step;
      fs.hidden = !isCurrent;
      fs.classList.toggle('is-active', isCurrent);
    });

    stepTabs.forEach((tab) => {
      const isCurrent = Number(tab.getAttribute('data-step-jump')) === state.step;
      tab.classList.toggle('is-active', isCurrent);
      tab.setAttribute('aria-selected', String(isCurrent));
    });

    if (stepLabelEl) stepLabelEl.textContent = meta.label;
    if (stepPctEl) stepPctEl.textContent = meta.pct;
    if (progressBarEl) progressBarEl.setAttribute('aria-valuenow', String(state.step));
    if (progressFillEl) progressFillEl.style.width = meta.width;

    if (prevBtn) prevBtn.disabled = state.step === 1;
    if (nextBtn) {
      if (state.step < 3) {
        nextBtn.textContent = 'Próxima pergunta →';
        nextBtn.dataset.mode = 'next';
      } else {
        nextBtn.textContent = 'Ir para o agendamento ↗';
        nextBtn.dataset.mode = 'wa';
      }
    }
  }

  function renderRecommendation() {
    const goalData = GOALS[state.goal] || GOALS.linhas;
    const natData = NATURALITIES[state.naturality] || NATURALITIES.sutileza;

    const shiftSentence =
      state.shift === 'Horário flexível'
        ? 'tenho horário flexível'
        : `tenho preferência pelo turno: ${state.shift}`;

    const message =
      `Olá! Fiz a simulação no site da Dra. Daniela Gabriel. ` +
      `Meu principal objetivo é ${goalData.waPhrase}, ` +
      `priorizo ${natData.waPhrase} e ${shiftSentence}. ` +
      `Foco sugerido: ${goalData.primary}. Gostaria de agendar minha avaliação na Praia da Costa.`;

    const waUrl = buildWaUrl(message);

    if (resultBadgeEl) {
      resultBadgeEl.textContent =
        state.step === 3 && state.interacted
          ? 'SEU PERFIL DE AVALIAÇÃO PRONTO'
          : 'FOCO RECOMENDADO PARA AVALIAÇÃO';
    }

    if (resultTitleEl) resultTitleEl.textContent = goalData.primary;
    if (resultSecondaryEl) resultSecondaryEl.textContent = goalData.secondary;
    if (resultDescEl) resultDescEl.textContent = `${goalData.desc} ${natData.note}`;

    if (sumGoalEl) sumGoalEl.textContent = goalData.label;
    if (sumNatEl) sumNatEl.textContent = natData.label;
    if (sumShiftEl) sumShiftEl.textContent = state.shift;

    if (waPreviewEl) waPreviewEl.textContent = `“${message}”`;
    if (waBtnEl) waBtnEl.href = waUrl;
    if (mobileStickyWa && state.interacted) {
      mobileStickyWa.href = waUrl;
    }

    optionButtons.forEach((btn) => {
      const field = btn.getAttribute('data-sim-field');
      const value = btn.getAttribute('data-sim-value');
      const isSelected = state[field] === value;
      btn.classList.toggle('is-selected', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  }

  optionButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const field = btn.getAttribute('data-sim-field');
      const value = btn.getAttribute('data-sim-value');
      if (!field || !value) return;

      state[field] = value;
      state.interacted = true;
      renderRecommendation();

      // Avança suavemente para a próxima pergunta ao selecionar (nos passos 1 e 2)
      if (field === 'goal' && state.step === 1) {
        state.step = 2;
        renderStep();
      } else if (field === 'naturality' && state.step === 2) {
        state.step = 3;
        renderStep();
      }
    });
  });

  stepTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetStep = Number(tab.getAttribute('data-step-jump'));
      if (targetStep >= 1 && targetStep <= 3) {
        state.step = targetStep;
        renderStep();
      }
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (state.step > 1) {
        state.step -= 1;
        renderStep();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (state.step < 3) {
        state.step += 1;
        renderStep();
      } else if (waBtnEl) {
        window.open(waBtnEl.href, '_blank', 'noopener,noreferrer');
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.step = 1;
      state.goal = 'linhas';
      state.naturality = 'sutileza';
      state.shift = 'Manhã';
      state.interacted = false;
      renderStep();
      renderRecommendation();
    });
  }

  // Botões "Simular este foco" nos cards de protocolos
  document.querySelectorAll('[data-select-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const goal = btn.getAttribute('data-select-goal');
      if (goal && GOALS[goal]) {
        state.goal = goal;
        state.step = 2;
        state.interacted = true;
        renderStep();
        renderRecommendation();

        const simulatorEl = document.getElementById('simulador');
        if (simulatorEl) {
          simulatorEl.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start'
          });
        }
      }
    });
  });

  renderStep();
  renderRecommendation();
})();
