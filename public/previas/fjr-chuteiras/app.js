(() => {
  const DATA = window.FJR_DATA;
  const selectedSize = new Map();
  const bag = new Map(); // key: `${id}|${size}|${bootId}` -> { product, size, bootId, qty }

  let activePitch = 'todos';
  let activeCampoSub = 'todos';
  let activeBrand = 'Todas';
  let activeSizeFilter = 'Todos';
  let activeCheckout = 'whatsapp';
  let couponApplied = false;

  // Estado do Boot Finder (3 passos + tela de resultados)
  let finderStep = 1;
  let finderState = {
    pitch: null,
    campoSub: 'todos',
    style: null,
    size: null,
  };

  // Estado do Modal PDP
  let activePdpId = null;

  DATA.products.forEach((p) => {
    const defaultSize = p.sizes.includes('41') ? '41' : p.sizes[Math.min(2, p.sizes.length - 1)];
    selectedSize.set(p.id, defaultSize);
  });

  const $ = (id) => document.getElementById(id);
  const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const parseWeight = (w) => parseInt(String(w).replace(/\D/g, ''), 10) || 999;

  const STYLE_LABELS = {
    velocidade: 'Velocidade Explosiva',
    controle: 'Controle & Precisão',
    toque: 'Toque & Conforto',
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('is-show'), 2500);
  }

  // 1. Marquee Strip de Confiança
  function renderMarquee() {
    const items = DATA.marqueeItems
      .map(
        (txt) => `
        <span class="trust-marquee__item">
          <span>${txt}</span>
          <span class="trust-marquee__dot" aria-hidden="true"></span>
        </span>
      `,
      )
      .join('');
    $('marquee-track').innerHTML = items + items;
  }

  // 2. Boot Finder Interativo (3 Passos)
  function updateFinderProgress() {
    const pitchObj = DATA.finderOptions.pitches.find((p) => p.id === finderState.pitch);
    const subObj = DATA.finderOptions.campoSubtypes.find((s) => s.id === finderState.campoSub);
    const styleObj = DATA.finderOptions.styles.find((s) => s.id === finderState.style);

    let step1Text = 'Escolha a modalidade';
    if (pitchObj) {
      if (finderState.pitch === 'campo' && subObj && subObj.id !== 'todos') {
        step1Text = `Campo · ${subObj.label}`;
      } else {
        step1Text = pitchObj.label;
      }
    }

    $('finder-sum-1').textContent = step1Text;
    $('finder-sum-2').textContent = styleObj ? styleObj.label : 'Perfil em campo';
    $('finder-sum-3').textContent = finderState.size ? `Tam. BR ${finderState.size}` : '38 ao 44';

    document.querySelectorAll('[data-finder-step]').forEach((tab) => {
      const stepNum = Number(tab.dataset.finderStep);
      const isDone =
        (stepNum === 1 && Boolean(finderState.pitch)) ||
        (stepNum === 2 && Boolean(finderState.style)) ||
        (stepNum === 3 && Boolean(finderState.size));
      tab.classList.toggle('is-active', finderStep === stepNum);
      tab.classList.toggle('is-done', isDone);
    });
  }

  function getFinderRecommendations() {
    return DATA.products
      .map((p) => {
        let score = 0;
        const reasons = [];

        if (p.pitch === finderState.pitch) {
          if (finderState.pitch === 'campo' && finderState.campoSub && finderState.campoSub !== 'todos') {
            if (p.campoSubtype === finderState.campoSub) {
              score += 55;
              reasons.push(`Campo · ${p.pitchCode} exato`);
            } else {
              score += 34;
              reasons.push(`Futebol de Campo (${p.pitchCode})`);
            }
          } else {
            score += 55;
            reasons.push(`modalidade ${p.pitchLabel}`);
          }
        }

        if (p.style === finderState.style) {
          score += 30;
          reasons.push(`perfil ${STYLE_LABELS[p.style].toLowerCase()}`);
        }

        if (finderState.size && p.sizes.includes(finderState.size)) {
          score += 15;
          reasons.push(`BR ${finderState.size} disponível`);
        }

        const readyBonus = p.availability === 'pronta' ? 2 : 0;
        const pct = Math.min(100, score);

        return {
          product: p,
          score: score + readyBonus,
          pct,
          reasonText:
            reasons.length > 0
              ? `Combina: ${reasons.join(' · ')}.`
              : `Alternativa de alta performance (${p.pitchLabel}).`,
        };
      })
      .sort((a, b) => b.score - a.score || a.product.price - b.product.price)
      .slice(0, 3);
  }

  function renderFinder() {
    updateFinderProgress();
    const stage = $('finder-stage');

    if (finderStep === 1) {
      const showCampoSubs = finderState.pitch === 'campo';
      stage.innerHTML = `
        <div class="finder-stage__head">
          <h3>Passo 1 de 3 — Em qual modalidade você joga?</h3>
        </div>
        <div class="finder-options-grid">
          ${DATA.finderOptions.pitches
            .map(
              (opt) => `
              <button type="button" class="finder-opt ${finderState.pitch === opt.id ? 'is-selected' : ''}" data-pick-pitch="${opt.id}">
                <span class="finder-opt__code">${opt.code}</span>
                <strong>${opt.label}</strong>
                <span>${opt.desc}</span>
              </button>
            `,
            )
            .join('')}
        </div>
        ${
          showCampoSubs
            ? `
          <div class="finder-subbox">
            <span class="finder-subbox__label">Futebol de Campo — Escolha o tipo de trava ou linha para avançar:</span>
            <div class="finder-options-grid finder-options-grid--4">
              ${DATA.finderOptions.campoSubtypes
                .map(
                  (sub) => `
                  <button type="button" class="finder-opt ${finderState.campoSub === sub.id ? 'is-selected' : ''}" data-pick-campo-sub="${sub.id}">
                    <span class="finder-opt__code">${sub.code}</span>
                    <strong>${sub.label}</strong>
                    <span>${sub.desc}</span>
                  </button>
                `,
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }
      `;
      return;
    }

    if (finderStep === 2) {
      stage.innerHTML = `
        <div class="finder-stage__head">
          <h3>Passo 2 de 3 — Qual seu estilo dentro das 4 linhas?</h3>
          <button type="button" class="btn btn--glass btn--sm" data-finder-goto="1">← Voltar</button>
        </div>
        <div class="finder-options-grid">
          ${DATA.finderOptions.styles
            .map(
              (opt) => `
              <button type="button" class="finder-opt ${finderState.style === opt.id ? 'is-selected' : ''}" data-pick-style="${opt.id}">
                <span class="finder-opt__code">${opt.tag}</span>
                <strong>${opt.label}</strong>
                <span>${opt.desc}</span>
              </button>
            `,
            )
            .join('')}
        </div>
      `;
      return;
    }

    if (finderStep === 3) {
      stage.innerHTML = `
        <div class="finder-stage__head">
          <h3>Passo 3 de 3 — Qual sua numeração BR?</h3>
          <div class="finder-results-actions">
            <button type="button" class="btn btn--outline btn--sm" data-open-guide>Conferir medida (cm)</button>
            <button type="button" class="btn btn--glass btn--sm" data-finder-goto="2">← Voltar</button>
          </div>
        </div>
        <div class="finder-sizes-grid">
          ${DATA.allSizes
            .map((sz) => {
              const row = DATA.sizeGuide.find((g) => g.br === sz);
              return `
                <button type="button" class="finder-size-btn ${finderState.size === sz ? 'is-selected' : ''}" data-pick-size="${sz}">
                  <strong>${sz}</strong>
                  <span>${row ? row.cm : ''}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      `;
      return;
    }

    // Passo 4: Resultados Recomendados
    const recs = getFinderRecommendations();
    const pitchBase = DATA.finderOptions.pitches.find((p) => p.id === finderState.pitch)?.label || 'Sua Modalidade';
    const subObj = DATA.finderOptions.campoSubtypes.find((s) => s.id === finderState.campoSub);
    const pitchLabel =
      finderState.pitch === 'campo' && subObj && subObj.id !== 'todos'
        ? `${pitchBase} (${subObj.label})`
        : pitchBase;
    const styleLabel = DATA.finderOptions.styles.find((s) => s.id === finderState.style)?.label || 'Seu Estilo';

    stage.innerHTML = `
      <div class="finder-results-head">
        <div>
          <h3>Top 3 chuteiras para seu jogo</h3>
          <p>Perfil montado: <strong>${pitchLabel}</strong> · <strong>${styleLabel}</strong> · <strong>BR ${finderState.size}</strong></p>
        </div>
        <div class="finder-results-actions">
          <button type="button" class="btn btn--volt btn--sm" id="btn-apply-finder">Aplicar no catálogo ↓</button>
          <button type="button" class="btn btn--glass btn--sm" id="btn-reset-finder">Refazer Boot Finder</button>
        </div>
      </div>

      <div class="finder-rec-grid">
        ${recs
          .map(({ product: p, pct, reasonText }, idx) => {
            const matchText = pct >= 95 ? `${pct}% MATCH IDEAL` : `${pct}% COMPATÍVEL`;
            const targetSize = p.sizes.includes(finderState.size) ? finderState.size : p.sizes[0];
            return `
              <article class="finder-rec-card">
                <div class="finder-rec-media">
                  <img src="${p.image}" alt="${p.brand} ${p.name}" width="640" height="400" loading="lazy" decoding="async" />
                  <span class="finder-match-badge">${idx === 0 ? '★ ' : ''}${matchText}</span>
                </div>
                <div class="finder-rec-body">
                  <div class="finder-rec-meta">
                    <span>${p.brand} · ${p.tier}</span>
                    <span>${p.pitchCode} · ${p.weight}</span>
                  </div>
                  <h4>${p.name}</h4>
                  <p class="finder-rec-reason">${reasonText}</p>
                  <div class="finder-rec-foot">
                    <div>
                      <span class="price-main" style="font-size:1.22rem;">${brl(p.price)}</span>
                      <span class="price-pix" style="display:block;font-size:0.7rem;">${brl(p.price * (1 - DATA.brand.pixDiscountPct / 100))} no Pix</span>
                    </div>
                    <div class="finder-rec-btns">
                      <button type="button" class="btn btn--glass btn--sm" data-open-pdp="${p.id}">Detalhes</button>
                      <button type="button" class="btn btn--volt btn--sm" data-finder-add="${p.id}" data-finder-size="${targetSize}">+ BR ${targetSize}</button>
                    </div>
                  </div>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;
  }

  // 3. Cards de Modalidade + Sub-barra de Futebol de Campo
  function renderPitches() {
    $('pitch-grid').innerHTML = DATA.pitches
      .map((p) => {
        const qty = p.id === 'todos' ? DATA.products.length : DATA.products.filter((prod) => prod.pitch === p.id).length;
        return `
          <button type="button" class="pitch-card ${p.id === activePitch ? 'is-active' : ''}" data-pitch="${p.id}">
            <div class="pitch-card__top">
              <span class="pitch-card__code">${p.code}</span>
              <span class="pitch-card__qty">${qty}</span>
            </div>
            <strong>${p.label}</strong>
            <span>${p.desc}</span>
          </button>
        `;
      })
      .join('');
    renderCampoSubfilters();
  }

  function renderCampoSubfilters() {
    const bar = $('campo-subbar');
    if (activePitch !== 'campo') {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    const campoProducts = DATA.products.filter((p) => p.pitch === 'campo');
    $('campo-sub-chips').innerHTML = DATA.campoSubtypes
      .map((sub) => {
        const count =
          sub.id === 'todos'
            ? campoProducts.length
            : campoProducts.filter((p) => p.campoSubtype === sub.id).length;
        return `
          <button type="button" class="campo-sub-chip ${sub.id === activeCampoSub ? 'is-active' : ''}" data-campo-sub="${sub.id}">
            ${sub.label} <span>(${count})</span>
          </button>
        `;
      })
      .join('');
  }

  // 4. Chips de Marca e Numeração BR
  function renderBrands() {
    $('brand-chips').innerHTML = DATA.brands
      .map(
        (b) => `
        <button type="button" class="brand-chip ${b === activeBrand ? 'is-active' : ''}" data-brand="${b}">
          ${b}
        </button>
      `,
      )
      .join('');
  }

  function renderSizeFilterChips() {
    const options = ['Todos', ...DATA.allSizes];
    $('size-filter-chips').innerHTML = options
      .map(
        (sz) => `
        <button type="button" class="size-filter-chip ${sz === activeSizeFilter ? 'is-active' : ''}" data-filter-size="${sz}">
          ${sz}
        </button>
      `,
      )
      .join('');
  }

  function hasActiveFilters() {
    return (
      activePitch !== 'todos' ||
      activeCampoSub !== 'todos' ||
      activeBrand !== 'Todas' ||
      activeSizeFilter !== 'Todos' ||
      $('only-ready').checked ||
      $('search-input').value.trim().length > 0 ||
      $('sort-select').value !== 'featured'
    );
  }

  function clearAllFilters() {
    activePitch = 'todos';
    activeCampoSub = 'todos';
    activeBrand = 'Todas';
    activeSizeFilter = 'Todos';
    $('only-ready').checked = false;
    $('search-input').value = '';
    $('sort-select').value = 'featured';
    renderPitches();
    renderBrands();
    renderSizeFilterChips();
    renderProducts();
  }

  // 5. Renderização do Catálogo (18 modelos)
  function renderProducts() {
    const q = $('search-input').value.trim().toLowerCase();
    const onlyReady = $('only-ready').checked;
    const sort = $('sort-select').value;

    let list = DATA.products.filter((p) => {
      if (activePitch !== 'todos' && p.pitch !== activePitch) return false;
      if (activePitch === 'campo' && activeCampoSub !== 'todos' && p.campoSubtype !== activeCampoSub) return false;
      if (activeBrand !== 'Todas' && p.brand !== activeBrand) return false;
      if (activeSizeFilter !== 'Todos' && !p.sizes.includes(activeSizeFilter)) return false;
      if (onlyReady && p.availability !== 'pronta') return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.silo} ${p.pitchLabel} ${p.pitchCode} ${p.tier} ${p.style} ${p.upper} ${p.soleplate}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'weight') list = [...list].sort((a, b) => parseWeight(a.weight) - parseWeight(b.weight));

    $('catalog-counter').textContent = `${list.length} ${list.length === 1 ? 'modelo encontrado' : 'modelos disponíveis'}`;
    $('btn-clear-filters').hidden = !hasActiveFilters();

    if (list.length === 0) {
      $('product-grid').innerHTML = `
        <div class="empty-state">
          <p>Nenhuma chuteira encontrada com essa combinação de filtros.</p>
          <button type="button" class="btn btn--volt btn--sm" data-reset-catalog>Limpar todos os filtros</button>
        </div>
      `;
      return;
    }

    $('product-grid').innerHTML = list
      .map((p) => {
        let chosen = selectedSize.get(p.id);
        if (activeSizeFilter !== 'Todos' && p.sizes.includes(activeSizeFilter)) {
          chosen = activeSizeFilter;
          selectedSize.set(p.id, chosen);
        }
        const pixVal = p.price * (1 - DATA.brand.pixDiscountPct / 100);
        const instVal = p.price / DATA.brand.installments;

        return `
          <article class="prod-card">
            <div class="prod-media" data-open-pdp="${p.id}" role="button" tabindex="0" aria-label="Ver ficha técnica de ${p.brand} ${p.name}">
              <img src="${p.image}" alt="${p.brand} ${p.name} — ${p.pitchLabel}" width="800" height="600" loading="lazy" decoding="async" />
              <div class="prod-tags">
                <div class="prod-tags__left">
                  <span class="tag tag--pitch">${p.pitchCode}</span>
                  <span class="tag tag--tier">${p.tier}</span>
                </div>
                <span class="tag tag--${p.availability}">${p.availabilityLabel}</span>
              </div>
              <span class="prod-media__quick">Ficha + Boot ID</span>
            </div>

            <div class="prod-body">
              <div>
                <div class="prod-meta-top">
                  <span>${p.brand} · ${p.silo}</span>
                  <span class="prod-weight">${p.weight} · ${p.fit}</span>
                </div>
                <button type="button" class="prod-title-btn" data-open-pdp="${p.id}">
                  <h3>${p.name}</h3>
                </button>
              </div>

              <span class="prod-scarcity ${p.availability === 'pronta' ? 'prod-scarcity--ready' : ''}">${p.scarcity}</span>

              <div class="size-picker">
                <div class="size-picker__head">
                  <span>Numeração BR: <strong>${chosen}</strong></span>
                  <button type="button" data-open-guide>Guia em cm</button>
                </div>
                <div class="sizes-row" role="group" aria-label="Tamanhos de ${p.name}">
                  ${p.sizes
                    .map(
                      (s) => `
                      <button type="button" class="size-btn ${s === chosen ? 'is-active' : ''}" data-size-prod="${p.id}" data-size="${s}">
                        ${s}
                      </button>
                    `,
                    )
                    .join('')}
                </div>
              </div>

              <div class="prod-pricing">
                <div class="price-line">
                  <span class="price-main">${brl(p.price)}</span>
                  ${p.oldPrice ? `<span class="price-old">${brl(p.oldPrice)}</span>` : ''}
                </div>
                <div class="price-sub">
                  <span class="price-pix">${brl(pixVal)} no Pix (-5%)</span>
                  <span class="price-inst">${DATA.brand.installments}x ${brl(instVal)} s/ juros</span>
                </div>
              </div>

              <div class="prod-actions">
                <button type="button" class="btn btn--glass btn--sm" data-open-pdp="${p.id}">Ver Detalhes</button>
                <button type="button" class="btn btn--volt btn--sm" data-add-prod="${p.id}">+ Sacola</button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // 6. Guia Visual de Travas e Solados (SVGs Técnicos Inline)
  function getSoleSvg(code) {
    const baseOutline = `<path d="M22,36 C22,16 54,10 92,14 C132,18 164,12 178,24 C190,34 188,58 174,68 C156,80 124,74 92,72 C56,70 22,60 22,36 Z" fill="#11151C" stroke="rgba(255,255,255,0.28)" stroke-width="2" />`;

    if (code === 'FG') {
      return `
        <svg viewBox="0 0 200 88" aria-hidden="true">
          ${baseOutline}
          <polygon points="40,28 48,24 46,34" fill="#C6FF00"/>
          <polygon points="40,56 48,60 46,50" fill="#C6FF00"/>
          <polygon points="62,24 72,22 68,32" fill="#C6FF00"/>
          <polygon points="62,60 72,62 68,52" fill="#C6FF00"/>
          <polygon points="116,24 126,20 124,31" fill="#C6FF00"/>
          <polygon points="116,60 126,64 124,53" fill="#C6FF00"/>
          <polygon points="140,22 152,20 148,30" fill="#C6FF00"/>
          <polygon points="140,62 152,64 148,54" fill="#C6FF00"/>
          <polygon points="164,31 174,34 166,40" fill="#C6FF00"/>
          <polygon points="164,53 174,50 166,44" fill="#C6FF00"/>
          <circle cx="136" cy="42" r="4" fill="#C6FF00"/>
        </svg>
      `;
    }
    if (code === 'AG') {
      const dots = [
        [38, 30], [38, 52], [54, 24], [54, 42], [54, 60],
        [72, 26], [72, 58], [110, 24], [110, 42], [110, 60],
        [128, 22], [128, 36], [128, 50], [128, 63],
        [146, 24], [146, 42], [146, 60], [164, 30], [164, 44], [164, 56],
      ];
      return `
        <svg viewBox="0 0 200 88" aria-hidden="true">
          ${baseOutline}
          ${dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="none" stroke="#C6FF00" stroke-width="2.2"/>`).join('')}
        </svg>
      `;
    }
    if (code === 'SG') {
      return `
        <svg viewBox="0 0 200 88" aria-hidden="true">
          ${baseOutline}
          <circle cx="42" cy="29" r="6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
          <circle cx="42" cy="55" r="6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
          <circle cx="122" cy="24" r="6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
          <circle cx="122" cy="60" r="6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
          <circle cx="162" cy="30" r="6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
          <circle cx="162" cy="54" r="6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
          <polygon points="64,26 71,24 69,33" fill="#C6FF00"/>
          <polygon points="64,58 71,60 69,51" fill="#C6FF00"/>
          <polygon points="142,24 149,22 147,31" fill="#C6FF00"/>
          <polygon points="142,60 149,62 147,53" fill="#C6FF00"/>
          <circle cx="142" cy="42" r="4" fill="#C6FF00"/>
        </svg>
      `;
    }
    if (code === 'TF') {
      let studs = '';
      for (let x = 36; x <= 172; x += 12) {
        for (let y = 26; y <= 60; y += 11) {
          if (x < 46 && (y < 32 || y > 54)) continue;
          if (x > 165 && (y < 32 || y > 54)) continue;
          studs += `<rect x="${x}" y="${y}" width="5" height="5" rx="1.5" fill="#C6FF00" opacity="0.9"/>`;
        }
      }
      return `
        <svg viewBox="0 0 200 88" aria-hidden="true">
          ${baseOutline}
          ${studs}
        </svg>
      `;
    }
    // IC (Indoor Futsal non-marking)
    return `
      <svg viewBox="0 0 200 88" aria-hidden="true">
        ${baseOutline}
        <path d="M40,26 L52,42 L40,58 M58,24 L70,42 L58,60 M76,24 L88,42 L76,60 M112,24 L124,42 L112,60 M130,22 L142,42 L130,62" fill="none" stroke="#C6FF00" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="158" cy="42" r="14" fill="none" stroke="#C6FF00" stroke-width="2.2" stroke-dasharray="5 3"/>
        <circle cx="158" cy="42" r="5" fill="#C6FF00"/>
      </svg>
    `;
  }

  function renderSoleGuide() {
    $('sole-grid').innerHTML = DATA.soleGuide
      .map(
        (s) => `
        <article class="sole-card">
          <div class="sole-card__top">
            <div>
              <span class="sole-modality">${s.modality}</span>
              <span class="sole-code">${s.code}</span>
            </div>
            <span class="sole-name">${s.name}</span>
          </div>
          <div class="sole-diagram">${getSoleSvg(s.code)}</div>
          <p class="sole-detail"><strong>Terreno ideal:</strong> ${s.surface}.</p>
          <p class="sole-detail"><strong>Configuração:</strong> ${s.studs}.</p>
          <p class="sole-avoid">⚠ ${s.avoid}</p>
          <div class="sole-meters">
            <div class="sole-meter">
              <div class="sole-meter__row"><span>TRAÇÃO NO PISO CERTO</span><strong>${s.grip}%</strong></div>
              <div class="sole-bar"><i style="width:${s.grip}%"></i></div>
            </div>
            <div class="sole-meter">
              <div class="sole-meter__row"><span>AMORTECIMENTO / CONFORTO</span><strong>${s.comfort}%</strong></div>
              <div class="sole-bar"><i style="width:${s.comfort}%"></i></div>
            </div>
          </div>
          <button type="button" class="btn btn--glass btn--sm" data-sole-filter="${s.pitchFilter}" data-sole-sub="${s.subFilter || 'todos'}">
            Ver modelos ${s.code} ↓
          </button>
        </article>
      `,
      )
      .join('');
  }

  // 7. Modal Quick-View / Ficha Técnica PDP + Boot ID
  function openPdp(prodId) {
    const p = DATA.products.find((item) => item.id === prodId);
    if (!p) return;
    activePdpId = prodId;

    const chosen = selectedSize.get(p.id) || p.sizes[0];
    const pixVal = p.price * (1 - DATA.brand.pixDiscountPct / 100);
    const instVal = p.price / DATA.brand.installments;

    $('pdp-brand-silo').textContent = `${p.brand} · ${p.silo} · ${p.tier}`;
    $('pdp-title').textContent = p.name;

    $('pdp-body').innerHTML = `
      <div class="pdp-media-col">
        <div class="pdp-photo">
          <img src="${p.image}" alt="${p.brand} ${p.name}" width="800" height="600" />
          <div class="prod-tags">
            <div class="prod-tags__left">
              <span class="tag tag--pitch">${p.pitchCode}</span>
              <span class="tag tag--tier">${p.tier}</span>
            </div>
            <span class="tag tag--${p.availability}">${p.availabilityLabel}</span>
          </div>
        </div>

        <div class="pdp-alert">
          <strong>⚠ Alerta Técnico de Solado (${p.pitchCode})</strong>
          <p>${p.soleAlert}</p>
        </div>
      </div>

      <div class="pdp-info-col">
        <div class="pdp-specs-grid">
          <div class="spec-chip">
            <span>Piso / Solado</span>
            <strong>${p.pitchLabel}</strong>
          </div>
          <div class="spec-chip">
            <span>Peso Aproximado</span>
            <strong>${p.weight}</strong>
          </div>
          <div class="spec-chip">
            <span>Caimento / Forma</span>
            <strong>${p.fit}</strong>
          </div>
          <div class="spec-chip">
            <span>Perfil de Jogo</span>
            <strong>${STYLE_LABELS[p.style]}</strong>
          </div>
          <div class="spec-chip spec-chip--full">
            <span>Cabedal</span>
            <strong>${p.upper}</strong>
          </div>
          <div class="spec-chip spec-chip--full">
            <span>Placa &amp; Travas</span>
            <strong>${p.soleplate}</strong>
          </div>
        </div>

        <div class="size-picker">
          <div class="size-picker__head">
            <span>Escolha sua numeração BR: <strong id="pdp-chosen-size">${chosen}</strong></span>
            <button type="button" data-open-guide>Guia de Tamanhos em cm</button>
          </div>
          <div class="sizes-row" id="pdp-sizes-row">
            ${p.sizes
              .map(
                (s) => `
                <button type="button" class="size-btn ${s === chosen ? 'is-active' : ''}" data-pdp-size="${s}">
                  ${s}
                </button>
              `,
              )
              .join('')}
          </div>
        </div>

        <div class="boot-id-box">
          <div class="boot-id-head">
            <strong>Personalização Boot ID (Opcional)</strong>
            <span>Nome + Número na lateral</span>
          </div>
          <div class="boot-id-inputs">
            <input type="text" id="boot-id-name" maxlength="10" placeholder="SEU NOME (ex: SILVA)" aria-label="Nome para personalização Boot ID" />
            <input type="text" id="boot-id-num" maxlength="2" inputmode="numeric" placeholder="Nº (10)" aria-label="Número para personalização Boot ID" />
          </div>
          <div class="boot-id-preview">
            <span>Preview da gravação:</span>
            <span class="boot-id-stamp" id="boot-id-stamp">SEM PERSONALIZAÇÃO</span>
          </div>
        </div>

        <div class="pdp-buy-bar">
          <div>
            <div class="price-line">
              <span class="price-main">${brl(p.price)}</span>
              ${p.oldPrice ? `<span class="price-old">${brl(p.oldPrice)}</span>` : ''}
            </div>
            <div class="price-sub" style="margin-top:0.25rem;gap:0.75rem;">
              <span class="price-pix">${brl(pixVal)} no Pix (-5%)</span>
              <span class="price-inst">${DATA.brand.installments}x ${brl(instVal)} s/ juros</span>
            </div>
          </div>
          <button type="button" class="btn btn--volt" id="btn-pdp-add">+ Adicionar à Sacola</button>
        </div>
      </div>
    `;

    $('pdp-backdrop').hidden = false;
  }

  function closePdp() {
    $('pdp-backdrop').hidden = true;
    activePdpId = null;
  }

  function updateBootIdPreview() {
    const nameEl = $('boot-id-name');
    const numEl = $('boot-id-num');
    const stampEl = $('boot-id-stamp');
    if (!nameEl || !numEl || !stampEl) return;

    const cleanName = nameEl.value.replace(/[^a-zA-ZÀ-ÿ0-9\s]/g, '').trim().toUpperCase().slice(0, 10);
    const cleanNum = numEl.value.replace(/\D/g, '').slice(0, 2);
    numEl.value = cleanNum;

    if (!cleanName && !cleanNum) {
      stampEl.textContent = 'SEM PERSONALIZAÇÃO';
    } else if (cleanName && cleanNum) {
      stampEl.textContent = `${cleanName} · #${cleanNum}`;
    } else if (cleanName) {
      stampEl.textContent = cleanName;
    } else {
      stampEl.textContent = `#${cleanNum}`;
    }
  }

  function getCurrentBootId() {
    const nameEl = $('boot-id-name');
    const numEl = $('boot-id-num');
    if (!nameEl || !numEl) return '';
    const cleanName = nameEl.value.replace(/[^a-zA-ZÀ-ÿ0-9\s]/g, '').trim().toUpperCase().slice(0, 10);
    const cleanNum = numEl.value.replace(/\D/g, '').slice(0, 2);
    if (!cleanName && !cleanNum) return '';
    if (cleanName && cleanNum) return `${cleanName} #${cleanNum}`;
    return cleanName || `#${cleanNum}`;
  }

  // 8. Adicionar na sacola (com ou sem Boot ID)
  function addToBag(prodId, sizeOverride = null, bootId = '') {
    const prod = DATA.products.find((p) => p.id === prodId);
    if (!prod) return;
    const size = sizeOverride || selectedSize.get(prod.id) || prod.sizes[0];
    const normalizedBootId = bootId.trim();
    const key = `${prod.id}|${size}|${normalizedBootId}`;
    const existing = bag.get(key);
    bag.set(key, {
      product: prod,
      size,
      bootId: normalizedBootId,
      qty: existing ? existing.qty + 1 : 1,
    });
    renderBag();
    const idLabel = normalizedBootId ? ` · Boot ID: ${normalizedBootId}` : '';
    showToast(`${prod.brand} ${prod.name} (BR ${size}${idLabel}) na sacola!`);
  }

  // 9. Reviews & Tabela de Tamanhos
  function renderReviews() {
    $('reviews-grid').innerHTML = DATA.testimonials
      .map(
        (t) => `
        <article class="rev-card">
          <div class="rev-stars" aria-label="5 estrelas">★★★★★</div>
          <p>"${t.text}"</p>
          <strong>${t.author}</strong>
          <span>${t.model}</span>
        </article>
      `,
      )
      .join('');
  }

  function renderSizeGuide() {
    $('size-guide-body').innerHTML = DATA.sizeGuide
      .map(
        (row) => `
        <tr>
          <td><strong>BR ${row.br}</strong></td>
          <td>${row.cm}</td>
          <td>EUR ${row.eu}</td>
          <td>US ${row.us}</td>
        </tr>
      `,
      )
      .join('');
  }

  // 10. Sacola & Checkouts
  function calcTotals() {
    let count = 0;
    let subtotal = 0;
    bag.forEach(({ product, qty }) => {
      count += qty;
      subtotal += product.price * qty;
    });

    const delMode = document.querySelector('input[name="delivery"]:checked')?.value || 'local';
    const freeShip = subtotal >= DATA.brand.freeShippingMin;
    const shipCost = delMode === 'correios' ? (freeShip ? 0 : 24.9) : 0;

    const couponDisc = couponApplied ? subtotal * (DATA.brand.couponPct / 100) : 0;
    const afterCoupon = Math.max(0, subtotal - couponDisc);
    const pixDisc = activeCheckout === 'pix' ? afterCoupon * (DATA.brand.pixDiscountPct / 100) : 0;
    const totalDisc = couponDisc + pixDisc;
    const finalTotal = Math.max(0, subtotal - totalDisc + shipCost);

    return { count, subtotal, shipCost, freeShip, delMode, totalDisc, finalTotal };
  }

  function buildWhatsAppUrl(t) {
    const lines = ['Fala, FJr Chuteiras! Montei meu pedido no catálogo oficial:'];
    bag.forEach(({ product, size, bootId, qty }) => {
      const bootIdNote = bootId ? ` · Boot ID: ${bootId}` : '';
      lines.push(
        `• ${qty}x ${product.brand} ${product.name} (${product.pitchLabel}) — Tam. BR ${size}${bootIdNote} [${product.availabilityLabel}]`,
      );
    });
    if (couponApplied) lines.push(`• Cupom aplicado: ${DATA.brand.couponCode} (-10%)`);
    lines.push(`• Entrega: ${t.delMode === 'local' ? 'Nova Venécia - ES (Entrega/Retirada)' : 'Envio Correios / Rastreio'}`);
    lines.push(`• Total estimado: ${brl(t.finalTotal)}`);
    lines.push('Pode confirmar a disponibilidade e forma de pagamento?');
    return `https://wa.me/${DATA.brand.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function renderBag() {
    const t = calcTotals();
    $('bag-count').textContent = String(t.count);
    $('floating-bar').hidden = t.count === 0;
    $('float-count').textContent = `${t.count} ${t.count === 1 ? 'chuteira' : 'chuteiras'} na sacola`;
    $('float-total').textContent = brl(t.finalTotal);

    $('bag-controls').hidden = t.count === 0;
    $('drawer-foot').hidden = t.count === 0;

    if (t.count === 0) {
      $('ship-progress').innerHTML = 'Adicione uma chuteira no catálogo para simular o pedido no WhatsApp, Pix (-5%) ou Cartão (6x).';
      $('bag-list').innerHTML = '';
      return;
    }

    const pctShip = Math.min(100, Math.round((t.subtotal / DATA.brand.freeShippingMin) * 100));
    if (t.freeShip) {
      $('ship-progress').innerHTML = `
        <strong style="color:#C6FF00;">✓ Frete Grátis liberado</strong> para todo o ES e Brasil neste pedido!
        <div class="ship-bar"><i style="width:100%"></i></div>
      `;
    } else {
      const diff = DATA.brand.freeShippingMin - t.subtotal;
      $('ship-progress').innerHTML = `
        Faltam <strong>${brl(diff)}</strong> para liberar frete grátis nos envios (em Nova Venécia a entrega/retirada já é grátis).
        <div class="ship-bar"><i style="width:${pctShip}%"></i></div>
      `;
    }
    $('ship-price-label').textContent = t.freeShip ? 'Grátis' : 'R$ 24,90';

    $('bag-list').innerHTML = [...bag.entries()]
      .map(
        ([key, { product, size, bootId, qty }]) => `
        <li class="bag-item">
          <img src="${product.image}" alt="${product.name}" width="64" height="50" />
          <div>
            <strong>${product.brand} ${product.name}</strong>
            <span>${product.pitchCode} · Tam. BR ${size} · ${brl(product.price)}</span>
            ${bootId ? `<em class="bag-boot-id">BOOT ID: ${escapeHtml(bootId)}</em>` : ''}
          </div>
          <div class="qty-ctrl">
            <button type="button" data-qty-key="${escapeHtml(key)}" data-delta="-1" aria-label="Diminuir">−</button>
            <strong>${qty}</strong>
            <button type="button" data-qty-key="${escapeHtml(key)}" data-delta="1" aria-label="Aumentar">+</button>
          </div>
        </li>
      `,
      )
      .join('');

    $('tot-sub').textContent = brl(t.subtotal);
    $('tot-disc-row').hidden = t.totalDisc <= 0;
    $('tot-disc').textContent = `-${brl(t.totalDisc)}`;
    $('tot-ship').textContent = t.shipCost === 0 ? 'Grátis' : brl(t.shipCost);
    $('tot-final').textContent = brl(t.finalTotal);

    const btn = $('btn-checkout-action');
    if (activeCheckout === 'whatsapp') {
      $('ck-info').innerHTML =
        '<strong>Catálogo WhatsApp:</strong> envia o pedido completo (modelos, piso, numeração, Boot ID e entrega) direto para <strong>(27) 99796-0610</strong>.';
      btn.textContent = 'Enviar Pedido no WhatsApp (27) 99796-0610 ↗';
    } else if (activeCheckout === 'pix') {
      $('ck-info').innerHTML =
        '<strong>Simulação Pix (-5%):</strong> QR Code Copia e Cola com aprovação imediata (Asaas / Mercado Pago).';
      btn.textContent = `Gerar Pix com 5% OFF (${brl(t.finalTotal)})`;
    } else {
      const parcela = brl(t.finalTotal / DATA.brand.installments);
      $('ck-info').innerHTML = `<strong>Simulação Cartão:</strong> até <strong>${DATA.brand.installments}x de ${parcela}</strong> sem juros via Mercado Pago, Stripe, Asaas ou Yampi.`;
      btn.textContent = `Simular Checkout Cartão (${brl(t.finalTotal)})`;
    }
  }

  function openBag() { $('bag-backdrop').hidden = false; }
  function closeBag() { $('bag-backdrop').hidden = true; }
  function openGuide() { $('guide-backdrop').hidden = false; }
  function closeGuide() { $('guide-backdrop').hidden = true; }

  // =========================================================================
  // EVENTOS GLOBAIS E DELEGAÇÃO
  // =========================================================================

  // Boot Finder — abas de passo
  document.querySelectorAll('[data-finder-step]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = Number(tab.dataset.finderStep);
      finderStep = target;
      renderFinder();
    });
  });

  // Boot Finder — interações do palco
  $('finder-stage').addEventListener('click', (e) => {
    const pickPitch = e.target.closest('[data-pick-pitch]');
    if (pickPitch) {
      finderState.pitch = pickPitch.dataset.pickPitch;
      if (finderState.pitch === 'campo') {
        finderStep = 1; // mostra as sub-opções de Futebol de Campo (FG/AG, SG, Históricas)
      } else {
        finderState.campoSub = 'todos';
        finderStep = 2;
      }
      renderFinder();
      return;
    }

    const pickCampoSub = e.target.closest('[data-pick-campo-sub]');
    if (pickCampoSub) {
      finderState.campoSub = pickCampoSub.dataset.pickCampoSub;
      finderStep = 2;
      renderFinder();
      return;
    }

    const pickStyle = e.target.closest('[data-pick-style]');
    if (pickStyle) {
      finderState.style = pickStyle.dataset.pickStyle;
      finderStep = 3;
      renderFinder();
      return;
    }

    const pickSize = e.target.closest('[data-pick-size]');
    if (pickSize) {
      finderState.size = pickSize.dataset.pickSize;
      finderStep = 4;
      renderFinder();
      return;
    }

    const gotoBtn = e.target.closest('[data-finder-goto]');
    if (gotoBtn) {
      finderStep = Number(gotoBtn.dataset.finderGoto);
      renderFinder();
      return;
    }

    const guideBtn = e.target.closest('[data-open-guide]');
    if (guideBtn) {
      openGuide();
      return;
    }

    const pdpBtn = e.target.closest('[data-open-pdp]');
    if (pdpBtn) {
      openPdp(pdpBtn.dataset.openPdp);
      return;
    }

    const addBtn = e.target.closest('[data-finder-add]');
    if (addBtn) {
      addToBag(addBtn.dataset.finderAdd, addBtn.dataset.finderSize);
      return;
    }

    if (e.target.closest('#btn-apply-finder')) {
      activePitch = finderState.pitch || 'todos';
      activeCampoSub = activePitch === 'campo' ? finderState.campoSub || 'todos' : 'todos';
      activeSizeFilter = finderState.size || 'Todos';
      activeBrand = 'Todas';
      renderPitches();
      renderBrands();
      renderSizeFilterChips();
      renderProducts();
      document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast('Filtros do Boot Finder aplicados no catálogo!');
      return;
    }

    if (e.target.closest('#btn-reset-finder')) {
      finderState = { pitch: null, campoSub: 'todos', style: null, size: null };
      finderStep = 1;
      renderFinder();
    }
  });

  // Spotlight do Hero -> abre PDP
  document.addEventListener('click', (e) => {
    const spotPdp = e.target.closest('.hero-spotlight [data-open-pdp]');
    if (spotPdp) {
      openPdp(spotPdp.dataset.openPdp);
    }
  });

  // Cards de Modalidade (Todas · Futebol de Campo · Society · Futsal)
  $('pitch-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pitch]');
    if (!btn) return;
    activePitch = btn.dataset.pitch;
    if (activePitch !== 'campo') activeCampoSub = 'todos';
    renderPitches();
    renderProducts();
    document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Sub-filtros de Futebol de Campo (Todas de Campo · Trava Fixa FG/AG · Travas Mistas SG · Históricas)
  $('campo-sub-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-campo-sub]');
    if (!btn) return;
    activeCampoSub = btn.dataset.campoSub;
    renderCampoSubfilters();
    renderProducts();
  });

  // Chips de Marca
  $('brand-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-brand]');
    if (!btn) return;
    activeBrand = btn.dataset.brand;
    renderBrands();
    renderProducts();
  });

  // Chips de Numeração BR
  $('size-filter-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter-size]');
    if (!btn) return;
    activeSizeFilter = btn.dataset.filterSize;
    renderSizeFilterChips();
    renderProducts();
  });

  $('search-input').addEventListener('input', renderProducts);
  $('only-ready').addEventListener('change', renderProducts);
  $('sort-select').addEventListener('change', renderProducts);
  $('btn-clear-filters').addEventListener('click', clearAllFilters);

  // Guia Visual de Travas -> filtra catálogo (incluindo subtipo de Campo!)
  $('sole-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sole-filter]');
    if (!btn) return;
    activePitch = btn.dataset.soleFilter;
    activeCampoSub = activePitch === 'campo' ? btn.dataset.soleSub || 'todos' : 'todos';
    renderPitches();
    renderProducts();
    document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast('Catálogo filtrado pelo solado escolhido!');
  });

  // Grid de Produtos
  $('product-grid').addEventListener('click', (e) => {
    if (e.target.closest('[data-reset-catalog]')) {
      clearAllFilters();
      return;
    }

    if (e.target.closest('[data-open-guide]')) {
      openGuide();
      return;
    }

    const sizeBtn = e.target.closest('[data-size-prod]');
    if (sizeBtn) {
      selectedSize.set(sizeBtn.dataset.sizeProd, sizeBtn.dataset.size);
      renderProducts();
      return;
    }

    const addBtn = e.target.closest('[data-add-prod]');
    if (addBtn) {
      addToBag(addBtn.dataset.addProd);
      return;
    }

    const pdpTrigger = e.target.closest('[data-open-pdp]');
    if (pdpTrigger) {
      openPdp(pdpTrigger.dataset.openPdp);
    }
  });

  $('product-grid').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const media = e.target.closest('.prod-media[data-open-pdp]');
      if (media) {
        e.preventDefault();
        openPdp(media.dataset.openPdp);
      }
    }
  });

  // Modal PDP (Quick-View + Boot ID)
  $('pdp-body').addEventListener('click', (e) => {
    if (e.target.closest('[data-open-guide]')) {
      openGuide();
      return;
    }

    const szBtn = e.target.closest('[data-pdp-size]');
    if (szBtn && activePdpId) {
      const nextSize = szBtn.dataset.pdpSize;
      selectedSize.set(activePdpId, nextSize);
      $('pdp-chosen-size').textContent = nextSize;
      $('pdp-sizes-row').querySelectorAll('[data-pdp-size]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.pdpSize === nextSize);
      });
      renderProducts();
      return;
    }

    if (e.target.closest('#btn-pdp-add') && activePdpId) {
      const bootId = getCurrentBootId();
      addToBag(activePdpId, selectedSize.get(activePdpId), bootId);
      closePdp();
    }
  });

  $('pdp-body').addEventListener('input', (e) => {
    if (e.target.id === 'boot-id-name' || e.target.id === 'boot-id-num') {
      updateBootIdPreview();
    }
  });

  $('btn-close-pdp').addEventListener('click', closePdp);
  $('pdp-backdrop').addEventListener('click', (e) => {
    if (e.target === $('pdp-backdrop')) closePdp();
  });

  // Sacola Drawer
  $('bag-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qty-key]');
    if (!btn) return;
    const key = btn.dataset.qtyKey;
    const delta = Number(btn.dataset.delta);
    const entry = bag.get(key);
    if (!entry) return;
    const next = entry.qty + delta;
    if (next <= 0) bag.delete(key);
    else bag.set(key, { ...entry, qty: next });
    renderBag();
  });

  $('btn-apply-coupon').addEventListener('click', () => {
    const code = $('coupon-input').value.trim().toUpperCase();
    if (code === DATA.brand.couponCode) {
      couponApplied = true;
      $('coupon-msg').textContent = 'Cupom FJR10 aplicado: 10% OFF na simulação!';
      renderBag();
    } else {
      couponApplied = false;
      $('coupon-msg').textContent = 'Use o cupom teste FJR10 para ver o desconto funcionando.';
      renderBag();
    }
  });

  document.querySelectorAll('input[name="delivery"]').forEach((r) => r.addEventListener('change', renderBag));

  document.querySelectorAll('[data-ck]').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeCheckout = tab.dataset.ck;
      document.querySelectorAll('[data-ck]').forEach((t) => t.classList.toggle('is-active', t === tab));
      renderBag();
    });
  });

  $('btn-checkout-action').addEventListener('click', () => {
    const t = calcTotals();
    if (activeCheckout === 'whatsapp') {
      window.open(buildWhatsAppUrl(t), '_blank', 'noopener,noreferrer');
    } else {
      showToast('Simulação aprovada! No site oficial, este botão abre o checkout real.');
    }
  });

  $('btn-open-bag').addEventListener('click', openBag);
  $('btn-open-bag-float').addEventListener('click', openBag);
  $('btn-close-bag').addEventListener('click', closeBag);
  $('bag-backdrop').addEventListener('click', (e) => {
    if (e.target === $('bag-backdrop')) closeBag();
  });

  $('btn-open-guide-nav').addEventListener('click', openGuide);
  $('btn-close-guide').addEventListener('click', closeGuide);
  $('guide-backdrop').addEventListener('click', (e) => {
    if (e.target === $('guide-backdrop')) closeGuide();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('guide-backdrop').hidden) {
        closeGuide();
      } else if (!$('pdp-backdrop').hidden) {
        closePdp();
      } else if (!$('bag-backdrop').hidden) {
        closeBag();
      }
    }
  });

  // Inicialização
  renderMarquee();
  renderFinder();
  renderPitches();
  renderBrands();
  renderSizeFilterChips();
  renderProducts();
  renderSoleGuide();
  renderReviews();
  renderSizeGuide();
  renderBag();
})();
