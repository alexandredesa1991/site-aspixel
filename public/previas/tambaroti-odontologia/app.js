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
     5. Cena de abertura: duas metades que se unem e viram janela
     ======================================================================== */
  const clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  const range = function (v, a, b) { return clamp((v - a) / (b - a)); };
  const lerp = function (a, b, t) { return a + (b - a) * t; };
  const ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  const smooth = function (t) { return t * t * (3 - 2 * t); };

  const FRAMES = 40, JOINED = 27; // 0 a 27: as metades se encaixam; 28 a 39: o dente inteiro gira

  function initScene() {
    const $ = function (id) { return document.getElementById(id); };
    const scene = $('hero'), pin = scene && scene.querySelector('.scene__pin');
    const tooth = $('tooth'), canvas = $('tooth-canvas'), arch = $('fit-arch'), fit = $('fit');
    if (!scene || !pin || !tooth || !canvas) return;
    const motion = !prefersReducedMotion;
    document.documentElement.classList.toggle('motion', motion);

    let W = 0, H = 0, wide = true, shown = 0, running = false, drawn = -1;
    const frames = [];
    const small = window.innerWidth < 820;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.height = small ? 600 : 900;

    function measure() { W = pin.clientWidth; H = pin.clientHeight; wide = W >= 820; }

    function load(i) {
      const img = new Image();
      img.decoding = 'async';
      img.src = './assets/dente/' + (small ? 'p' : 'g') + '/' + String(i).padStart(2, '0') + '.webp';
      return img.decode().then(function () { frames[i] = img; drawn = -1; wake(); }).catch(function () {});
    }
    // Primeiro um quadro a cada quatro, depois os que faltam: a união funciona mesmo com a rede lenta.
    function loadAll() {
      const first = [], rest = [];
      for (let i = 0; i < FRAMES; i++) (i % 4 === 0 || i === JOINED || i === FRAMES - 1 ? first : rest).push(i);
      Promise.all(first.map(load)).then(function () { rest.forEach(load); });
    }
    function draw(want) {
      let i = Math.round(want);
      for (let d = 0; d < FRAMES; d++) { if (frames[i - d]) { i -= d; break; } if (frames[i + d]) { i += d; break; } }
      if (!frames[i] || i === drawn) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(frames[i], 0, 0, canvas.width, canvas.height);
      if (drawn < 0) tooth.classList.add('is-live');
      drawn = i;
    }

    function show(el, alpha, x, y) {
      if (!el) return;
      el.style.opacity = alpha.toFixed(3);
      el.style.visibility = alpha < 0.01 ? 'hidden' : 'visible';
      el.style.transform = 'translate3d(' + (x || 0).toFixed(1) + 'px,' + (y || 0).toFixed(1) + 'px,0)';
    }

    function render(p) {
      const move = smooth(range(p, 0.05, 0.24)), join = smooth(range(p, 0.1, 0.52)), lift = smooth(range(p, 0.52, 0.62)), turn = range(p, 0.58, 0.98), rise = smooth(range(p, 0.74, 0.9));
      draw(join < 1 ? join * JOINED : JOINED + turn * (FRAMES - 1 - JOINED));
      const D = tooth.offsetWidth;
      const x = lerp(W * (wide ? 0.7 : 0.5), W * 0.5, move);
      const y = lerp(lerp(lerp(H * (wide ? 0.5 : 0.24), H * (wide ? 0.5 : 0.47), move), H * (wide ? 0.42 : 0.4), lift), H * 0.34, rise);
      tooth.style.transform = 'translate3d(' + (x - D / 2).toFixed(1) + 'px,' + (y - D / 2).toFixed(1) + 'px,0) scale(' + lerp(lerp(1, wide ? 0.9 : 0.96, lift), wide ? 0.7 : 0.84, rise).toFixed(3) + ')';

      const outT = range(p, 0.06, 0.16), dx = wide ? 90 : 44;
      show($('w-title'), 1 - outT, 0, -outT * 60);
      show($('intro'), 1 - range(p, 0.04, 0.12), 0, 0);
      const l = ease(range(p, 0.22, 0.3)), r = ease(range(p, 0.32, 0.4)), out = range(p, 0.5, 0.56);
      show($('w-left'), l * (1 - out), (l - 1) * dx + out * dx * 0.6, 0);
      show($('w-right'), r * (1 - out), (1 - r) * dx - out * dx * 0.6, 0);
      const one = ease(range(p, 0.56, 0.63)), oneOut = range(p, 0.72, 0.77);
      show($('w-one'), one * (1 - oneOut), 0, (1 - one) * 36 - oneOut * 24);
      const s = ease(range(p, 0.8, 0.9));
      show($('sign'), s, 0, (1 - s) * 40);
    }

    function target() { return clamp((parseFloat(getComputedStyle(pin).top) - scene.getBoundingClientRect().top) / Math.max(1, scene.offsetHeight - H)); }

    function extras() {
      if (!arch || !fit) return;
      const vh = window.innerHeight, r = fit.getBoundingClientRect();
      const t = smooth(range((vh - r.top) / (vh + r.height), 0.3, 0.58));
      arch.style.transform = 'translate3d(0,' + (motion ? lerp(-18, 74, t) : 74).toFixed(1) + 'px,0)';
    }

    // Um único laço: só roda enquanto há algo para acomodar.
    function tick() {
      const t = motion ? target() : 0;
      shown += (t - shown) * 0.2;
      if (Math.abs(t - shown) < 0.0006) shown = t;
      if (motion) render(shown);
      extras();
      if (shown !== t) window.requestAnimationFrame(tick); else running = false;
    }
    function wake() { if (!running) { running = true; window.requestAnimationFrame(tick); } }

    measure();
    if (motion) { shown = target(); render(shown); if (document.readyState === 'complete') loadAll(); else window.addEventListener('load', loadAll); }
    extras();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', function () { measure(); wake(); if (motion) render(shown); });
  }

  /* ========================================================================
     5b. Escala de cor, atalhos, barra do celular e nome de ponta a ponta
     ======================================================================== */
  function initTones() {
    const buttons = Array.from(document.querySelectorAll('.tone'));
    const pick = document.querySelector('.smile__pick'), msg = document.getElementById('tone-msg');
    if (!buttons.length || !pick || !msg) return;
    function choose(btn) {
      buttons.forEach(function (b) { b.setAttribute('aria-checked', b === btn ? 'true' : 'false'); b.tabIndex = b === btn ? 0 : -1; });
      pick.style.fill = btn.dataset.tone;
      msg.textContent = btn.dataset.match === '1' ? 'Sumiu entre os outros. É isso que se busca ao escolher a cor.' : 'Ainda dá para notar o dente do meio. Tente outro tom:';
    }
    buttons.forEach(function (btn, i) {
      btn.tabIndex = i ? -1 : 0;
      btn.addEventListener('click', function () { choose(btn); });
      btn.addEventListener('keydown', function (e) {
        const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        const next = buttons[(i + step + buttons.length) % buttons.length];
        choose(next); next.focus();
      });
    });
  }

  function initShortcuts() {
    document.querySelectorAll('[data-pick]').forEach(function (link) {
      link.addEventListener('click', function () { const tab = document.getElementById('tab-' + link.dataset.pick); if (tab) tab.click(); });
    });
    const hero = document.getElementById('hero'), bar = document.getElementById('mobile-sticky-bar');
    if (hero && bar && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { bar.classList.toggle('is-visible', !e[0].isIntersecting); }).observe(hero);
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
    initScene();
    initTones();
    initShortcuts();
    initYear();
  });
})();
