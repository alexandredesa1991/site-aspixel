(function () {
  'use strict';
  const ZAP = 'https://wa.me/5527996892121?text=';
  const $ = function (id) { return document.getElementById(id); };
  const lim = function (v) { return Math.max(0, Math.min(1, v)); };
  const trecho = function (v, a, b) { return lim((v - a) / (b - a)); };
  const raiz = document.documentElement;
  const tela = function (w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const carrega = function (src) { const i = new Image(); i.src = src; return i.decode().then(function () { return i; }); };
  const cobre = function (g, i, w, h, fy) { const e = Math.max(w / i.naturalWidth, h / i.naturalHeight), iw = i.naturalWidth * e, ih = i.naturalHeight * e; g.drawImage(i, (w - iw) / 2, (h - ih) * (fy === undefined ? .5 : fy), iw, ih); };

  /* Jato da pistola: miolo cheio, borda macia e respingo miúdo */
  function jato(raio, comprido) {
    const h = raio * 2, w = comprido || h, c = tela(w, h), g = c.getContext('2d'), d = g.createImageData(c.width, c.height), z = d.data;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const r = comprido ? Math.abs(y + .5 - raio) / raio : Math.hypot(x + .5 - raio, y + .5 - raio) / raio;
      const n = 1 - lim((r - .52) / .40), s = n * n * (3 - 2 * n), a = Math.min(1, s * (.55 + .45 * s) + (Math.random() < s * .75 ? .35 * (1 - s) + .1 : 0));
      z[(y * c.width + x) * 4 + 3] = a * 255;
    }
    g.putImageData(d, 0, 0); return c;
  }

  /* ===== Cena: a porta passa por cinco camadas; cada uma entra em passadas de pistola ===== */
  function cena() {
    const sec = $('cena'), palco = sec.firstElementChild, cv = $('tinta'), ctx = cv.getContext('2d'), passos = Array.from(sec.querySelectorAll('.passo'));
    const NEVOA = ['', '214,196,150', '150,156,162', '214,24,30', '255,235,230'];
    const JANELA = [[.05, .26], [.30, .47], [.51, .68], [.72, .90]];
    let fotos = [], camadas = [], W, H, q, larga, faixa, bico, mascara, mg, junta, jg, raio, visto = 0, vivo = false, pronto = false, ultimo = '';
    function monta() {
      larga = innerWidth > 820; const cw = palco.clientWidth, ch = palco.clientHeight;
      q = Math.min(larga ? 1.25 : 2, devicePixelRatio || 1, 1700 / cw); W = cv.width = Math.round(cw * q); H = cv.height = Math.round(ch * q);
      const base = palco.getBoundingClientRect();
      camadas = fotos.map(function (f, i) {
        const c = tela(W, H), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; cobre(g, f, W, H);
        // o texto é pintado na própria camada: a próxima demão cobre a palavra anterior
        const el = passos[i].querySelector('.letra'), st = getComputedStyle(el), tam = parseFloat(st.fontSize);
        g.font = tam * q + 'px "Bowlby One"'; g.textBaseline = 'alphabetic'; try { g.letterSpacing = parseFloat(st.letterSpacing) * q + 'px'; } catch (e) { /* sem ajuste */ }
        g.fillStyle = !larga && i === 0 ? '#ffffff' : passos[i].dataset.cor; g.globalAlpha = .95;
        el.querySelectorAll('span').forEach(function (s) { const r = s.getBoundingClientRect(), m = g.measureText(s.textContent), alto = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent; g.fillText(s.textContent, (r.left - base.left) * q, (r.top - base.top + r.height / 2) * q - alto / 2 + m.fontBoundingBoxAscent); });
        return c;
      });
      const mw = Math.round(W / 2), mh = Math.round(H / 2), linhas = larga ? 4 : 5; mascara = tela(mw, mh); mg = mascara.getContext('2d'); junta = tela(W, H); jg = junta.getContext('2d');
      raio = Math.round(mh / linhas * 1.02); faixa = jato(raio, mw + raio * 2); bico = jato(raio); faixa.linhas = linhas; ultimo = '';
    }
    function pinta(p) {
      let k = 0; while (k < 4 && p >= JANELA[k][1]) k++;
      const t = k < 4 ? trecho(p, JANELA[k][0], JANELA[k][1]) : 0, chave = k + ':' + t.toFixed(4);
      if (pronto && chave !== ultimo) {
        ultimo = chave; ctx.drawImage(camadas[k], 0, 0);
        if (t > 0) {
          const n = faixa.linhas, passo = mascara.height / n, s = t * n, i = Math.min(n - 1, Math.floor(s)), f = s - i, volta = i % 2 === 1, x0 = -raio, vai = mascara.width + raio * 2, x = volta ? mascara.width + raio - f * vai : x0 + f * vai;
          mg.clearRect(0, 0, mascara.width, mascara.height);
          for (let j = 0; j < i; j++) mg.drawImage(faixa, -raio, (j + .5) * passo - raio);
          const y = (i + .5) * passo - raio; mg.save(); mg.beginPath(); if (volta) mg.rect(x, 0, mascara.width * 2, mascara.height); else mg.rect(-raio, 0, x + raio, mascara.height); mg.clip(); mg.drawImage(faixa, -raio, y); mg.restore(); mg.drawImage(bico, x - raio, y);
          jg.globalCompositeOperation = 'copy'; jg.drawImage(mascara, 0, 0, W, H); jg.globalCompositeOperation = 'source-in'; jg.drawImage(camadas[k + 1], 0, 0); ctx.drawImage(junta, 0, 0);
          // névoa da tinta em volta do bico
          const nx = x * 2, ny = (y + raio) * 2, nr = raio * 3.1, g = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr), cor = NEVOA[k + 1]; g.addColorStop(0, 'rgba(' + cor + ',.55)'); g.addColorStop(.35, 'rgba(' + cor + ',.26)'); g.addColorStop(1, 'rgba(' + cor + ',0)'); ctx.fillStyle = g; ctx.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
        }
      }
      passos.forEach(function (el, i) {
        const chega = i ? trecho(p, JANELA[i - 1][1] - .05, JANELA[i - 1][1] + .01) : 1, sai = i < 4 ? trecho(p, JANELA[i][0] + .01, JANELA[i][0] + .07) : 0, a = chega * (1 - sai);
        el.style.visibility = a > .01 ? 'visible' : 'hidden'; const fita = i ? el.querySelector('.fita') : el.querySelector('.linha'); fita.style.opacity = a.toFixed(3); fita.style.transform = 'translate3d(' + ((1 - chega) * -40 + sai * 30).toFixed(1) + 'px,0,0)' + (i ? ' rotate(-1.2deg)' : '');
      });
    }
    const alvo = function () { return lim((parseFloat(getComputedStyle(palco).top) - sec.getBoundingClientRect().top) / Math.max(1, sec.offsetHeight - palco.offsetHeight)); };
    function quadro() { const t = alvo(); visto += (t - visto) * .22; if (Math.abs(t - visto) < .0006) visto = t; pinta(visto); if (visto !== t) requestAnimationFrame(quadro); else vivo = false; }
    function acorda() { if (!vivo) { vivo = true; requestAnimationFrame(quadro); } }
    function prepara() { const pre = innerWidth > 820 ? 'd' : 'm'; return Promise.all([0, 1, 2, 3, 4].map(function (n) { return carrega('./assets/' + pre + n + '.webp'); }).concat(document.fonts ? document.fonts.load('80px "Bowlby One"') : [])).then(function (r) { fotos = r.slice(0, 5); monta(); pronto = true; pinta(visto); raiz.classList.add('pronto'); }).catch(function () { raiz.classList.remove('anda'); }); }
    visto = alvo(); pinta(visto); prepara();
    addEventListener('scroll', acorda, { passive: true });
    let L = innerWidth, A = innerHeight; addEventListener('resize', function () { if (innerWidth === L && Math.abs(innerHeight - A) < 120) return; const troca = (L > 820) !== (innerWidth > 820); L = innerWidth; A = innerHeight; if (troca) prepara(); else if (pronto) { monta(); pinta(visto); } });
  }

  /* ===== Politriz: esfregar tira o fosco e devolve o reflexo ===== */
  function politriz() {
    const cv = $('polir'), ctx = cv.getContext('2d'), saida = $('brilho'), CX = 48, CY = 26; let foto, disco, grade, e = 1, w, h, ult = null, feito = 0, marcha = 0;
    function conta() { const v = Math.round(feito / (CX * CY) * 100); saida.textContent = v >= 94 ? 'Brilho: 100%. Virou espelho.' : 'Brilho: ' + v + '%'; }
    function fosco() {
      cancelAnimationFrame(marcha); w = cv.clientWidth; h = cv.clientHeight; if (!w) return; e = Math.min(1.5, devicePixelRatio || 1); cv.width = w * e; cv.height = h * e; ctx.setTransform(e, 0, 0, e, 0, 0); ctx.globalCompositeOperation = 'source-over';
      const c = getComputedStyle(cv.previousElementSibling).objectPosition.split(' '), k = Math.max(w / foto.naturalWidth, h / foto.naturalHeight), iw = foto.naturalWidth * k, ih = foto.naturalHeight * k; ctx.drawImage(foto, (w - iw) * parseFloat(c[0]) / 100, (h - ih) * parseFloat(c[1]) / 100, iw, ih);
      ctx.fillStyle = 'rgba(214,200,196,.20)'; ctx.fillRect(0, 0, w, h); ctx.lineWidth = .8; // riscos finos em círculo
      for (let i = 0; i < w * .8; i++) { const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 90, a = Math.random() * 6.3; ctx.strokeStyle = 'rgba(255,240,236,' + (.05 + Math.random() * .16) + ')'; ctx.beginPath(); ctx.arc(x, y, r, a, a + .3 + Math.random() * .8); ctx.stroke(); }
      const R = Math.max(46, Math.min(96, w * .06)); disco = tela(R * 2, R * 2); const g = disco.getContext('2d'), f = g.createRadialGradient(R, R, R * .45, R, R, R); f.addColorStop(0, 'rgba(0,0,0,.55)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, R * 2, R * 2); disco.R = R;
      grade = new Uint8Array(CX * CY); feito = 0; conta();
    }
    function esfrega(x, y) {
      ctx.globalCompositeOperation = 'destination-out'; ctx.drawImage(disco, x - disco.R, y - disco.R); const r = disco.R * .82;
      for (let j = Math.max(0, Math.floor((y - r) / h * CY)); j <= Math.min(CY - 1, (y + r) / h * CY); j++) for (let i = Math.max(0, Math.floor((x - r) / w * CX)); i <= Math.min(CX - 1, (x + r) / w * CX); i++) { const n = j * CX + i; if (!grade[n] && Math.hypot((i + .5) / CX * w - x, (j + .5) / CY * h - y) < r) { grade[n] = 1; feito++; } }
    }
    function linha(a, b) { const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(d / (disco.R * .28))); for (let i = 1; i <= n; i++) esfrega(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); conta(); }
    const ponto = function (ev) { const r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
    // com mouse basta passar por cima; no toque, arrastar
    cv.addEventListener('pointermove', function (ev) { if (!foto) return; const p = ponto(ev); if (ult) linha(ult, p); ult = p; }); cv.addEventListener('pointerdown', function (ev) { if (!foto) return; ult = ponto(ev); linha(ult, { x: ult.x + 1, y: ult.y }); });
    ['pointerleave', 'pointercancel'].forEach(function (t) { cv.addEventListener(t, function () { ult = null; }); }); cv.addEventListener('pointerup', function (ev) { if (ev.pointerType !== 'mouse') ult = null; });
    $('fosco').addEventListener('click', function () { if (foto) fosco(); });
    $('tudo').addEventListener('click', function () {
      if (!foto) return; cancelAnimationFrame(marcha); const fim = function () { ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, w, h); feito = CX * CY; grade.fill(1); conta(); };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { fim(); return; }
      const t0 = performance.now(), n = Math.ceil(h / (disco.R * .9)); let u = null; (function roda(t) { const s = lim((t - t0) / 1900) * n, i = Math.min(n - 1, Math.floor(s)), f = s - i, p = { x: (i % 2 ? 1 - f : f) * w, y: (i + .5) / n * h + Math.sin(f * 40) * disco.R * .25 }; if (u) linha(u, p); u = p; if (s < n) marcha = requestAnimationFrame(roda); else fim(); })(t0);
    });
    const olho = new IntersectionObserver(function (v) { if (!v[0].isIntersecting) return; olho.disconnect(); carrega('./assets/d3.webp').then(function (i) { foto = i; $('polir-pe').hidden = false; fosco(); }).catch(function () {}); }, { rootMargin: '600px' }); olho.observe(cv);
    let L = innerWidth; addEventListener('resize', function () { if (foto && innerWidth !== L) { L = innerWidth; fosco(); } });
  }

  function menu() {
    const b = $('menu'), g = $('gaveta'), abre = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; };
    b.addEventListener('click', function () { abre(g.hidden); }); g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  }

  /* ===== Orçamento: toque no carro, a mensagem se escreve ===== */
  function orcamento() {
    const f = $('form'), caixa = $('partes'), pecas = Array.from($('carro').querySelectorAll('[data-p]'));
    const ORDEM = ['para-choque dianteiro', 'capô', 'paralama dianteiro', 'porta dianteira', 'porta traseira', 'lateral traseira', 'tampa traseira', 'para-choque traseiro', 'teto'];
    const FEM = { 'porta dianteira': 1, 'porta traseira': 1, 'lateral traseira': 1, 'tampa traseira': 1 };
    ORDEM.forEach(function (n) { const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span'); i.type = 'checkbox'; i.value = n; s.textContent = n[0].toUpperCase() + n.slice(1); l.append(i, s); caixa.append(l); });
    const marca = Array.from(caixa.querySelectorAll('input'));
    pecas.forEach(function (p) { p.addEventListener('click', function () { const i = marca.find(function (m) { return m.value === p.dataset.p; }); i.checked = !i.checked; escreve(); }); });
    function escreve() {
      const sel = marca.filter(function (m) { return m.checked; }).map(function (m) { return (FEM[m.value] ? 'na ' : 'no ') + m.value; }), o = f.querySelector('[name=oque]:checked').value, n = $('f-nome').value.trim(), c = $('f-carro').value.trim();
      pecas.forEach(function (p) { p.classList.toggle('sim', marca.some(function (m) { return m.checked && m.value === p.dataset.p; })); });
      const onde = sel.length > 1 ? sel.slice(0, -1).join(', ') + ' e ' + sel[sel.length - 1] : sel[0] || '';
      const fato = o === 'fosco' ? 'Quero devolver o brilho do carro' + (onde ? ', principalmente ' + onde : '') + '. Pode ser polimento ou vitrificação?' : 'Meu carro ' + o + (onde ? ' ' + onde : '') + ' e quero um orçamento.';
      const txt = 'Olá! ' + (n ? 'Sou ' + n + '. ' : '') + 'Vi o site da Gaivotas. ' + fato + (c ? ' Carro: ' + c + '.' : '') + ' Posso mandar fotos por aqui?';
      $('texto').textContent = txt; $('enviar').href = ZAP + encodeURIComponent(txt);
    }
    f.addEventListener('input', escreve); f.addEventListener('submit', function (e) { e.preventDefault(); $('enviar').click(); }); escreve();
  }
  menu(); orcamento(); politriz(); if (raiz.classList.contains('anda')) cena();
})();
