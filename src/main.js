import 'lenis/dist/lenis.css';
import './styles.css';
import {
  BRAND,
  CHECKOUT_PARTNERS,
  EXTRAS,
  FAQ_ITEMS,
  MONTHLY_PLANS,
  PACKAGES,
  REEL_PROJECTS,
} from './content.js';
import { fitText, onFrame, scrollToTarget, startScroll, watchReveals } from './scroll-engine.js';

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

const PROCESS_STEPS = [
  {
    num: '01 · 10 MINUTOS',
    title: 'Briefing rápido',
    body: 'Você envia nome, WhatsApp, fotos e serviços em um formulário curto — sem reuniões demoradas.',
  },
  {
    num: '02 · 3 A 7 DIAS',
    title: 'Criação sob medida',
    body: 'Montamos seu site ou loja em código moderno, leve e pensado primeiro para a tela do celular.',
  },
  {
    num: '03 · ATÉ 2 RODADAS',
    title: 'Aprovação e ajustes',
    body: 'Você testa tudo no link de prévia e pede os ajustes finais de texto, cores e fotos antes de publicar.',
  },
  {
    num: '04 · NO AR',
    title: 'Publicação + Google',
    body: 'Subimos no seu domínio com cadeado SSL, WhatsApp integrado e Google Perfil da Empresa configurado.',
  },
];

/* --------------------------------------------------------------------------
   1. Auto-Scrolling + Draggable Infinite Gallery (free vertical scroll!)
   -------------------------------------------------------------------------- */
function initAutoDraggableGallery() {
  const viewport = document.getElementById('gallery-viewport');
  const track = document.getElementById('gallery-track');
  const prevBtn = document.getElementById('gal-prev');
  const nextBtn = document.getElementById('gal-next');
  const toggleBtn = document.getElementById('gal-toggle');

  const cardMarkup = (item) => `
    <li class="gallery-card">
      <figure>
        <div class="gallery-frame">
          <img src="${item.image}" alt="${item.alt}" width="960" height="600" draggable="false" loading="eager" decoding="async" />
        </div>
        <figcaption class="gallery-body">
          <div class="gallery-meta">
            <span>${item.num} · ${item.segment}</span>
            <span class="gallery-tag">${item.tag}</span>
          </div>
          <h3 class="gallery-card-title">${item.title}</h3>
          <p class="gallery-card-desc">${item.summary}</p>
        </figcaption>
      </figure>
    </li>
  `;

  // Duplicate list twice for seamless infinite loop
  const items = [...REEL_PROJECTS, ...REEL_PROJECTS];
  track.innerHTML = items.map(cardMarkup).join('');

  let offset = 0;
  let velocity = 0;
  let isHovering = false;
  let isPaused = REDUCED;
  let isDragging = false;
  let startX = 0;
  let lastX = 0;
  let lastTime = performance.now();

  const getLoopWidth = () => track.scrollWidth / 2;
  const wrap = (val) => {
    const half = getLoopWidth();
    if (half <= 0) return 0;
    let x = val % half;
    if (x < 0) x += half;
    return x;
  };

  if (REDUCED) {
    toggleBtn.setAttribute('aria-pressed', 'true');
    toggleBtn.textContent = 'Retomar';
  }

  toggleBtn.addEventListener('click', () => {
    isPaused = !isPaused;
    toggleBtn.setAttribute('aria-pressed', String(isPaused));
    toggleBtn.textContent = isPaused ? 'Retomar' : 'Pausar';
  });

  const nudge = (dir) => {
    const firstCard = track.querySelector('.gallery-card');
    const step = (firstCard ? firstCard.getBoundingClientRect().width : 360) + 24;
    velocity += dir * (step * 0.14);
  };

  prevBtn.addEventListener('click', () => nudge(-1));
  nextBtn.addEventListener('click', () => nudge(1));

  viewport.addEventListener('mouseenter', () => { isHovering = true; });
  viewport.addEventListener('mouseleave', () => { isHovering = false; });

  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDragging = true;
    startX = e.clientX;
    lastX = e.clientX;
    velocity = 0;
    viewport.classList.add('is-dragging');
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    offset = wrap(offset - dx);
    velocity = -dx * 0.65;
  });

  const endDrag = (e) => {
    if (!isDragging) return;
    isDragging = false;
    viewport.classList.remove('is-dragging');
    if (viewport.hasPointerCapture(e.pointerId)) {
      viewport.releasePointerCapture(e.pointerId);
    }
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  viewport.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') nudge(1);
    if (e.key === 'ArrowLeft') nudge(-1);
  });

  // Drive smoothly inside the single rAF loop
  onFrame((now) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    if (!isDragging) {
      if (!isPaused && !isHovering) {
        offset += 42 * dt; // calm continuous auto-scroll (42 px/s)
      }
      if (Math.abs(velocity) > 0.1) {
        offset += velocity;
        velocity *= 0.91;
      } else {
        velocity = 0;
      }
      offset = wrap(offset);
    }

    track.style.transform = `translate3d(${-offset}px, 0, 0)`;
  });
}

/* --------------------------------------------------------------------------
   2. Render 4-Step Process, Pricing & FAQ
   -------------------------------------------------------------------------- */
function renderProcess() {
  const grid = document.getElementById('process-grid');
  grid.innerHTML = PROCESS_STEPS.map(
    (s, i) => `
      <li class="process-step" data-reveal style="--i: ${i}">
        <span class="process-step__num">${s.num}</span>
        <h3 class="process-step__title">${s.title}</h3>
        <p class="process-step__body">${s.body}</p>
      </li>
    `,
  ).join('');
}

function renderPricing() {
  const grid = document.getElementById('pricing-grid');
  grid.innerHTML = PACKAGES.map(
    (pkg, i) => `
      <article class="price-card ${pkg.featured ? 'price-card--featured' : ''}" data-reveal style="--i: ${i}">
        <div>
          <div class="price-card__top">
            <span>${pkg.code} · Prazo ${pkg.delivery}</span>
            ${pkg.featured ? '<span class="price-card__badge">Mais escolhido</span>' : ''}
          </div>
          <h3 class="price-card__name">${pkg.name}</h3>
          <p class="price-card__sub">${pkg.subtitle}</p>
          <p class="price-card__value">${pkg.priceLabel}</p>
          <p class="price-card__ideal">${pkg.idealFor}</p>
          <ul class="price-card__list">
            ${pkg.features.map((f) => `<li>${f}</li>`).join('')}
          </ul>
        </div>
        <button
          type="button"
          class="pill ${pkg.featured ? 'pill--accent' : 'pill--dark'}"
          data-pick-package="${pkg.id}"
        >
          Simular ${pkg.name}
        </button>
      </article>
    `,
  ).join('');

  document.getElementById('monthly-cards').innerHTML = MONTHLY_PLANS.filter((m) => m.price > 0)
    .map(
      (m) => `
      <div class="monthly-item">
        <div class="monthly-item__head">
          <strong>${m.name}</strong>
          <span class="monthly-item__price">${m.priceLabel}</span>
        </div>
        <p>${m.summary}</p>
      </div>
    `,
    )
    .join('');

  document.getElementById('checkouts-list').innerHTML = CHECKOUT_PARTNERS.map((c) => `<li>${c}</li>`).join('');
}

function renderFaq() {
  const list = document.getElementById('faq-list');
  list.innerHTML = FAQ_ITEMS.map(
    (item, idx) => `
      <div class="faq-item ${idx === 0 ? 'is-open' : ''}" data-reveal style="--i: ${idx}">
        <button type="button" class="faq-btn" aria-expanded="${idx === 0 ? 'true' : 'false'}">
          <span>${item.q}</span>
          <span class="faq-btn__plus" aria-hidden="true">+</span>
        </button>
        <div class="faq-answer">
          <div class="faq-answer__inner">
            <p>${item.a}</p>
          </div>
        </div>
      </div>
    `,
  ).join('');

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.faq-btn');
    if (!btn) return;
    const item = btn.closest('.faq-item');
    const willOpen = !item.classList.contains('is-open');
    list.querySelectorAll('.faq-item.is-open').forEach((other) => {
      other.classList.remove('is-open');
      other.querySelector('.faq-btn')?.setAttribute('aria-expanded', 'false');
    });
    if (willOpen) {
      item.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
}

/* --------------------------------------------------------------------------
   3. Interactive Quote Configurator → WhatsApp
   -------------------------------------------------------------------------- */
const state = {
  packageId: 'profissional',
  monthlyId: 'essencial',
  extras: new Set(),
};

const formatBRL = (v) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

function initConfigurator() {
  const pkgWrap = document.getElementById('q-packages');
  const monWrap = document.getElementById('q-monthly');
  const extWrap = document.getElementById('q-extras');
  const bizName = document.getElementById('biz-name');
  const bizCity = document.getElementById('biz-city');

  const drawControls = () => {
    pkgWrap.innerHTML = PACKAGES.map(
      (p) => `
        <button type="button" class="q-opt ${state.packageId === p.id ? 'is-selected' : ''}" data-pkg="${p.id}">
          <span class="q-opt__title">${p.name}</span>
          <span class="q-opt__price">${p.priceLabel}</span>
        </button>
      `,
    ).join('');

    monWrap.innerHTML = MONTHLY_PLANS.map(
      (m) => `
        <button type="button" class="q-opt ${state.monthlyId === m.id ? 'is-selected' : ''}" data-mon="${m.id}">
          <span class="q-opt__title">${m.name}</span>
          <span class="q-opt__price">${m.priceLabel}</span>
        </button>
      `,
    ).join('');
  };

  extWrap.innerHTML = EXTRAS.map(
    (ex) => `
      <label class="q-check">
        <span class="q-check__left">
          <input type="checkbox" value="${ex.id}" />
          <span>${ex.name}</span>
        </span>
        <span class="q-check__price">+ ${formatBRL(ex.price)}</span>
      </label>
    `,
  ).join('');

  const updateSummary = () => {
    const pkg = PACKAGES.find((p) => p.id === state.packageId) ?? PACKAGES[1];
    const mon = MONTHLY_PLANS.find((m) => m.id === state.monthlyId) ?? MONTHLY_PLANS[1];
    const extrasList = EXTRAS.filter((ex) => state.extras.has(ex.id));
    const extrasTotal = extrasList.reduce((acc, ex) => acc + ex.price, 0);

    const minTotal = pkg.priceMin + extrasTotal;
    const maxTotal = pkg.priceMax + extrasTotal;

    document.getElementById('sum-setup').textContent = `${formatBRL(minTotal)} – ${formatBRL(maxTotal)}`;
    document.getElementById('sum-monthly').textContent = mon.price > 0 ? mon.priceLabel : 'Sem mensalidade';
    document.getElementById('sum-delivery').textContent = pkg.delivery;

    const lines = [
      `Olá, AS Pixel! Quero um orçamento para o meu negócio:`,
      `• Projeto: ${pkg.name} (${pkg.priceLabel})`,
      `• Plano mensal: ${mon.name} (${mon.priceLabel})`,
    ];
    if (extrasList.length) lines.push(`• Adicionais: ${extrasList.map((e) => e.name).join(', ')}`);
    if (bizName.value.trim()) lines.push(`• Negócio: ${bizName.value.trim()}`);
    if (bizCity.value.trim()) lines.push(`• Cidade: ${bizCity.value.trim()}`);
    lines.push(`• Estimativa no site: ${formatBRL(minTotal)} a ${formatBRL(maxTotal)}`);

    document.getElementById('whatsapp-cta').href = `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  pkgWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pkg]');
    if (!btn) return;
    state.packageId = btn.dataset.pkg;
    drawControls();
    updateSummary();
  });

  monWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mon]');
    if (!btn) return;
    state.monthlyId = btn.dataset.mon;
    drawControls();
    updateSummary();
  });

  extWrap.addEventListener('change', (e) => {
    if (e.target.checked) state.extras.add(e.target.value);
    else state.extras.delete(e.target.value);
    updateSummary();
  });

  bizName.addEventListener('input', updateSummary);
  bizCity.addEventListener('input', updateSummary);

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick-package]');
    if (!btn) return;
    state.packageId = btn.dataset.pickPackage;
    drawControls();
    updateSummary();
    scrollToTarget('#orcamento');
  });

  drawControls();
  updateSummary();
}

/* --------------------------------------------------------------------------
   4. Chrome (Clock, Nav, Anchors, Giant Wordmark)
   -------------------------------------------------------------------------- */
function initChrome() {
  const clockEl = document.getElementById('br-clock');
  const updateClock = () => {
    const time = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Sao_Paulo',
    });
    clockEl.textContent = `BRASÍLIA ${time} · AGENDA ABERTA`;
  };
  updateClock();
  setInterval(updateClock, 30_000);

  document.getElementById('year-now').textContent = String(new Date().getFullYear());

  const nav = document.getElementById('top-nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 36);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-scroll-link]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (href && href.startsWith('#')) {
      e.preventDefault();
      scrollToTarget(href);
    }
  });

  fitText(document.getElementById('giant-wordmark'));
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
renderProcess();
renderPricing();
renderFaq();
initConfigurator();
startScroll();
initAutoDraggableGallery();
watchReveals();
initChrome();
