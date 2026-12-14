(() => {
  const DATA = window.LOJA_DATA;
  const selectedVariant = new Map();
  const cart = new Map(); // key: `${id}|${variant}` -> { product, variant, qty }
  let activeCat = 'todos';
  let activeCheckout = 'pix';
  let couponApplied = false;

  DATA.products.forEach((p) => selectedVariant.set(p.id, p.variants[0]));

  const $ = (id) => document.getElementById(id);
  const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  $('demo-label').textContent = DATA.demoBanner.label;
  $('demo-back').href = DATA.demoBanner.backUrl;
  $('demo-back').textContent = '← ' + DATA.demoBanner.backText;
  $('store-name').textContent = DATA.store.name;

  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('is-show');
    setTimeout(() => t.classList.remove('is-show'), 2400);
  }

  function renderCats() {
    $('cat-chips').innerHTML = DATA.categories
      .map((c) => `<button type="button" class="cat-chip ${c.id === activeCat ? 'is-active' : ''}" data-cat="${c.id}">${c.label}</button>`)
      .join('');
  }

  function renderProducts() {
    const q = $('search-input').value.trim().toLowerCase();
    const sort = $('sort-select').value;

    let list = DATA.products.filter((p) => {
      if (activeCat !== 'todos' && p.cat !== activeCat) return false;
      if (q && !(p.name + ' ' + p.subtitle + ' ' + p.desc).toLowerCase().includes(q)) return false;
      return true;
    });

    if (sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);

    $('product-grid').innerHTML = list
      .map((p) => {
        const chosen = selectedVariant.get(p.id);
        const pixPrice = p.price * (1 - DATA.store.pixDiscountPct / 100);
        return `
          <article class="prod-card">
            <div class="prod-visual" style="background:${p.accentBg};color:${p.accentInk};">
              <span class="prod-badge">${p.badge}</span>
              <span class="prod-monogram">${p.name.split(' ')[0]}</span>
            </div>
            <div class="prod-body">
              <div>
                <h3>${p.name}</h3>
                <p class="prod-sub">${p.subtitle}</p>
              </div>
              <p class="prod-desc">${p.desc}</p>
              <div class="variants" aria-label="Opções de ${p.name}">
                ${p.variants
                  .map((v) => `<button type="button" class="var-btn ${v === chosen ? 'is-active' : ''}" data-var-prod="${p.id}" data-var="${v}">${v}</button>`)
                  .join('')}
              </div>
              <div class="prod-price-row">
                <div>
                  <span class="prod-price">${brl(p.price)}</span>
                  ${p.oldPrice ? `<span class="prod-old">${brl(p.oldPrice)}</span>` : ''}
                  <span class="prod-pix">${brl(pixPrice)} no Pix (-5%)</span>
                </div>
                <button type="button" class="btn btn--dark btn--sm" data-add-prod="${p.id}">+ Carrinho</button>
              </div>
            </div>
          </article>
        `;
      })
      .join('') || '<p>Nenhum produto encontrado para essa busca.</p>';
  }

  function calcTotals() {
    let itemsCount = 0;
    let subtotal = 0;
    cart.forEach(({ product, qty }) => {
      itemsCount += qty;
      subtotal += product.price * qty;
    });

    const shipMode = document.querySelector('input[name="shipping"]:checked')?.value || 'pickup';
    const freeShip = subtotal >= DATA.store.freeShippingMin;
    let shipCost = 0;
    if (shipMode === 'local') shipCost = freeShip ? 0 : 12;
    if (shipMode === 'correios') shipCost = freeShip ? 0 : 19.9;

    const couponDisc = couponApplied ? subtotal * (DATA.store.couponPct / 100) : 0;
    const afterCoupon = Math.max(0, subtotal - couponDisc);
    const pixDisc = activeCheckout === 'pix' ? afterCoupon * (DATA.store.pixDiscountPct / 100) : 0;
    const totalDisc = couponDisc + pixDisc;
    const finalTotal = Math.max(0, subtotal - totalDisc + shipCost);

    return { itemsCount, subtotal, shipMode, freeShip, shipCost, totalDisc, finalTotal };
  }

  function renderCart() {
    const t = calcTotals();
    $('header-cart-count').textContent = String(t.itemsCount);

    const hasItems = t.itemsCount > 0;
    $('cart-extras').hidden = !hasItems;
    $('drawer-foot').hidden = !hasItems;

    if (!hasItems) {
      $('free-ship-bar').innerHTML = `Adicione produtos acima de <strong>${brl(DATA.store.freeShippingMin)}</strong> para ganhar <strong>frete grátis</strong>.`;
      $('cart-items').innerHTML = '<li style="color:var(--muted);font-size:0.9rem;">Seu carrinho está vazio. Clique em <strong>+ Carrinho</strong> em qualquer produto para testar!</li>';
      return;
    }

    if (t.freeShip) {
      $('free-ship-bar').innerHTML = '✓ <strong>Frete grátis liberado</strong> para este pedido!';
    } else {
      const missing = DATA.store.freeShippingMin - t.subtotal;
      $('free-ship-bar').innerHTML = `Faltam <strong>${brl(missing)}</strong> para ganhar <strong>frete grátis</strong> (ou retire grátis na loja).`;
    }

    $('ship-local-price').textContent = t.freeShip ? 'Grátis' : 'R$ 12,00';
    $('ship-corr-price').textContent = t.freeShip ? 'Grátis' : 'R$ 19,90';

    $('cart-items').innerHTML = [...cart.entries()]
      .map(
        ([key, { product, variant, qty }]) => `
        <li class="cart-item">
          <div>
            <strong>${product.name}</strong>
            <small>Opção: ${variant} · ${brl(product.price)} un.</small>
          </div>
          <div class="cart-qty">
            <button type="button" data-dec="${key}">−</button>
            <span>${qty}</span>
            <button type="button" data-inc="${key}">+</button>
          </div>
        </li>
      `,
      )
      .join('');

    $('tot-sub').textContent = brl(t.subtotal);
    $('tot-disc-row').hidden = t.totalDisc <= 0;
    $('tot-disc').textContent = '-' + brl(t.totalDisc);
    $('tot-ship').textContent = t.shipCost === 0 ? 'Grátis' : brl(t.shipCost);
    $('tot-final').textContent = brl(t.finalTotal);

    const panel = $('ck-panel');
    const finishBtn = $('btn-finish-order');
    if (activeCheckout === 'pix') {
      panel.innerHTML = `<strong>Checkout Pix Instantâneo (-5% aplicado):</strong><br/>Na loja real, gera QR Code e código Copia-e-Cola com baixa automática (Mercado Pago, Asaas ou Efí).`;
      finishBtn.textContent = `Gerar Pix de ${brl(t.finalTotal)} (simulação)`;
    } else if (activeCheckout === 'card') {
      const parc = brl(t.finalTotal / 3);
      panel.innerHTML = `<strong>Checkout Cartão (Mercado Pago / Stripe / Asaas / Yampi):</strong><br/>Até <strong>3x de ${parc} sem juros</strong> com antifraude e confirmação instantânea.`;
      finishBtn.textContent = `Pagar em até 3x de ${parc} (simulação)`;
    } else {
      panel.innerHTML = `<strong>Checkout direto no WhatsApp:</strong><br/>Envia o carrinho montado (produtos, tamanhos, cupom e frete) pronto para fechar no atendimento.`;
      finishBtn.textContent = `Enviar pedido (${brl(t.finalTotal)}) no WhatsApp ↗`;
    }
  }

  function addToCart(productId) {
    const product = DATA.products.find((p) => p.id === productId);
    if (!product) return;
    const variant = selectedVariant.get(productId);
    const key = `${productId}|${variant}`;
    const existing = cart.get(key);
    if (existing) existing.qty += 1;
    else cart.set(key, { product, variant, qty: 1 });
    renderCart();
    showToast(`${product.name} (${variant}) adicionado ao carrinho!`);
  }

  // Events
  $('cat-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    activeCat = btn.dataset.cat;
    renderCats();
    renderProducts();
  });

  $('search-input').addEventListener('input', renderProducts);
  $('sort-select').addEventListener('change', renderProducts);

  $('product-grid').addEventListener('click', (e) => {
    const vBtn = e.target.closest('[data-var-prod]');
    if (vBtn) {
      selectedVariant.set(vBtn.dataset.varProd, vBtn.dataset.var);
      renderProducts();
      return;
    }
    const addBtn = e.target.closest('[data-add-prod]');
    if (addBtn) addToCart(addBtn.dataset.addProd);
  });

  $('btn-open-cart').addEventListener('click', () => { renderCart(); $('cart-backdrop').hidden = false; });
  $('btn-close-cart').addEventListener('click', () => { $('cart-backdrop').hidden = true; });
  $('cart-backdrop').addEventListener('click', (e) => { if (e.target === $('cart-backdrop')) $('cart-backdrop').hidden = true; });

  $('btn-demo-quick').addEventListener('click', () => {
    if (cart.size === 0) {
      addToCart('p1');
      addToCart('p5');
    }
    renderCart();
    $('cart-backdrop').hidden = false;
  });

  $('cart-items').addEventListener('click', (e) => {
    const inc = e.target.closest('[data-inc]');
    const dec = e.target.closest('[data-dec]');
    if (inc) {
      const item = cart.get(inc.dataset.inc);
      if (item) item.qty += 1;
      renderCart();
    } else if (dec) {
      const key = dec.dataset.dec;
      const item = cart.get(key);
      if (item) {
        item.qty -= 1;
        if (item.qty <= 0) cart.delete(key);
      }
      renderCart();
    }
  });

  $('btn-apply-coupon').addEventListener('click', () => {
    const code = $('coupon-input').value.trim().toUpperCase();
    if (code === DATA.store.couponCode) {
      couponApplied = true;
      $('coupon-msg').textContent = `✓ Cupom ${code} aplicado (${DATA.store.couponPct}% OFF)!`;
      renderCart();
    } else {
      couponApplied = false;
      $('coupon-msg').textContent = `Cupom inválido. Use ${DATA.store.couponCode} para testar 10% OFF.`;
      renderCart();
    }
  });

  document.querySelectorAll('input[name="shipping"]').forEach((r) => r.addEventListener('change', renderCart));

  document.querySelectorAll('.ck-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCheckout = btn.dataset.ck;
      document.querySelectorAll('.ck-tab').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderCart();
    });
  });

  $('btn-finish-order').addEventListener('click', () => {
    const t = calcTotals();
    if (activeCheckout === 'whatsapp') {
      const lines = [
        `Olá *${DATA.store.name}*! Quero finalizar este pedido do site:`,
        '',
        ...[...cart.values()].map(({ product, variant, qty }) => `• ${qty}x ${product.name} (${variant}) — ${brl(product.price * qty)}`),
        '',
        `*Entrega:* ${t.shipMode === 'pickup' ? 'Retirada na loja' : t.shipMode === 'local' ? 'Motoboy local' : 'Correios'}`,
        `*Total:* ${brl(t.finalTotal)}`,
      ];
      window.open(`https://wa.me/${DATA.store.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
      return;
    }
    showToast(`✓ Simulação concluída (${activeCheckout === 'pix' ? 'Pix' : 'Cartão'} · ${brl(t.finalTotal)})! Assim funciona na sua loja.`);
  });

  renderCats();
  renderProducts();
  renderCart();
})();
