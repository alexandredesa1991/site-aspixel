/* ==========================================================================
   Lumina Implantes — Interações, Simulador de Reabilitação Oral & WhatsApp
   Stack zero-build · Vanilla JS limpo · Acessível
   ========================================================================== */

(() => {
  'use strict';

  /**
   * Configuração centralizada para troca rápida de telefone/WhatsApp.
   */
  const CLINIC_CONFIG = {
    clinicName: 'Lumina Implantes',
    formerName: 'antiga RedeOrto',
    address: 'Rua Dom Pedro II, 93 — Parque Residencial Laranjeiras, Serra - ES',
    whatsappNumber: '552730791010',
    whatsappDisplay: '(27) 3079-1010',
  };

  /**
   * Mensagens contextuais padrão dos botões de WhatsApp da página.
   */
  const WA_PRESETS = {
    header: `Olá, equipe da ${CLINIC_CONFIG.clinicName}! Gostaria de agendar uma avaliação em Laranjeiras (Serra - ES).`,
    hero: `Olá, equipe da ${CLINIC_CONFIG.clinicName}! Vi a apresentação da nova marca em Laranjeiras e gostaria de agendar uma avaliação de implantes.`,
    mobileMenu: `Olá, equipe da ${CLINIC_CONFIG.clinicName}! Gostaria de verificar horários disponíveis para avaliação em Laranjeiras.`,
    faq: `Olá, equipe da ${CLINIC_CONFIG.clinicName}! Tenho uma dúvida sobre implantes e reabilitação oral e gostaria de conversar com a equipe.`,
    location: `Olá, equipe da ${CLINIC_CONFIG.clinicName}! Gostaria de agendar uma avaliação presencial na Rua Dom Pedro II, 93 em Laranjeiras.`,
    sticky: `Olá, equipe da ${CLINIC_CONFIG.clinicName}! Gostaria de agendar uma avaliação em Laranjeiras.`,
  };

  /**
   * Base de dados informativa do Simulador de Reabilitação Oral (ética CRO).
   */
  const SCENARIOS = {
    unitario: {
      code: 'DIAGRAMA 01 · IMPLANTE UNITÁRIO',
      badge: 'Preservação de dentes vizinhos',
      title: 'Implante Unitário ou Parcial',
      summary:
        'Reposição precisa de um ou poucos dentes com pino biocompatível e coroa personalizada, devolvendo naturalidade sem comprometer os dentes naturais vizinhos.',
      steps: [
        {
          title: 'Avaliação com exames',
          desc: 'Exame clínico presencial e análise de imagem para verificar volume ósseo e saúde gengival.',
        },
        {
          title: 'Planejamento individualizado',
          desc: 'Definição do posicionamento ideal do implante, formato e tonalidade natural da coroa.',
        },
        {
          title: 'Execução segura e acompanhamento',
          desc: 'Procedimento planejado com foco no seu conforto e revisões periódicas até a finalização.',
        },
      ],
      waInterest: 'falta de 1 ou poucos dentes (Implante Unitário)',
      ctaLabel: 'Agendar avaliação de Implante Unitário',
    },
    protocolo: {
      code: 'DIAGRAMA 02 · PRÓTESE PROTOCOLO FIXA',
      badge: 'Substituição da prótese móvel',
      title: 'Prótese Protocolo Fixa sobre Implantes',
      summary:
        'Alternativa fixa para quem utiliza dentadura ou prótese removível e deseja mais firmeza ao falar, sorrir e se alimentar, com avaliação da possibilidade de Carga Imediata.',
      steps: [
        {
          title: 'Avaliação com exames',
          desc: 'Análise clínica completa e tomografia para mapear a estrutura óssea e confirmar as melhores posições dos implantes.',
        },
        {
          title: 'Planejamento do sorriso fixo',
          desc: 'Definição do desenho da arcada fixa, estética dental e verificação da indicação de Carga Imediata.',
        },
        {
          title: 'Execução segura e adaptação',
          desc: 'Instalação criteriosa dos implantes e da prótese com acompanhamento próximo em cada retorno.',
        },
      ],
      waInterest: 'dentes fixos / Prótese Protocolo (substituição de dentadura)',
      ctaLabel: 'Agendar avaliação de Prótese Protocolo',
    },
    completa: {
      code: 'DIAGRAMA 03 · REABILITAÇÃO ORAL COMPLETA',
      badge: 'Visão integrada de mordida e estética',
      title: 'Avaliação Completa de Sorriso e Mastigação',
      summary:
        'Diagnóstico amplo para pacientes que desejam reorganizar saúde bucal, equilíbrio mastigatório, próteses e estética em um plano sequencial claro e bem estruturado.',
      steps: [
        {
          title: 'Avaliação com exames',
          desc: 'Escuta detalhada do seu histórico, exame clínico e mapeamento completo das arcadas e da mordida.',
        },
        {
          title: 'Planejamento integrado por etapas',
          desc: 'Organização clara das prioridades funcionais e estéticas, respeitando seu tempo e suas expectativas.',
        },
        {
          title: 'Execução segura e manutenção',
          desc: 'Condução coordenada de todas as fases da reabilitação com revisões preventivas de longo prazo.',
        },
      ],
      waInterest: 'avaliação completa de sorriso, mastigação e Reabilitação Oral',
      ctaLabel: 'Agendar avaliação completa',
    },
  };

  function buildWhatsappUrl(message) {
    return `https://wa.me/${CLINIC_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  function initStaticWhatsappLinks() {
    const links = document.querySelectorAll('[data-wa]');
    links.forEach((link) => {
      const key = link.getAttribute('data-wa');
      const message = WA_PRESETS[key] || WA_PRESETS.header;
      link.setAttribute('href', buildWhatsappUrl(message));
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    });
  }

  function initSimulator() {
    const scenarioButtons = Array.from(document.querySelectorAll('.sim-option[data-scenario]'));
    const shiftButtons = Array.from(document.querySelectorAll('.shift-chip[data-shift]'));
    const diagrams = Array.from(document.querySelectorAll('.sim-svg[data-diagram]'));

    const diagramCodeEl = document.getElementById('simDiagramCode');
    const diagramBadgeEl = document.getElementById('simDiagramBadge');
    const titleEl = document.getElementById('simTitle');
    const summaryEl = document.getElementById('simSummary');
    const stepTitles = [
      document.getElementById('simStep1Title'),
      document.getElementById('simStep2Title'),
      document.getElementById('simStep3Title'),
    ];
    const stepDescs = [
      document.getElementById('simStep1Desc'),
      document.getElementById('simStep2Desc'),
      document.getElementById('simStep3Desc'),
    ];
    const waBtn = document.getElementById('simWhatsappBtn');
    const waLabel = document.getElementById('simWhatsappLabel');
    const messagePreview = document.getElementById('simMessageText');

    if (!scenarioButtons.length || !waBtn) return;

    const state = {
      scenario: 'unitario',
      shift: 'Manhã',
    };

    function render() {
      const data = SCENARIOS[state.scenario] || SCENARIOS.unitario;

      scenarioButtons.forEach((btn) => {
        const active = btn.getAttribute('data-scenario') === state.scenario;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-checked', String(active));
      });

      shiftButtons.forEach((btn) => {
        const active = btn.getAttribute('data-shift') === state.shift;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-checked', String(active));
      });

      diagrams.forEach((svg) => {
        const visible = svg.getAttribute('data-diagram') === state.scenario;
        svg.classList.toggle('is-visible', visible);
      });

      if (diagramCodeEl) diagramCodeEl.textContent = data.code;
      if (diagramBadgeEl) diagramBadgeEl.textContent = data.badge;
      if (titleEl) titleEl.textContent = data.title;
      if (summaryEl) summaryEl.textContent = data.summary;

      data.steps.forEach((step, idx) => {
        if (stepTitles[idx]) stepTitles[idx].textContent = step.title;
        if (stepDescs[idx]) stepDescs[idx].textContent = step.desc;
      });

      const waMessage =
        `Olá, equipe da ${CLINIC_CONFIG.clinicName}! Usei o simulador do site e gostaria de agendar uma avaliação para ${data.waInterest}. ` +
        `Meu turno preferido é: ${state.shift}.`;

      waBtn.setAttribute('href', buildWhatsappUrl(waMessage));
      if (waLabel) waLabel.textContent = data.ctaLabel;
      if (messagePreview) messagePreview.textContent = `"${waMessage}"`;
    }

    function bindRadioKeyboard(buttons, onSelect) {
      buttons.forEach((btn, index) => {
        btn.addEventListener('keydown', (event) => {
          let nextIndex = null;
          if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
            nextIndex = (index + 1) % buttons.length;
          } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
            nextIndex = (index - 1 + buttons.length) % buttons.length;
          }
          if (nextIndex !== null) {
            event.preventDefault();
            const target = buttons[nextIndex];
            target.focus();
            onSelect(target);
          }
        });
      });
    }

    scenarioButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.scenario = btn.getAttribute('data-scenario') || 'unitario';
        render();
      });
    });

    shiftButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.shift = btn.getAttribute('data-shift') || 'Manhã';
        render();
      });
    });

    bindRadioKeyboard(scenarioButtons, (btn) => {
      state.scenario = btn.getAttribute('data-scenario') || 'unitario';
      render();
    });

    bindRadioKeyboard(shiftButtons, (btn) => {
      state.shift = btn.getAttribute('data-shift') || 'Manhã';
      render();
    });

    // Atalhos nos cards de Especialidades para selecionar cenário e navegar ao simulador
    const shortcutButtons = document.querySelectorAll('[data-select-scenario]');
    const simulatorSection = document.getElementById('simulador');
    shortcutButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const scenario = btn.getAttribute('data-select-scenario');
        if (scenario && SCENARIOS[scenario]) {
          state.scenario = scenario;
          render();
          if (simulatorSection) {
            simulatorSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });

    render();
  }

  function initMobileMenu() {
    const toggle = document.getElementById('navToggle');
    const drawer = document.getElementById('mobileNav');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
      drawer.hidden = !open;
    }

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function initFaq() {
    const triggers = Array.from(document.querySelectorAll('.faq-trigger'));
    if (!triggers.length) return;

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const expanded = trigger.getAttribute('aria-expanded') === 'true';
        const panelId = trigger.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        const item = trigger.closest('.faq-item');

        // Fecha outros itens abertos para leitura limpa
        triggers.forEach((other) => {
          if (other !== trigger) {
            other.setAttribute('aria-expanded', 'false');
            const otherId = other.getAttribute('aria-controls');
            const otherPanel = otherId ? document.getElementById(otherId) : null;
            const otherItem = other.closest('.faq-item');
            if (otherPanel) otherPanel.hidden = true;
            if (otherItem) otherItem.classList.remove('is-open');
          }
        });

        trigger.setAttribute('aria-expanded', String(!expanded));
        if (panel) panel.hidden = expanded;
        if (item) item.classList.toggle('is-open', !expanded);
      });
    });
  }

  function initReveal() {
    const elements = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!elements.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function initMobileStickyBar() {
    const stickyBar = document.getElementById('mobileSticky');
    const hero = document.querySelector('.hero');
    if (!stickyBar || !hero) return;

    let ticking = false;

    function updateVisibility() {
      const heroBottom = hero.getBoundingClientRect().bottom;
      stickyBar.classList.toggle('is-visible', heroBottom < 80);
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateVisibility);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateVisibility();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initStaticWhatsappLinks();
    initSimulator();
    initMobileMenu();
    initFaq();
    initReveal();
    initMobileStickyBar();
  });
})();
