/* ==========================================================================
   SHIRAISHI ODONTOLOGIA — DR. LUÍS FILIPE SHIRAISHI FATORI
   Interações leves 4G: Jornada Sticky em 3 Estágios + Seletor de Dúvida WhatsApp
   ========================================================================== */

(() => {
  'use strict';

  const WHATSAPP_NUMBER = '5527999960717';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TOPIC_MESSAGES = {
    implante:
      'Olá! Vim pelo site do Dr. Luís Filipe Shiraishi e gostaria de tirar uma dúvida sobre Implantes Dentários na Praia da Costa.',
    dentadura:
      'Olá! Vim pelo site do Dr. Luís Filipe Shiraishi. Uso dentadura móvel e gostaria de informações sobre avaliação para prótese fixa.',
    clareamento:
      'Olá! Vim pelo site do Dr. Luís Filipe Shiraishi e gostaria de saber como funciona o clareamento dental supervisionado em consultório.',
    avaliacao:
      'Olá! Vim pelo site do Dr. Luís Filipe Shiraishi e gostaria de agendar uma avaliação odontológica na Praia da Costa, Vila Velha.'
  };

  const CONTEXT_SUFFIXES = {
    receio: ' Tenho um pouco de receio do procedimento e gostaria de entender como funciona o conforto nas etapas.',
    etapas: ' Gostaria de entender melhor as etapas e como funciona o planejamento inicial.',
    adaptacao: ' Gostaria de saber como funciona o processo de adaptação.',
    horario: ' Gostaria de verificar os horários disponíveis para avaliação.'
  };

  const PERIOD_SUFFIXES = {
    qualquer: '',
    manha: ' Tenho preferência de atendimento no período da manhã.',
    tarde: ' Tenho preferência de atendimento no período da tarde.'
  };

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  /* ------------------------------------------------------------------------
     1. Editorial Reveal (Anti-FOUC seguro)
     ------------------------------------------------------------------------ */
  function initReveal() {
    const elements = document.querySelectorAll('[data-reveal]');
    if (!elements.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     2. Menu Mobile Acessível
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const toggle = document.getElementById('nav-toggle');
    const menu = document.getElementById('mobile-menu');
    if (!toggle || !menu) return;

    function closeMenu() {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menu de navegação');
      menu.hidden = true;
    }

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu();
      } else {
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', 'Fechar menu de navegação');
        menu.hidden = false;
      }
    });

    menu.querySelectorAll('a, button').forEach((item) => {
      item.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !menu.hidden) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Jornada do Implante em Camadas (Sticky + Barra de Progresso Viva)
     ------------------------------------------------------------------------ */
  function initJourneySticky() {
    const layout = document.getElementById('journey-layout');
    const monitor = document.getElementById('journey-monitor');
    const progressFill = document.getElementById('journey-progress-fill');
    const stepCounter = document.getElementById('journey-step-counter');
    const comfortPill = document.getElementById('journey-comfort-pill');
    const activeTitle = document.getElementById('journey-active-title');
    const activeDesc = document.getElementById('journey-active-desc');
    const cards = Array.from(document.querySelectorAll('[data-journey-stage]'));
    const tabs = Array.from(document.querySelectorAll('[data-journey-jump]'));

    if (!layout || !monitor || !cards.length) return;

    let currentStage = '1';

    function setStage(stageNumber, updateBar) {
      const stageStr = String(stageNumber);
      const targetCard = cards.find((card) => card.dataset.journeyStage === stageStr);
      if (!targetCard) return;

      currentStage = stageStr;
      monitor.dataset.stage = stageStr;

      if (stepCounter) stepCounter.textContent = `ESTÁGIO 0${stageStr} / 03`;
      if (comfortPill) comfortPill.textContent = targetCard.dataset.stageComfort || '';
      if (activeTitle) activeTitle.textContent = targetCard.dataset.stageTitle || '';
      if (activeDesc) activeDesc.textContent = targetCard.dataset.stageDesc || '';

      cards.forEach((card) => {
        card.classList.toggle('is-active', card.dataset.journeyStage === stageStr);
      });

      tabs.forEach((tab) => {
        const isCurrent = tab.dataset.journeyJump === stageStr;
        tab.classList.toggle('is-active', isCurrent);
        tab.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });

      if (updateBar && progressFill) {
        const pct = (Number(stageStr) / cards.length) * 100;
        progressFill.style.width = `${pct}%`;
      }
    }

    // Cliques nas abas do monitor (útil em mobile e desktop)
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const stage = tab.dataset.journeyJump;
        setStage(stage, true);
        const targetCard = cards.find((card) => card.dataset.journeyStage === stage);
        if (targetCard && window.innerWidth >= 960) {
          targetCard.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'center'
          });
        }
      });
    });

    // Sincronização viva com a rolagem
    let ticking = false;

    function updateOnScroll() {
      ticking = false;
      const viewportHeight = window.innerHeight || 800;
      const anchorY = viewportHeight * 0.42;

      let closestCard = cards[0];
      let closestDist = Infinity;

      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const cardMid = rect.top + rect.height * 0.42;
        const dist = Math.abs(cardMid - anchorY);
        if (dist < closestDist) {
          closestDist = dist;
          closestCard = card;
        }
      });

      const nextStage = closestCard.dataset.journeyStage || '1';
      if (nextStage !== currentStage) {
        setStage(nextStage, false);
      }

      // Progresso contínuo da barra entre 33.33% e 100%
      if (progressFill) {
        const firstRect = cards[0].getBoundingClientRect();
        const lastRect = cards[cards.length - 1].getBoundingClientRect();
        const totalSpan = Math.max(1, (lastRect.top + lastRect.height * 0.4) - (firstRect.top + firstRect.height * 0.4));
        const progressed = anchorY - (firstRect.top + firstRect.height * 0.4);
        const ratio = Math.min(1, Math.max(0, progressed / totalSpan));
        const widthPct = 33.333 + ratio * 66.667;
        progressFill.style.width = `${widthPct.toFixed(2)}%`;
      }
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    }

    setStage('1', true);
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
  }

  /* ------------------------------------------------------------------------
     4. Seletor Interativo de Dúvida (Inline na Página)
     ------------------------------------------------------------------------ */
  function initInlineTriage() {
    const topicBtns = Array.from(document.querySelectorAll('[data-inline-topic]'));
    const contextBtns = Array.from(document.querySelectorAll('[data-inline-context]'));
    const previewEl = document.getElementById('inline-message-preview');
    const waLink = document.getElementById('inline-wa-link');

    if (!topicBtns.length || !previewEl || !waLink) return;

    let selectedTopic = 'implante';
    let selectedContext = 'receio';

    function renderInline() {
      const base = TOPIC_MESSAGES[selectedTopic] || TOPIC_MESSAGES.avaliacao;
      const suffix = selectedContext ? CONTEXT_SUFFIXES[selectedContext] || '' : '';
      const fullMessage = `${base}${suffix}`;
      previewEl.textContent = `“${fullMessage}”`;
      waLink.href = buildWhatsAppUrl(fullMessage);
    }

    topicBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTopic = btn.dataset.inlineTopic || 'avaliacao';
        topicBtns.forEach((item) => {
          const active = item === btn;
          item.classList.toggle('is-selected', active);
          item.setAttribute('aria-checked', active ? 'true' : 'false');
        });
        renderInline();
      });
    });

    contextBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.inlineContext || '';
        if (selectedContext === key) {
          selectedContext = '';
          btn.classList.remove('is-selected');
        } else {
          selectedContext = key;
          contextBtns.forEach((item) => item.classList.toggle('is-selected', item === btn));
        }
        renderInline();
      });
    });

    renderInline();
  }

  /* ------------------------------------------------------------------------
     5. Modal Interativo de Dúvida Principal
     ------------------------------------------------------------------------ */
  function initDoubtModal() {
    const modal = document.getElementById('doubt-modal');
    if (!modal) return;

    const openers = Array.from(document.querySelectorAll('[data-open-modal]'));
    const closers = Array.from(modal.querySelectorAll('[data-close-modal]'));
    const topicBtns = Array.from(modal.querySelectorAll('[data-modal-topic]'));
    const periodBtns = Array.from(modal.querySelectorAll('[data-modal-period]'));
    const previewEl = document.getElementById('modal-message-preview');
    const waLink = document.getElementById('modal-wa-link');

    let selectedTopic = 'implante';
    let selectedPeriod = 'qualquer';
    let lastTrigger = null;

    function renderModal() {
      const base = TOPIC_MESSAGES[selectedTopic] || TOPIC_MESSAGES.avaliacao;
      const periodSuffix = PERIOD_SUFFIXES[selectedPeriod] || '';
      const fullMessage = `${base}${periodSuffix}`;
      if (previewEl) previewEl.textContent = `“${fullMessage}”`;
      if (waLink) waLink.href = buildWhatsAppUrl(fullMessage);
    }

    function setTopic(topicKey) {
      selectedTopic = TOPIC_MESSAGES[topicKey] ? topicKey : 'avaliacao';
      topicBtns.forEach((btn) => {
        const active = btn.dataset.modalTopic === selectedTopic;
        btn.classList.toggle('is-selected', active);
        btn.setAttribute('aria-checked', active ? 'true' : 'false');
      });
      renderModal();
    }

    function openModal(topicKey, triggerEl) {
      lastTrigger = triggerEl || document.activeElement;
      setTopic(topicKey);
      modal.hidden = false;
      document.body.classList.add('modal-open');
      const closeBtn = modal.querySelector('.modal__close');
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      modal.hidden = true;
      document.body.classList.remove('modal-open');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    openers.forEach((btn) => {
      btn.addEventListener('click', () => {
        openModal(btn.dataset.openModal || 'avaliacao', btn);
      });
    });

    closers.forEach((el) => {
      el.addEventListener('click', closeModal);
    });

    topicBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        setTopic(btn.dataset.modalTopic || 'avaliacao');
      });
    });

    periodBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPeriod = btn.dataset.modalPeriod || 'qualquer';
        periodBtns.forEach((item) => item.classList.toggle('is-selected', item === btn));
        renderModal();
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });

    renderModal();
  }

  /* ------------------------------------------------------------------------
     6. Barra Sticky Mobile (aparece após rolar o Hero)
     ------------------------------------------------------------------------ */
  function initMobileSticky() {
    const bar = document.getElementById('mobile-sticky');
    if (!bar) return;

    function toggleBar() {
      const shouldShow = window.scrollY > 260;
      bar.classList.toggle('is-visible', shouldShow);
    }

    toggleBar();
    window.addEventListener('scroll', toggleBar, { passive: true });
  }

  /* Inicialização */
  initReveal();
  initMobileMenu();
  initJourneySticky();
  initInlineTriage();
  initDoubtModal();
  initMobileSticky();
})();
