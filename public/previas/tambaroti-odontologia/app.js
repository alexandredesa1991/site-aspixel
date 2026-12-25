(() => {
  'use strict';

  const WHATSAPP_NUMBER = '5527998534026';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. Reveals Editoriais Protegidos (.js [data-reveal])
     ======================================================================== */
  function initReveals() {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     2. Trilha do Sorriso no Scroll (SVG Vivo + Sticky Section)
     ======================================================================== */
  const JOURNEY_STAGES = [
    {
      kicker: 'ETAPA 01',
      counter: '01 / 03',
      title: 'Avaliação & Escuta Individual',
      desc: 'Conversa acolhedora e exame clínico detalhado para compreender suas queixas, expectativas e saúde bucal.'
    },
    {
      kicker: 'ETAPA 02',
      counter: '02 / 03',
      title: 'Planejamento Estético/Funcional',
      desc: 'Definição personalizada do plano — resina composta elemento a elemento, clareamento ou prótese protocolo sobre implantes.'
    },
    {
      kicker: 'ETAPA 03',
      counter: '03 / 03',
      title: 'Sorriso Natural & Acompanhamento',
      desc: 'Execução minuciosa focada em naturalidade, conforto mastigatório e revisões preventivas periódicas.'
    }
  ];

  function initSmileJourney() {
    const track = document.getElementById('journey-track');
    const mainPath = document.getElementById('smile-main-path');
    const secondaryPath = document.getElementById('smile-secondary-path');
    const dot = document.getElementById('smile-dot');
    const counterEl = document.getElementById('journey-counter');
    const kickerEl = document.getElementById('journey-kicker');
    const titleEl = document.getElementById('journey-active-title');
    const descEl = document.getElementById('journey-active-desc');
    const stepCards = Array.from(document.querySelectorAll('.journey-step'));
    const nodes = Array.from(document.querySelectorAll('.smile-node'));
    const tabs = Array.from(document.querySelectorAll('[data-jump-stage]'));

    if (!track || !mainPath || !stepCards.length) return;

    const mainLength = mainPath.getTotalLength();
    const secondaryLength = secondaryPath ? secondaryPath.getTotalLength() : 0;

    mainPath.style.strokeDasharray = `${mainLength}`;
    if (secondaryPath) {
      secondaryPath.style.strokeDasharray = `${secondaryLength}`;
    }

    let currentStage = -1;
    let currentProgress = prefersReducedMotion ? 1 : 0.08;
    let targetProgress = currentProgress;
    let rafId = null;

    function applyStageUI(index, progress) {
      const clampedIndex = Math.max(0, Math.min(JOURNEY_STAGES.length - 1, index));

      if (clampedIndex !== currentStage) {
        currentStage = clampedIndex;
        const stage = JOURNEY_STAGES[clampedIndex];

        if (counterEl) counterEl.textContent = stage.counter;
        if (kickerEl) kickerEl.textContent = stage.kicker;
        if (titleEl) titleEl.textContent = stage.title;
        if (descEl) descEl.textContent = stage.desc;

        stepCards.forEach((card, i) => {
          card.classList.toggle('is-active', i === clampedIndex);
        });

        tabs.forEach((tab, i) => {
          const active = i === clampedIndex;
          tab.classList.toggle('is-active', active);
          tab.setAttribute('aria-selected', String(active));
        });
      }

      nodes.forEach((node, i) => {
        const threshold = i === 0 ? 0.02 : i === 1 ? 0.48 : 0.92;
        node.classList.toggle('is-reached', progress >= threshold);
        node.classList.toggle('is-active', i === clampedIndex);
      });
    }

    function renderPath(progress) {
      const p = Math.max(0.02, Math.min(1, progress));
      mainPath.style.strokeDashoffset = `${mainLength * (1 - p)}`;
      if (secondaryPath) {
        secondaryPath.style.strokeDashoffset = `${secondaryLength * (1 - p)}`;
      }
      if (dot) {
        const pt = mainPath.getPointAtLength(mainLength * p);
        dot.setAttribute('cx', pt.x.toFixed(1));
        dot.setAttribute('cy', pt.y.toFixed(1));
      }
    }

    function computeScrollProgress() {
      const rect = track.getBoundingClientRect();
      const viewportH = window.innerHeight || 800;
      const startOffset = viewportH * 0.62;
      const totalScrollable = Math.max(1, rect.height - viewportH * 0.35);
      const raw = (startOffset - rect.top) / totalScrollable;
      return Math.max(0.04, Math.min(1, raw));
    }

    function computeActiveStage(progress) {
      if (progress < 0.36) return 0;
      if (progress < 0.72) return 1;
      return 2;
    }

    function tick() {
      currentProgress += (targetProgress - currentProgress) * 0.14;
      if (Math.abs(targetProgress - currentProgress) < 0.0015) {
        currentProgress = targetProgress;
        rafId = null;
      } else {
        rafId = window.requestAnimationFrame(tick);
      }

      renderPath(currentProgress);
      applyStageUI(computeActiveStage(currentProgress), currentProgress);
    }

    function onScroll() {
      if (prefersReducedMotion) {
        const p = computeScrollProgress();
        applyStageUI(computeActiveStage(p), 1);
        return;
      }
      targetProgress = computeScrollProgress();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    // Navegação por clique nas abas do painel sticky
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const stageIdx = Number(tab.dataset.jumpStage || 0);
        const targetCard = stepCards[stageIdx];
        if (prefersReducedMotion) {
          applyStageUI(stageIdx, 1);
        } else {
          const snapProgress = stageIdx === 0 ? 0.12 : stageIdx === 1 ? 0.54 : 0.98;
          targetProgress = snapProgress;
          if (!rafId) rafId = window.requestAnimationFrame(tick);
        }
        if (targetCard) {
          const y = targetCard.getBoundingClientRect().top + window.scrollY - 110;
          window.scrollTo({ top: y, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      });
    });

    // Estado inicial
    if (prefersReducedMotion) {
      renderPath(1);
      applyStageUI(0, 1);
    } else {
      targetProgress = computeScrollProgress();
      currentProgress = targetProgress;
      renderPath(currentProgress);
      applyStageUI(computeActiveStage(currentProgress), currentProgress);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  /* ========================================================================
     3. Progresso de Leitura no Header + Barra Sticky Mobile
     ======================================================================== */
  function initScrollChrome() {
    const progressFill = document.getElementById('header-progress-fill');
    const mobileBar = document.getElementById('mobile-sticky-bar');
    let ticking = false;

    function update() {
      ticking = false;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

      if (progressFill) {
        progressFill.style.width = `${pct.toFixed(1)}%`;
      }

      if (mobileBar) {
        const show = scrollTop > 340;
        mobileBar.classList.toggle('is-visible', show);
        mobileBar.setAttribute('aria-hidden', String(!show));
      }
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
  }

  /* ========================================================================
     4. Drawer Mobile
     ======================================================================== */
  function initMobileDrawer() {
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    const closeTriggers = drawer.querySelectorAll('[data-close-drawer]');

    function openDrawer() {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('is-locked');
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('is-locked');
    }

    toggle.addEventListener('click', () => {
      if (drawer.classList.contains('is-open')) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    closeTriggers.forEach((el) => el.addEventListener('click', closeDrawer));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
        toggle.focus();
      }
    });
  }

  /* ========================================================================
     5. Accordion de Perguntas Frequentes
     ======================================================================== */
  function initFaq() {
    const items = Array.from(document.querySelectorAll('.faq-item'));
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = item.querySelector('.faq-item__trigger');
      const panel = item.querySelector('.faq-item__panel');
      if (!trigger || !panel) return;

      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');

        items.forEach((other) => {
          const otherTrigger = other.querySelector('.faq-item__trigger');
          const otherPanel = other.querySelector('.faq-item__panel');
          other.classList.remove('is-open');
          if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
          if (otherPanel) otherPanel.hidden = true;
        });

        if (!isOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
          panel.hidden = false;
        }
      });
    });
  }

  /* ========================================================================
     6. Modal Interativo de Agendamento Rápido -> WhatsApp 5527998534026
     ======================================================================== */
  function initBookingModal() {
    const modal = document.getElementById('booking-modal');
    const form = document.getElementById('booking-form');
    const nameInput = document.getElementById('patient-name');
    const nameError = document.getElementById('name-error');
    const previewEl = document.getElementById('message-preview');
    const openTriggers = document.querySelectorAll('[data-open-modal]');
    const closeTriggers = modal ? modal.querySelectorAll('[data-close-modal]') : [];
    const motivoButtons = Array.from(document.querySelectorAll('[data-motivo-choice]'));
    const periodoButtons = Array.from(document.querySelectorAll('[data-periodo-choice]'));

    if (!modal || !form || !nameInput) return;

    const state = {
      motivo: 'Resina Composta',
      periodo: 'Manhã',
      name: ''
    };

    let lastFocusedElement = null;

    function buildWhatsAppMessage() {
      const cleanName = state.name.trim();
      const greeting = cleanName ? `Olá! Meu nome é ${cleanName}.` : 'Olá!';
      return `${greeting} Gostaria de agendar uma avaliação na Tambaroti Odontologia.\n\n• Motivo: ${state.motivo}\n• Período preferido: ${state.periodo}\n\nPodem me informar os horários disponíveis com o Dr. Arthur Tambaroti Gouveia?`;
    }

    function updatePreview() {
      if (previewEl) {
        previewEl.textContent = buildWhatsAppMessage();
      }
    }

    function selectMotivo(value) {
      const exists = motivoButtons.some((btn) => btn.dataset.motivoChoice === value);
      state.motivo = exists ? value : 'Avaliação Geral';
      motivoButtons.forEach((btn) => {
        const selected = btn.dataset.motivoChoice === state.motivo;
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-checked', String(selected));
      });
      updatePreview();
    }

    function selectPeriodo(value) {
      state.periodo = value;
      periodoButtons.forEach((btn) => {
        const selected = btn.dataset.periodoChoice === state.periodo;
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-checked', String(selected));
      });
      updatePreview();
    }

    function openModal(presetMotivo) {
      lastFocusedElement = document.activeElement;
      if (presetMotivo) {
        selectMotivo(presetMotivo);
      } else {
        updatePreview();
      }

      if (nameError) nameError.textContent = '';
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');

      window.setTimeout(() => {
        nameInput.focus();
      }, 60);
    }

    function closeModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    }

    motivoButtons.forEach((btn) => {
      btn.addEventListener('click', () => selectMotivo(btn.dataset.motivoChoice));
    });

    periodoButtons.forEach((btn) => {
      btn.addEventListener('click', () => selectPeriodo(btn.dataset.periodoChoice));
    });

    nameInput.addEventListener('input', () => {
      state.name = nameInput.value;
      if (nameError && state.name.trim().length >= 2) {
        nameError.textContent = '';
      }
      updatePreview();
    });

    openTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const preset = trigger.getAttribute('data-motivo');
        openModal(preset);
      });
    });

    closeTriggers.forEach((trigger) => {
      trigger.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      state.name = nameInput.value.trim();

      if (state.name.length < 2) {
        if (nameError) {
          nameError.textContent = 'Informe seu nome para personalizar o agendamento.';
        }
        nameInput.focus();
        return;
      }

      const message = buildWhatsAppMessage();
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      closeModal();
    });

    updatePreview();
  }

  /* ========================================================================
     Inicialização
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initReveals();
    initSmileJourney();
    initScrollChrome();
    initMobileDrawer();
    initFaq();
    initBookingModal();
  });
})();
