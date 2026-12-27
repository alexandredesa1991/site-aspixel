(function () {
  'use strict';
  const $ = id => document.getElementById(id), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), tr = (v, a, b) => lim((v - a) / (b - a)), mis = (a, b, t) => a + (b - a) * t, sua = t => t * t * (3 - 2 * t);
  const ZAP = 'https://wa.me/5511997579224?text=';

  // menu
  const alto = $('alto'), menu = $('menu'), gav = $('gaveta'), cena = $('cena'); let claro = false;
  const abre = v => { menu.setAttribute('aria-expanded', v); menu.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); gav.hidden = !v; if (v) alto.classList.add('solido'); else topo(); };
  menu.addEventListener('click', () => abre(menu.getAttribute('aria-expanded') !== 'true'));
  gav.addEventListener('click', e => e.target.closest('a') && abre(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !gav.hidden) { abre(false); menu.focus(); } });
  function topo() { if (!gav.hidden) return; const limite = calmo ? cena.querySelector('.q--a') : cena; alto.classList.toggle('solido', claro || limite.getBoundingClientRect().bottom < innerHeight * .97); }
  addEventListener('scroll', topo, { passive: true }); topo();

  // a cena: fogo, lingoteira, laminador, símbolo. Quadros 3D prontos, num canvas só.
  function initCena() {
    if (calmo || !window.createImageBitmap || !window.fetch) return;
    document.documentElement.classList.add('motion');
    const palco = $('palco'), tela = $('tela'), g = tela.getContext('2d', { alpha: false }), T = [1, 2, 3, 4, 5].map(i => $('t' + i)), qa = cena.querySelector('.q--a');
    let W = 0, H = 0, D = 1, cel = null, atual = 0, rodando = false, visivel = true, novo = true, pronto = false;
    // janelas de câmera [x0, y0, x1, y1] de cada fundo e do recorte animado
    const P = {
      a: { pc: [-3.15, -1.25, 1.3, 1.25], ce: [-.95, -1.5, .95, 2.6], f: [-1.06, -.74, 1.2, .66], n: 12, an: [.9, .5, .5, .8] },
      b: { pc: [-2.6, -.9, 1.58, 1.45], ce: [-1, -1.75, 1, 2.55], f: [-1.2, -.86, 1, 1.76], n: 16, an: [1, .5, .5, .62] },
      c: { pc: [-2.6, -1.35, 1.6, 1.02], ce: [-1.25, -2.1, .75, 2.2], f: [-.3, -.62, 1.6, .22], n: 8, an: [.6, .5, .5, .62] },
      d: { pc: [-1.15, -1.07, 2.65, 1.07], ce: [-1, -2.15, 1, 2.15], f: [-1.5, -.72, 1.5, .75], n: 17, an: [.2, .5, .5, 1] }
    };
    const TB = [.02, .08, .16, .25, .34, .43, .52, .59, .67, .77, .85, .885, .92, .95, .98, 1];
    // cada quadro fica guardado comprimido; só os vizinhos do ponto da rolagem ficam abertos na memória
    const pega = s => fetch('./assets/' + s + '.webp').then(r => r.ok ? r.blob() : Promise.reject()), bmp = o => createImageBitmap(o);
    const ok = m => !!(m && m.width); let sujo = false; const pinta = () => { sujo = true; acorda(); };
    const fundo = k => { const p = P[k], c = cel; p.bg = null; return pega(k + (c ? '-cel' : '-pc')).then(bmp).then(m => { if (c === cel) { p.bg = m; pinta(); } else m.close(); }, () => {}); };
    function fundos() { fundo('a'); if (pronto) 'bcd'.split('').forEach(fundo); }
    function carrega() { // o resto entra depois da primeira tela, na ordem da rolagem
      const fila = []; for (const k of 'abcd') { if (k !== 'a') fila.push(() => fundo(k)); P[k].q = []; for (let i = 0; i < P[k].n; i++) { const o = P[k].q[i] = { b: null, m: null, abre: false }; fila.push(() => pega(k.toUpperCase() + i).then(b => { o.b = b; pinta(); }, () => {})); } }
      const vai = () => { const f = fila.shift(); if (f) f().then(vai); }; for (let i = 0; i < 5; i++) vai();
    }
    const LIG = { a: [-1, .42], b: [.24, .66], c: [.5, .88], d: [.68, 2] }, FQ = { a: p => tr(p, .035, .25) * 11, b: p => tr(p, .335, .56) * 15, c: p => tr(p, .615, .775) * 7, d: p => tr(p, .80, .965) * 16 };
    function vizinhos(p) { for (const k in P) { const q = P[k].q; if (!q) continue; const on = p > LIG[k][0] && p < LIG[k][1], c = Math.round(FQ[k](p)); q.forEach((o, i) => { const d = Math.abs(i - c); if (on && d <= 4 && o.b && !o.m && !o.abre) { o.abre = true; bmp(o.b).then(m => { o.m = m; o.abre = false; pinta(); }, () => { o.abre = false; }); } else if (o.m && (!on || d > 7)) { o.m.close(); o.m = null; } }); } }
    const tmp = document.createElement('canvas'), t = tmp.getContext('2d');
    function mede() {
      const c = innerWidth < 768 || innerHeight > innerWidth, w = palco.clientWidth, h = palco.clientHeight; if (w !== W || h !== H) { W = w; H = h; D = Math.min(devicePixelRatio || 1, c ? 2 : 1.5); novo = true; }
      if (c !== cel) { cel = c; fundos(); if (pronto) carrega(); }
    }
    // plano da câmera -> tela
    function lugar(k, z = 1, fx = 0, fy = 0, meio = 0) { const p = P[k], v = cel ? p.ce : p.pc, ax = !cel && W / H < 1.5 && (k === 'a' || k === 'd') ? (k === 'a' ? .6 : 0) : p.an[cel ? 2 : 0], ay = k === 'a' && cel && H < 720 ? .92 : p.an[cel ? 3 : 1], vw = v[2] - v[0], vh = v[3] - v[1], s0 = Math.max(W / vw, H / vh); let ox = -(vw * s0 - W) * ax, oy = -(vh * s0 - H) * ay; if (k === 'd' && cel) oy = lim((80 + H * .93 - 195) / 2 - vh * s0 / 2, Math.min(0, H - vh * s0), 0); const X = ox + (fx - v[0]) * s0, Y = oy + (v[3] - fy) * s0; return { v, s: s0 * z, ox: mis(X, W * .5, meio) - (fx - v[0]) * s0 * z, oy: mis(Y, H * .5, meio) - (v[3] - fy) * s0 * z }; }
    const cai = (c, i, L, r, dx) => c.drawImage(i, L.ox + (r[0] - L.v[0]) * L.s + dx, L.oy + (L.v[3] - r[3]) * L.s, (r[2] - r[0]) * L.s, (r[3] - r[1]) * L.s);
    function quadro(k, f) { const q = P[k].q; if (!q) return null; f = lim(f, 0, P[k].n - 1); let i = Math.floor(f), u = f - i; if (!q[i].m) { u = 0; let d = 1; while (d < P[k].n && !(q[i - d] && q[i - d].m) && !(q[i + d] && q[i + d].m)) d++; i = q[i - d] && q[i - d].m ? i - d : i + d; } if (!q[i] || !q[i].m) return null; u = k === 'b' && f < 9 ? tr(u, .2, .8) : tr(u, .4, .6); const s = q[i + 1]; return [q[i].m, u > .02 && s && s.m ? s.m : null, u]; }
    function plano(k, f, L, dx = 0, escuro = 0) {
      const p = P[k]; g.save(); if (dx) { g.beginPath(); g.rect(dx, 0, W, H); g.clip(); } g.fillStyle = k === 'd' ? '#E4E0D9' : '#17110E'; g.fillRect(dx, 0, W, H);
      if (ok(p.bg)) cai(g, p.bg, L, L.v, dx); if (escuro) { g.fillStyle = `rgba(12,7,5,${escuro.toFixed(3)})`; g.fillRect(dx, 0, W, H); }
      const q = quadro(k, f); if (!q) { g.restore(); return; } const w = q[0].width, h = q[0].height; const e = Math.min(1, (p.f[2] - p.f[0]) * L.s * D / w), tw = Math.round(w * e), th = Math.round(h * e); if (tmp.width !== tw || tmp.height !== th) { tmp.width = tw; tmp.height = th; }
      t.globalCompositeOperation = 'copy'; t.globalAlpha = 1; t.drawImage(q[0], 0, 0, tw, th); t.globalCompositeOperation = 'source-over'; if (q[1]) { t.globalAlpha = q[2]; t.drawImage(q[1], 0, 0, tw, th); t.globalAlpha = 1; }
      // borda macia para o recorte sumir no fundo
      t.globalCompositeOperation = 'destination-in'; const bx = Math.min(.09, 40 / tw * 1.6 + .03); let d = t.createLinearGradient(0, 0, tw, 0); for (const [o, a] of [[0, 0], [bx, 1], [1 - bx, 1], [1, 0]]) d.addColorStop(o, `rgba(0,0,0,${a})`); t.fillStyle = d; t.fillRect(0, 0, tw, th); d = t.createLinearGradient(0, 0, 0, th); for (const [o, a] of [[0, 0], [.07, 1], [.93, 1], [1, 0]]) d.addColorStop(o, `rgba(0,0,0,${a})`); t.fillStyle = d; t.fillRect(0, 0, tw, th);
      cai(g, tmp, L, p.f, dx); g.restore();
    }
    const some = (el, a, dy) => { el.style.opacity = a; el.style.visibility = a > .01 ? 'visible' : 'hidden'; };
    function desenha(p) {
      if (novo) { tela.width = Math.round(W * D); tela.height = Math.round(H * D); novo = false; }
      if (!ok(P.a.bg)) return; if (!pronto) { pronto = true; carrega(); } vizinhos(p);
      g.setTransform(D, 0, 0, D, 0, 0); g.globalAlpha = 1;
      const pan = sua(tr(p, .56, .635)), faixa = tr(p, .755, .855), pd = p >= .755;
      if (p < .325) { // o fogo
        const f = tr(p, .035, .25), z = (1 + .1 * sua(tr(p, 0, .24))) * Math.exp(2.25 * Math.pow(tr(p, .235, .33), 1.35)); const L = lugar('a', z, -.07, -.09, sua(tr(p, .235, .32))), k = sua(tr(f, .04, .62));
        plano('a', f * 11, L, 0, 1 - Math.pow(1 - .725 * k, .45));
        if (k) { g.globalCompositeOperation = 'lighter'; const X = L.ox + (0 - L.v[0]) * L.s, Y = L.oy + (L.v[3] + .05) * L.s, r = L.s * 1.5, d = g.createRadialGradient(X, Y, 0, X, Y, r); d.addColorStop(0, `rgba(255,120,24,${.20 * k})`); d.addColorStop(1, 'rgba(255,90,10,0)'); g.fillStyle = d; g.fillRect(X - r, Y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; }
      }
      if (p >= .325 && pan < 1) { const f = tr(p, .335, .56), z = 1 + .5 * (1 - sua(tr(p, .325, .42))); const L = lugar('b', z, .0, -.1); const n = f * 15, i = Math.min(14, Math.floor(n)), k = 1 - sua(tr(mis(TB[i], TB[i + 1], n - i), .62, .88)); plano('b', n, L, -pan * W, 1 - Math.pow(1 - .66 * k, .45)); }
      // o ouro líquido enche a tela e se abre sobre a lingoteira
      if (p >= .325 && p < .395 && P.a.q[11].m) { const L = lugar('a', 1.1 * Math.exp(2.25), -.07, -.09, 1); g.globalAlpha = 1 - sua(tr(p, .33, .39)); cai(g, P.a.q[11].m, L, P.a.f, 0); g.globalAlpha = 1; }
      const cl = tr(p, .25, .31) * (1 - tr(p, .345, .40)); if (cl) { g.globalCompositeOperation = 'multiply'; const d = g.createRadialGradient(W * .5, H * .5, 0, W * .5, H * .5, Math.hypot(W, H) * .56); d.addColorStop(0, '#FFC878'); d.addColorStop(.6, '#FF9A3C'); d.addColorStop(1, '#D9621A'); g.globalAlpha = cl; g.fillStyle = d; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      if (pan > 0 && faixa < 1) { const f = tr(p, .615, .775), L = lugar('c', 1 + .06 * tr(p, .6, .86), .2, -.2), dx = (1 - pan) * W; plano('c', f * 7, L, dx); if (pan < 1) { const w = W * .5, d = g.createLinearGradient(dx - w / 2, 0, dx + w / 2, 0); d.addColorStop(0, 'rgba(18,12,9,0)'); d.addColorStop(.5, 'rgba(18,12,9,1)'); d.addColorStop(1, 'rgba(18,12,9,0)'); g.fillStyle = d; g.fillRect(dx - w / 2, 0, w, H); } }
      if (pd) { // a lâmina de ouro passa e deixa o mármore
        const inc = H * .34, lg = Math.max(W * .42, 240), x = mis(-lg - inc, W + inc, sua(faixa)), L = lugar('d', 1.06 - .06 * sua(tr(p, .8, 1)), 0, 0);
        g.save(); if (faixa < 1) { g.beginPath(); g.moveTo(-1, 0); g.lineTo(x + inc + lg * .4, 0); g.lineTo(x + lg * .4, H); g.lineTo(-1, H); g.clip(); } if (x + inc + lg * .4 > 0) plano('d', tr(p, .80, .965) * 16, L); g.restore();
        if (faixa < 1) { g.save(); g.transform(1, 0, -inc / H, 1, x + inc, 0); const sm = g.createLinearGradient(lg, 0, lg + 60, 0); sm.addColorStop(0, 'rgba(14,7,3,.6)'); sm.addColorStop(1, 'rgba(14,7,3,0)'); g.fillStyle = sm; g.fillRect(lg, -2, 60, H + 4); const d = g.createLinearGradient(0, 0, lg, 0); for (const [o, c] of [[0, '#8A5716'], [.02, '#FFEFC0'], [.05, '#C98B2E'], [.2, '#F0C265'], [.34, '#FFF1C8'], [.42, '#F3CB74'], [.58, '#A66A1C'], [.7, '#7A4A12'], [.82, '#D9A242'], [.95, '#F7D88E'], [.985, '#FFF6DA'], [1, '#9A6420']]) d.addColorStop(o, c); g.fillStyle = d; g.fillRect(0, -2, lg, H + 4); g.restore(); }
      }
      some(T[0], 1 - tr(p, .045, .095)); some(T[1], tr(p, .11, .145) * (1 - tr(p, .235, .262))); some(T[2], tr(p, .43, .465) * (1 - tr(p, .55, .58))); some(T[3], tr(p, .635, .665) * (1 - tr(p, .752, .785))); some(T[4], tr(p, .90, .95));
      qa.classList.add('sobe'); T[0].style.pointerEvents = p > .08 ? 'none' : ''; const c = p > .757; if (c !== claro) { claro = c; topo(); }
    }
    const alvo = () => lim(-cena.getBoundingClientRect().top / (cena.offsetHeight - H));
    function passo() { const a = alvo(), d = a - atual; atual = Math.abs(d) < .0004 ? a : atual + d * .16; sujo = false; desenha(atual); if ((atual !== a || novo || sujo) && visivel) requestAnimationFrame(passo); else rodando = false; }
    function acorda() { if (!rodando && visivel) { rodando = true; requestAnimationFrame(passo); } }
    mede(); atual = alvo(); acorda();
    addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', () => { mede(); acorda(); });
    new IntersectionObserver(e => { visivel = e[0].isIntersecting; acorda(); }, { rootMargin: '10%' }).observe(cena);
  }
  initCena();

  // desenhe a aliança: a foto 3D troca e a gravação é projetada na parede de dentro
  (function () {
    const f = $('ring'), anel = $('anel'), cv = $('grava'), g = cv.getContext('2d'), tx = $('texto'), ir = $('ring-ir');
    const LG = [.13, .21, .32], NL = ['fina', 'média', 'larga'], NC = { am: 'amarelo', br: 'branco', ro: 'rosé' }, V = [-1.5, -1, 1.5, 1.05];
    const ro = [0, 3.6, 10], ta = [0, 1.32, 0]; const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const F = norm(ta.map((x, i) => x - ro[i])), Rr = norm(cr(F, [0, 1, 0])), U = cr(Rr, F), S = Math.sin(-.72), C = Math.cos(-.72);
    // ângulo no aro e posição na largura -> pixel do canvas
    function pj(an, ax) { const q = [1.193 * Math.cos(an), 1.193 * Math.sin(an), ax], w = [C * q[0] + S * q[2] - ro[0], q[1] + 1.4 - ro[1], -S * q[0] + C * q[2] - ro[2]], k = 5.8 / dt(w, F), x = dt(w, Rr) * k, y = dt(w, U) * k; return [(x - V[0]) / (V[2] - V[0]) * cv.width, (V[3] - y) / (V[3] - V[1]) * cv.height]; }
    function grava() {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const t = tx.value.trim(); if (!t) return; const l = LG[+f.elements.larg.value], co = f.elements.cor.value, alt = Math.min(l * 1.15, .27);
      g.font = 'italic 100px "Sorts Mill Goudy"'; g.textBaseline = 'alphabetic'; const ls = [...t], w = ls.map(c => g.measureText(c).width / 100 * alt * 1.06), tot = w.reduce((a, b) => a + b, 0), abre = 1.62, k = Math.min(1, abre * 1.193 / tot); let s = -tot * k / 2; const meio = 3.86;
      ls.forEach((c, i) => { const a = meio + (s + w[i] * k / 2) / 1.193; s += w[i] * k; const e = 1e-2, o = pj(a, 0), u = pj(a + e, 0), v = pj(a, e), h = alt * k; const ux = (u[0] - o[0]) / (e * 1.193), uy = (u[1] - o[1]) / (e * 1.193), vx = (v[0] - o[0]) / e, vy = (v[1] - o[1]) / e;
        for (const [dx, dy, cor] of [[.9, 1.1, 'rgba(255,248,226,.75)'], [0, 0, co === 'br' ? 'rgba(40,36,33,.88)' : co === 'ro' ? 'rgba(78,28,14,.88)' : 'rgba(74,40,6,.9)']]) { g.setTransform(ux * h / 100, uy * h / 100, vx * h / 100, vy * h / 100, o[0] + dx, o[1] + dy); g.fillStyle = cor; g.fillText(c, -w[i] / alt * 100 / 1.06 / 2, 32); } });
    }
    let n = 0;
    function muda() { const l = +f.elements.larg.value, c = f.elements.cor.value, t = tx.value.trim().replace(/\s+/g, ' '), s = `./assets/r-${c}${l}.webp`; if (!anel.src.endsWith(s.slice(1))) { const v = ++n, i = new Image(); i.onload = () => { if (v !== n) return; anel.src = s; grava(); }; i.src = s; anel.alt = `Aliança de ouro ${NC[c]}, de largura ${NL[l]}`; } else { n++; } grava(); ir.href = ZAP + encodeURIComponent(`Olá! Desenhei uma aliança no site da Giron Joias: ${NL[l] === 'média' ? 'de largura média' : NL[l]}, em ouro ${NC[c]}${t ? `, com a gravação “${t}”` : ''}. Podemos combinar os detalhes?`); }
    f.addEventListener('input', muda); muda(); if (document.fonts) document.fonts.load('italic 40px "Sorts Mill Goudy"').then(grava);
  })();

  // envelope de serviço
  (function () {
    const f = $('env'), risco = $('risco').firstElementChild, rec = $('recado'), ir = $('env-ir'), dono = $('dono'); let ant = -1;
    const PC = [['uma aliança', 'nova'], ['um anel', 'novo'], ['uma corrente', 'nova'], ['uma pulseira', 'nova'], ['um brinco', 'novo']];
    const DS = ['M60 14C86 14 104 28 104 46S86 78 60 78S16 64 16 46S34 14 60 14ZM60 24C80 24 94 34 94 46S80 68 60 68S26 58 26 46S40 24 60 24', 'M60 34C80 34 92 46 92 60S78 84 60 84S28 74 28 60S40 34 60 34ZM60 42C74 42 84 50 84 60S74 76 60 76S36 70 36 60S46 42 60 42M48 34L40 18L50 8H70L80 18L72 34ZM40 18H80M50 8L60 34L70 8', 'M12 10C14 52 40 74 60 74S106 52 108 10M60 74L52 82L60 90L68 82Z', 'M60 20C88 20 108 32 108 47S88 74 60 74S12 62 12 47S32 20 60 20M52 14H68V26H52ZM24 36L32 44M96 36L88 44M34 68L38 58M86 68L82 58', 'M44 10C34 10 34 24 44 24V34M44 34L34 52L44 78L54 52ZM80 10C70 10 70 24 80 24V34M80 34L70 52L80 78L90 52Z'];
    function escreve() {
      const p = +f.elements.peca.value, aj = f.querySelector('input[name=faz][value="1"]'); aj.parentNode.classList.toggle('fora', p === 4); aj.disabled = p === 4; if (p === 4 && aj.checked) f.querySelector('input[name=faz][value="0"]').checked = true;
      const s = +f.elements.faz.value, n = dono.value.trim().replace(/\s+/g, ' '), [a, b] = PC[p]; if (p !== ant) { ant = p; risco.setAttribute('d', DS[p]); risco.classList.remove('traca'); void risco.getBoundingClientRect(); risco.classList.add('traca'); }
      const q = [`Tenho ${a} que precisa de conserto. Posso mandar uma foto por aqui?`, `Tenho ${a} e quero ajustar o tamanho. Como funciona?`, `Tenho ${a} e quero transformar em outra peça. Posso mandar uma foto por aqui?`, `Quero fazer ${a} ${b}. Podemos conversar sobre a ideia?`][s];
      const m = `Olá! ${n ? `Sou ${n} e vi` : 'Vi'} o site da Giron Joias. ${q}`; rec.textContent = m; ir.href = ZAP + encodeURIComponent(m);
    }
    f.addEventListener('input', escreve); escreve();
  })();
})();
