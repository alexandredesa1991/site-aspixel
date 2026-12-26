import 'lenis/dist/lenis.css';
import './styles.css';
import {
  BRAND,
  CHECKOUT_PARTNERS,
  COMPARISON,
  CUSTOM_SYSTEM,
  EXTRAS,
  FAQ_ITEMS,
  GBP_OFFERS,
  GUARANTEES,
  HERO_METRICS,
  MONTHLY_PLANS,
  PACKAGE_COMPARISON,
  PACKAGES,
  PROCESS_STEPS,
  QUOTE_FORMATS,
  SEGMENTS,
  SHOWCASE_ITEMS,
  VALUE_BENEFITS,
  XRAY_SCOPES,
} from './content.js';
import { fitText, scrollToTarget, startScroll, watchReveals } from './scroll-engine.js';

const buildWhatsappUrl = (text) =>
  `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(text)}`;

/* --------------------------------------------------------------------------
   0. Hero Metrics & Faixa "Feito para o seu segmento"
   -------------------------------------------------------------------------- */
function renderHeroMetrics() {
  const metricsEl = document.getElementById('hero-metrics');
  if (!metricsEl) return;
  metricsEl.innerHTML = HERO_METRICS.map(
    (m) => `
      <div>
        <dt>${m.label}</dt>
        <dd>${m.value}</dd>
      </div>
    `,
  ).join('');
}

function renderSegments() {
  const grid = document.getElementById('segments-grid');
  if (!grid) return;

  grid.innerHTML = SEGMENTS.map(
    (seg, i) => `
      <article class="segment-card" data-reveal style="--i: ${i}">
        <div>
          <span class="segment-card__tag">${seg.tag}</span>
          <h3 class="segment-card__title">${seg.title}</h3>
          <p class="segment-card__body">${seg.body}</p>
        </div>
        <div class="segment-card__links">
          ${seg.links
            .map((link) =>
              link.external
                ? `<a href="${link.url}" target="_blank" rel="noopener noreferrer" class="segment-link">${link.label}</a>`
                : `<a href="${link.url}" data-scroll-link class="segment-link segment-link--accent">${link.label}</a>`,
            )
            .join('')}
        </div>
      </article>
    `,
  ).join('');
}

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

  const formatMoney = (val) => `R$ ${Math.round(val).toLocaleString('pt-BR')}`;

  const update = () => {
    const raw = Number(ticketInput.value);
    const ticket = Number.isFinite(raw) && raw >= 20 ? raw : 20;
    const clients = Math.max(1, Math.ceil(selectedPrice / ticket));
    const plural = clients === 1 ? 'cliente' : 'clientes';
    const novos = clients === 1 ? 'novo cliente' : 'novos clientes';

    countEl.textContent = `${clients} ${plural}`;
    copyEl.innerHTML = `Com apenas <strong>${clients} ${novos}</strong> vindos do Google ou do seu site (ticket médio de ${formatMoney(ticket)}), o investimento do <strong>${selectedName}</strong> já se paga. Todo cliente depois disso entra direto no seu caixa.`;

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
   1B. Vitrine Real (Projetos Publicados + Demos Navegáveis + Métricas)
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
          <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="showcase-browser" aria-label="${item.cta} — ${item.title}">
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
            ${
              item.metrics?.length
                ? `<ul class="showcase-metrics" aria-label="Destaques técnicos da entrega">${item.metrics
                    .map((metric) => `<li>${metric}</li>`)
                    .join('')}</ul>`
                : ''
            }
            <div class="showcase-actions">
              <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="pill pill--accent pill--sm">${item.cta}</a>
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
   2. Processo em 4 Passos & Bloco de Raio-X Gratuito em 24h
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

function initXrayForm() {
  const scopesWrap = document.getElementById('xray-scopes');
  const bizInput = document.getElementById('xray-biz');
  const cityInput = document.getElementById('xray-city');
  const ctaLink = document.getElementById('xray-whatsapp-cta');
  const form = document.getElementById('xray-form');
  if (!scopesWrap || !ctaLink) return;

  let selectedScope = XRAY_SCOPES[0].id;

  const drawScopes = () => {
    scopesWrap.innerHTML = XRAY_SCOPES.map(
      (s) => `
        <button
          type="button"
          class="xray-scope-btn ${selectedScope === s.id ? 'is-active' : ''}"
          data-xray-scope="${s.id}"
          aria-pressed="${selectedScope === s.id ? 'true' : 'false'}"
        >
          ${s.label}
        </button>
      `,
    ).join('');
  };

  const updateLink = () => {
    const biz = bizInput.value.trim();
    const city = cityInput.value.trim();
    const lines = [
      'Olá, equipe da AS Pixel! Quero solicitar o Raio-X Gratuito (nota 0 a 100) em até 24h:',
      `• O que analisar: ${selectedScope}`,
    ];
    if (biz) lines.push(`• Negócio: ${biz}`);
    if (city) lines.push(`• Cidade: ${city}`);
    ctaLink.href = buildWhatsappUrl(lines.join('\n'));
  };

  scopesWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-xray-scope]');
    if (!btn) return;
    selectedScope = btn.dataset.xrayScope;
    drawScopes();
    updateLink();
  });

  bizInput.addEventListener('input', updateLink);
  cityInput.addEventListener('input', updateLink);
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    window.open(ctaLink.href, '_blank', 'noopener,noreferrer');
  });

  drawScopes();
  updateLink();
}

/* --------------------------------------------------------------------------
   3. Garantia Risco Zero, Pacotes, Frente 2 GBP, Sistemas Sob Medida & FAQ
   -------------------------------------------------------------------------- */
function renderPricing() {
  const guaranteeGrid = document.getElementById('guarantee-grid');
  if (guaranteeGrid) {
    guaranteeGrid.innerHTML = GUARANTEES.map(
      (g) => `
        <li class="guarantee-item">
          <span class="guarantee-item__code">${g.code}</span>
          <strong>${g.title}</strong>
          <p>${g.desc}</p>
        </li>
      `,
    ).join('');
  }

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
          ${pkg.promoDomain ? `<p class="price-card__promo">🎁 ${pkg.promoDomain} <span>(renovações pelo cliente)</span></p>` : ''}
          <p class="price-card__ideal">${pkg.idealFor}</p>
          <p class="price-card__summary">${pkg.summary}</p>
          <p class="price-card__deliver-label">O que você recebe pronto:</p>
          <ul class="price-card__list">
            ${pkg.features.map((f) => `<li>${f}</li>`).join('')}
          </ul>
        </div>
        <div class="price-card__cta-stack">
          <a href="${pkg.demoUrl}" target="_blank" rel="noopener noreferrer" class="price-card__demo-link">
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

  // Bloco Dedicado — Frente 2: Google Perfil da Empresa & SEO Local
  const gbpGrid = document.getElementById('gbp-grid');
  if (gbpGrid) {
    gbpGrid.innerHTML = GBP_OFFERS.map(
      (offer) => `
        <article class="gbp-card ${offer.featured ? 'gbp-card--featured' : ''}">
          <div>
            <span class="gbp-card__tag">${offer.tag}</span>
            <h4 class="gbp-card__name">${offer.name}</h4>
            <p class="gbp-card__price">${offer.priceLabel}</p>
            <p class="gbp-card__summary">${offer.summary}</p>
            <ul class="gbp-card__list">
              ${offer.features.map((f) => `<li>${f}</li>`).join('')}
            </ul>
          </div>
          <div class="gbp-card__actions">
            <a
              href="${buildWhatsappUrl(offer.whatsappText)}"
              target="_blank"
              rel="noopener noreferrer"
              class="pill ${offer.featured ? 'pill--accent' : 'pill--dark'}"
            >
              ${offer.ctaLabel}
            </a>
            <button type="button" class="gbp-card__sim-btn" data-pick-package="gbp">
              Ou incluir no simulador ↓
            </button>
          </div>
        </article>
      `,
    ).join('');
  }

  // Banner Dedicado — Sistemas Web Sob Medida
  const systemsBand = document.getElementById('sistemas');
  if (systemsBand) {
    systemsBand.innerHTML = `
      <div class="systems-banner__copy">
        <p class="eyebrow eyebrow--blue">${CUSTOM_SYSTEM.eyebrow}</p>
        <h3>${CUSTOM_SYSTEM.title}</h3>
        <p class="systems-banner__lead">${CUSTOM_SYSTEM.body}</p>
        <ul class="systems-banner__cases">
          ${CUSTOM_SYSTEM.useCases.map((c) => `<li>${c}</li>`).join('')}
        </ul>
      </div>
      <div class="systems-banner__side">
        <div class="systems-stack-box">
          <span class="systems-stack-box__label">STACK MODERNA DE PRODUÇÃO</span>
          <ul class="systems-stack-list">
            ${CUSTOM_SYSTEM.stack.map((tech) => `<li>${tech}</li>`).join('')}
          </ul>
          <p class="systems-stack-box__note">Escopo fechado em etapas, banco de dados seguro e publicação em infraestrutura rápida.</p>
        </div>
        <div class="systems-banner__cta">
          <a
            href="${buildWhatsappUrl(CUSTOM_SYSTEM.whatsappText)}"
            target="_blank"
            rel="noopener noreferrer"
            class="pill pill--accent pill--full"
          >
            ${CUSTOM_SYSTEM.ctaLabel}
          </a>
          <button type="button" class="systems-banner__sim" data-pick-package="sistema">
            Selecionar no simulador de orçamento ↓
          </button>
        </div>
      </div>
    `;
  }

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
   4. Interactive Quote Configurator → WhatsApp (Sites, Lojas, GBP & Sistemas)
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
  const monGroup = document.getElementById('q-monthly-group');
  const extGroup = document.getElementById('q-extras-group');
  const bizName = document.getElementById('biz-name');
  const bizCity = document.getElementById('biz-city');
  const setupLabelEl = document.getElementById('sum-setup-label');
  const setupValEl = document.getElementById('sum-setup');
  const monthlyLabelEl = document.getElementById('sum-monthly-label');
  const monthlyValEl = document.getElementById('sum-monthly');
  const deliveryEl = document.getElementById('sum-delivery');

  const drawControls = () => {
    pkgWrap.innerHTML = QUOTE_FORMATS.map(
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
    const fmt = QUOTE_FORMATS.find((p) => p.id === state.packageId) ?? QUOTE_FORMATS[1];
    const mon = MONTHLY_PLANS.find((m) => m.id === state.monthlyId) ?? MONTHLY_PLANS[1];
    const extrasList = EXTRAS.filter((ex) => state.extras.has(ex.id));
    const extrasTotal = extrasList.reduce((acc, ex) => acc + ex.price, 0);

    const isFixed = fmt.mode === 'fixed';
    const isGbp = fmt.mode === 'gbp';
    const isCustom = fmt.mode === 'custom';

    // Mantém os opcionais de site ativos para pacotes fechados; suaviza visualmente em GBP/Sistema
    monGroup?.classList.toggle('is-dimmed', !isFixed);
    extGroup?.classList.toggle('is-dimmed', !isFixed);

    const lines = ['Olá, equipe da AS Pixel! Quero um orçamento para o meu negócio:'];

    if (isFixed) {
      const minTotal = fmt.priceMin + extrasTotal;
      const maxTotal = fmt.priceMax + extrasTotal;

      setupLabelEl.textContent = 'Criação estimada';
      setupValEl.textContent = `${formatBRL(minTotal)} – ${formatBRL(maxTotal)}`;
      monthlyLabelEl.textContent = 'Mensalidade opcional';
      monthlyValEl.textContent = mon.price > 0 ? mon.priceLabel : 'Sem mensalidade';
      deliveryEl.textContent = fmt.delivery;

      lines.push(`• Projeto: ${fmt.name} (${fmt.priceLabel})`);
      lines.push(`• Plano mensal: ${mon.name} (${mon.priceLabel})`);
      if (extrasList.length) lines.push(`• Adicionais: ${extrasList.map((e) => e.name).join(', ')}`);
      lines.push(`• Estimativa no site: ${formatBRL(minTotal)} a ${formatBRL(maxTotal)}`);
    } else if (isGbp) {
      setupLabelEl.textContent = 'Setup avulso';
      setupValEl.textContent = `${formatBRL(fmt.priceMin)} – ${formatBRL(fmt.priceMax)}`;
      monthlyLabelEl.textContent = 'Gestão mensal Google Maps';
      monthlyValEl.textContent = 'Sob diagnóstico';
      deliveryEl.textContent = fmt.delivery;

      lines.push(`• Projeto: ${fmt.name} (Setup R$ 290 – R$ 390 / Gestão mensal sob diagnóstico)`);
    } else if (isCustom) {
      setupLabelEl.textContent = 'Investimento';
      setupValEl.textContent = 'Sob escopo';
      monthlyLabelEl.textContent = 'Infraestrutura / suporte';
      monthlyValEl.textContent = 'Definido no escopo';
      deliveryEl.textContent = fmt.delivery;

      lines.push(`• Projeto: ${fmt.name} (Sob escopo técnico — React/TypeScript/Supabase)`);
    }

    if (bizName.value.trim()) lines.push(`• Negócio: ${bizName.value.trim()}`);
    if (bizCity.value.trim()) lines.push(`• Cidade: ${bizCity.value.trim()}`);

    document.getElementById('whatsapp-cta').href = buildWhatsappUrl(lines.join('\n'));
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
   5. Barra Sticky Discreta no Mobile (aparece após rolar o hero)
   -------------------------------------------------------------------------- */
function initMobileStickyBar() {
  const bar = document.getElementById('mobile-sticky-bar');
  const hero = document.getElementById('inicio');
  if (!bar || !hero) return;

  const updateBar = () => {
    const heroBottom = hero.getBoundingClientRect().bottom;
    bar.classList.toggle('is-visible', heroBottom < 80);
  };

  updateBar();
  window.addEventListener('scroll', updateBar, { passive: true });
  window.addEventListener('resize', updateBar, { passive: true });
}

/* --------------------------------------------------------------------------
   6. Chrome (Year, Nav, Anchors, Giant Wordmark)
   -------------------------------------------------------------------------- */
function initChrome() {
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
renderHeroMetrics();
renderSegments();
renderValueSection();
initPaybackCalculator();
initShowcase();
renderProcess();
initXrayForm();
renderPricing();
renderFaq();
initConfigurator();
startScroll();
watchReveals();
initMobileStickyBar();
initChrome();
