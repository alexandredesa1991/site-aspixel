(function () {
  'use strict';

  const WHATSAPP_NUMBER = '5527998534026';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. Assuntos da mensagem pronta (subject completa "avaliação sobre ...")
     ======================================================================== */
  const PLANNER_DATA = {
    protocolo: {
      tabId: 'tab-protocolo',
      subject: 'prótese',
      goals: ['Trocar a dentadura por uma prótese fixa', 'Repor um ou mais dentes', 'Rever uma prótese que já uso']
    },
    resina: {
      tabId: 'tab-resina',
      subject: 'resina composta',
      goals: ['Melhorar a forma ou a cor dos dentes', 'Fechar pequenos espaços', 'Trocar uma restauração antiga']
    },
    avaliacao: {
      tabId: 'tab-avaliacao',
      subject: '',
      goals: ['Fazer uma avaliação geral', 'Ver um dente que incomoda', 'Voltar a cuidar dos dentes']
    }
  };

  function buildWhatsAppUrl(message) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
  }

  /* ========================================================================
     2. Mensagem pronta para agendar
     ======================================================================== */
  function initPlanner() {
    const tabs = Array.from(document.querySelectorAll('.planner-tab'));
    const panel = document.getElementById('planner-panel');
    const goalsContainer = document.getElementById('planner-goals');
    const shiftsContainer = document.getElementById('planner-shifts');

    const summaryMessage = document.getElementById('summary-message');
    const ctaLink = document.getElementById('planner-wa-cta');

    if (!tabs.length || !panel || !goalsContainer || !shiftsContainer || !ctaLink) {
      return;
    }

    const state = {
      treatmentKey: 'protocolo',
      goal: PLANNER_DATA.protocolo.goals[0],
      shift: ''
    };

    function composeMessage() {
      const current = PLANNER_DATA[state.treatmentKey];
      const goal = state.goal.charAt(0).toLowerCase() + state.goal.slice(1);

      return (
        'Olá! Vi o site da Tambaroti Odontologia e gostaria de agendar uma avaliação com o Dr. Arthur' +
        (current.subject ? ' sobre ' + current.subject : '') +
        '. Quero ' + goal + '.' +
        (state.shift ? ' Prefiro o turno da ' + state.shift + '.' : '')
      );
    }

    function updateSummary() {
      const message = composeMessage();
      if (summaryMessage) summaryMessage.textContent = message;
      ctaLink.href = buildWhatsAppUrl(message);
    }

    function renderGoals() {
      const current = PLANNER_DATA[state.treatmentKey];
      goalsContainer.innerHTML = '';

      current.goals.forEach(function (goalText, index) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-chip' + (index === 0 ? ' is-selected' : '');
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', index === 0 ? 'true' : 'false');
        btn.dataset.goal = goalText;
        btn.textContent = goalText;

        btn.addEventListener('click', function () {
          state.goal = goalText;
          Array.from(goalsContainer.querySelectorAll('.choice-chip')).forEach(function (chip) {
            const active = chip === btn;
            chip.classList.toggle('is-selected', active);
            chip.setAttribute('aria-checked', active ? 'true' : 'false');
          });
          updateSummary();
        });

        goalsContainer.appendChild(btn);
      });

      state.goal = current.goals[0];
    }

    function selectTreatment(key, shouldFocusTab) {
      if (!PLANNER_DATA[key]) return;
      state.treatmentKey = key;
      const current = PLANNER_DATA[key];

      tabs.forEach(function (tab) {
        const isSelected = tab.dataset.treatment === key;
        tab.classList.toggle('is-active', isSelected);
        tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        tab.setAttribute('tabindex', isSelected ? '0' : '-1');
        if (isSelected && shouldFocusTab) {
          tab.focus();
        }
      });

      panel.setAttribute('aria-labelledby', current.tabId);

      renderGoals();
      updateSummary();
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        selectTreatment(tab.dataset.treatment, false);
      });

      tab.addEventListener('keydown', function (event) {
        let nextIndex = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = tabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          selectTreatment(tabs[nextIndex].dataset.treatment, true);
        }
      });
    });

    const shiftButtons = Array.from(shiftsContainer.querySelectorAll('.choice-chip'));
    shiftButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.shift = btn.dataset.shift || '';
        shiftButtons.forEach(function (item) {
          const active = item === btn;
          item.classList.toggle('is-selected', active);
          item.setAttribute('aria-checked', active ? 'true' : 'false');
        });
        updateSummary();
      });
    });

    selectTreatment('protocolo', false);
  }

  /* ========================================================================
     3. Header Scroll & Menu Mobile Acessível
     ======================================================================== */
  function initHeaderAndMenu() {
    const header = document.getElementById('site-header');
    const toggleBtn = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');

    if (header) {
      const syncHeader = function () {
        header.classList.toggle('is-scrolled', window.scrollY > 18);
      };
      syncHeader();
      window.addEventListener('scroll', syncHeader, { passive: true });
    }

    if (!toggleBtn || !drawer) return;

    function setMenuOpen(open) {
      toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggleBtn.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
      drawer.hidden = !open;
    }

    toggleBtn.addEventListener('click', function () {
      const currentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        toggleBtn.focus();
      }
    });
  }

  /* ========================================================================
     4. Accordion de Dúvidas Frequentes
     ======================================================================== */
  function initFaq() {
    const triggers = Array.from(document.querySelectorAll('.faq-trigger'));
    if (!triggers.length) return;

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        const panelId = trigger.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;

        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        trigger.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
        panel.hidden = isExpanded;
      });
    });
  }

  /* ========================================================================
     5. Staggered Reveal, Linha da Jornada & Barra Sticky Mobile
     ======================================================================== */
  function initScrollEnhancements() {
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
    } else {
      const revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
      );

      revealEls.forEach(function (el) {
        revealObserver.observe(el);
      });
    }

    // Barra sticky mobile após rolar o Hero
    const hero = document.getElementById('hero');
    const stickyBar = document.getElementById('mobile-sticky-bar');
    if (hero && stickyBar && 'IntersectionObserver' in window) {
      const stickyObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            stickyBar.classList.toggle('is-visible', !entry.isIntersecting);
          });
        },
        { threshold: 0.08 }
      );
      stickyObserver.observe(hero);
    }

    // Progresso sutil da linha da Jornada no scroll
    const journeySection = document.getElementById('jornada');
    const journeyProgress = document.getElementById('journey-progress');
    if (journeySection && journeyProgress && !prefersReducedMotion) {
      let ticking = false;
      const updateJourneyBar = function () {
        const rect = journeySection.getBoundingClientRect();
        const viewportH = window.innerHeight || 800;
        const raw = (viewportH * 0.72 - rect.top) / (rect.height + viewportH * 0.25);
        const clamped = Math.max(0.25, Math.min(1, raw));
        journeyProgress.style.transform = 'scaleX(' + clamped.toFixed(3) + ')';
        ticking = false;
      };

      updateJourneyBar();
      window.addEventListener(
        'scroll',
        function () {
          if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(updateJourneyBar);
          }
        },
        { passive: true }
      );
    }
  }

  /* ========================================================================
     6. Ano no Rodapé
     ======================================================================== */
  function initYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initPlanner();
    initHeaderAndMenu();
    initFaq();
    initScrollEnhancements();
    initYear();
  });
})();
