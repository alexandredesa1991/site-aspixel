(() => {
  const DATA = window.CATALOGO_DATA;
  const selSize = new Map();
  const selColor = new Map();
  const bag = new Map(); // key: `${id}|${size}|${color}` -> { product, size, color, qty }
  let activeCat = 'todos';

  DATA.products.forEach((p) => {
    selSize.set(p.id, p.sizes[0]);
    selColor.set(p.id, p.colors[0]);
  });

  const $ = (id) => document.getElementById(id);
  const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  $('demo-label').textContent = DATA.demoBanner.label;
  $('demo-back').href = DATA.demoBanner.backUrl;
  $('demo-back').textContent = '← ' + DATA.demoBanner.backText;
  $('store-name').textContent = DATA.store.name.split('·')[0].trim();
  $('store-tagline').textContent = DATA.store.tagline;

  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('is-show');
    setTimeout(() => t.classList.remove('is-show'), 2300);
  }

  function renderCats() {
    $('cat-chips').innerHTML = DATA.categories
      .map((c) => `<button type="button" class="cat-chip ${c.id === activeCat ? 'is-active' : ''}" data-cat="${c.id}">${c.label}</button>`)
      .join('');
  }

  function matchesSizeFilter(p, filter) {
    if (filter === 'all') return true;
    if (filter === 'bebe') return p.cat === 'bebes' || p.sizes.some((s) => /^(RN|P|M|G|GG|1)/i.test(s));
    return p.sizes.some((s) => s === filter);
  }

  function renderProducts() {
    const q = $('search-input').value.trim().toLowerCase();
    const sFilter = $('size-filter').value;

    const list = DATA.products.filter((p) => {
      if (activeCat !== 'todos' && p.cat !== activeCat) return false;
      if (!matchesSizeFilter(p, sFilter)) return false;
      if (q && !(p.name + ' ' + p.fabric + ' ' + p.desc + ' ' + p.ageTag + ' ' + p.sizes.join(' ')).toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    $('product-grid').innerHTML = list
      .map((p) => {
        const chosenSize = selSize.get(p.id);
        const chosenColor = selColor.get(p.id);
        const pixPrice = p.price * (1 - DATA.store.pixDiscountPct / 100);
        return `
          <article class="prod-card">
            <div class="prod-visual" style="background:${p.bg};color:${p.ink};">
              <div class="prod-visual__top">
                <span class="prod-badge">${p.badge}</span>
                <span class="prod-age">${p.ageTag}</span>
              </div>
              <svg class="prod-art" viewBox="0 0 64 64" width="68" height="68" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                <path d="M20 12l6 5h12l6-5 10 8-6 11-6-3v24H22V28l-6 3-6-11 10-8z"/>
              </svg>
            </div>
            <div class="prod-body">
              <h3>${p.name}</h3>
              <p class="prod-fabric">${p.fabric}</p>
              <p class="prod-desc">${p.desc}</p>

              <div>
                <span class="opt-label">Tamanho</span>
                <div class="chips-row">
                  ${p.sizes
                    .map((s) => `<button type="button" class="opt-btn ${s === chosenSize ? 'is-active' : ''}" data-psize="${p.id}" data-val="${s}">${s}</button>`)
                    .join('')}
                </div>
              </div>

              <div>
                <span class="opt-label">Cor</span>
                <div class="chips-row">
                  ${p.colors
                    .map((c) => `<button type="button" class="opt-btn ${c === chosenColor ? 'is-active' : ''}" data-pcolor="${p.id}" data-val="${c}">${c}</button>`)
                    .join('')}
                </div>
              </div>

              <div class="prod-foot">
                <div>
                  <span class="prod-price">${brl(p.price)}</span>
                  <span class="prod-pix">${brl(pixPrice)} no Pix (-5%)</span>
                </div>
                <button type="button" class="btn btn--dark btn--sm" data-add="${p.id}">+ Sacola</button>
              </div>
            </div>
          </article>
        `;
      })
      .join('') || '<p>Nenhuma peça encontrada com esse filtro.</p>';
  }

  function renderBag() {
    let count = 0;
    let subtotal = 0;
    bag.forEach((item) => {
      count += item.qty;
      subtotal += item.product.price * item.qty;
    });

    $('header-bag-count').textContent = String(count);
    $('bag-bar').hidden = count === 0;
    $('bar-count').textContent = `${count} ${count === 1 ? 'peça' : 'peças'} na sacola`;
    $('bar-total').textContent = brl(subtotal);

    $('bag-form').hidden = count === 0;
    $('drawer-foot').hidden = count === 0;

    if (count === 0) {
      $('free-ship-bar').innerHTML = `Entrega grátis na cidade acima de <strong>${brl(DATA.store.freeDeliveryMin)}</strong> (ou retirada grátis na loja).`;
      $('bag-items').innerHTML = '<li style="color:var(--muted);font-size:0.9rem;">Sua sacola está vazia. Escolha tamanho e cor e toque em <strong>+ Sacola</strong>!</li>';
      return;
    }

    const freeShip = subtotal >= DATA.store.freeDeliveryMin;
    if (freeShip) {
      $('free-ship-bar').innerHTML = '✓ <strong>Entrega grátis na cidade liberada!</strong>';
    } else {
      $('free-ship-bar').innerHTML = `Faltam <strong>${brl(DATA.store.freeDeliveryMin - subtotal)}</strong> para entrega grátis (ou retire grátis na loja).`;
    }

    $('bag-items').innerHTML = [...bag.entries()]
      .map(
        ([key, { product, size, color, qty }]) => `
        <li class="bag-item">
          <div>
            <strong>${product.name}</strong>
            <small>Tam: ${size} · Cor: ${color} · ${brl(product.price)} un.</small>
          </div>
          <div class="bag-qty">
            <button type="button" data-dec="${key}">−</button>
            <span>${qty}</span>
            <button type="button" data-inc="${key}">+</button>
          </div>
        </li>
      `,
      )
      .join('');

    const deliv = $('opt-delivery').value;
    const pay = $('opt-payment').value;
    const note = $('opt-note').value.trim();

    let ship = 0;
    let shipLabel = 'Grátis';
    if (deliv === 'motoboy') {
      ship = freeShip ? 0 : DATA.store.deliveryFee;
      shipLabel = ship === 0 ? 'Grátis' : brl(ship);
    } else if (deliv === 'correios') {
      ship = 0;
      shipLabel = 'A combinar (CEP)';
    }

    const isPix = pay.startsWith('Pix');
    const disc = isPix ? subtotal * (DATA.store.pixDiscountPct / 100) : 0;
    const finalTotal = Math.max(0, subtotal - disc + ship);

    $('tot-sub').textContent = brl(subtotal);
    $('tot-disc-row').hidden = disc <= 0;
    $('tot-disc').textContent = '-' + brl(disc);
    $('tot-ship').textContent = shipLabel;
    $('tot-final').textContent = brl(finalTotal);

    const delivTxt = deliv === 'motoboy'
      ? `Motoboy na cidade (${shipLabel})`
      : deliv === 'retirada'
        ? 'Retirar na loja (Grátis)'
        : 'Correios (calcular CEP)';

    const lines = [
      `Olá *${DATA.store.name}*! Montei minha sacola no catálogo do site e gostaria de confirmar o pedido:`,
      '',
      ...[...bag.values()].map(
        ({ product, size, color, qty }) =>
          `• ${qty}x ${product.name} (Tam: ${size} | Cor: ${color}) — ${brl(product.price * qty)}`,
      ),
      '',
      `*Entrega:* ${delivTxt}`,
      `*Pagamento escolhido:* ${pay}`,
      `*Total estimado:* ${brl(finalTotal)}`,
      ...(note ? [`*Nome / Observação:* ${note}`] : []),
    ];

    $('btn-send-whatsapp').href = `https://wa.me/${DATA.store.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function addItem(id) {
    const product = DATA.products.find((p) => p.id === id);
    if (!product) return;
    const size = selSize.get(id);
    const color = selColor.get(id);
    const key = `${id}|${size}|${color}`;
    const existing = bag.get(key);
    if (existing) existing.qty += 1;
    else bag.set(key, { product, size, color, qty: 1 });
    renderBag();
    showToast(`${product.name} (${size}) adicionado na sacola!`);
  }

  $('cat-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    activeCat = btn.dataset.cat;
    renderCats();
    renderProducts();
  });

  $('search-input').addEventListener('input', renderProducts);
  $('size-filter').addEventListener('change', renderProducts);

  $('product-grid').addEventListener('click', (e) => {
    const sb = e.target.closest('[data-psize]');
    if (sb) {
      selSize.set(sb.dataset.psize, sb.dataset.val);
      renderProducts();
      return;
    }
    const cb = e.target.closest('[data-pcolor]');
    if (cb) {
      selColor.set(cb.dataset.pcolor, cb.dataset.val);
      renderProducts();
      return;
    }
    const ab = e.target.closest('[data-add]');
    if (ab) addItem(ab.dataset.add);
  });

  $('btn-open-bag').addEventListener('click', () => { renderBag(); $('bag-backdrop').hidden = false; });
  $('btn-bar-open').addEventListener('click', () => { renderBag(); $('bag-backdrop').hidden = false; });
  $('btn-close-bag').addEventListener('click', () => { $('bag-backdrop').hidden = true; });
  $('bag-backdrop').addEventListener('click', (e) => { if (e.target === $('bag-backdrop')) $('bag-backdrop').hidden = true; });

  $('btn-quick-bag').addEventListener('click', () => {
    if (bag.size === 0) {
      addItem('k1');
      addItem('k2');
    }
    renderBag();
    $('bag-backdrop').hidden = false;
  });

  $('bag-items').addEventListener('click', (e) => {
    const inc = e.target.closest('[data-inc]');
    const dec = e.target.closest('[data-dec]');
    if (inc) {
      const it = bag.get(inc.dataset.inc);
      if (it) it.qty += 1;
      renderBag();
    } else if (dec) {
      const key = dec.dataset.dec;
      const it = bag.get(key);
      if (it) {
        it.qty -= 1;
        if (it.qty <= 0) bag.delete(key);
      }
      renderBag();
    }
  });

  ['opt-delivery', 'opt-payment', 'opt-note'].forEach((id) => $(id).addEventListener('input', renderBag));

  renderCats();
  renderProducts();
  renderBag();
})();
