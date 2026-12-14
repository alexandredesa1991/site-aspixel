(() => {
  const DATA = window.EXPRESS_DATA;
  const cart = new Map();
  let activeCat = DATA.categories[0].id;

  const $ = (id) => document.getElementById(id);
  const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  // Bind basic business info
  $('demo-label').textContent = DATA.demoBanner.label;
  $('demo-back').href = DATA.demoBanner.backUrl;
  $('demo-back').textContent = '← ' + DATA.demoBanner.backText;
  $('biz-name').textContent = DATA.business.name;
  $('footer-biz').textContent = DATA.business.name;
  $('biz-tagline').textContent = DATA.business.tagline;
  $('biz-rating').textContent = DATA.business.rating + ' ★';
  $('biz-reviews').textContent = DATA.business.reviewCount;
  $('biz-address').textContent = DATA.business.address;
  $('biz-insta').textContent = DATA.business.instagram;
  $('biz-wa-disp').textContent = DATA.business.whatsappDisplay;
  $('btn-maps').href = DATA.business.mapsUrl;
  $('btn-wa-direct').href = `https://wa.me/${DATA.business.whatsapp}?text=${encodeURIComponent(`Olá ${DATA.business.name}! Vim pelo site e gostaria de fazer um pedido.`)}`;

  $('highlights-grid').innerHTML = DATA.highlights
    .map((h) => `<article class="hi-card"><span>${h.num}</span><h3>${h.title}</h3><p>${h.body}</p></article>`)
    .join('');

  $('reviews-grid').innerHTML = DATA.reviews
    .map((r) => `<article class="rev-card"><div class="rev-stars">★★★★★</div><p>"${r.text}"</p><strong>${r.author}</strong></article>`)
    .join('');

  $('hours-list').innerHTML = DATA.business.hours
    .map((h) => `<div class="hours-row"><dt>${h.day}</dt><dd>${h.time}</dd></div>`)
    .join('');

  function renderTabs() {
    $('cat-tabs').innerHTML = DATA.categories
      .map((c) => `<button type="button" class="cat-tab ${c.id === activeCat ? 'is-active' : ''}" data-cat="${c.id}" role="tab" aria-selected="${c.id === activeCat}">${c.label}</button>`)
      .join('');
  }

  function renderMenu() {
    const items = DATA.menu.filter((m) => m.cat === activeCat);
    $('menu-grid').innerHTML = items
      .map((item) => {
        const qty = cart.get(item.id) || 0;
        const action = qty === 0
          ? `<button type="button" class="btn btn--dark btn--sm" data-add="${item.id}">+ Adicionar</button>`
          : `<div class="qty-box">
               <button type="button" class="qty-btn" data-sub="${item.id}" aria-label="Remover">−</button>
               <strong>${qty}</strong>
               <button type="button" class="qty-btn" data-add="${item.id}" aria-label="Adicionar">+</button>
             </div>`;
        return `
          <article class="menu-item">
            <div>
              <div class="menu-item__top">
                <h3>${item.name}</h3>
                ${item.tag ? `<span class="menu-badge">${item.tag}</span>` : ''}
              </div>
              <p>${item.desc}</p>
            </div>
            <div class="menu-item__foot">
              <span class="menu-price">${brl(item.price)}</span>
              ${action}
            </div>
          </article>
        `;
      })
      .join('');
  }

  function updateOrderSummary() {
    let totalItems = 0;
    let subtotal = 0;
    const rows = [];

    cart.forEach((qty, id) => {
      const item = DATA.menu.find((m) => m.id === id);
      if (!item || qty <= 0) return;
      totalItems += qty;
      subtotal += item.price * qty;
      rows.push({ item, qty });
    });

    const bar = $('order-bar');
    bar.hidden = totalItems === 0;
    $('bar-count').textContent = `${totalItems} ${totalItems === 1 ? 'item' : 'itens'} na sacola`;
    $('bar-total').textContent = brl(subtotal);

    const mode = $('opt-mode').value;
    const pay = $('opt-pay').value;
    const note = $('opt-note').value.trim();
    const fee = mode === 'retirada' || subtotal >= DATA.business.freeDeliveryMin ? 0 : DATA.business.deliveryFee;
    const total = subtotal + fee;

    $('cart-list').innerHTML = rows
      .map(
        ({ item, qty }) => `
        <li class="cart-row">
          <span><strong>${qty}x</strong> ${item.name}</span>
          <span>${brl(item.price * qty)}</span>
        </li>
      `,
      )
      .join('');

    $('sum-sub').textContent = brl(subtotal);
    $('sum-fee').textContent = fee === 0 ? 'Grátis' : brl(fee);
    $('sum-total').textContent = brl(total);

    const lines = [
      `Olá *${DATA.business.name}*! Quero fazer o seguinte pedido pelo site:`,
      '',
      ...rows.map(({ item, qty }) => `• ${qty}x ${item.name} — ${brl(item.price * qty)}`),
      '',
      `*Recebimento:* ${mode === 'entrega' ? 'Entrega em casa' : 'Retirada no balcão'}`,
      `*Pagamento:* ${pay}`,
      `*Total:* ${brl(total)}${fee === 0 && mode === 'entrega' ? ' (Entrega grátis)' : ''}`,
      ...(note ? [`*Obs / Endereço:* ${note}`] : []),
    ];

    $('btn-send-wa').href = `https://wa.me/${DATA.business.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  $('cat-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    activeCat = btn.dataset.cat;
    renderTabs();
    renderMenu();
  });

  $('menu-grid').addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    const sub = e.target.closest('[data-sub]');
    if (add) {
      const id = add.dataset.add;
      cart.set(id, (cart.get(id) || 0) + 1);
      renderMenu();
      updateOrderSummary();
    } else if (sub) {
      const id = sub.dataset.sub;
      const next = (cart.get(id) || 0) - 1;
      if (next <= 0) cart.delete(id);
      else cart.set(id, next);
      renderMenu();
      updateOrderSummary();
    }
  });

  $('btn-open-drawer').addEventListener('click', () => {
    updateOrderSummary();
    $('order-modal').hidden = false;
  });

  $('btn-close-modal').addEventListener('click', () => { $('order-modal').hidden = true; });
  $('order-modal').addEventListener('click', (e) => { if (e.target === $('order-modal')) $('order-modal').hidden = true; });
  ['opt-mode', 'opt-pay', 'opt-note'].forEach((id) => $(id).addEventListener('input', updateOrderSummary));

  renderTabs();
  renderMenu();
  updateOrderSummary();
})();
