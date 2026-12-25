(() => {
  const DATA = window.FJR_DATA;
  const selectedSize = new Map();
  const bag = new Map(); // key: `${id}|${size}` -> { product, size, qty }

  let activePitch = 'todos';
  let activeBrand = 'Todas';
  let activeCheckout = 'whatsapp';
  let couponApplied = false;

  DATA.products.forEach((p) => selectedSize.set(p.id, p.sizes[Math.min(2, p.sizes.length - 1)]));

  const $ = (id) => document.getElementById(id);
  const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('is-show'), 2300);
  }

  function renderPitches() {
    $('pitch-grid').innerHTML = DATA.pitches
      .map(
        (p) => `
        <button type="button" class="pitch-card ${p.id === activePitch ? 'is-active' : ''}" data-pitch="${p.id}">
          <span class="pitch-card__code">${p.code}</span>
          <strong>${p.label}</strong>
          <span>${p.desc}</span>
        </button>
      `,
      )
      .join('');
  }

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

  function renderProducts() {
    const q = $('search-input').value.trim().toLowerCase();
    const onlyReady = $('only-ready').checked;
    const sort = $('sort-select').value;

    let list = DATA.products.filter((p) => {
      if (activePitch !== 'todos' && p.pitch !== activePitch) return false;
      if (activeBrand !== 'Todas' && p.brand !== activeBrand) return false;
      if (onlyReady && p.availability !== 'pronta') return false;
      if (q && !(p.name + ' ' + p.brand + ' ' + p.pitchLabel + ' ' + p.specs).toLowerCase().includes(q)) return false;
      return true;
    });

    if (sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);

    $('catalog-counter').textContent = `${list.length} ${list.length === 1 ? 'modelo encontrado' : 'modelos disponíveis'}`;

    $('product-grid').innerHTML =
      list
        .map((p) => {
          const chosen = selectedSize.get(p.id);
          const pixVal = p.price * (1 - DATA.brand.pixDiscountPct / 100);
          return `
            <article class="prod-card">
              <div class="prod-media">
                <img src="${p.image}" alt="${p.brand} ${p.name} — ${p.pitchLabel}" width="800" height="600" loading="lazy" decoding="async" />
                <div class="prod-tags">
                  <span class="tag tag--pitch">${p.pitchLabel}</span>
                  <span class="tag tag--${p.availability}">${p.availabilityLabel}</span>
                </div>
              </div>
              <div class="prod-body">
                <div>
                  <div class="prod-meta-top">
                    <span>${p.brand}</span>
                    <span>${p.badge}</span>
                  </div>
                  <h3>${p.name}</h3>
                </div>
                <p class="prod-specs">${p.specs}</p>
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
                <div class="prod-foot">
                  <div>
                    <span class="price-main">${brl(p.price)}</span>
                    ${p.oldPrice ? `<span class="price-old">${brl(p.oldPrice)}</span>` : ''}
                    <span class="price-pix">${brl(pixVal)} no Pix (-5%)</span>
                  </div>
                  <button type="button" class="btn btn--volt btn--sm" data-add-prod="${p.id}">+ Sacola</button>
                </div>
              </div>
            </article>
          `;
        })
        .join('') ||
      '<p style="color:#9AA3B2;grid-column:1/-1;">Nenhuma chuteira encontrada com esses filtros. Tente limpar a busca ou trocar o piso.</p>';
  }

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
        </tr>
      `,
      )
      .join('');
  }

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
    bag.forEach(({ product, size, qty }) => {
      lines.push(`• ${qty}x ${product.brand} ${product.name} (${product.pitchLabel}) — Tam. BR ${size} [${product.availabilityLabel}]`);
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
      $('ship-progress').innerHTML = 'Adicione uma chuteira no catálogo para simular o pedido no WhatsApp, Pix ou Cartão.';
      $('bag-list').innerHTML = '';
      return;
    }

    if (t.freeShip) {
      $('ship-progress').innerHTML = '<strong style="color:#C6FF00;">✓ Frete Grátis liberado</strong> para todo o ES e Brasil neste pedido!';
    } else {
      const diff = DATA.brand.freeShippingMin - t.subtotal;
      $('ship-progress').innerHTML = `Faltam <strong>${brl(diff)}</strong> para liberar frete grátis nos envios (em Nova Venécia a retirada/entrega já é grátis).`;
    }
    $('ship-price-label').textContent = t.freeShip ? 'Grátis' : 'R$ 24,90';

    $('bag-list').innerHTML = [...bag.entries()]
      .map(
        ([key, { product, size, qty }]) => `
        <li class="bag-item">
          <img src="${product.image}" alt="${product.name}" width="64" height="50" />
          <div>
            <strong>${product.brand} ${product.name}</strong>
            <span>${product.pitchLabel} · Tam. BR ${size} · ${brl(product.price)}</span>
          </div>
          <div class="qty-ctrl">
            <button type="button" data-qty-key="${key}" data-delta="-1" aria-label="Diminuir">−</button>
            <strong>${qty}</strong>
            <button type="button" data-qty-key="${key}" data-delta="1" aria-label="Aumentar">+</button>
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
      $('ck-info').innerHTML = '<strong>Opção Catálogo WhatsApp:</strong> envia o resumo completo com modelo, piso, numeração e entrega direto para <strong>(27) 99796-0610</strong>.';
      btn.textContent = 'Enviar Pedido no WhatsApp (27) 99796-0610 ↗';
    } else if (activeCheckout === 'pix') {
      $('ck-info').innerHTML = '<strong>Simulação Loja Virtual (Pix -5%):</strong> gera QR Code Copia e Cola com aprovação na hora (Asaas / Mercado Pago).';
      btn.textContent = `Gerar Pix com 5% OFF (${brl(t.finalTotal)})`;
    } else {
      const parcela = brl(t.finalTotal / 6);
      $('ck-info').innerHTML = `<strong>Simulação Loja Virtual (Cartão):</strong> até <strong>6x de ${parcela}</strong> sem juros via Mercado Pago, Stripe, Asaas ou Yampi.`;
      btn.textContent = `Simular Checkout Cartão (${brl(t.finalTotal)})`;
    }
  }

  function openBag() { $('bag-backdrop').hidden = false; }
  function closeBag() { $('bag-backdrop').hidden = true; }
  function openGuide() { $('guide-backdrop').hidden = false; }
  function closeGuide() { $('guide-backdrop').hidden = true; }

  // Eventos
  $('pitch-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pitch]');
    if (!btn) return;
    activePitch = btn.dataset.pitch;
    renderPitches();
    renderProducts();
    document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('brand-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-brand]');
    if (!btn) return;
    activeBrand = btn.dataset.brand;
    renderBrands();
    renderProducts();
  });

  $('search-input').addEventListener('input', renderProducts);
  $('only-ready').addEventListener('change', renderProducts);
  $('sort-select').addEventListener('change', renderProducts);

  $('product-grid').addEventListener('click', (e) => {
    const guideBtn = e.target.closest('[data-open-guide]');
    if (guideBtn) { openGuide(); return; }

    const sizeBtn = e.target.closest('[data-size-prod]');
    if (sizeBtn) {
      selectedSize.set(sizeBtn.dataset.sizeProd, sizeBtn.dataset.size);
      renderProducts();
      return;
    }

    const addBtn = e.target.closest('[data-add-prod]');
    if (addBtn) {
      const prod = DATA.products.find((p) => p.id === addBtn.dataset.addProd);
      if (!prod) return;
      const size = selectedSize.get(prod.id);
      const key = `${prod.id}|${size}`;
      const existing = bag.get(key);
      bag.set(key, { product: prod, size, qty: existing ? existing.qty + 1 : 1 });
      renderBag();
      showToast(`${prod.brand} ${prod.name} (BR ${size}) adicionada!`);
    }
  });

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
  $('bag-backdrop').addEventListener('click', (e) => { if (e.target === $('bag-backdrop')) closeBag(); });

  $('btn-open-guide-nav').addEventListener('click', openGuide);
  $('btn-open-guide-hero').addEventListener('click', openGuide);
  $('btn-close-guide').addEventListener('click', closeGuide);
  $('guide-backdrop').addEventListener('click', (e) => { if (e.target === $('guide-backdrop')) closeGuide(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeBag(); closeGuide(); }
  });

  renderPitches();
  renderBrands();
  renderProducts();
  renderReviews();
  renderSizeGuide();
  renderBag();
})();
