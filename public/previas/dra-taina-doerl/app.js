(function () {
  'use strict';
  const FONE = '5527992574701', $ = (s) => document.getElementById(s), parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = (v) => Math.max(0, Math.min(1, v)), tr = (v, a, b) => lim((v - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, suave = (t) => t * t * (3 - 2 * t), sai = (t) => 1 - Math.pow(1 - t, 3);

  /* Menu */
  const menu = $('menu'), gaveta = $('gaveta');
  const abre = (v) => { menu.setAttribute('aria-expanded', v); menu.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); gaveta.hidden = !v; };
  menu.addEventListener('click', () => abre(menu.getAttribute('aria-expanded') !== 'true'));
  gaveta.addEventListener('click', (e) => { if (e.target.closest('a')) abre(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !gaveta.hidden) { abre(false); menu.focus(); } });

  /* Mostrar onde: a lente vai até o ponto e a mensagem se escreve */
  const ASSUNTO = { rosto: ['a pele do rosto', 0, 1], corpo: ['a pele do corpo', 0, 2.2], cabelo: ['o cabelo e o couro cabeludo', 2, 1], unhas: ['as unhas', null, 1], pinta: ['uma pinta ou sinal', 1, 1] };
  const est = { k: 'rosto', t: '' }, fig = $('figura'), olho = $('olho'), dentro = $('olho-in');
  function escreve() {
    const n = $('nome').value.trim().replace(/\s+/g, ' '), msg = 'Olá! ' + (n ? 'Meu nome é ' + n + '. ' : '') + 'Vi o site da Dra. Tainá Doerl e quero marcar uma consulta. Quero mostrar ' + ASSUNTO[est.k][0] + '.' + (est.t ? ' Prefiro horário ' + est.t + '.' : '');
    $('recado').textContent = msg; $('enviar').href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(msg);
  }
  function poe() {
    const p = fig.querySelector('.ponto[data-k="' + est.k + '"]'), d = olho.offsetWidth / 2;
    olho.style.left = olho.style.top = '0'; olho.style.transform = 'translate(' + (p.offsetLeft + 26 - d) + 'px,' + (p.offsetTop + 26 - d) + 'px)';
  }
  function escolhe(k) {
    est.k = k; document.querySelectorAll('.assuntos button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k));
    fig.querySelectorAll('.ponto').forEach((b) => b.classList.toggle('x', b.dataset.k === k)); const a = ASSUNTO[k]; dentro.className = k;
    dentro.style.cssText = a[1] === null ? 'background-image:url(./assets/unha.svg);background-size:cover' : 'background-image:url(./assets/perto-' + a[1] + '.webp);background-size:' + 112 * a[2] + '%;background-position:' + (k === 'corpo' ? '88% 84%' : 'center');
    poe(); escreve();
  }
  document.querySelectorAll('.assuntos button,.ponto').forEach((b) => b.addEventListener('click', () => escolhe(b.dataset.k)));
  document.querySelectorAll('.turnos button').forEach((b) => b.addEventListener('click', () => { est.t = b.dataset.t; document.querySelectorAll('.turnos button').forEach((x) => x.setAttribute('aria-pressed', x === b)); escreve(); }));
  $('nome').addEventListener('input', escreve);
  escolhe('rosto'); addEventListener('resize', poe); addEventListener('load', poe);

  /* Cena: a lente passeia pela pele, para em três lugares e vira a marca */
  const cena = $('cena'), palco = $('palco'), pele = $('pele'), lente = $('lente'), vidro = $('vidro'), veu = $('veu'), fim = $('fim'), anel = $('anel');
  pele.querySelectorAll('[data-src]').forEach((i) => { const ir = () => { i.src = i.dataset.src; }; if (document.readyState === 'complete') ir(); else addEventListener('load', ir); });
  if (parado) return;
  document.documentElement.classList.add('anda');
  const ctx = vidro.getContext('2d'), img = [0, 1, 2].map((i) => './assets/perto-' + i + '.webp').concat('./assets/pele-mini.webp').map((s, i) => { const m = new Image(); m.decoding = 'async'; const ir = () => { m.src = s; m.decode().then(() => { m.ok = true; if (i < 3) macia(m, i); ultimo = -1; acorda(); }).catch(() => {}); }; if (i === 0) ir(); else if (document.readyState === 'complete') ir(); else addEventListener('load', ir); return m; });
  // borda macia: a ampliação entra e sai da lente sem quina
  function macia(m, i) { const c = document.createElement('canvas'); c.width = c.height = 720; const g = c.getContext('2d'); g.drawImage(m, 0, 0); g.globalCompositeOperation = 'destination-in'; const r = g.createRadialGradient(360, 360, 130, 360, 360, 350); r.addColorStop(0, '#000'); r.addColorStop(.5, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 720, 720); c.ok = true; c.nitida = m; img[i] = c; }
  // pontos no mundo da imagem: x, altura e folga de cima da câmera (em unidades da pele)
  const LUGAR = [[6.1, .72], [11.62, .428], [16.9, .53]];
  let W = 0, H = 0, u = 1, R = 1, largo = true, TOPO = 72, cam = [], visto = 0, ultimo = -1, rodando = false, alturaCena = 1;
  function mede() {
    W = palco.clientWidth; H = palco.clientHeight; largo = W >= 820; u = H / (largo ? 5 : 4.6); R = lente.offsetWidth / 2; TOPO = parseFloat(getComputedStyle(palco).top); alturaCena = cena.offsetHeight - H;
    pele.style.height = u * 6.1 + 'px'; pele.style.width = u * 20 + 'px';
    LUGAR[0][1] = largo ? .72 : .98; const px = largo ? [.69, .64, .67] : [.5, .5, .5], ty = largo ? [.75, .55, .45] : [1.5, 1.2, 1.15], maxT = 6.1 - H / u;
    cam = LUGAR.map((l, i) => { const cx = Math.max(0, Math.min(20 - W / u, l[0] - px[i] * W / u)), t = Math.min(maxT, ty[i]); return { cx, t, sx: (l[0] - cx) * u, sy: (4.75 - l[1] - t) * u }; });
    const d = Math.min(2, devicePixelRatio || 1), n = Math.round(R * 2 * .732 * d); if (vidro.width !== n) vidro.width = vidro.height = n; ultimo = -1;
  }
  const mostra = (el, a, y) => { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; if (y !== undefined) el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; };
  function noVidro(wx, wv, forca, cheio) { // o que aparece dentro da lente
    const n = vidro.width, c = n / 2; ctx.globalAlpha = 1; ctx.fillStyle = '#c99a83'; ctx.fillRect(0, 0, n, n);
    const mini = img[3]; if (mini.ok) { const k = 1400 / 20, lado = 1.44 * R / u / 2.1 * k; const sx = wx * k - lado / 2, sy = (4.75 - wv) * k - lado / 2; ctx.filter = 'none'; ctx.drawImage(mini, sx, sy, lado, lado, 0, 0, n, n); ctx.fillStyle = 'rgba(240,205,196,.34)'; ctx.fillRect(0, 0, n, n); }
    for (let i = 0; i < 3; i++) { if (!img[i].ok) continue; const dx = (LUGAR[i][0] - wx) * u, dy = (wv - LUGAR[i][1]) * u, dist = Math.hypot(dx, dy) / R, a = suave(1 - tr(dist, .25, 1.05)); if (a <= 0) continue; const s = n * mix(1.16, 1.0, forca[i]) * 1.14, k = n / (R * 1.44); const x = c - s / 2 + dx * k * 1.6, y = c - s / 2 + dy * k * 1.6; ctx.globalAlpha = a; ctx.drawImage(img[i], x, y, s, s); const b = 1 - suave(tr(dist, .02, .13)); if (b > 0) { ctx.globalAlpha = b; ctx.drawImage(img[i].nitida || img[i], x, y, s, s); } }
    if (cheio > 0) { ctx.globalAlpha = cheio; ctx.fillStyle = '#6f2a2c'; ctx.fillRect(0, 0, n, n); }
  }
  function pinta(p) {
    const m1 = suave(tr(p, .27, .41)), m2 = suave(tr(p, .54, .68)), cresce = tr(p, .80, .92);
    const a = cam[0], b = cam[1], c = cam[2], f = (k) => mix(mix(a[k], b[k], m1), c[k], m2);
    const cx = f('cx'), t = f('t'), arco = Math.sin(m1 * Math.PI) * (m1 < 1 ? 1 : 0) - Math.sin(m2 * Math.PI) * (m2 < 1 ? 1 : 0);
    const chega = 1 - sai(tr(p, 0, .12));
    let sx = f('sx') - (largo ? 0 : 0) + chega * R * .10, sy = f('sy') + arco * R * .16 - chega * R * .06;
    const wx = cx + sx / u, wv = 4.75 - t - sy / u, g = cresce * cresce, q = suave(cresce), esc = 1 + g * (Math.hypot(W, H) / 2 / (R * .70) - 1) * 1.12;
    pele.style.transform = 'translate3d(' + (-cx * u).toFixed(1) + 'px,' + (-t * u).toFixed(1) + 'px,0)';
    sx = mix(sx, W / 2, q); sy = mix(sy, H * .46, q);
    lente.style.transform = 'translate3d(' + (sx - R).toFixed(1) + 'px,' + (sy - R).toFixed(1) + 'px,0) scale(' + esc.toFixed(3) + ')';
    noVidro(wx, wv, [suave(tr(p, .02, .26)), suave(tr(p, .38, .54)), suave(tr(p, .66, .80))], suave(tr(cresce, .45, .92)));
    const s0 = tr(p, .035, .105); mostra($('f0'), 1 - s0, -s0 * 46); mostra($('abre'), 1 - s0, 0); veu.style.opacity = (1 - s0 * .72).toFixed(3); mostra($('nota'), 1 - tr(p, .78, .82));
    [[.115, .165, .27, .31], [.36, .41, .54, .58], [.63, .68, .795, .835]].forEach((j, i) => { const e = sai(tr(p, j[0], j[1])), o = tr(p, j[2], j[3]); mostra($('f' + (i + 1)), e * (1 - o), (1 - e) * 34 - o * 34); });
    // o anel de luz volta e assenta na marca
    const v = tr(p, .905, .925); mostra(fim, v); lente.style.visibility = v >= 1 ? 'hidden' : 'visible';
    if (v > 0) {
      const td = $('fim-td'), r = suave(tr(p, .915, .965)), bx = td.getBoundingClientRect(), pb = palco.getBoundingClientRect(), w = bx.width, x = bx.left - pb.left + w * (763 - 100) / 1450, y = bx.top - pb.top + bx.height * (690 - 140) / 1060, ini = Math.hypot(W, H) / 500, ex = mix(ini, w * 600 / 1450 / 281, r), ey = mix(ini, w * 492 / 1450 / 281, r);
      anel.style.transform = 'translate3d(' + (mix(W / 2, x, r) - 300).toFixed(1) + 'px,' + (mix(H * .46, y, r) - 300).toFixed(1) + 'px,0) scale(' + ex.toFixed(4) + ',' + ey.toFixed(4) + ')'; anel.style.opacity = (1 - tr(p, .962, .982)).toFixed(3);
      td.style.opacity = tr(p, .952, .97).toFixed(3); fim.style.setProperty('--d', (1 - suave(tr(p, .950, .985))).toFixed(3));
      const nome = sai(tr(p, .955, .99)); fim.querySelectorAll('p').forEach((el) => { el.style.opacity = nome.toFixed(3); el.style.transform = 'translate3d(0,' + ((1 - nome) * 24).toFixed(1) + 'px,0)'; });
    }
  }
  const alvo = () => lim((TOPO - cena.getBoundingClientRect().top) / Math.max(1, alturaCena));
  function passo() {
    const a = alvo(); visto += (a - visto) * .2; if (Math.abs(a - visto) < .0006) visto = a;
    if (visto !== ultimo) { pinta(visto); ultimo = visto; }
    if (visto !== a) requestAnimationFrame(passo); else rodando = false;
  }
  function acorda() { if (!rodando) { rodando = true; requestAnimationFrame(passo); } }
  fim.querySelectorAll('.r').forEach((r) => { r.setAttribute('pathLength', '1'); });
  mede(); visto = alvo(); pinta(visto); addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', () => { mede(); acorda(); });
  if (document.fonts) document.fonts.ready.then(() => { mede(); acorda(); });
})();
