/**
 * Gaivotas Auto & Estética Automotiva — Configurador, Camadas 9H, FAQ e Conversão WhatsApp
 * WhatsApp oficial: (27) 99689-2121
 */
(() => {
  'use strict';

  const WA_NUMBER = '5527996892121';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function buildWaUrl(message) {
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  /* -------------------------------------------------------------------------
     1. Header scroll state (#site-header.is-scrolled)
     ------------------------------------------------------------------------- */
  function initHeaderScroll() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* -------------------------------------------------------------------------
     2. Mobile Drawer (#menu-toggle / #mobile-drawer.is-open)
     ------------------------------------------------------------------------- */
  function initMobileDrawer() {
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    const closeTriggers = Array.from(drawer.querySelectorAll('[data-close-drawer]'));

    const setOpen = (isOpen) => {
      drawer.classList.toggle('is-open', isOpen);
      drawer.setAttribute('aria-hidden', String(!isOpen));
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute(
        'aria-label',
        isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
      );
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    toggle.addEventListener('click', () => {
      const open = drawer.classList.contains('is-open');
      setOpen(!open);
    });

    closeTriggers.forEach((el) => {
      el.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener(
      'resize',
      () => {
        if (window.innerWidth >= 980 && drawer.classList.contains('is-open')) {
          setOpen(false);
        }
      },
      { passive: true }
    );
  }

  /* -------------------------------------------------------------------------
     3. Traço SVG de luz cerâmica no Hero (#hero-shine-path)
     ------------------------------------------------------------------------- */
  function initHeroShine() {
    const path = document.getElementById('hero-shine-path');
    if (!path || typeof path.getTotalLength !== 'function') return;

    const totalLength = path.getTotalLength();
    if (!totalLength) return;

    if (prefersReducedMotion) return;

    path.style.strokeDasharray = String(totalLength);
    path.style.strokeDashoffset = String(totalLength);
    path.style.transition = 'stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1)';

    window.requestAnimationFrame(() => {
      path.style.strokeDashoffset = '0';
    });
  }

  /* -------------------------------------------------------------------------
     4. Seção Sticky em Camadas — Anatomia da Proteção 9H
     ------------------------------------------------------------------------- */
  const STAGE_META = [
    {
      tag: 'ETAPA 01 · PREPARO',
      caption:
        'Descontaminação profunda para remover salinidade da praia, fuligem e micro-impurezas antes da correção.',
      layers: [0],
      dropsOpacity: '0.25'
    },
    {
      tag: 'ETAPA 02 · NIVELAMENTO',
      caption:
        'Polimento técnico de precisão que nivela o verniz e devolve nitidez espelhada sem marcas de lavagem.',
      layers: [1, 2],
      dropsOpacity: '0.45'
    },
    {
      tag: 'ETAPA 03 · BLINDAGEM 9H',
      caption:
        'Aplicação do escudo cerâmico 9H painel por painel, ancorado ao verniz para repelir água, sol e maresia.',
      layers: [2, 3],
      dropsOpacity: '0.95'
    },
    {
      tag: 'ETAPA 04 · CURA & ENTREGA',
      caption:
        'Cura controlada no estúdio e conferência final sob iluminação técnica garantindo proteção de até 3 anos.',
      layers: [0, 1, 2, 3],
      dropsOpacity: '1'
    }
  ];

  function initProtectionLayers() {
    const cards = Array.from(document.querySelectorAll('.stage-card[data-stage]'));
    const svgLayers = Array.from(document.querySelectorAll('.svg-layer[data-layer-index]'));
    const dropsEl = document.getElementById('svg-layer-drops');
    const tagEl = document.getElementById('layer-status-tag');
    const captionEl = document.getElementById('layer-status-caption');

    if (!cards.length || !svgLayers.length) return;

    function activateStage(index) {
      const safeIndex = Math.max(0, Math.min(STAGE_META.length - 1, Number(index) || 0));
      const meta = STAGE_META[safeIndex];

      cards.forEach((card) => {
        const cardStage = Number(card.getAttribute('data-stage'));
        card.classList.toggle('is-active', cardStage === safeIndex);
      });

      svgLayers.forEach((layer) => {
        const layerIdx = Number(layer.getAttribute('data-layer-index'));
        layer.classList.toggle('is-highlighted', meta.layers.includes(layerIdx));
      });

      if (dropsEl) {
        dropsEl.style.transition = prefersReducedMotion ? 'none' : 'opacity 0.35s ease';
        dropsEl.style.opacity = meta.dropsOpacity;
      }
      if (tagEl) tagEl.textContent = meta.tag;
      if (captionEl) captionEl.textContent = meta.caption;
    }

    cards.forEach((card) => {
      const trigger = () => activateStage(card.getAttribute('data-stage'));
      card.addEventListener('click', trigger);
      card.addEventListener('focus', trigger);
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          trigger();
        }
      });
    });

    if ('IntersectionObserver' in window) {
      const stageObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              activateStage(entry.target.getAttribute('data-stage'));
            }
          });
        },
        {
          threshold: 0.45,
          rootMargin: '-25% 0px -35% 0px'
        }
      );

      cards.forEach((card) => stageObserver.observe(card));
    }

    activateStage(0);
  }

  /* -------------------------------------------------------------------------
     5. Configurador de Proteção & Restauração Automotiva
     ------------------------------------------------------------------------- */
  const SIZES = {
    hatch: { label: 'Hatch', code: 'HATCH' },
    sedan: { label: 'Sedan', code: 'SEDAN' },
    suv: { label: 'SUV', code: 'SUV' },
    picape: { label: 'Picape / Premium', code: 'PREMIUM' }
  };

  const GOALS = {
    vitrificacao: {
      name: 'Vitrificação 9H (3 anos)',
      badge: 'PACOTE RECOMENDADO',
      codePrefix: '9H',
      summary:
        'Preparação completa do verniz e aplicação de revestimento cerâmico 9H com proteção duradoura contra o sol forte e a maresia de Vila Velha.',
      focus: 'Proteção de até 3 anos',
      products: 'Vonixx / Nattive Pro',
      times: {
        hatch: '1,5 a 2 dias úteis',
        sedan: '2 dias úteis',
        suv: '2 a 2,5 dias úteis',
        picape: '2,5 a 3 dias úteis'
      },
      steps: [
        'Lavagem técnica detalhada de carroceria, emblemas e cantos de porta.',
        'Descontaminação química e mecânica para remover maresia e asperezas.',
        'Polimento técnico de nivelamento para máximo brilho antes da blindagem.',
        'Aplicação do vitrificador cerâmico 9H (proteção de 3 anos) painel a painel.',
        'Cura controlada na oficina e conferência final sob iluminação técnica.'
      ],
      tip: 'Dica da equipe: perfeito para carros estacionados perto da orla de Praia das Gaivotas e Itaparica ou que pegam muito sol no dia a dia.'
    },
    polimento: {
      name: 'Polimento Técnico',
      badge: 'CORREÇÃO DE VERNIZ',
      codePrefix: 'POLI',
      summary:
        'Correção segura de riscos superficiais, marcas circulares de lavagem (swirls) e pintura opaca, devolvendo reflexo espelhado sem hologramas.',
      focus: 'Nitidez & brilho profundo',
      products: 'Compostos Vonixx / Nattive',
      times: {
        hatch: '1 dia útil',
        sedan: '1 a 1,5 dia útil',
        suv: '1,5 dia útil',
        picape: '1,5 a 2 dias úteis'
      },
      steps: [
        'Lavagem técnica e isolamento cuidadoso de borrachas e frisos.',
        'Descontaminação do verniz para eliminar resíduos ferrosos e salinidade.',
        'Etapas graduais de corte, refino e lustro conforme estado da pintura.',
        'Inspeção sob luz de detalhamento para garantir zero hologramas.',
        'Aplicação de selante protetor para prolongar o brilho na entrega.'
      ],
      tip: 'Dica da equipe: quer travar esse brilho por até 3 anos? Você pode combinar o Polimento Técnico direto com a Vitrificação 9H.'
    },
    martelinho: {
      name: 'Martelinho de Ouro',
      badge: 'PRESERVA TINTA ORIGINAL',
      codePrefix: 'MART',
      summary:
        'Desamassamento artesanal de portas, para-lamas, capô e teto sem massa plástica e sem repintura, mantendo 100% da originalidade do veículo.',
      focus: 'Sem massa · Sem repintura',
      products: 'Técnica artesanal PDR',
      times: {
        hatch: 'Mesmo dia (2h a 6h)',
        sedan: 'Mesmo dia (2h a 6h)',
        suv: 'Mesmo dia a 1 dia útil',
        picape: 'Mesmo dia a 1 dia útil'
      },
      steps: [
        'Inspeção com luminária de alinhamento para mapear o vinco exato.',
        'Acesso técnico ao verso da chapa preservando acabamentos internos.',
        'Modelagem milimétrica do metal devolvendo o plano original de fábrica.',
        'Refino local do verniz na área trabalhada para reflexo uniforme.',
        'Conferência sob múltiplos ângulos de luz antes da liberação.'
      ],
      tip: 'Dica da equipe: envie uma foto ou vídeo curto do amassado no WhatsApp (27) 99689-2121 para avaliarmos na hora se sai 100% no martelinho.'
    },
    lanternagem: {
      name: 'Lanternagem & Pintura',
      badge: 'RESTAURAÇÃO PADRÃO FÁBRICA',
      codePrefix: 'PINT',
      summary:
        'Recuperação estrutural e estética de ralados profundos, amassados com dano na tinta e para-choques, com acerto fiel de cor e verniz poliuretano.',
      focus: 'Alinhamento & cor fiel',
      products: 'Sistema Farben PU',
      times: {
        hatch: '2 a 4 dias úteis',
        sedan: '2 a 4 dias úteis',
        suv: '3 a 5 dias úteis',
        picape: '3 a 5 dias úteis'
      },
      steps: [
        'Desmontagem cuidadosa de peças e alinhamento exato da lataria.',
        'Preparação de superfície e primer de alta aderência.',
        'Acertamento de tonalidade em bancada profissional para cor idêntica.',
        'Aplicação de tinta base e verniz poliuretano Farben de alto brilho.',
        'Polimento técnico de nivelamento integrado para entrega impecável.'
      ],
      tip: 'Dica da equipe: mande fotos das peças afetadas pelo WhatsApp para passarmos a estimativa inicial e agendar a vistoria em Vila Velha.'
    },
    combo: {
      name: 'Combo Estética Completa',
      badge: 'REVITALIZAÇÃO TOTAL',
      codePrefix: 'FULL',
      summary:
        'Renovação por dentro e por fora: higienização interna, hidratação de couro, detalhamento de plásticos, descontaminação e proteção da pintura.',
      focus: 'Interior + Exterior renovados',
      products: 'Linha completa Vonixx & Nattive',
      times: {
        hatch: '1 a 1,5 dia útil',
        sedan: '1,5 dia útil',
        suv: '1,5 a 2 dias úteis',
        picape: '2 dias úteis'
      },
      steps: [
        'Lavagem detalhada externa, caixas de roda, emblemas e cantos de porta.',
        'Higienização interna completa de bancos, teto, carpetes e painel.',
        'Hidratação de bancos em couro e condicionamento UV de plásticos internos.',
        'Revitalização de plásticos externos, borrachas, pneus e transparência dos faróis.',
        'Proteção da pintura para entrega com toque sedoso e aroma limpo.'
      ],
      tip: 'Dica da equipe: excelente escolha para quem acabou de comprar um seminovo ou quer valorizar o carro antes de anunciar para venda.'
    }
  };

  function initConfigurator() {
    const sizeBtns = Array.from(document.querySelectorAll('.choice-chip[data-size]'));
    const goalBtns = Array.from(document.querySelectorAll('.goal-btn[data-goal]'));
    const panel = document.getElementById('config-result-panel');

    const badgeEl = document.getElementById('result-badge');
    const codeEl = document.getElementById('result-code');
    const titleEl = document.getElementById('result-title');
    const summaryEl = document.getElementById('result-summary');
    const timeEl = document.getElementById('result-time');
    const focusEl = document.getElementById('result-focus');
    const productsEl = document.getElementById('result-products');
    const stepsListEl = document.getElementById('result-steps-list');
    const tipTextEl = document.getElementById('result-tip-text');
    const waBtn = document.getElementById('result-wa-btn');
    const waLabel = document.getElementById('result-wa-label');

    if (!sizeBtns.length || !goalBtns.length || !panel) return;

    const state = {
      size: 'hatch',
      goal: 'vitrificacao'
    };

    let pulseTimer = null;

    function renderConfig(animate) {
      const sizeCfg = SIZES[state.size] || SIZES.hatch;
      const goalCfg = GOALS[state.goal] || GOALS.vitrificacao;
      const estimatedTime = goalCfg.times[state.size] || goalCfg.times.hatch;

      sizeBtns.forEach((btn) => {
        const selected = btn.getAttribute('data-size') === state.size;
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-pressed', String(selected));
      });

      goalBtns.forEach((btn) => {
        const selected = btn.getAttribute('data-goal') === state.goal;
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-pressed', String(selected));
      });

      const applyDOM = () => {
        if (badgeEl) badgeEl.textContent = goalCfg.badge;
        if (codeEl) codeEl.textContent = `GAIVOTAS // ${goalCfg.codePrefix}-${sizeCfg.code}`;
        if (titleEl) titleEl.textContent = `${goalCfg.name} para ${sizeCfg.label}`;
        if (summaryEl) summaryEl.textContent = goalCfg.summary;
        if (timeEl) timeEl.textContent = estimatedTime;
        if (focusEl) focusEl.textContent = goalCfg.focus;
        if (productsEl) productsEl.textContent = goalCfg.products;
        if (tipTextEl) tipTextEl.textContent = goalCfg.tip;

        if (stepsListEl) {
          stepsListEl.innerHTML = '';
          goalCfg.steps.forEach((stepText) => {
            const li = document.createElement('li');
            li.textContent = stepText;
            stepsListEl.appendChild(li);
          });
        }

        const waMsg = [
          'Olá, Gaivotas Auto! Montei um pacote no configurador do site:',
          `• Serviço: ${goalCfg.name}`,
          `• Porte do veículo: ${sizeCfg.label}`,
          `• Prazo médio exibido: ${estimatedTime}`,
          'Podem me passar o orçamento e disponibilidade de agenda em Vila Velha?'
        ].join('\n');

        if (waBtn) waBtn.setAttribute('href', buildWaUrl(waMsg));
        if (waLabel) waLabel.textContent = `Orçar ${goalCfg.name} no WhatsApp`;
      };

      if (!animate || prefersReducedMotion) {
        applyDOM();
        return;
      }

      if (pulseTimer) window.clearTimeout(pulseTimer);
      panel.classList.add('is-updating');
      pulseTimer = window.setTimeout(() => {
        applyDOM();
        panel.classList.remove('is-updating');
      }, 110);
    }

    sizeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const size = btn.getAttribute('data-size');
        if (size && SIZES[size]) {
          state.size = size;
          renderConfig(true);
        }
      });
    });

    goalBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const goal = btn.getAttribute('data-goal');
        if (goal && GOALS[goal]) {
          state.goal = goal;
          renderConfig(true);
        }
      });
    });

    renderConfig(false);
  }

  /* -------------------------------------------------------------------------
     6. FAQ Accordion (.faq-item.is-open / .faq-trigger / .faq-panel)
     ------------------------------------------------------------------------- */
  function initFaq() {
    const items = Array.from(document.querySelectorAll('.faq-item'));
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = item.querySelector('.faq-trigger');
      if (!trigger) return;

      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : item.querySelector('.faq-panel');
      if (!panel) return;

      trigger.addEventListener('click', () => {
        const isOpen = trigger.getAttribute('aria-expanded') === 'true';

        items.forEach((other) => {
          if (other === item) return;
          const otherTrigger = other.querySelector('.faq-trigger');
          const otherPanelId = otherTrigger ? otherTrigger.getAttribute('aria-controls') : null;
          const otherPanel = otherPanelId
            ? document.getElementById(otherPanelId)
            : other.querySelector('.faq-panel');
          other.classList.remove('is-open');
          if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
          if (otherPanel) otherPanel.hidden = true;
        });

        const nextOpen = !isOpen;
        item.classList.toggle('is-open', nextOpen);
        trigger.setAttribute('aria-expanded', String(nextOpen));
        panel.hidden = !nextOpen;
      });
    });
  }

  /* -------------------------------------------------------------------------
     7. Barra Sticky Mobile (#mobile-sticky.is-visible)
     ------------------------------------------------------------------------- */
  function initMobileSticky() {
    const sticky = document.getElementById('mobile-sticky');
    if (!sticky) return;

    const update = () => {
      sticky.classList.toggle('is-visible', window.scrollY > 260);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* -------------------------------------------------------------------------
     8. Scroll Reveal (.js [data-reveal] -> .is-visible)
     ------------------------------------------------------------------------- */
  function initScrollReveal() {
    const elements = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!elements.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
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
      {
        threshold: 0.08,
        rootMargin: '0px 0px -36px 0px'
      }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function boot() {
    initHeaderScroll();
    initMobileDrawer();
    initHeroShine();
    initProtectionLayers();
    initConfigurator();
    initFaq();
    initMobileSticky();
    initScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
