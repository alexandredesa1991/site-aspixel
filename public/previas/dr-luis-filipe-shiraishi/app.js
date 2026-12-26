(function () {
  'use strict';
  const ZAP = 'https://wa.me/5527999960717?text=';
  const $ = function (id) { return document.getElementById(id); };
  const lim = function (v) { return Math.max(0, Math.min(1, v)); };
  const trecho = function (v, a, b) { return lim((v - a) / (b - a)); };
  const mix = function (a, b, t) { return a + (b - a) * t; };
  const suave = function (t) { return t * t * (3 - 2 * t); };
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== Cena: a pedra branca desce no lugar vazio e a areia se penteia em anéis ===== */
  // medidas do desenho, em fração da imagem do jardim (vêm da câmera usada no render)
  const GEO = {
    largo: { x: .46, y: .15, w: .41, h: .44, cx: .6643, cy: .3496, ex: .6650, ey: .3704, rx: .059, ry: .049, Rx: .186, Ry: .194, W: 2000, H: 1250, alto: .15 },
    cel: { x: 0, y: .25, w: 1, h: .53, cx: .4959, cy: .4908, ex: .4960, ey: .5172, rx: .2, ry: .058, Rx: .63, Ry: .243, W: 860, H: 1600, alto: .085 }
  };
  function cena() {
    const sec = $('cena'), palco = sec.firstElementChild, cv = $('aneis'), ctx = cv.getContext('2d'), pedra = $('pedra'), sombra = $('sombra');
    const abre = $('abre'), nome = $('nome'), assina = $('assina'), mapa = document.createElement('canvas'), m = mapa.getContext('2d');
    const img = $('remendo').querySelector('img');
    let g, H, JH, sobe, visto = 0, vivo = false, feito = -1, pronto = false;
    function medir() {
      g = innerWidth > 820 ? GEO.largo : GEO.cel; H = palco.clientHeight; JH = $('jardim').offsetHeight;
      // a pedra flutua o quanto couber acima do vão, sem encostar no topo
      sobe = Math.max(30, Math.min(g.alto * JH, $('jardim').getBoundingClientRect().top - palco.getBoundingClientRect().top + pedra.offsetTop - 2));
      const q = innerWidth > 820 ? 1 : .9; cv.width = Math.round(g.W * g.w * q); cv.height = Math.round(g.H * g.h * q); mapa.width = Math.round(cv.width / 3); mapa.height = Math.round(cv.height / 3); feito = -1;
    }
    // Cinco voltas de ancinho; cada uma varre o anel seguinte, com a borda macia.
    const VOLTAS = 5, DE = [-2.2, .9, -.6, 2.4, -1.5];
    function aneis(nucleo, giro) {
      const chave = nucleo + giro * 10; if (chave === feito) return; feito = chave;
      ctx.clearRect(0, 0, cv.width, cv.height); if (nucleo <= 0 || !pronto) return;
      const w = mapa.width, h = mapa.height; m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, w, h);
      const px = function (v) { return (v - g.x) / g.w * w; }, py = function (v) { return (v - g.y) / g.h * h; };
      const rx0 = g.rx / g.w * w, ry0 = g.ry / g.h * h, Rx = g.Rx / g.w * w, Ry = g.Ry / g.h * h;
      const elipse = function (k) { const cx = px(mix(g.cx, g.ex, k)), cy = py(mix(g.cy, g.ey, k)); return [cx, cy, mix(rx0, Rx, k), mix(ry0, Ry, k)]; };
      for (let i = 0; i < VOLTAS; i++) {
        const t = trecho(giro, i * .16, i * .16 + .36); if (t <= 0) break;
        const a = elipse(i / VOLTAS - (i ? .012 : .3)), b = elipse((i + 1) / VOLTAS + .012), sentido = i % 2 ? -1 : 1;
        m.save(); m.beginPath(); m.ellipse(b[0], b[1], b[2], b[3], 0, 0, 7); if (i) m.ellipse(a[0], a[1], a[2], a[3], 0, 0, 7, true); m.clip('evenodd');
        m.translate(b[0], b[1]); m.scale(sentido, b[3] / b[2]);
        if (t >= 1 || !m.createConicGradient) { m.globalAlpha = t >= 1 ? 1 : t; m.fillStyle = '#000'; }
        else { const f = m.createConicGradient(DE[i], 0, 0), e = t * 1.06; f.addColorStop(0, '#000'); f.addColorStop(lim(e - .06), '#000'); f.addColorStop(lim(e), 'rgba(0,0,0,0)'); if (e < 1) f.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = f; }
        m.fillRect(-w * 2, -w * 2, w * 4, w * 4); m.restore();
      }
      // a pedra e a sombra dela chegam primeiro
      const c = [px(g.cx + g.rx * .42), py(g.cy + g.ry * .1)]; m.save(); m.translate(c[0], c[1]); m.scale(1, ry0 / rx0 * 1.15); const f = m.createRadialGradient(0, 0, rx0 * 1.1, 0, 0, rx0 * 1.95); f.addColorStop(0, 'rgba(0,0,0,' + nucleo + ')'); f.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = f; m.fillRect(-w * 2, -w * 2, w * 4, w * 4); m.restore();
      ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(mapa, 0, 0, cv.width, cv.height); ctx.globalCompositeOperation = 'source-in'; ctx.drawImage(img, 0, 0, cv.width, cv.height); ctx.globalCompositeOperation = 'source-over';
    }
    function mostra(el, a, y, centro) { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + (centro ? 'calc(-50% + ' + y.toFixed(1) + 'px)' : y.toFixed(1) + 'px') + ',0)'; }
    function pinta(p) {
      const largo = innerWidth > 820, d = trecho(p, .02, .5), cai = d * d * (3 - 2 * d), alto = 1 - cai;
      pedra.style.transform = 'translate3d(0,' + (-alto * sobe).toFixed(1) + 'px,0) rotate(' + (-alto * 7).toFixed(2) + 'deg) scale(' + (1 + alto * .24).toFixed(4) + ')';
      const chao = trecho(cai, .82, 1);
      sombra.style.transform = 'translate3d(' + (alto * 16).toFixed(1) + '%,' + (alto * 26).toFixed(1) + '%,0) scale(' + (1.02 + alto * .42).toFixed(3) + ')'; sombra.style.opacity = (mix(1, .42, Math.sqrt(alto)) * (1 - chao)).toFixed(3);
      aneis(chao, trecho(p, .5, .84));
      const sai = trecho(p, .06, .16); mostra(abre, 1 - sai, -sai * 34, largo);
      const k = suave(trecho(p, .2, .29)), kf = trecho(p, .56, .63); mostra(nome, k * (1 - kf), (1 - k) * 34 - kf * 26, largo);
      const a = suave(trecho(p, .78, .89)); mostra(assina, a, (1 - a) * 34);
    }
    const alvo = function () { return lim((parseFloat(getComputedStyle(palco).top) - sec.getBoundingClientRect().top) / Math.max(1, sec.offsetHeight - H)); };
    function quadro() { const t = alvo(); visto += (t - visto) * .2; if (Math.abs(t - visto) < .0005) visto = t; pinta(visto); if (visto !== t) requestAnimationFrame(quadro); else vivo = false; }
    function acorda() { if (!vivo) { vivo = true; requestAnimationFrame(quadro); } }
    medir(); visto = alvo(); pinta(visto);
    const carrega = function () { const i = new Image(); i.src = img.currentSrc || img.src; i.decode().catch(function () {}).then(function () { pronto = true; feito = -1; acorda(); }); };
    if (document.readyState === 'complete') carrega(); else addEventListener('load', carrega);
    addEventListener('scroll', acorda, { passive: true });
    let L = innerWidth, A = innerHeight; addEventListener('resize', function () { if (innerWidth === L && Math.abs(innerHeight - A) < 120) return; const troca = (L > 820) !== (innerWidth > 820); L = innerWidth; A = innerHeight; medir(); if (troca) carrega(); acorda(); });
  }

  /* ===== Areia que se risca: arrastar passa o ancinho, tocar faz anéis ===== */
  const grao = new Image(); grao.src = './assets/areia.webp';
  function areia(cv, larguraDente, dentes, achata, mascara) {
    const ctx = cv.getContext('2d'); let e = 1, ult = null, inicio = null, andou = 0, padrao = null;
    function medir() { const r = cv.getBoundingClientRect(); const w = Math.round(cv.offsetWidth || r.width), h = Math.round(cv.offsetHeight || r.height); e = Math.min(1.5, devicePixelRatio || 1); cv.width = w * e; cv.height = h * e; ctx.setTransform(e, 0, 0, e, 0, 0); }
    function liso(fn) { if (!padrao && grao.complete && grao.naturalWidth) { padrao = ctx.createPattern(grao, 'repeat'); } ctx.save(); ctx.globalAlpha = .82; fn(padrao || '#e0dcd4'); ctx.restore(); }
    // cada dente deixa um lado na sombra e outro na luz
    function sulco(desenha) {
      ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
      [[.9, 1.1, 'rgba(92,80,62,.34)', larguraDente * .5], [-.9, -1.1, 'rgba(255,253,248,.85)', larguraDente * .34], [0, 0, 'rgba(120,108,88,.16)', larguraDente * .42]].forEach(function (c) { ctx.save(); ctx.translate(c[0], c[1]); ctx.strokeStyle = c[2]; ctx.lineWidth = c[3]; desenha(); ctx.restore(); });
    }
    // na foto do jardim, o risco fica só na areia: as pedras são recortadas pela máscara
    function recorta() { const i = mascara && mascara(); if (!i || !i.naturalWidth) return; ctx.save(); ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(i, 0, 0, cv.offsetWidth, cv.offsetHeight); ctx.restore(); }
    function passo(a, b) {
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, n = { x: -dy / d, y: dx / d }, na = a.n || n, L = larguraDente * dentes;
      liso(function (p) { ctx.fillStyle = p; ctx.beginPath(); ctx.moveTo(a.x + na.x * L / 2, a.y + na.y * L / 2 * achata); ctx.lineTo(b.x + n.x * L / 2, b.y + n.y * L / 2 * achata); ctx.lineTo(b.x - n.x * L / 2, b.y - n.y * L / 2 * achata); ctx.lineTo(a.x - na.x * L / 2, a.y - na.y * L / 2 * achata); ctx.fill(); });
      sulco(function () { ctx.beginPath(); for (let i = 0; i < dentes; i++) { const o = (i - (dentes - 1) / 2) * larguraDente; ctx.moveTo(a.x + na.x * o, a.y + na.y * o * achata); ctx.lineTo(b.x + n.x * o, b.y + n.y * o * achata); } ctx.stroke(); });
      b.n = n; recorta();
    }
    function aneis(x, y, k) {
      k = k || 5; const R = larguraDente * (k + .5); liso(function (p) { ctx.fillStyle = p; ctx.beginPath(); ctx.ellipse(x, y, R, R * achata, 0, 0, 7); ctx.fill(); });
      sulco(function () { ctx.beginPath(); for (let i = 1; i <= k; i++) { ctx.moveTo(x + i * larguraDente, y); ctx.ellipse(x, y, i * larguraDente, i * larguraDente * achata, 0, 0, Math.PI * 2); } ctx.stroke(); }); recorta();
    }
    const ponto = function (ev) { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * (cv.offsetWidth / r.width), y: (ev.clientY - r.top) * (cv.offsetHeight / r.height) }; };
    cv.addEventListener('pointerdown', function (ev) { ult = inicio = ponto(ev); andou = 0; if (cv.setPointerCapture) cv.setPointerCapture(ev.pointerId); });
    cv.addEventListener('pointermove', function (ev) { if (!ult) return; const p = ponto(ev), d = Math.hypot(p.x - ult.x, p.y - ult.y); if (d < 7) return; andou += d; passo(ult, p); ult = p; });
    cv.addEventListener('pointerup', function () { if (ult && andou < 8) aneis(inicio.x, inicio.y); ult = null; }); cv.addEventListener('pointercancel', function () { ult = null; });
    medir();
    return { medir: medir, passo: passo, aneis: aneis, limpa: function () { ctx.clearRect(0, 0, cv.offsetWidth, cv.offsetHeight); }, w: function () { return cv.offsetWidth; }, h: function () { return cv.offsetHeight; } };
  }
  function calma() {
    const a = areia($('caixa'), 13, 7, 1);
    // um primeiro desenho, para a areia já convidar
    function convite() {
      const w = a.w(), h = a.h(), largo = w > 820; let u = null; a.medir();
      for (let i = 0; i <= 90; i++) { const t = i / 90, p = { x: mix(-60, w + 60, t), y: h * (largo ? .70 : .60) + Math.sin(t * 6.4 + .5) * h * (largo ? .13 : .07) }; if (u) a.passo(u, p); u = p; }
      a.aneis(w * (largo ? .77 : .74), h * (largo ? .34 : .80), largo ? 11 : 6); if (largo) a.aneis(w * .9, h * .8, 6);
    }
    const pronto = function () { convite(); }; if (grao.complete) pronto(); else { grao.onload = pronto; grao.onerror = pronto; }
    $('alisar').addEventListener('click', a.limpa);
    let L = innerWidth; addEventListener('resize', function () { if (innerWidth !== L) { L = innerWidth; convite(); } });
  }

  function menu() {
    const b = $('menu'), g = $('gaveta'), abre = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; };
    b.addEventListener('click', function () { abre(g.hidden); }); g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  }
  function mensagem() {
    const FIM = { implante: 'agendar uma avaliação para repor um dente', dentadura: 'agendar uma avaliação para saber se posso trocar a dentadura', clareamento: 'agendar uma avaliação para clareamento', avaliacao: 'agendar uma primeira avaliação' };
    const f = $('form');
    function escreve() {
      const n = $('f-nome').value.trim(), t = $('f-turno').value, s = f.querySelector('[name=assunto]:checked').value;
      const txt = 'Olá! ' + (n ? 'Sou ' + n + '. ' : '') + 'Vi o site do Dr. Luís Filipe Shiraishi e gostaria de ' + FIM[s] + '.' + (t ? ' Prefiro ir ' + t + '.' : '');
      $('texto').textContent = txt; $('enviar').href = ZAP + encodeURIComponent(txt);
    }
    f.addEventListener('input', escreve); f.addEventListener('submit', function (e) { e.preventDefault(); $('enviar').click(); }); escreve();
  }
  menu(); mensagem(); calma();
  if (!parado) { cena(); const mk = [new Image(), new Image()]; mk[0].src = './assets/mascara.webp'; mk[1].src = './assets/mascara-m.webp'; const r = areia($('riscos'), 9, 5, .74, function () { return mk[innerWidth > 820 ? 0 : 1]; }); let L = innerWidth; addEventListener('resize', function () { if (innerWidth !== L) { L = innerWidth; r.medir(); } }); }
})();
