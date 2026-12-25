(() => {
  'use strict';

  const WHATSAPP_NUMBER = '5527998177277';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. MENU MOBILE
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (menuToggle && mobileDrawer) {
    const closeDrawer = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
      mobileDrawer.hidden = true;
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeDrawer();
      } else {
        menuToggle.setAttribute('aria-expanded', 'true');
        menuToggle.setAttribute('aria-label', 'Fechar menu de navegação');
        mobileDrawer.hidden = false;
      }
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileDrawer.hidden) {
        closeDrawer();
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. STAGGERED REVEAL (COM PROTEÇÃO ANTI-FOUC E REDUCED MOTION)
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length > 0) {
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
        { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ------------------------------------------------------------------------
     3. ANIMAÇÃO VETORIAL DE CAMADAS CERÂMICAS NO SCROLL + SELF-HEAL
     ------------------------------------------------------------------------ */
  const LAYERS_DATA = {
    1: {
      code: 'CAMADA 01 / 05',
      name: 'Chapa Metálica / Alumínio',
      fn: 'Base estrutural da carroceria (aço ou alumínio automotivo)',
      status: 'Substrato protegido contra agentes externos'
    },
    2: {
      code: 'CAMADA 02 / 05',
      name: 'Primer Anticorrosivo',
      fn: 'Nivelamento superficial e ancoragem anticorrosiva de fábrica',
      status: 'Selagem estrutural preservada'
    },
    3: {
      code: 'CAMADA 03 / 05',
      name: 'Base de Tinta (Pigmento)',
      fn: 'Profundidade de cor, pigmentação sólida, metálica ou perolizada',
      status: 'Nitidez ótica máxima sem oxidação UV'
    },
    4: {
      code: 'CAMADA 04 / 05',
      name: 'Verniz Original (Clear Coat)',
      fn: 'Camada transparente nivelada por polimento técnico de precisão',
      status: 'Livre de swirls e hologramas antes da liga'
    },
    5: {
      code: 'CAMADA 05 / 05',
      name: 'Camada Cerâmica FEYNLAB® Self-Heal',
      fn: 'Liga cerâmica espessa com polímeros de memória térmica',
      status: 'Auto-regenerativa · Brilho espelhado'
    }
  };

  const layerCards = Array.from(document.querySelectorAll('[data-layer-step]'));
  const svgLayers = Array.from(document.querySelectorAll('[data-layer-svg]'));
  const layerCodeEl = document.getElementById('layer-code');
  const layerNameEl = document.getElementById('layer-name');
  const layerFnEl = document.getElementById('layer-function');
  const layerStatusEl = document.getElementById('layer-status');
  const progressBarEl = document.getElementById('layers-progress-bar');
  const svgWrapEl = document.getElementById('layers-svg-wrap');
  const healBtn = document.getElementById('btn-trigger-heal');
  const healBtnLabel = document.getElementById('heal-btn-label');

  let activeLayer = 5;
  let manualLockUntil = 0;

  function setActiveLayer(layerNum) {
    const num = Number(layerNum);
    if (!LAYERS_DATA[num]) return;
    activeLayer = num;

    layerCards.forEach((card) => {
      card.classList.toggle('is-active', Number(card.dataset.layerStep) === num);
    });

    svgLayers.forEach((group) => {
      group.classList.toggle('is-active', Number(group.dataset.layerSvg) === num);
    });

    const info = LAYERS_DATA[num];
    if (layerCodeEl) layerCodeEl.textContent = info.code;
    if (layerNameEl) layerNameEl.textContent = info.name;
    if (layerFnEl) layerFnEl.textContent = info.fn;
    if (layerStatusEl) layerStatusEl.textContent = info.status;
    if (progressBarEl) progressBarEl.style.width = `${(num / 5) * 100}%`;
  }

  // Clique ou teclado nos cartões e nas camadas SVG
  layerCards.forEach((card) => {
    const activate = () => {
      manualLockUntil = Date.now() + 900;
      setActiveLayer(card.dataset.layerStep);
    };
    card.addEventListener('click', activate);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  svgLayers.forEach((group) => {
    const activate = () => {
      manualLockUntil = Date.now() + 900;
      setActiveLayer(group.dataset.layerSvg);
    };
    group.addEventListener('click', activate);
    group.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  // Sincronização leve com o scroll (via rAF)
  if (layerCards.length > 0) {
    let scrollTicking = false;
    const syncLayerWithScroll = () => {
      scrollTicking = false;
      if (Date.now() < manualLockUntil) return;

      const viewportCenter = window.innerHeight * 0.48;
      let closestLayer = activeLayer;
      let minDist = Infinity;

      layerCards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        // Só assume controle quando a seção de camadas está visível na janela
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const cardCenter = rect.top + rect.height / 2;
        const dist = Math.abs(cardCenter - viewportCenter);
        if (dist < minDist) {
          minDist = dist;
          closestLayer = Number(card.dataset.layerStep);
        }
      });

      if (minDist < Infinity && closestLayer !== activeLayer) {
        setActiveLayer(closestLayer);
      }
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!scrollTicking) {
          scrollTicking = true;
          window.requestAnimationFrame(syncLayerWithScroll);
        }
      },
      { passive: true }
    );
  }

  // Simulador visual de regeneração térmica Self-Heal no SVG
  if (healBtn && svgWrapEl) {
    let healingActive = false;
    healBtn.addEventListener('click', () => {
      manualLockUntil = Date.now() + 1800;
      setActiveLayer(5);
      healingActive = !healingActive;

      svgWrapEl.classList.toggle('is-healing', healingActive);
      healBtn.classList.toggle('is-healing', healingActive);
      healBtn.setAttribute('aria-pressed', String(healingActive));

      if (healingActive) {
        if (healBtnLabel) healBtnLabel.textContent = 'Micro-riscos Regenerados';
        if (layerStatusEl) layerStatusEl.textContent = 'Ação térmica ativa · Micro-riscos fechados';
      } else {
        if (healBtnLabel) healBtnLabel.textContent = 'Testar Self-Heal';
        if (layerStatusEl) layerStatusEl.textContent = LAYERS_DATA[5].status;
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. SIMULADOR INTERATIVO DE PROTEÇÃO FEYNLAB (3 CLIQUES -> WHATSAPP)
     ------------------------------------------------------------------------ */
  const simState = {
    porte: 'Esportivo / Importado',
    pintura: 'Carro 0 km',
    servico: 'Revestimento Cerâmico FEYNLAB®'
  };

  const simChips = document.querySelectorAll('[data-sim-group]');
  const simResultCard = document.getElementById('sim-result-card');
  const simBadgeEl = document.getElementById('sim-badge');
  const simTitleEl = document.getElementById('sim-protocol-title');
  const simSummaryEl = document.getElementById('sim-protocol-summary');
  const simTimeEl = document.getElementById('sim-time');
  const simSelectionPillEl = document.getElementById('sim-selection-pill');
  const meterProtVal = document.getElementById('meter-prot-val');
  const meterProtBar = document.getElementById('meter-prot-bar');
  const meterGlossVal = document.getElementById('meter-gloss-val');
  const meterGlossBar = document.getElementById('meter-gloss-bar');
  const simStagesList = document.getElementById('sim-stages-list');
  const simWhatsappCta = document.getElementById('sim-whatsapp-cta');

  function buildRecommendation({ porte, pintura, servico }) {
    const isLarge = porte === 'SUV / Crossover' || porte === 'Picape / Utilitário';
    const isImport = porte === 'Esportivo / Importado';
    const needsFullCorrection = pintura === 'Precisa de correção completa';
    const hasLightSwirls = pintura === 'Uso diário com micro-riscos';

    if (servico === 'Mecânica Especializada') {
      return {
        badge: isImport ? 'IMPORTS PRECISION' : 'MECÂNICA TÉCNICA',
        title: isImport
          ? 'Diagnóstico & Manutenção de Precisão — Linha Imports'
          : `Manutenção Especializada — ${porte}`,
        summary:
          'Atendimento mecânico com diagnóstico assertivo, inspeção preventiva dos sistemas críticos e especificação correta de peças e fluidos para manter desempenho e segurança.',
        time: isImport ? '1 a 2 dias sob diagnóstico' : 'Sob agendamento técnico',
        protScore: 94,
        glossScore: 90,
        stages: [
          'Check-up eletrônico e inspeção mecânica criteriosa em elevador',
          'Relatório direto no WhatsApp antes de aprovar qualquer serviço',
          'Execução com peças e especificações técnicas adequadas ao modelo',
          'Teste final de rodagem e checklist de entrega Auto Datha'
        ]
      };
    }

    if (servico === 'Polimento Técnico') {
      const stages = [
        'Lavagem detalhada e descontaminação química e mecânica do verniz',
        needsFullCorrection
          ? 'Correção multiestágio (corte técnico + refino + lustro espelhado)'
          : hasLightSwirls
            ? 'Refino técnico para eliminação de swirls e marcas de lavagem'
            : 'Lustro de nivelamento fino para realce máximo do verniz 0 km',
        'Inspeção sob luz técnica de múltiplas temperaturas de cor',
        'Selagem de acabamento e orientações de lavagem segura'
      ];

      return {
        badge: 'CORREÇÃO ÓTICA',
        title: needsFullCorrection
          ? `Correção Completa Multiestágio — ${porte}`
          : `Polimento Técnico & Brilho Espelhado — ${porte}`,
        summary:
          'Restaura a profundidade de cor e remove marcas de lavagem, hologramas e opacidade, preparando o verniz com padrão de estúdio em Vitória.',
        time: needsFullCorrection ? (isLarge ? '2 a 3 dias úteis' : '2 dias úteis') : '1 a 2 dias úteis',
        protScore: 76,
        glossScore: 97,
        stages
      };
    }

    if (servico === 'Combo Proteção Total') {
      const stages = [
        'Lavagem técnica detalhada + descontaminação ferrosa completa',
        needsFullCorrection
          ? 'Correção multiestágio de pintura para zerar swirls e hologramas'
          : hasLightSwirls
            ? 'Polimento técnico de refino e lustro pré-aplicação'
            : 'Preparação e lustro fino de verniz 0 km + desengorduramento IPA',
        'Aplicação da liga cerâmica FEYNLAB® Self-Heal em ambiente controlado',
        'Detalhamento interno técnico + proteção de vidros, rodas e acabamentos',
        'Cura controlada e entrega inspecionada na Av. Vitória, 2935'
      ];

      return {
        badge: 'PROTEÇÃO 360° FEYNLAB®',
        title: `Combo Proteção Total FEYNLAB® + Detalhamento`,
        summary:
          'Nosso pacote mais completo: une a liga cerâmica auto-regenerativa FEYNLAB® na carroceria com proteção dedicada de cabine, vidros e rodas.',
        time: needsFullCorrection || isLarge ? '4 a 5 dias úteis' : '3 a 4 dias úteis',
        protScore: 100,
        glossScore: 99,
        stages
      };
    }

    // Padrão: Revestimento Cerâmico FEYNLAB®
    const stages = [
      'Lavagem técnica detalhada e descontaminação completa da pintura',
      needsFullCorrection
        ? 'Polimento técnico multiestágio para correção profunda do verniz'
        : hasLightSwirls
          ? 'Polimento técnico para remoção de micro-riscos e hologramas'
          : 'Lustro de preparação de verniz 0 km e remoção de óleos (IPA)',
      'Aplicação oficial da liga cerâmica FEYNLAB® Self-Heal (único no ES)',
      'Cura controlada em estúdio e inspeção final sob iluminação dedicada'
    ];

    return {
      badge: 'FEYNLAB® CERTIFIED ES',
      title:
        pintura === 'Carro 0 km'
          ? 'FEYNLAB® Self-Heal — Protocolo 0 km Premium'
          : needsFullCorrection
            ? 'Correção Completa + Liga Cerâmica FEYNLAB® Self-Heal'
            : 'Refino Técnico + Liga Cerâmica FEYNLAB® Self-Heal',
      summary:
        'Blindagem cerâmica auto-regenerativa contra micro-riscos de lavagem, hidrorrepelência extrema e brilho espelhado de longa duração aplicada pelo único credenciado FEYNLAB® no ES.',
      time: needsFullCorrection ? (isLarge ? '4 dias úteis' : '3 a 4 dias úteis') : isLarge ? '3 dias úteis' : '2 a 3 dias úteis',
      protScore: 98,
      glossScore: 98,
      stages
    };
  }

  function renderSimulator(shouldAnimate = false) {
    const rec = buildRecommendation(simState);

    if (simBadgeEl) simBadgeEl.textContent = rec.badge;
    if (simTitleEl) simTitleEl.textContent = rec.title;
    if (simSummaryEl) simSummaryEl.textContent = rec.summary;
    if (simTimeEl) simTimeEl.textContent = rec.time;
    if (simSelectionPillEl) simSelectionPillEl.textContent = `${simState.porte} · ${simState.pintura}`;

    if (meterProtVal) meterProtVal.textContent = `${rec.protScore}%`;
    if (meterProtBar) meterProtBar.style.width = `${rec.protScore}%`;
    if (meterGlossVal) meterGlossVal.textContent = `${rec.glossScore}%`;
    if (meterGlossBar) meterGlossBar.style.width = `${rec.glossScore}%`;

    if (simStagesList) {
      simStagesList.innerHTML = '';
      rec.stages.forEach((step) => {
        const li = document.createElement('li');
        li.textContent = step;
        simStagesList.appendChild(li);
      });
    }

    if (simWhatsappCta) {
      const msg = [
        'Olá, equipe Auto Datha! Fiz a simulação no site e quero um orçamento:',
        `• Porte do veículo: ${simState.porte}`,
        `• Estado da pintura: ${simState.pintura}`,
        `• Serviço desejado: ${simState.servico}`,
        `• Protocolo sugerido: ${rec.title} (${rec.time})`,
        'Podemos agendar uma avaliação na Av. Vitória, 2935?'
      ].join('\n');

      simWhatsappCta.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    }

    if (shouldAnimate && simResultCard && !prefersReducedMotion) {
      simResultCard.classList.remove('is-updated');
      // Força reflow para reiniciar animação de pulso
      void simResultCard.offsetWidth;
      simResultCard.classList.add('is-updated');
    }
  }

  simChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const group = chip.dataset.simGroup;
      const value = chip.dataset.value;
      if (!group || !value) return;

      simState[group] = value;

      document.querySelectorAll(`[data-sim-group="${group}"]`).forEach((btn) => {
        const selected = btn === chip;
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-pressed', String(selected));
      });

      renderSimulator(true);
    });
  });

  renderSimulator(false);

  /* ------------------------------------------------------------------------
     5. BARRA STICKY DISCRETA NO MOBILE (APARECE APÓS O HERO)
     ------------------------------------------------------------------------ */
  const heroEl = document.getElementById('topo');
  const mobileBarEl = document.getElementById('mobile-sticky-bar');

  if (heroEl && mobileBarEl && 'IntersectionObserver' in window) {
    const stickyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          mobileBarEl.classList.toggle('is-shown', !entry.isIntersecting);
        });
      },
      { threshold: 0.12 }
    );
    stickyObserver.observe(heroEl);
  }

  /* ------------------------------------------------------------------------
     6. ANO ATUAL NO FOOTER
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
