(function () {
  'use strict';

  const WHATSAPP_NUMBER = '5527998534026';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. Dados do Planejador Interativo de Sorriso & Reabilitação
     ======================================================================== */
  const PLANNER_DATA = {
    resina: {
      tabId: 'tab-resina',
      badge: 'ESTÉTICA CONSERVADORA',
      title: 'Resina Composta Estética',
      description:
        'Facetas e restaurações estéticas esculpidas diretamente sobre o dente, valorizando o formato natural do seu rosto sem aspectos artificiais.',
      dualVision:
        'Quem domina prótese em laboratório entende profundamente luz, translucidez incisal, textura de superfície e alinhamento da mordida — resultando em resinas com acabamento natural e maior estabilidade funcional.',
      goals: [
        'Harmonizar cor e formato dos dentes',
        'Fechar pequenos espaços ou corrigir bordas gastas',
        'Trocar restaurações antigas por resina mais natural'
      ]
    },
    protocolo: {
      tabId: 'tab-protocolo',
      badge: 'REABILITAÇÃO FIXA SOBRE IMPLANTES',
      title: 'Prótese Protocolo & Reabilitação',
      description:
        'Reabilitação total fixa sobre implantes planejada para devolver firmeza ao mastigar, segurança ao falar e naturalidade ao sorriso.',
      dualVision:
        'A formação dupla de Cirurgião-Dentista e Técnico em Prótese Dentária permite acompanhar cada etapa — do posicionamento dos implantes até a caracterização gengival e dental — com precisão de laboratório.',
      goals: [
        'Substituir prótese removível por sorriso fixo (Protocolo)',
        'Avaliar reabilitação completa superior ou inferior',
        'Revisar ou atualizar uma prótese protocolo existente'
      ]
    },
    implantes: {
      tabId: 'tab-implantes',
      badge: 'IMPLANTODONTIA INTEGRADA',
      title: 'Implantes Dentários',
      description:
        'Reposição unitária ou múltipla de dentes ausentes com planejamento cuidadoso desde a base até a coroa definitiva.',
      dualVision:
        'Planejar o implante pensando desde o início no formato da coroa final — a visão reversa de quem atua em clínica e prótese — traz melhor estética gengival, encaixe confortável e facilidade de higienização.',
      goals: [
        'Repor um ou mais dentes ausentes com implante',
        'Avaliar saúde óssea e possibilidades de tratamento',
        'Substituir prótese parcial por implantes fixos'
      ]
    },
    prevencao: {
      tabId: 'tab-prevencao',
      badge: 'DIAGNÓSTICO & SAÚDE BUCAL',
      title: 'Avaliação & Prevenção',
      description:
        'Consulta inicial completa, limpeza profissional cuidadosa, revisão de restaurações antigas e planejamento preventivo sem pressa.',
      dualVision:
        'Mesmo na consulta de rotina, o olhar detalhista de clínica e prótese ajuda a identificar desgastes sutis de mordida, infiltrações iniciais e necessidades estéticas com total transparência.',
      goals: [
        'Fazer avaliação completa e limpeza preventiva',
        'Planejar clareamento dental supervisionado',
        'Revisar resinas, implantes ou próteses já existentes'
      ]
    }
  };

  function buildWhatsAppUrl(message) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
  }

  /* ========================================================================
     2. Inicialização do Planejador Interativo
     ======================================================================== */
  function initPlanner() {
    const tabs = Array.from(document.querySelectorAll('.planner-tab'));
    const panel = document.getElementById('planner-panel');
    const badgeEl = document.getElementById('planner-badge');
    const headingEl = document.getElementById('planner-heading');
    const descEl = document.getElementById('planner-desc');
    const dualVisionEl = document.getElementById('planner-dual-vision');
    const goalsContainer = document.getElementById('planner-goals');
    const shiftsContainer = document.getElementById('planner-shifts');

    const summaryTreatment = document.getElementById('summary-treatment');
    const summaryGoal = document.getElementById('summary-goal');
    const summaryShift = document.getElementById('summary-shift');
    const summaryMessage = document.getElementById('summary-message');
    const ctaLink = document.getElementById('planner-wa-cta');
    const copyBtn = document.getElementById('planner-copy-btn');

    if (!tabs.length || !panel || !goalsContainer || !shiftsContainer || !ctaLink) {
      return;
    }

    const state = {
      treatmentKey: 'resina',
      goal: PLANNER_DATA.resina.goals[0],
      shift: 'Manhã'
    };

    function composeMessage() {
      const current = PLANNER_DATA[state.treatmentKey];
      const shiftPhrase =
        state.shift === 'Qualquer horário disponível'
          ? 'Tenho flexibilidade de horário em Nova Venécia.'
          : 'Prefiro atendimento no turno da ' + state.shift + ' em Nova Venécia.';

      return (
        'Olá, equipe da Tambaroti Odontologia! Gostaria de agendar uma avaliação com o Dr. Arthur sobre ' +
        current.title +
        '. Meu objetivo principal é: ' +
        state.goal +
        '. ' +
        shiftPhrase
      );
    }

    function updateSummary() {
      const current = PLANNER_DATA[state.treatmentKey];
      const message = composeMessage();

      if (summaryTreatment) summaryTreatment.textContent = current.title;
      if (summaryGoal) summaryGoal.textContent = state.goal;
      if (summaryShift) summaryShift.textContent = state.shift;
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
      if (badgeEl) badgeEl.textContent = current.badge;
      if (headingEl) headingEl.textContent = current.title;
      if (descEl) descEl.textContent = current.description;
      if (dualVisionEl) dualVisionEl.textContent = current.dualVision;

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
        state.shift = btn.dataset.shift || 'Manhã';
        shiftButtons.forEach(function (item) {
          const active = item === btn;
          item.classList.toggle('is-selected', active);
          item.setAttribute('aria-checked', active ? 'true' : 'false');
        });
        updateSummary();
      });
    });

    if (copyBtn) {
      let copyTimer = null;
      copyBtn.addEventListener('click', function () {
        const textToCopy = composeMessage();
        const resetLabel = 'Copiar texto da mensagem';

        const showCopied = function () {
          copyBtn.textContent = 'Mensagem copiada ✓';
          window.clearTimeout(copyTimer);
          copyTimer = window.setTimeout(function () {
            copyBtn.textContent = resetLabel;
          }, 2400);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textToCopy).then(showCopied).catch(function () {
            copyBtn.textContent = 'Selecione o texto acima para copiar';
          });
        } else {
          const tempArea = document.createElement('textarea');
          tempArea.value = textToCopy;
          tempArea.setAttribute('readonly', '');
          tempArea.style.position = 'absolute';
          tempArea.style.left = '-9999px';
          document.body.appendChild(tempArea);
          tempArea.select();
          try {
            document.execCommand('copy');
            showCopied();
          } catch (e) {
            copyBtn.textContent = 'Use o botão do WhatsApp acima';
          }
          document.body.removeChild(tempArea);
        }
      });
    }

    selectTreatment('resina', false);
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
