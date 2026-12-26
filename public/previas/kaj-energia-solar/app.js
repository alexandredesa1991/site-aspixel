/**
 * KAJ Energia Solar — Simulador Real de Economia Solar (ES), Fluxo SVG, FAQ e WhatsApp
 * WhatsApp oficial: (27) 99519-8102
 */
(() => {
  'use strict';

  const WA_NUMBER = '5527995198102';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function buildWaUrl(message) {
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  const currencyFormatter = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0
  });

  function formatBRL(value) {
    return currencyFormatter.format(Math.round(value));
  }

  /* -------------------------------------------------------------------------
     1. Menu Mobile (#menu-toggle / #mobile-nav)
     ------------------------------------------------------------------------- */
  function initMobileNav() {
    const toggle = document.getElementById('menu-toggle');
    const nav = document.getElementById('mobile-nav');
    if (!toggle || !nav) return;

    const setOpen = (isOpen) => {
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute(
        'aria-label',
        isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
      );
      nav.hidden = !isOpen;
    };

    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!open);
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener(
      'resize',
      () => {
        if (window.innerWidth >= 960 && !nav.hidden) setOpen(false);
      },
      { passive: true }
    );
  }

  /* -------------------------------------------------------------------------
     2. Simulador Real de Economia Solar (EDP ES & Santa Maria)
     ------------------------------------------------------------------------- */
  const PROFILES = {
    residencial: { label: 'Casa / Residência', savingRate: 0.85 },
    comercial: { label: 'Comércio / Empresa', savingRate: 0.85 },
    rural: { label: 'Rural / Agro', savingRate: 0.86 },
    industrial: { label: 'Indústria', savingRate: 0.84 }
  };

  function initSolarSimulator() {
    const profileBtns = Array.from(document.querySelectorAll('.profile-card[data-profile]'));
    const utilityBtns = Array.from(document.querySelectorAll('.utility-btn[data-utility]'));
    const slider = document.getElementById('bill-range');
    const billOutput = document.getElementById('bill-output');
    const presetChips = Array.from(document.querySelectorAll('.preset-chip[data-bill]'));
    const solutionTriggers = Array.from(document.querySelectorAll('[data-select-profile]'));

    const summaryTitle = document.getElementById('sim-summary-title');
    const percentPill = document.getElementById('sim-percent-pill');
    const resMonthly = document.getElementById('res-monthly');
    const resRemaining = document.getElementById('res-remaining');
    const resYearly = document.getElementById('res-yearly');
    const res20Years = document.getElementById('res-20years');
    const resKwp = document.getElementById('res-kwp');
    const resPanels = document.getElementById('res-panels');
    const resUtility = document.getElementById('res-utility');
    const cmpBefore = document.getElementById('cmp-before');
    const cmpAfter = document.getElementById('cmp-after');
    const cmpAfterBar = document.getElementById('cmp-after-bar');
    const simWaBtn = document.getElementById('sim-whatsapp-btn');
    const stickyWaBtn = document.getElementById('sticky-whatsapp-btn');

    if (!slider) return;

    const state = {
      profile: 'residencial',
      utility: 'EDP ES',
      bill: Number(slider.value) || 1200
    };

    function updateSimulator() {
      const profileCfg = PROFILES[state.profile] || PROFILES.residencial;
      const minVal = Number(slider.min) || 300;
      const maxVal = Number(slider.max) || 15000;
      const bill = Math.min(maxVal, Math.max(minVal, Number(state.bill) || 1200));
      state.bill = bill;

      const pct = ((bill - minVal) / (maxVal - minVal)) * 100;
      slider.value = String(bill);
      slider.setAttribute('aria-valuenow', String(bill));
      slider.style.setProperty('--pct', `${pct.toFixed(2)}%`);

      // Cálculo realista para irradiação média do Espírito Santo (~120 kWh/kWp/mês)
      const savingRate = profileCfg.savingRate;
      const savingPercent = Math.round(savingRate * 100);
      const monthlySaving = Math.round(bill * savingRate);
      const remainingBill = Math.max(50, bill - monthlySaving);
      const yearlySaving = monthlySaving * 12;
      const twentyYearsSaving = yearlySaving * 20;

      const tariffPerKwh = state.utility.includes('Santa Maria') ? 0.99 : 0.96;
      const estimatedKwh = bill / tariffPerKwh;
      const kwp = Math.max(2.2, estimatedKwh / 120);
      const kwpFormatted = kwp.toFixed(1).replace('.', ',');
      const modulesCount = Math.max(4, Math.ceil((kwp * 1000) / 550));
      const afterWidth = Math.max(8, Math.min(35, Math.round((remainingBill / bill) * 100)));

      if (billOutput) billOutput.textContent = `${formatBRL(bill)}/mês`;
      if (summaryTitle) summaryTitle.textContent = `${profileCfg.label} · ${state.utility}`;
      if (percentPill) percentPill.textContent = `~${savingPercent}% de economia`;
      if (resMonthly) resMonthly.textContent = formatBRL(monthlySaving);
      if (resRemaining) {
        resRemaining.textContent = `Nova conta média estimada: ${formatBRL(remainingBill)}/mês (taxa mínima da rede)`;
      }
      if (resYearly) resYearly.textContent = formatBRL(yearlySaving);
      if (res20Years) res20Years.textContent = formatBRL(twentyYearsSaving);
      if (resKwp) resKwp.textContent = `${kwpFormatted} kWp`;
      if (resPanels) resPanels.textContent = `aprox. ${modulesCount} módulos de 550W`;
      if (resUtility) resUtility.textContent = state.utility;

      if (cmpBefore) cmpBefore.textContent = `${formatBRL(bill)}/mês`;
      if (cmpAfter) cmpAfter.textContent = `${formatBRL(remainingBill)}/mês`;
      if (cmpAfterBar) cmpAfterBar.style.width = `${afterWidth}%`;

      // Sync active states
      profileBtns.forEach((btn) => {
        const active = btn.getAttribute('data-profile') === state.profile;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      utilityBtns.forEach((btn) => {
        const active = btn.getAttribute('data-utility') === state.utility;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      presetChips.forEach((chip) => {
        const val = Number(chip.getAttribute('data-bill'));
        chip.classList.toggle('is-active', val === bill);
      });

      const waMessage = [
        'Olá, equipe KAJ Energia Solar! Fiz uma simulação no site e quero um estudo gratuito:',
        `• Perfil: ${profileCfg.label}`,
        `• Concessionária: ${state.utility}`,
        `• Conta de luz atual: ${formatBRL(bill)}/mês`,
        `• Economia estimada: ~${formatBRL(monthlySaving)}/mês (${formatBRL(yearlySaving)}/ano)`,
        `• Potência estimada: ${kwpFormatted} kWp (~${modulesCount} módulos)`,
        'Podemos agendar a avaliação técnica?'
      ].join('\n');

      const waUrl = buildWaUrl(waMessage);
      if (simWaBtn) simWaBtn.setAttribute('href', waUrl);
      if (stickyWaBtn) stickyWaBtn.setAttribute('href', waUrl);
    }

    profileBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-profile');
        if (key && PROFILES[key]) {
          state.profile = key;
          updateSimulator();
        }
      });
    });

    utilityBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const util = btn.getAttribute('data-utility');
        if (util) {
          state.utility = util;
          updateSimulator();
        }
      });
    });

    slider.addEventListener('input', () => {
      state.bill = Number(slider.value);
      updateSimulator();
    });

    presetChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const val = Number(chip.getAttribute('data-bill'));
        if (!Number.isNaN(val)) {
          state.bill = val;
          updateSimulator();
        }
      });
    });

    solutionTriggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const profile = btn.getAttribute('data-select-profile');
        const defaultBill = Number(btn.getAttribute('data-default-bill'));
        if (profile && PROFILES[profile]) state.profile = profile;
        if (!Number.isNaN(defaultBill) && defaultBill > 0) state.bill = defaultBill;
        updateSimulator();

        const simSection = document.getElementById('simulador');
        if (simSection) {
          simSection.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start'
          });
        }
      });
    });

    updateSimulator();
  }

  /* -------------------------------------------------------------------------
     3. Linha de Fluxo Solar animada no scroll (#journey-track / #journey-progress)
     ------------------------------------------------------------------------- */
  function initJourneyProgress() {
    const track = document.getElementById('journey-track');
    const progressLine = document.getElementById('journey-progress');
    if (!track || !progressLine) return;

    if (prefersReducedMotion) {
      progressLine.style.strokeDashoffset = '0';
      return;
    }

    let ticking = false;

    const update = () => {
      ticking = false;
      const rect = track.getBoundingClientRect();
      const viewportH = window.innerHeight || 800;
      const start = viewportH * 0.85;
      const end = viewportH * 0.25;
      const raw = (start - rect.top) / Math.max(1, start - end);
      const clamped = Math.max(0, Math.min(1, raw));
      progressLine.style.strokeDashoffset = String(Math.round(1000 * (1 - clamped)));
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  /* -------------------------------------------------------------------------
     4. FAQ Accordion (.faq-item / .faq-trigger / .faq-panel)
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
        const isCurrentlyOpen = trigger.getAttribute('aria-expanded') === 'true';

        // Fecha os demais itens para manter a leitura limpa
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

        const nextOpen = !isCurrentlyOpen;
        item.classList.toggle('is-open', nextOpen);
        trigger.setAttribute('aria-expanded', String(nextOpen));
        panel.hidden = !nextOpen;
      });
    });
  }

  /* -------------------------------------------------------------------------
     5. Barra Sticky Mobile (#mobile-sticky-bar.is-visible)
     ------------------------------------------------------------------------- */
  function initStickyBar() {
    const bar = document.getElementById('mobile-sticky-bar');
    if (!bar) return;

    const update = () => {
      bar.classList.toggle('is-visible', window.scrollY > 260);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* -------------------------------------------------------------------------
     6. Ano no Rodapé (#current-year)
     ------------------------------------------------------------------------- */
  function initCurrentYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(Math.max(2026, new Date().getFullYear()));
    }
  }

  /* -------------------------------------------------------------------------
     7. Scroll Reveal (.js [data-reveal] -> .is-visible)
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
    initMobileNav();
    initSolarSimulator();
    initJourneyProgress();
    initFaq();
    initStickyBar();
    initCurrentYear();
    initScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
