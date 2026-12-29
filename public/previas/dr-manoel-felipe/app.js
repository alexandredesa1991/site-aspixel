(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches, raiz = document.documentElement;
  const lim = function (v) { return Math.max(0, Math.min(1, v)); }, trecho = function (v, a, b) { return lim((v - a) / (b - a)); };
  const mix = function (a, b, t) { return a + (b - a) * t; }, suave = function (t) { return t * t * (3 - 2 * t); };
  raiz.classList.add('viva');

  /* A cena: a terra seca está sempre na tela; uma máscara segue o caminho do rio e revela a imagem com água. */
  function cena() {
    const secao = $('inicio'), dr = $('dr'), palco = $('palco'), cv = $('rio'), terra = $('terra'), dados = window.RIO;
    if (calmo || !dados || !cv.getContext) return;
    raiz.classList.add('motion');
    const c = cv.getContext('2d'), masc = document.createElement('canvas'), m = masc.getContext('2d'), agua = new Image();
    let W = 0, H = 0, dpr = 1, largo = true, rios = [], area = null, escM = .4, visto = -1, visivel = 0, rodando = false;

    function preparar() {
      const antes = largo; W = palco.clientWidth; H = palco.clientHeight; dpr = Math.min(2, window.devicePixelRatio || 1); largo = window.innerWidth > 820;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); masc.width = Math.round(W * escM); masc.height = Math.round(H * escM);
      const src = './assets/rio-' + (largo ? 'g' : 'p') + '.webp'; if (!agua.src || antes !== largo) { agua.src = src; agua.onload = function () { visto = -1; acordar(); }; }
      const iw = largo ? 1920 : 860, ih = largo ? 1100 : 1620, e = Math.max(W / iw, H / ih), pos = largo ? .6 : .8;
      area = { x: (W - iw * e) / 2, y: (H - ih * e) * pos, w: iw * e, h: ih * e };
      const u = Math.min(iw, ih) / 1000 * (largo ? 1 : 1.25) * e;
      // cada rio vira uma lista de pontos com normal, largura e o momento em que a água chega
      rios = (largo ? dados.g : dados.p).map(function (r, qual) {
        const p = []; for (let i = 0; i < r.length; i += 4) p.push({ x: (area.x + r[i] / 2000 * area.w) * escM, y: (area.y + r[i + 1] / 2000 * area.h) * escM, w: r[i + 2] / 10000 * area.w * escM, t: r[i + 3] / 1000 + (qual ? .055 : 0) }); // o afluente chega logo depois do rio
        p.forEach(function (q, i) { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b.x - a.x, b.y - a.y) || 1; q.nx = -(b.y - a.y) / L; q.ny = (b.x - a.x) / L; q.f = Math.min(1, q.w / (13 * u * escM)); q.margem = (13 + 76 * q.f) * u * escM; });
        return p;
      }); visto = -1;
    }
    function leito(p, frente, folga, gordo) {
      if (p[0].t > frente) return; const e = [], d = []; let fim = null;
      for (let i = 0; i < p.length; i++) { const q = p[i]; let k = q, ult = false; if (q.t > frente) { const a = p[i - 1], s = (frente - a.t) / (q.t - a.t || 1); k = { x: mix(a.x, q.x, s), y: mix(a.y, q.y, s), nx: a.nx, ny: a.ny, w: mix(a.w, q.w, s), margem: mix(a.margem, q.margem, s), t: frente }; ult = true; }
        const g = suave(lim((frente - k.t) / .07)), R = k.w * mix(.15, 1.12, g) + k.margem * folga * g + gordo; e.push(k.x + k.nx * R, k.y + k.ny * R); d.push(k.x - k.nx * R, k.y - k.ny * R); fim = [k.x, k.y, R]; if (ult) break; }
      m.beginPath(); m.moveTo(e[0], e[1]); for (let i = 2; i < e.length; i += 2) m.lineTo(e[i], e[i + 1]); for (let i = d.length - 2; i >= 0; i -= 2) m.lineTo(d[i], d[i + 1]); m.closePath(); m.fill(); m.beginPath(); m.arc(fim[0], fim[1], fim[2], 0, 6.3); m.fill();
    }
    function pintar(frente) {
      if (!agua.complete || !agua.naturalWidth) return; m.clearRect(0, 0, masc.width, masc.height); m.fillStyle = '#000';
      [[1, .2], [.72, .3], [.42, .5], [.06, 1]].forEach(function (q) { m.globalAlpha = q[1]; for (let i = 0; i < rios.length; i++) if (i < 90 || q[0] !== .72) leito(rios[i], frente, q[0], .4); });
      m.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'copy'; c.imageSmoothingQuality = 'medium'; c.drawImage(masc, 0, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'source-in'; c.drawImage(agua, area.x * dpr, area.y * dpr, area.w * dpr, area.h * dpr);
      // espuma que corre com a rolagem
      c.globalCompositeOperation = 'source-over'; c.setTransform(dpr / escM, 0, 0, dpr / escM, 0, 0); c.lineCap = 'round'; const r = rios[0], n = r.length - 1;
      for (let i = 0; i < 46; i++) { const s = (i / 46 + frente * .85 + (i * .618) % 1 * .02) % 1; if (s > frente - .05) continue; const f = s * n, k = Math.floor(f), a = r[k], b = r[Math.min(n, k + 1)], z = f - k, lado = ((i * .618) % 1 - .5) * 1.1, x = mix(a.x, b.x, z) + a.nx * a.w * lado, y = mix(a.y, b.y, z) + a.ny * a.w * lado, L = (3 + (i % 5)) * escM * 2, dx = a.ny, dy = -a.nx; if (a.w < 3) continue; c.strokeStyle = 'rgba(239,246,236,' + (.25 + (i % 4) * .12) + ')'; c.lineWidth = (1 + (i % 3) * .5) * escM; c.beginPath(); c.moveTo(x - dx * L, y - dy * L); c.lineTo(x + dx * L, y + dy * L); c.stroke(); }
    }
    function texto(el, p, a, b, d, f) { const e = a < 0 ? 1 : suave(trecho(p, a, b)), s = f ? trecho(p, d, f) : 0, o = e * (1 - s); el.style.opacity = o.toFixed(3); el.style.visibility = o < .01 ? 'hidden' : 'visible'; const y = (1 - e) * 34 - s * 34; el.style.transform = 'translate3d(0,' + (largo ? 'calc(-50% + ' + y.toFixed(1) + 'px)' : y.toFixed(1) + 'px') + ',0)'; }
    function mostrar(p) {
      if (p === visto) return; visto = p; const vai = trecho(p, .03, .17), z = vai * vai * (3 - 2 * vai) * 104; dr.style.transform = largo ? 'translate3d(' + (z * .56).toFixed(2) + '%,0,0)' : 'translate3d(0,' + z.toFixed(2) + '%,0)'; dr.style.visibility = vai === 1 ? 'hidden' : 'visible'; dr.classList.toggle('parou', vai === 1);
      pintar(mix(.03, 1.18, trecho(p, .02, .8)));
      texto($('intro'), p, -1, 0, .06, .125); texto($('d1'), p, .125, .19, .33, .38); texto($('d2'), p, .4, .47, .56, .6); texto($('d3'), p, .62, .69, .77, .81); texto($('assina'), p, .84, .92); $('nevoa').style.opacity = suave(trecho(p, .58, .66)).toFixed(3);
    }
    const alvo = function () { return lim((parseFloat(getComputedStyle(palco).top) - secao.getBoundingClientRect().top) / Math.max(1, secao.offsetHeight - H)); };
    function passo() { const t = alvo(); visivel += (t - visivel) * .2; if (Math.abs(t - visivel) < .0006) visivel = t; mostrar(visivel); if (visivel !== t) requestAnimationFrame(passo); else rodando = false; }
    function acordar() { if (!rodando) { rodando = true; requestAnimationFrame(passo); } }
    preparar(); visivel = alvo(); mostrar(visivel); window.addEventListener('scroll', acordar, { passive: true });
    let lw = window.innerWidth; window.addEventListener('resize', function () { if (window.innerWidth === lw && lw <= 820) return; lw = window.innerWidth; preparar(); acordar(); });
  }

  /* Uma veia ampliada: a largura em milímetros muda e a régua fica parada. */
  function largura() {
    const cv = $('leito'), sl = $('mm'), g = cv.getContext('2d'), bts = Array.from(document.querySelectorAll('[data-mm]')), txt = Array.from(document.querySelectorAll('#larg-txt > div'));
    let atual = +sl.value, destino = atual, W = 0, H = 0, anda = false;
    const ruido = function (x, k) { return Math.sin(x * 1.7 + k) * .5 + Math.sin(x * 3.1 + k * 2.3) * .3 + Math.sin(x * 6.3 + k * 1.1) * .2; };
    function medir() { const d = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
    function faixa(pts, w, cor, k, off) { g.beginPath(); const n = pts.length; for (let i = 0; i < n; i++) { const p = pts[i], r = Math.max(.4, w * p[2] / 2 * (1 + ruido(i * (pts.length > 200 ? .07 : .09), k) * .16) + off * Math.min(1, p[2] * 1.3)); g[i ? 'lineTo' : 'moveTo'](p[0] + p[3] * r, p[1] + p[4] * r); } for (let i = n - 1; i >= 0; i--) { const p = pts[i], r = Math.max(.4, w * p[2] / 2 * (1 + ruido(i * (pts.length > 200 ? .08 : .11) + 9, k + 2) * .16) + off * Math.min(1, p[2] * 1.3)); g.lineTo(p[0] - p[3] * r, p[1] - p[4] * r); } g.closePath(); g.fillStyle = cor; g.fill(); }
    function curso(x0, y0, x1, y1, amp, k) { const p = [], n = 240, f = W < 700 ? 6 : 13; for (let i = 0; i <= n; i++) { const t = i / n, a = (Math.sin(t * f * 1.25 + k) * .62 + Math.sin(t * f * 2.3 + k * 2.3) * .3) * amp; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); p.push([x0 + dx * t - dy / L * a, y0 + dy * t + dx / L * a, 1]); } p.forEach(function (q, i) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; q[3] = -(b[1] - a[1]) / L; q[4] = (b[0] - a[0]) / L; }); return p; }
    function veia(p, w, k) { faixa(p, w, 'rgba(120,66,42,.22)', k, 9); faixa(p, w, '#f6e6cd', k, Math.min(6, 1 + w * .06)); faixa(p, w, '#eff6ec', k, 1.6); faixa(p, w, '#6cc0a2', k, 0); faixa(p, w * .8, '#24836e', k + 1, 0); if (w > 9) faixa(p, w * .46, '#0d5548', k + 2, 0); }
    // rede de vasinhos: cada ramo caminha com pequenas curvas e solta ramos menores
    function ramos(p, mm, w) {
      let s = 7; const r = function () { s = s * 16807 % 2147483647; return s / 2147483647; }, todos = [];
      function anda(x, y, a, L, esp, nivel) { const q = [], n = Math.max(8, Math.round(L / 7)), k = r() * 9; let ang = a; for (let i = 0; i <= n; i++) { q.push([x, y, 1 - i / n * .92]); ang += (a + ruido(i * .16, k) * .9 - ang) * .35; x += Math.cos(ang) * L / n; y += Math.sin(ang) * L / n; if (nivel < 3 && i > 1 && i < n - 1 && r() < (nivel === 1 ? .2 : .13)) anda(x, y, ang + (r() < .5 ? -1 : 1) * (.5 + r() * .6), L * (.35 + r() * .3), esp * .6, nivel + 1); }
        q.forEach(function (v, i) { const b = q[Math.max(0, i - 1)], d = q[Math.min(n, i + 1)], z = Math.hypot(d[0] - b[0], d[1] - b[1]) || 1; v[3] = -(d[1] - b[1]) / z; v[4] = (d[0] - b[0]) / z; }); todos.push([q, esp]); }
      const n = Math.round(W / 105); for (let i = 0; i < n; i++) { const q = p[Math.round((i + .5) / n * 240)], l = i % 2 ? 1 : -1; anda(q[0], q[1], l * (.75 + r() * .5) + (l < 0 ? 0 : 0), H * (.32 + r() * .22), Math.min(w, mm * .7) * .5, 1); }
      [['#f6e6cd', 5], ['#eff6ec', 1.4], ['#6cc0a2', 0], ['#24836e', -1.6]].forEach(function (c) { todos.forEach(function (t) { if (c[1] >= 0 || t[1] > 5) faixa(t[0], t[1], c[0], 3, c[1]); }); });
    }
    function desenhar() {
      const mm = W < 700 ? 24 : 46, w = atual * mm, meio = (H - 44) * .5; g.clearRect(0, 0, W, H);
      const rede = lim((1.7 - atual) / 1.1); g.globalAlpha = rede; // vasinhos formam uma rede; as veias maiores correm sozinhas
      const p = curso(-30, meio, W + 30, meio, Math.max(H * .09, H * .24 - w * .3), 5.1); if (rede > 0) ramos(p, mm, w); g.globalAlpha = 1; veia(p, w, 4);
      if (w > 34) { g.lineWidth = 1.6; g.lineCap = 'round'; for (let i = 0; i < 40; i++) { const j = 4 + (i * 97) % 226, q = p[j], z = p[j + 5], o = ((i * .618) % 1 - .5) * w * .72; g.strokeStyle = 'rgba(239,246,236,' + (.2 + (i % 4) * .1) + ')'; g.beginPath(); g.moveTo(q[0] + q[3] * o, q[1] + q[4] * o); g.lineTo(z[0] + z[3] * o, z[1] + z[4] * o); g.stroke(); } }
      // régua
      const y = H - 40; g.fillStyle = '#12302a'; g.fillRect(0, y, W, 40); g.fillStyle = '#eff6ec'; g.font = '600 14px "Work Sans", sans-serif'; g.textBaseline = 'middle'; const x0 = Math.max(20, W * .05); for (let i = 0; x0 + i * mm < W; i++) { g.fillRect(x0 + i * mm, y, 2, i % 5 ? 11 : 18); if (i % 5 === 0 && x0 + i * mm < W - 60) g.fillText(i + (i ? '' : ' mm'), x0 + i * mm + 7, y + 25); }
    }
    function passo() { atual += (destino - atual) * .16; if (Math.abs(destino - atual) < .01) atual = destino; desenhar(); if (atual !== destino) requestAnimationFrame(passo); else anda = false; }
    function ir(v, liso) { destino = v; const t = v < 1 ? 'v' : v < 3 ? 'm' : 'g'; txt.forEach(function (d) { d.classList.toggle('on', d.dataset.t === t); }); bts.forEach(function (b, i) { b.setAttribute('aria-pressed', String('vmg'[i] === t)); }); sl.setAttribute('aria-valuetext', String(v).replace('.', ',') + ' milímetros'); if (liso && !calmo) { if (!anda) { anda = true; requestAnimationFrame(passo); } } else { atual = v; desenhar(); } }
    sl.addEventListener('input', function () { ir(+sl.value, false); }); bts.forEach(function (b) { b.addEventListener('click', function () { sl.value = b.dataset.mm; ir(+b.dataset.mm, true); }); });
    medir(); ir(atual, false); window.addEventListener('resize', function () { medir(); desenhar(); }); if (document.fonts) document.fonts.ready.then(desenhar);
  }

  function mensagem() {
    const f = $('form'), t = $('texto'), ir = $('ir');
    function monta() { const v = function (n) { return f.querySelector('[name=' + n + ']:checked').value; }, nome = $('nome').value.trim().replace(/\s+/g, ' '); const s = 'Olá! ' + (nome ? 'Meu nome é ' + nome + '. ' : '') + 'Vi o site do Dr. Manoel Felipe e quero marcar uma consulta' + (v('tema') ? ' sobre ' + v('tema') : '') + (v('hora') ? ', de preferência ' + v('hora') : '') + '.'; t.textContent = s; ir.href = 'https://wa.me/5527998700172?text=' + encodeURIComponent(s); }
    f.addEventListener('input', monta); f.addEventListener('change', monta); monta();
  }
  function menu() {
    const b = $('abre'), g = $('gaveta'); function por(v) { g.hidden = !v; b.setAttribute('aria-expanded', String(v)); b.textContent = v ? 'Fechar' : 'Menu'; }
    b.addEventListener('click', function () { por(g.hidden); }); g.addEventListener('click', function (e) { if (e.target.closest('a')) por(false); }); document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { por(false); b.focus(); } });
  }
  menu(); cena(); largura(); mensagem();
})();
