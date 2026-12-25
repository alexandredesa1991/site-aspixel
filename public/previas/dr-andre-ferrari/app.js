(() => {
  'use strict';

  /**
   * Configuração centralizada de contato (fácil atualização para o número oficial)
   */
  const CLINIC_CONFIG = {
    brand: 'André Ferrari Odontologia e Estética',
    city: 'Guarapari - ES',
    whatsappNumber: '552730303100',
  };

  const buildWhatsAppUrl = (message) =>
    `https://wa.me/${CLINIC_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Sincroniza links WhatsApp configuráveis via data-wa-message
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-wa-message]').forEach((link) => {
    const msg = link.getAttribute('data-wa-message');
    if (msg) {
      link.setAttribute('href', buildWhatsAppUrl(msg));
    }
  });

  /* ------------------------------------------------------------------------
     2. Simulador Interativo de Solução em Implantes 3D
     ------------------------------------------------------------------------ */
  const PROFILES = {
    zigomatico: {
      tabId: 'tab-zigomatico',
      badge: 'PROTOCOLO INDICADO · ALTA COMPLEXIDADE',
      code: '3D-ZYG',
      name: 'Implantes Zigomáticos',
      profileLabel: 'Tenho pouco osso / Disseram que preciso de enxerto',
      ctaLabel: 'Agendar avaliação para Implantes Zigomáticos',
      summary:
        'Desenvolvido para pacientes com perda óssea avançada na maxila, o Implante Zigomático utiliza a estrutura sólida do osso zigomático como base, possibilitando reabilitação fixa e reduzindo a necessidade de enxertos ósseos extensos conforme avaliação tomográfica.',
      points: [
        'Indicado para avaliação em casos de maxila atrófica ou pouca densidade óssea.',
        'Planejamento virtual 3D a partir de tomografia computadorizada individual.',
        'Foco em devolver estrutura estável para prótese fixa com acompanhamento especializado.',
      ],
    },
    protocolo: {
      tabId: 'tab-protocolo',
      badge: 'PROTOCOLO INDICADO · REABILITAÇÃO FIXA',
      code: '3D-PRO',
      name: 'Prótese Protocolo (Dentes Fixos)',
      profileLabel: 'Uso prótese móvel e quero dentes fixos',
      ctaLabel: 'Agendar avaliação para Dentes Fixos (Protocolo)',
      summary:
        'A Prótese Protocolo substitui a prótese removível por uma arcada completa fixa parafusada sobre implantes. O planejamento busca devolver firmeza ao mastigar, segurança ao conversar e harmonia estética planejada para o seu rosto.',
      points: [
        'Elimina o desconforto de próteses móveis que se deslocam ao falar ou comer.',
        'Distribuição planejada de carga mastigatória sobre implantes posicionados em 3D.',
        'Estética dental e gengival individualizada conforme avaliação clínica presencial.',
      ],
    },
    guiada: {
      tabId: 'tab-guiada',
      badge: 'PROTOCOLO INDICADO · PRECISÃO DIGITAL',
      code: '3D-GUI',
      name: 'Cirurgia Guiada por Computador',
      profileLabel: 'Tenho medo de cirurgia de implante',
      ctaLabel: 'Agendar avaliação para Cirurgia Guiada 3D',
      summary:
        'Com a Cirurgia Guiada por Computador, o posicionamento de cada implante é simulado em 3D antes do atendimento. Um guia cirúrgico personalizado orienta a instalação com precisão milimétrica, visando abordagem menos invasiva e mais previsível.',
      points: [
        'Simulação completa em software 3D antes de iniciar o procedimento cirúrgico.',
        'Guia sob medida que busca otimizar o tempo em cadeira e o conforto pós-operatório.',
        'Acolhimento humanizado com explicação transparente de cada etapa na consulta.',
      ],
    },
  };

  let activeProfileKey = 'zigomatico';
  let activeShift = 'Qualquer horário disponível';

  const profileButtons = Array.from(document.querySelectorAll('.sim-card[data-profile]'));
  const shiftButtons = Array.from(document.querySelectorAll('.shift-pill[data-shift]'));
  const simPanel = document.getElementById('sim-panel');
  const simBadge = document.getElementById('sim-badge');
  const simCode = document.getElementById('sim-code');
  const simProtocolName = document.getElementById('sim-protocol-name');
  const simSummary = document.getElementById('sim-summary');
  const simPoints = document.getElementById('sim-points');
  const simWaBtn = document.getElementById('sim-wa-btn');
  const simWaLabel = document.getElementById('sim-wa-label');
  const simLayers = Array.from(document.querySelectorAll('.sim-layer[data-layer]'));

  const updateSimulatorWhatsApp = () => {
    const profile = PROFILES[activeProfileKey];
    if (!profile || !simWaBtn) return;

    const text =
      `Olá! Fiz a simulação 3D no site da clínica Dr. André Ferrari (${CLINIC_CONFIG.city}). ` +
      `Meu perfil é: "${profile.profileLabel}" — Protocolo indicado: ${profile.name}. ` +
      `Preferência de horário: ${activeShift}. Gostaria de agendar uma avaliação.`;

    simWaBtn.setAttribute('href', buildWhatsAppUrl(text));
    if (simWaLabel) {
      simWaLabel.textContent = profile.ctaLabel;
    }
  };

  const renderProfile = (key) => {
    const profile = PROFILES[key];
    if (!profile) return;

    activeProfileKey = key;

    profileButtons.forEach((btn) => {
      const isMatch = btn.dataset.profile === key;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
      btn.setAttribute('tabindex', isMatch ? '0' : '-1');
    });

    if (simPanel) simPanel.setAttribute('aria-labelledby', profile.tabId);
    if (simBadge) simBadge.textContent = profile.badge;
    if (simCode) simCode.textContent = profile.code;
    if (simProtocolName) simProtocolName.textContent = profile.name;
    if (simSummary) simSummary.textContent = profile.summary;

    if (simPoints) {
      simPoints.innerHTML = '';
      profile.points.forEach((point) => {
        const li = document.createElement('li');
        li.textContent = point;
        simPoints.appendChild(li);
      });
    }

    simLayers.forEach((layer) => {
      layer.classList.toggle('is-visible', layer.dataset.layer === key);
    });

    updateSimulatorWhatsApp();
  };

  profileButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      renderProfile(btn.dataset.profile);
    });

    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        const next = profileButtons[(idx + 1) % profileButtons.length];
        next.focus();
        renderProfile(next.dataset.profile);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = profileButtons[(idx - 1 + profileButtons.length) % profileButtons.length];
        prev.focus();
        renderProfile(prev.dataset.profile);
      }
    });
  });

  shiftButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeShift = btn.dataset.shift || 'Qualquer horário disponível';
      shiftButtons.forEach((item) => item.classList.toggle('is-selected', item === btn));
      updateSimulatorWhatsApp();
    });
  });

  renderProfile(activeProfileKey);

  /* ------------------------------------------------------------------------
     3. Reveal Editorial Leve (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. Fluxo Digital 3D — Scroll-Driven Rail & Monitor Sticky
     ------------------------------------------------------------------------ */
  const flowSection = document.getElementById('fluxo-digital');
  const flowScrollLine = document.getElementById('flow-scroll-line');
  const flowSteps = Array.from(document.querySelectorAll('.flow-step[data-flow-step]'));
  const flowActiveCode = document.getElementById('flow-active-code');
  const flowActiveTitle = document.getElementById('flow-active-title');
  const flowProgressFill = document.getElementById('flow-progress-fill');

  if (flowScrollLine) {
    const lineLength = 400;
    flowScrollLine.style.strokeDasharray = `${lineLength}`;
    flowScrollLine.style.strokeDashoffset = reducedMotion ? '0' : `${lineLength * 0.75}`;
  }

  let flowTicking = false;

  const updateFlowProgress = () => {
    flowTicking = false;
    if (!flowSection || flowSteps.length === 0) return;

    const viewportMid = window.innerHeight * 0.45;
    let currentIndex = 0;

    flowSteps.forEach((step, idx) => {
      const rect = step.getBoundingClientRect();
      if (rect.top <= viewportMid) {
        currentIndex = idx;
      }
    });

    flowSteps.forEach((step, idx) => {
      step.classList.toggle('is-active', idx === currentIndex);
    });

    const stepNum = currentIndex + 1;
    const total = flowSteps.length;
    const pct = Math.round((stepNum / total) * 100);

    if (flowActiveCode) flowActiveCode.textContent = `ETAPA 0${stepNum} / 0${total}`;
    if (flowActiveTitle) {
      flowActiveTitle.textContent = flowSteps[currentIndex].dataset.flowTitle || '';
    }
    if (flowProgressFill) flowProgressFill.style.width = `${pct}%`;

    if (flowScrollLine && !reducedMotion) {
      const rect = flowSection.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight * 0.45);
      const raw = (window.innerHeight * 0.5 - rect.top) / scrollable;
      const clamped = Math.max(0.18, Math.min(1, raw));
      flowScrollLine.style.strokeDashoffset = `${400 * (1 - clamped)}`;
    }
  };

  /* ------------------------------------------------------------------------
     5. Header Scroll + Barra Sticky Mobile
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('site-header');
  const mobileStickyBar = document.getElementById('mobile-sticky-bar');

  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset;

    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', y > 24);
    }

    if (mobileStickyBar) {
      mobileStickyBar.classList.toggle('is-visible', y > 340);
    }

    if (!flowTicking) {
      flowTicking = true;
      window.requestAnimationFrame(updateFlowProgress);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     6. Acordeão FAQ Acessível
     ------------------------------------------------------------------------ */
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));

  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const panel = item.querySelector('.faq-panel');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      faqItems.forEach((other) => {
        const otherTrigger = other.querySelector('.faq-trigger');
        const otherPanel = other.querySelector('.faq-panel');
        other.classList.remove('is-open');
        if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
        if (otherPanel) otherPanel.setAttribute('hidden', '');
      });

      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        panel.removeAttribute('hidden');
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Menu Drawer Mobile
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const closeDrawerEls = Array.from(document.querySelectorAll('[data-close-drawer]'));

  const setDrawerState = (open) => {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      setDrawerState(!isOpen);
    });

    closeDrawerEls.forEach((el) => {
      el.addEventListener('click', () => setDrawerState(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerState(false);
        menuToggle.focus();
      }
    });
  }
})();
