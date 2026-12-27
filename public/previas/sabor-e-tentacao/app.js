(function () {
  'use strict';
  const $ = id => document.getElementById(id), doc = document.documentElement, mov = doc.classList.contains('motion'); doc.classList.add('js');
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), tr = (v, a, b) => lim((v - a) / (b - a), 0, 1), mix = (a, b, t) => a + (b - a) * t, sua = t => t * t * (3 - 2 * t);
  const mola = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(2, -8 * t) * Math.cos(t * 9);
  const wa = t => 'https://wa.me/5511975178507?text=' + encodeURIComponent(t);

  /* ---------- menu e barra ---------- */
  const menu = $('menu'), gav = $('gaveta');
  const abreMenu = v => { gav.hidden = !v; menu.setAttribute('aria-expanded', v); menu.setAttribute('aria-label', v ? 'Fechar o menu' : 'Abrir o menu'); };
  menu.addEventListener('click', () => abreMenu(gav.hidden));
  gav.addEventListener('click', e => { if (e.target.closest('a')) abreMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !gav.hidden) { abreMenu(false); menu.focus(); } });
  document.addEventListener('click', e => { if (!gav.hidden && !e.target.closest('#cab')) abreMenu(false); });
  const barra = $('barra'), cena = $('cena'), com = $('comanda');
  const verBarra = () => { const r = com.getBoundingClientRect(), a = $('festa').getBoundingClientRect(); barra.classList.toggle('vai', scrollY > 260 && !(r.top < innerHeight * .8 && r.bottom > innerHeight * .4) && !(a.top < innerHeight * .9 && a.top > -innerHeight * .1) && scrollY + innerHeight < document.body.scrollHeight - 60 && !(naMarca && scrollY < cena.offsetTop + cena.offsetHeight - innerHeight * .8)); };

  /* ---------- a cena: uma câmera parada e o tempo passando ---------- */
  let naMarca = false;
  // [progresso, horas] de cada quadro
  const PT = [[0, 15], [.07, 15.6], [.15, 16.4], [.20, 17.3], [.25, 18.1], [.305, 18.8], [.36, 19.4], [.41, 19.9], [.455, 20.3], [.495, 20.7], [.535, 21.1], [.575, 21.6], [.645, 22.2], [.70, 22.7], [.75, 23.1], [.795, 23.4], [1, 23.6]];
  const hora = p => { let i = 0; while (i < PT.length - 2 && p > PT[i + 1][0]) i++; return mix(PT[i][1], PT[i + 1][1], tr(p, PT[i][0], PT[i + 1][0])); };
  const deHora = h => { let i = 0; while (i < PT.length - 2 && h > PT[i + 1][1]) i++; return mix(PT[i][0], PT[i + 1][0], tr(h, PT[i][1], PT[i + 1][1])); };
  if (mov) (function () {
    const palco = $('palco'), quadro = $('quadro'), filme = $('filme'), rel = $('relogio'), ph = $('ph'), pm = $('pm'), abre = $('abre'), toalha = $('toalha'), fim = $('fim'), emb = $('emblema'), chap = $('chapeu'), cart = $('cartela'), brilho = $('brilho');
    const frases = [['f1', .055, .165], ['f2', .185, .315], ['f3', .335, .47], ['f4', .50, .625], ['f5', .665, .815]].map(f => [$(f[0]), f[1], f[2]]);
    const pe = matchMedia('(max-aspect-ratio: 799/1000)'); let v = '', im = [], W = 0, H = 0, bx = [0, 0, 0, 0], alvo = 0, p = 0, viva = true, raf = 0, t0 = 0;
    const PANO = {largo: [51.2, 87.2], alto: [50, 82.6]}, BRASA = {largo: [58, 27, 17], alto: [38, 33, 34]};
    function monta() {
      const n = pe.matches ? 'alto' : 'largo'; if (n !== v) { v = n; filme.textContent = ''; im = Q[v].map((q, i) => { if (!i) return null; const e = new Image(); e.alt = ''; e.decoding = 'async'; if (q.length > 1) { e.style.left = q[1] + '%'; e.style.top = q[2] + '%'; e.style.width = q[3] + '%'; e.style.height = q[4] + '%'; } filme.append(e); return e; }); if (carregou) carrega(); }
      W = palco.clientWidth; H = palco.clientHeight; const a = v === 'largo' ? 1440 / 864 : 720 / 1480; let w = W, h = W / a; if (h < H) { h = H; w = H * a; }
      const fx = v === 'largo' ? .42 : .5, fy = v === 'largo' ? .45 : (W > 599 ? .54 : H < 640 ? .60 : .5); bx = [(W - w) * fx, (H - h) * fy, w, h];
      Object.assign(quadro.style, {left: bx[0] + 'px', top: bx[1] + 'px', width: w + 'px', height: h + 'px'});
      const r = Q.rel[v], R = Math.max(22, r[2] / 100 * w); Object.assign(rel.style, {left: bx[0] + r[0] / 100 * w - R + 'px', top: bx[1] + r[1] / 100 * h - R + 'px', width: 2 * R + 'px', height: 2 * R + 'px'}); rel.firstElementChild.style.scale = r[2] / 100 * w / R;
      const b = BRASA[v]; Object.assign(brilho.style, {left: b[0] - b[2] / 2 + '%', top: b[1] - b[2] * a / 2 + '%', width: b[2] + '%', height: b[2] * a + '%'});
      Fumo.mede(v); mede(); pede();
    }
    let carregou = false; const carrega = () => { carregou = true; im.forEach((e, i) => { if (e && !e.src) e.src = './assets/' + Q[v][i][0]; }); };
    const mede = () => { alvo = lim((scrollY + $('cab').offsetHeight - cena.offsetTop) / (cena.offsetHeight - palco.offsetHeight), 0, 1); };
    const Fumo = (function () {
      const c = $('fumaca'), g = c.getContext('webgl', {premultipliedAlpha: true, alpha: true, antialias: false}); if (!g) return {mede() {}, pinta() {}};
      // x, y (em % do quadro) dos potinhos e da panela, com a área que a fumaça ocupa
      const L = {largo: {a: [3, 40, 36, 52], q: [[21.4, 76], [26.6, 77.5], [15, 79], [19.6, 82.5], [27, 83], [11.2, 85.2], [21.5, 89], [14, 90]]}, alto: {a: [6, 52, 88, 36], q: [[35, 81], [48, 79.5], [62, 80.5], [68, 84], [50, 84.5], [33, 85.5], [45, 89], [60, 88.5]]}};
      const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }, pr = g.createProgram();
      g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
      g.attachShader(pr, sh(g.FRAGMENT_SHADER, 'precision mediump float;varying vec2 u;uniform vec2 q[8];uniform float t,k,r;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float f(vec2 p){return n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3+7.)*.15;}void main(){float s=0.;vec2 x=vec2(u.x*r,u.y);for(int i=0;i<8;i++){vec2 o=vec2(q[i].x*r,q[i].y);float y=(x.y-o.y)/.55;if(y<0.||y>1.)continue;float z=float(i)*7.3;float w=(f(vec2(z,y*2.4-t*.42))-.5)*.34*y+(f(vec2(z+9.,y*6.-t*.8))-.5)*.10*y;float d=(x.x-o.x-w)/(.022+.085*y);float a=exp(-d*d)*smoothstep(0.,.10,y)*pow(1.-y,1.5);s+=a*(.25+1.1*smoothstep(.34,.72,f(vec2((x.x-w)*9.+z,y*4.6-t*.95))));}s=min(.62,s*.42)*k;gl_FragColor=vec4(vec3(1.,.985,.96)*s,s);}'));
      g.linkProgram(pr); g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(pr, 'a'), 2, g.FLOAT, false, 0, 0); const U = n => g.getUniformLocation(pr, n), uq = U('q'), ut = U('t'), uk = U('k'), ur = U('r'); let l = L.largo, vis = true;
      return {mede(v) { l = L[v]; Object.assign(c.style, {left: l.a[0] + '%', top: l.a[1] + '%', width: l.a[2] + '%', height: l.a[3] + '%'}); const w = l.a[2] / 100 * bx[2], h = l.a[3] / 100 * bx[3], e = Math.min(1, 420 / w); c.width = w * e | 0; c.height = h * e | 0; g.viewport(0, 0, c.width, c.height); g.uniform1f(ur, w / h); g.uniform2fv(uq, l.q.flatMap(q => [(q[0] - l.a[0]) / l.a[2], 1 - (q[1] - l.a[1]) / l.a[3]])); }, pinta(t, k) { if (k <= 0) { if (vis) { c.style.visibility = 'hidden'; vis = false; } return; } if (!vis) { c.style.visibility = 'visible'; vis = true; } g.uniform1f(ut, t); g.uniform1f(uk, k); g.drawArrays(g.TRIANGLES, 0, 3); }};
    })();
    const des = (e, o, y) => { e.style.opacity = o; e.style.visibility = o < .01 ? 'hidden' : 'visible'; e.style.transform = y ? `translate3d(0,${y}px,0)` : 'none'; };
    function pinta(t) {
      const h = hora(p); ph.setAttribute('transform', `rotate(${h % 12 * 30})`); pm.setAttribute('transform', `rotate(${h % 1 * 360})`);
      for (let i = 1; i < im.length; i++) { const a = PT[i - 1][0], b = PT[i][0], o = sua(tr(p, mix(a, b, .55), b)); const cheio = i < 7 && p > PT[Math.min(6, i + 1)][0] + .001 && i < 6; im[i].style.opacity = o; im[i].style.visibility = o <= 0 || cheio ? 'hidden' : 'visible'; }
      const ab = 1 - tr(p, .012, .05); des(abre, ab, -26 * (1 - ab)); abre.inert = ab < .5;
      for (const f of frases) { const o = tr(p, f[1], f[1] + .022) * (1 - tr(p, f[2] - .02, f[2])); des(f[0], o, 22 * (1 - tr(p, f[1], f[1] + .03))); }
      const br = tr(p, .12, .19) * (1 - .55 * tr(p, .575, .64)); brilho.style.opacity = br * (.62 + .22 * Math.sin(t * 5.1) * Math.sin(t * 3.3) + .16 * Math.sin(t * 11.7));
      Fumo.pinta(t, 1 - tr(p, .03, .07));
      // o pano dobrado abre em losango e cobre a cozinha
      const q = tr(p, .825, .925), P = PANO[v], X = bx[0] + P[0] / 100 * bx[2], Y = bx[1] + P[1] / 100 * bx[3]; const nm = q > .5; if (nm !== naMarca) { naMarca = nm; verBarra(); }
      if (q > 0) { const e = q * q * (2.2 - 1.2 * q), cx = mix(X, W / 2, sua(q)), cy = mix(Y, H / 2, sua(q)), R = mix(v === 'largo' ? bx[2] * .052 : bx[2] * .13, (W + H) * .56, e), ry = mix(.42, 1, sua(tr(q, 0, .5))); toalha.style.visibility = 'visible'; toalha.style.opacity = tr(q, 0, .06); const u = tr(q * q * (2.2 - 1.2 * q), 0, .15), ti = toalha.firstElementChild; ti.style.transformOrigin = `${X}px ${Y}px`; ti.style.transform = u >= 1 ? 'none' : `rotate(${45 * (1 - u)}deg) scale(${mix(.42, 1, u)})`; toalha.style.clipPath = q >= 1 ? 'none' : `polygon(${cx}px ${cy - R * ry}px,${cx + R}px ${cy}px,${cx}px ${cy + R * ry}px,${cx - R}px ${cy}px)`; } else toalha.style.visibility = 'hidden';
      const s = tr(p, .885, .95), k = tr(p, .925, .975), z = tr(p, .945, .985); fim.style.visibility = s > 0 ? 'visible' : 'hidden'; fim.style.setProperty('--v', tr(s, 0, .5).toFixed(3)); emb.style.opacity = tr(s, 0, .3); emb.style.transform = `scale(${mix(1.5, 1, mola(s))}) rotate(${mix(-14, 0, mola(s))}deg)`; chap.style.opacity = tr(k, 0, .15); chap.style.transform = `translate3d(0,${mix(-260, 0, k < .6 ? Math.pow(k / .6, 2) : 1 - .10 * Math.sin((k - .6) / .4 * Math.PI))}px,0) rotate(${mix(26, 0, k)}deg)`; cart.style.opacity = z; cart.style.transform = `translate3d(0,${24 * (1 - sua(z))}px,0)`; cart.inert = z < .5;
      rel.inert = p > .82; rel.style.visibility = p > .9 ? 'hidden' : 'visible';
    }
    let ult = 0; function laco(t) { raf = 0; t /= 1000; const dt = Math.min(.05, t - ult || .016); ult = t; p += (alvo - p) * (1 - Math.exp(-dt * 9)); if (Math.abs(alvo - p) < .0002) p = alvo; pinta(t); if (viva && !document.hidden && (p !== alvo || p < .07 || (p > .12 && p < .84))) pede(); }
    const pede = () => { if (!raf && viva) raf = requestAnimationFrame(laco); };
    addEventListener('scroll', () => { mede(); pede(); if (!carregou) carrega(); verBarra(); }, {passive: true}); addEventListener('resize', () => { monta(); verBarra(); }); pe.addEventListener('change', monta); document.addEventListener('visibilitychange', pede);
    new IntersectionObserver(e => { viva = e[0].isIntersecting; pede(); }).observe(palco);
    monta(); p = alvo; if (document.readyState === 'complete') setTimeout(carrega, 200); else addEventListener('load', () => setTimeout(carrega, 200)); document.fonts && document.fonts.ready.then(pede);
    // o relógio é o controle: girar o ponteiro adianta a festa; o botão faz a festa passar sozinha
    const yDe = q => cena.offsetTop - $('cab').offsetHeight + q * (cena.offsetHeight - palco.offsetHeight);
    const vaiPara = q => scrollTo({top: yDe(q), behavior: 'instant'});
    let gira = null, passa = 0; let eixo = [0, 0]; const ang = e => Math.atan2(e.clientY - eixo[1], e.clientX - eixo[0]);
    rel.addEventListener('pointerdown', e => { para(); const r = rel.getBoundingClientRect(); eixo = [r.left + r.width / 2, r.top + r.height / 2]; gira = {a: ang(e), h: hora(p), m: 0}; rel.setPointerCapture(e.pointerId); e.preventDefault(); });
    rel.addEventListener('pointermove', e => { if (!gira) return; let d = ang(e) - gira.a; d = Math.atan2(Math.sin(d), Math.cos(d)); gira.a += d; gira.m += Math.abs(d); gira.h = lim(gira.h + d / (Math.PI * 2), 15, 23.45); if (gira.m > .06) vaiPara(deHora(gira.h)); });
    const solta = () => { if (gira && gira.m <= .06) adianta(); gira = null; }; rel.addEventListener('pointerup', solta); rel.addEventListener('pointercancel', () => { gira = null; });
    rel.addEventListener('click', e => { if (e.detail === 0) adianta(); });
    function para() { if (passa) cancelAnimationFrame(passa); passa = 0; }
    function adianta() { para(); const a = p, i = performance.now(), D = 15000 * (1 - a); const f = n => { const q = Math.min(1, (n - i) / D); vaiPara(mix(a, 1, q)); passa = q < 1 ? requestAnimationFrame(f) : 0; }; passa = requestAnimationFrame(f); }
    $('adianta').addEventListener('click', adianta); for (const n of ['wheel', 'touchstart', 'keydown']) addEventListener(n, para, {passive: true});
    window.__sab = {hora, deHora, get p() { return p; }};
  })(); else addEventListener('scroll', verBarra, {passive: true});

  /* ---------- que festa vai ser ---------- */
  const serve = $('serve'), nomes = {infantil: 'Bandeja com mini hot dogs, salgadinhos e docinhos', boteco: 'Bandeja com batata em cestinha de cobre, salgadinhos e escondidinho', pizza: 'Pizza inteira na forma', feijoada: 'Cumbuca de feijoada com acompanhamentos', churrasco: 'Tábua com linguiça e frango grelhados', empresa: 'Bandeja com escondidinhos e saladinhas em potinhos', massas: 'Bandeja com massas em potinhos'}; let festa = 'boteco';
  function troca(f) {
    if (f === festa) return; festa = f; document.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); $('fn').textContent = FESTAS[f][0]; $('fd').textContent = FESTAS[f][1];
    const velha = serve.lastElementChild, nova = new Image(760, 560); nova.alt = nomes[f]; nova.src = './assets/b-' + f + '.webp'; const poe = () => { if (festa !== f) return; serve.append(nova); while (serve.children.length > 2) serve.firstElementChild.remove(); if (!mov) { velha.remove(); return; } velha.animate([{transform: 'none', opacity: 1}, {transform: 'translate3d(-46%,6%,0) rotate(-7deg)', opacity: 0}], {duration: 260, easing: 'ease-in', fill: 'forwards'}).onfinish = () => velha.remove(); nova.animate([{transform: 'translate3d(52%,8%,0) rotate(8deg)', opacity: 0}, {transform: 'translate3d(-2%,0,0) rotate(-1.2deg)', opacity: 1, offset: .7}, {transform: 'none', opacity: 1}], {duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)'}); }; nova.decode ? nova.decode().then(poe, poe) : poe();
  }
  document.querySelectorAll('[data-f]').forEach(b => { b.addEventListener('click', () => troca(b.dataset.f)); b.addEventListener('pointerenter', () => { new Image().src = './assets/b-' + b.dataset.f + '.webp'; }, {once: true}); });
  $('fa').addEventListener('click', () => { const r = document.querySelector(`input[name=tipo][value=${festa}]`); r.checked = true; escreve(); });

  /* ---------- passe o pano ---------- */
  (function () {
    const box = $('esfrega'), c = $('mancha'), x = c.getContext('2d'), suja = $('suja'), fl = $('flanela'), diz = $('panop'), bt = $('limpa'); let pronta = false, limpo = false, ant = null, gasto = 0, robo = 0; const N = 24, M = 16, cel = new Uint8Array(N * M);
    function pinta() { if (!suja.naturalWidth) return; const w = Math.min(1100, box.clientWidth * Math.min(2, devicePixelRatio)) | 0, h = w * box.clientHeight / box.clientWidth | 0; c.width = w; c.height = h; x.globalCompositeOperation = 'source-over'; const e = Math.max(w / 1100, h / 760); x.drawImage(suja, (w - 1100 * e) / 2, (h - 760 * e) / 2, 1100 * e, 760 * e); cel.fill(0); limpo = false; pronta = true; box.classList.add('pronta'); c.style.opacity = 1; c.style.transition = 'none'; diz.textContent = 'A pia ainda está daquele jeito.'; bt.textContent = 'Deixar com a equipe'; poe(box.clientWidth * .5, box.clientHeight * .74); }
    const poe = (X, Y, g) => { fl.style.transform = `translate3d(${X}px,${Y}px,0) rotate(${g || -12}deg)`; };
    function passa(X, Y) {
      if (!pronta || limpo) return; const e = c.width / box.clientWidth, r = Math.max(44, box.clientWidth * .075) * e; x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.lineWidth = r * 2; const a = ant || [X, Y]; for (const [k, al] of [[1, .5], [.78, 1]]) { x.lineWidth = r * 2 * k; x.globalAlpha = al; x.beginPath(); x.moveTo(a[0] * e, a[1] * e); x.lineTo(X * e + .1, Y * e); x.stroke(); } x.globalAlpha = 1;
      const n = Math.ceil(Math.hypot(X - a[0], Y - a[1]) / 12) + 1, R = r / e; for (let i = 0; i <= n; i++) { const px = mix(a[0], X, i / n), py = mix(a[1], Y, i / n); for (let j = 0; j < cel.length; j++) { const u = (j % N + .5) / N * box.clientWidth, w = ((j / N | 0) + .5) / M * box.clientHeight; if ((u - px) ** 2 + (w - py) ** 2 < R * R * .8) cel[j] = 1; } }
      poe(X, Y, -12 + Math.sin((X + Y) / 40) * 16); ant = [X, Y]; let s = 0; for (const q of cel) s += q; s /= cel.length; if (s > .62) acaba(); else if (s > .18) diz.textContent = 'Isso. Já dá para ver o inox.';
    }
    function acaba() { limpo = true; robo && cancelAnimationFrame(robo); robo = 0; c.style.transition = 'opacity .7s'; c.style.opacity = 0; diz.textContent = 'Brilhou. Na festa, quem faz isso é a equipe.'; bt.textContent = 'Sujar de novo'; }
    const pos = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    box.addEventListener('pointerdown', e => { ant = null; passa(...pos(e)); }); box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) { poe(...pos(e)); return; } if (e.pointerType === 'mouse' || ant) passa(...pos(e)); }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) box.addEventListener(n, () => { ant = null; });
    bt.addEventListener('click', () => { if (limpo) { pinta(); return; } if (!pronta) pinta(); if (!mov) { acaba(); return; } if (robo) return; ant = null; const i = performance.now(); const f = n => { const q = (n - i) / 2100; if (q >= 1 || limpo) { if (!limpo) acaba(); return; } const l = q * 5, k = l | 0, t = l - k; passa(box.clientWidth * (k % 2 ? 1 - t : t), box.clientHeight * (.1 + .2 * k + .2 * t * .5)); robo = requestAnimationFrame(f); }; robo = requestAnimationFrame(f); });
    const quando = () => suja.complete && suja.naturalWidth ? pinta() : suja.addEventListener('load', pinta, {once: true}); quando(); let lw = box.clientWidth; addEventListener('resize', () => { if (Math.abs(box.clientWidth - lw) > 4) { lw = box.clientWidth; pinta(); } });
  })();

  /* ---------- comanda ---------- */
  const form = $('form'), NT = {infantil: 'festa infantil', boteco: 'comida de boteco', pizza: 'rodízio de pizza', feijoada: 'feijoada', churrasco: 'churrasco', empresa: 'confraternização de empresa', massas: 'massas'}, junta = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
  function escreve() {
    const q = n => { const e = form.querySelector(`input[name=${n}]:checked`); return e ? e.value : ''; }, tipo = q('tipo'), onde = q('onde'), g = $('gente').value, tem = [...form.querySelectorAll('input[name=tem]:checked')].map(e => e.value), d = $('data').value, cid = $('cidade').value.trim(), nome = $('nome').value.trim(), dt = d ? d.split('-').reverse().join('/') : '';
    $('genteo').textContent = g + (g === '200' ? ' ou mais' : ''); $('c-tipo').textContent = tipo ? NT[tipo] : 'a escolher'; $('c-gente').textContent = g === '200' ? '200 ou mais' : 'umas ' + g; $('c-onde').textContent = (onde || (cid ? '' : 'a combinar')) + (cid ? (onde ? ', ' : '') + cid : ''); $('c-tem').textContent = tem.length ? junta(tem) : 'a conferir'; $('c-data').textContent = dt || 'a combinar';
    let t = 'Olá! Vi o site da Sabor & Tentação e quero um orçamento'; t += tipo ? ` de ${NT[tipo]}` : ' para uma festa'; t += g === '200' ? ' para 200 pessoas ou mais' : ` para umas ${g} pessoas`; if (onde) t += `, ${onde}`; t += '.'; if (cid) t += ` Fica em ${cid}.`; if (tem.length) t += ` No local tem ${junta(tem)}.`; if (dt) t += ` A data é ${dt}.`; if (nome) t += ` Meu nome é ${nome}.`; $('msg').textContent = t; $('envia').href = wa(t);
  }
  form.addEventListener('input', escreve); form.addEventListener('change', escreve); form.addEventListener('submit', e => e.preventDefault()); escreve(); verBarra();
})();
