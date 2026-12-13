import 'lenis/dist/lenis.css';
import './styles.css';
import {
  BRAND,
  CHECKOUT_PARTNERS,
  COMPARISON,
  EXTRAS,
  FAQ_ITEMS,
  MONTHLY_PLANS,
  PACKAGE_COMPARISON,
  PACKAGES,
  SHOWCASE_ITEMS,
  VALUE_BENEFITS,
} from './content.js';
import { fitText, scrollToTarget, startScroll, watchReveals } from './scroll-engine.js';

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
   1. Seção "Por que vale a pena" (Comparativo + 6 Ganhos + Payback)
   -------------------------------------------------------------------------- */
function renderValueSection() {
  const compareGrid = document.getElementById('compare-grid');
  compareGrid.innerHTML = `
    <article class="compare-card" data-reveal style="--i: 0">
      <span class="compare-card__tag">${COMPARISON.without.tag}</span>
      <h3 class="compare-card__title">${COMPARISON.without.title}</h3>
      <ul class="compare-list">
        ${COMPARISON.without.points
          .map(
            (text) => `
          <li>
            <span class="compare-icon compare-icon--no" aria-hidden="true">×</span>
            <span>${text}</span>
          </li>
        `,
          )
          .join('')}
      </ul>
    </article>

    <article class="compare-card compare-card--featured" data-reveal style="--i: 1">
      <span class="compare-card__tag">${COMPARISON.withAsPixel.tag}</span>
      <h3 class="compare-card__title">${COMPARISON.withAsPixel.title}</h3>
      <ul class="compare-list">
        ${COMPARISON.withAsPixel.points
          .map(
            (text) => `
          <li>
            <span class="compare-icon compare-icon--yes" aria-hidden="true">✓</span>
            <span>${text}</span>
          </li>
        `,
          )
          .join('')}
      </ul>
    </article>
  `;

  const benefitsGrid = document.getElementById('benefits-grid');
  benefitsGrid.innerHTML = VALUE_BENEFITS.map(
    (b, i) => `
      <li class="benefit-card" data-reveal style="--i: ${i}">
        <span class="benefit-card__num">${b.num}</span>
        <h3 class="benefit-card__title">${b.title}</h3>
        <p class="benefit-card__body">${b.body}</p>
      </li>
    `,
  ).join('');
}

function initPaybackCalculator() {
  const pkgButtons = [...document.querySelectorAll('[data-payback-pkg]')];
  const presetButtons = [...document.querySelectorAll('[data-ticket]')];
  const ticketInput = document.getElementById('ticket-input');
  const countEl = document.getElementById('payback-count');
  const copyEl = document.getElementById('payback-copy');

  let selectedPrice = 690;
  let selectedName = 'Presença Express';

  const formatBRL = (val) => `R$ ${Math.round(val).toLocaleString('pt-BR')}`;

  const update = () => {
    const raw = Number(ticketInput.value);
    const ticket = Number.isFinite(raw) && raw >= 20 ? raw : 20;
    const clients = Math.max(1, Math.ceil(selectedPrice / ticket));
    const plural = clients === 1 ? 'cliente' : 'clientes';
    const novos = clients === 1 ? 'novo cliente' : 'novos clientes';

    countEl.textContent = `${clients} ${plural}`;
    copyEl.innerHTML = `Com apenas <strong>${clients} ${novos}</strong> vindos do Google ou do seu site (ticket médio de ${formatBRL(ticket)}), o investimento do <strong>${selectedName}</strong> já se paga. Todo cliente depois disso entra direto no seu caixa.`;

    presetButtons.forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.ticket) === raw);
    });
  };

  pkgButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedPrice = Number(btn.dataset.paybackPkg);
      selectedName = btn.dataset.paybackName;
      pkgButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      update();
    });
  });

  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      ticketInput.value = btn.dataset.ticket;
      update();
    });
  });

  ticketInput.addEventListener('input', update);
  update();
}

/* --------------------------------------------------------------------------
   1B. Vitrine Real (Projetos Publicados + Demos Navegáveis)
   -------------------------------------------------------------------------- */
function initShowcase() {
  const grid = document.getElementById('showcase-grid');
  const filters = document.getElementById('showcase-filters');
  let active = 'all';

  const draw = () => {
    const list = active === 'all' ? SHOWCASE_ITEMS : SHOWCASE_ITEMS.filter((x) => x.kind === active);
    grid.innerHTML = list
      .map(
        (item) => `
        <article class="showcase-card">
          <a href="${item.url}" target="_blank" rel="noopener" class="showcase-browser" aria-label="${item.cta} — ${item.title}">
            <div class="showcase-chrome" aria-hidden="true">
              <span class="chrome-dots"><i></i><i></i><i></i></span>
              <span class="chrome-url">${item.domain}</span>
              <span class="chrome-open">↗</span>
            </div>
            <div class="showcase-frame">
              <img src="${item.image}" alt="${item.alt}" width="1120" height="700" loading="lazy" decoding="async" />
            </div>
          </a>
          <div class="showcase-body">
            <div class="showcase-meta">
              <span class="showcase-badge showcase-badge--${item.kind}">${item.kindLabel}</span>
              <span class="showcase-pkg">${item.packageLabel}</span>
            </div>
            <h3 class="showcase-title">${item.title}</h3>
            <p class="showcase-desc">${item.summary}</p>
            <div class="showcase-actions">
              <a href="${item.url}" target="_blank" rel="noopener" class="pill pill--accent pill--sm">${item.cta}</a>
            </div>
          </div>
        </article>
      `,
      )
      .join('');
  };

  filters.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sf]');
    if (!btn) return;
    active = btn.dataset.sf;
    filters.querySelectorAll('[data-sf]').forEach((b) => b.classList.toggle('is-active', b === btn));
    draw();
  });

  draw();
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
          <p class="price-card__summary">${pkg.summary}</p>
          <p class="price-card__deliver-label">O que você recebe pronto:</p>
          <ul class="price-card__list">
            ${pkg.features.map((f) => `<li>${f}</li>`).join('')}
          </ul>
        </div>
        <div class="price-card__cta-stack">
          <a href="${pkg.demoUrl}" target="_blank" rel="noopener" class="price-card__demo-link">
            ${pkg.demoLabel}
          </a>
          <button
            type="button"
            class="pill ${pkg.featured ? 'pill--accent' : 'pill--dark'}"
            data-pick-package="${pkg.id}"
          >
            Simular ${pkg.name}
          </button>
        </div>
      </article>
    `,
  ).join('');

  const formatCell = (val) => {
    if (val === 'Incluso') return '<span class="pkg-cell-yes">Incluso</span>';
    if (val === '—') return '<span class="pkg-cell-no">—</span>';
    return `<span class="pkg-cell-opt">${val}</span>`;
  };

  document.getElementById('pkg-compare-body').innerHTML = PACKAGE_COMPARISON.map(
    (row) => `
      <tr>
        <td>${row.item}</td>
        <td>${formatCell(row.express)}</td>
        <td class="is-featured-col">${formatCell(row.profissional)}</td>
        <td>${formatCell(row.ecommerce)}</td>
      </tr>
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
renderValueSection();
initPaybackCalculator();
initShowcase();
renderProcess();
renderPricing();
renderFaq();
initConfigurator();
startScroll();
watchReveals();
initChrome();
