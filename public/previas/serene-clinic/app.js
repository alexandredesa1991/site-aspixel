(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  const faixa = function (v, a, b) { return lim((v - a) / (b - a)); };
  const suave = function (t) { return t * t * (3 - 2 * t); };
  const raiz = document.documentElement;
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Um laço só para a página: cada tarefa devolve true enquanto ainda tem o que mover. */
  const tarefas = []; let rodando = false;
  function passo(agora) { let mais = false; for (const t of tarefas) if (t(agora)) mais = true; if (mais) requestAnimationFrame(passo); else rodando = false; }
  function acordar() { if (!rodando) { rodando = true; requestAnimationFrame(passo); } }

  function menu() {
    const b = $('menu'), g = $('gaveta'), topo = $('cabecalho');
    const abre = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; topo.classList.toggle('aberto', v); };
    b.addEventListener('click', function () { abre(g.hidden); });
    g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
    const cena = $('cena'), barra = $('barra');
    const olha = function () { const f = cena.getBoundingClientRect().bottom; topo.classList.toggle('solto', f < window.innerHeight - 24); barra.classList.toggle('sobe', f < window.innerHeight * 0.5); };
    olha(); window.addEventListener('scroll', olha, { passive: true });
  }

  /* Cena: o orvalho escorre pelo vidro e escreve o nome. */
  function cena() {
    if (!raiz.classList.contains('cena-viva')) return;
    const secao = $('cena'), palco = $('palco'), tela = $('vidro');
    const agua = window.criarOrvalho && window.criarOrvalho(tela);
    if (!agua) { raiz.classList.remove('cena-viva'); return; }
    let W = 0, H = 0, p = 0, inicio = 0, visivel = true, sujo = true;
    const alvo = function () { return lim(-secao.getBoundingClientRect().top / Math.max(1, secao.offsetHeight - H)); };
    function medir() {
      if (palco.clientWidth === W && Math.abs(palco.clientHeight - H) < 90) return;
      W = palco.clientWidth; H = palco.clientHeight; const largo = W >= 820;
      const r = $('abre').getBoundingClientRect(), q = palco.getBoundingClientRect(), m = largo ? 34 : 14;
      const caixas = [$('fala'), $('dica')].map(function (e) { const k = e.getBoundingClientRect(); return { a: k.left - q.left - 16, b: k.right - q.left + 16, c: k.top - q.top - 22, d: k.bottom - q.top + 10 }; }).filter(function (k) { return k.b > k.a + 40; });
      const cx = { a: r.left - q.left - m, b: r.right - q.left + m, c: r.top - q.top - m, d: r.bottom - q.top + m };
      const livre = function (x, y, g) { if (y < 86 && g > 3 && (x < 330 || y < 60)) return 0; for (const k of caixas) if (g > 6 && x + g > k.a && x - g < k.b && y + g > k.c && y - g < k.d) return 0; return x + g > cx.a && x - g < cx.b && y + g > cx.c && y - g < cx.d ? (g < 4 ? 0.08 : 0) : 1; };
      const mw = largo ? Math.min(W * 0.74, 1240) : W * 0.89;
      if (!agua.medir(W, H, livre, { x: (W - mw) / 2, y: H * (largo ? 0.40 : 0.33), w: mw, calma: { a: W / 2 - (largo ? 260 : 170), b: W / 2 + (largo ? 260 : 170), c: H * (largo ? 0.57 : 0.46), d: H * (largo ? 0.86 : 0.8) } })) raiz.classList.remove('cena-viva');
      sujo = true;
    }
    function mostra(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < 0.01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }
    function textos() {
      const s = faixa(p, 0.05, 0.16); mostra($('abre'), 1 - s, -s * 46); $('dica').style.opacity = (1 - faixa(p, 0, 0.06)).toFixed(3);
      const e = suave(faixa(p, 0.20, 0.29)), f = faixa(p, 0.46, 0.54); mostra($('fala'), e * (1 - f), (1 - e) * 34 - f * 26);
      const a = suave(faixa(p, 0.76, 0.88)); mostra($('assina'), a, (1 - a) * 34); $('bruma').style.opacity = faixa(p, 0.6, 0.9).toFixed(3);
      $('cabecalho').classList.toggle('dia', p > 0.5);
    }
    tarefas.push(function (agora) {
      if (!visivel) return false;
      if (!inicio) inicio = agora;
      const t = alvo(), nasce = lim((agora - inicio) / 1900);
      p += (t - p) * 0.17; if (Math.abs(t - p) < 0.0005) p = t;
      textos(); const vivo = agua.desenhar(p, nasce, agora); sujo = false;
      return p !== t || nasce < 1 || vivo;
    });
    medir(); p = alvo(); textos();
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel) acordar(); }).observe(secao);
    window.addEventListener('scroll', acordar, { passive: true });
    window.addEventListener('resize', function () { medir(); acordar(); });
    palco.addEventListener('click', function (e) { if (e.target.closest('a')) return; const q = palco.getBoundingClientRect(); agua.tocar(e.clientX - q.left, e.clientY - q.top, performance.now()); acordar(); });
    acordar();
  }

  /* Laser fracionado: bloco de vidro atravessado por colunas de luz. */
  function laser() {
    const c = $('bloco'), x = c.getContext('2d'), campo = $('pontos'), msg = $('laser-msg');
    const FALA = ['Pontos bem afastados: quase toda a pele fica intacta. Sessão mais leve.', 'Pontos afastados: a maior parte da pele fica intacta.', 'Pontos a meia distância: sobra bastante pele intacta entre eles.', 'Pontos próximos: sessão mais intensa, com mais cuidado nos dias seguintes.', 'Pontos bem próximos: a sessão mais intensa, e a que pede mais dias de cuidado.'];
    const QT = [4, 5, 7, 9, 12]; let n = QT[2], ini = -1, a = calmo ? 1 : 0, visto = calmo;
    const S = 47, CX = 600, CY = 130, LX = 10, LZ = 10, LY = 5.4;
    const P = function (u, y, v) { return [CX + (u - v) * S * 0.98, CY + (u + v) * S * 0.44 + y * S]; };
    const poli = function (ps, f) { x.beginPath(); ps.forEach(function (q, i) { x[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); x.closePath(); x.fillStyle = f; x.fill(); };
    function grad(a, b, cs) { const g = x.createLinearGradient(a[0], a[1], b[0], b[1]); cs.forEach(function (k) { g.addColorStop(k[0], k[1]); }); return g; }
    function desenha(k) {
      x.clearRect(0, 0, 1200, 860);
      const b = P(LX / 2, LY + 0.4, LZ / 2); x.save(); x.translate(b[0], b[1] + 70); x.scale(1, 0.34); const so = x.createRadialGradient(0, 0, 60, 0, 0, 520); so.addColorStop(0, 'rgba(0,14,18,.75)'); so.addColorStop(1, 'rgba(0,14,18,0)'); x.fillStyle = so; x.fillRect(-600, -600, 1200, 1200); x.restore();
      const t0 = P(0, 0, 0), t1 = P(LX, 0, 0), t2 = P(LX, 0, LZ), t3 = P(0, 0, LZ), b1 = P(LX, LY, 0), b2 = P(LX, LY, LZ), b3 = P(0, LY, LZ);
      poli([t3, t2, b2, b3], grad(t3, b2, [[0, 'rgba(120,205,204,.50)'], [.5, 'rgba(38,120,128,.52)'], [1, 'rgba(10,60,70,.78)']]));
      poli([t2, t1, b1, b2], grad(t1, b2, [[0, 'rgba(70,160,164,.42)'], [1, 'rgba(6,44,54,.88)']]));
      // colunas de luz: do fundo para a frente
      x.globalCompositeOperation = 'lighter'; const cols = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cols.push([(i + 0.5) / n * LX, (j + 0.5) / n * LZ, i + j]);
      cols.sort(function (p, q) { return p[2] - q[2]; });
      const forca = Math.min(1, 7 / n), larg = 3.1;
      cols.forEach(function (q) {
        const d = lim(k * 1.7 - q[2] / (2 * n) * 0.7), y = LY * 0.74 * (1 - Math.pow(1 - d, 3)); if (d <= 0) return;
        const a = P(q[0], 0, q[1]), f = P(q[0], y, q[1]), g = x.createLinearGradient(0, a[1], 0, f[1]); g.addColorStop(0, 'rgba(225,255,252,' + (0.85 * forca) + ')'); g.addColorStop(.6, 'rgba(120,225,222,' + (0.38 * forca) + ')'); g.addColorStop(1, 'rgba(80,200,200,0)');
        x.fillStyle = g; x.fillRect(a[0] - larg, a[1], larg * 2, f[1] - a[1]); x.globalAlpha = .22; x.fillRect(a[0] - larg * 3, a[1], larg * 6, f[1] - a[1]); x.globalAlpha = 1;
      });
      x.globalCompositeOperation = 'source-over';
      // face de cima: vidro fosco, com brilho
      poli([t0, t1, t2, t3], grad(t0, t2, [[0, 'rgba(236,252,250,.72)'], [.45, 'rgba(150,214,213,.50)'], [1, 'rgba(210,244,241,.66)']]));
      x.save(); x.beginPath(); [t0, t1, t2, t3].forEach(function (q, i) { x[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); x.clip(); const br = x.createRadialGradient(430, 250, 10, 430, 250, 330); br.addColorStop(0, 'rgba(255,255,255,.75)'); br.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = br; x.fillRect(0, 0, 1200, 860); x.restore();
      cols.forEach(function (q) {
        const d = lim(k * 1.7 - q[2] / (2 * n) * 0.7); if (d <= 0) return; const a = P(q[0], 0, q[1]);
        x.save(); x.translate(a[0], a[1]); x.scale(1, 0.46); x.fillStyle = 'rgba(8,66,76,' + 0.62 * d + ')'; x.beginPath(); x.arc(0, 0, 11.5, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,' + d + ')'; x.beginPath(); x.arc(0, 2, 6.2, 0, 7); x.fill(); x.restore();
        x.globalCompositeOperation = 'lighter'; const h = x.createRadialGradient(a[0], a[1], 1, a[0], a[1], 24); h.addColorStop(0, 'rgba(190,255,250,' + .5 * d * forca + ')'); h.addColorStop(1, 'rgba(190,255,250,0)'); x.fillStyle = h; x.fillRect(a[0] - 24, a[1] - 24, 48, 48); x.globalCompositeOperation = 'source-over';
      });
      // arestas que pegam luz
      x.lineJoin = 'round'; x.lineWidth = 2.4; x.strokeStyle = 'rgba(245,255,254,.92)'; x.beginPath(); x.moveTo(t3[0], t3[1]); x.lineTo(t2[0], t2[1]); x.lineTo(t1[0], t1[1]); x.stroke();
      x.lineWidth = 1.4; x.strokeStyle = 'rgba(230,255,253,.55)'; x.beginPath(); x.moveTo(t3[0], t3[1]); x.lineTo(t0[0], t0[1]); x.lineTo(t1[0], t1[1]); x.moveTo(t2[0], t2[1]); x.lineTo(b2[0], b2[1]); x.stroke();
      x.strokeStyle = 'rgba(170,230,228,.35)'; x.beginPath(); x.moveTo(t3[0], t3[1]); x.lineTo(b3[0], b3[1]); x.lineTo(b2[0], b2[1]); x.lineTo(b1[0], b1[1]); x.lineTo(t1[0], t1[1]); x.stroke();
    }
    tarefas.push(function (agora) { if (!visto || a >= 1) return false; if (ini < 0) ini = agora; a = lim((agora - ini) / 1100); desenha(a); return a < 1; });
    desenha(a);
    campo.addEventListener('input', function () { const i = campo.value - 1; n = QT[i]; msg.textContent = FALA[i]; if (calmo) { desenha(1); return; } a = 0.0; ini = performance.now() - 330; acordar(); });
    if (!calmo) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { visto = true; o.disconnect(); acordar(); } }, { threshold: 0.35 }).observe(c);
  }

  /* O sol percorre o arco da primeira visita. */
  function sol() {
    const arco = $('arco'), s = $('sol'), t = arco.getTotalLength(); if (calmo) return; let ult = -1;
    const poe = function () { const r = arco.ownerSVGElement.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; const k = suave(faixa(innerHeight - r.top, innerHeight * 0.1, innerHeight * 1.15)); if (Math.abs(k - ult) < 0.001) return; ult = k; const q = arco.getPointAtLength(t * (0.06 + 0.88 * k)); s.setAttribute('transform', 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ')'); };
    tarefas.push(function () { poe(); return false; }); window.addEventListener('scroll', acordar, { passive: true }); poe();
  }

  /* Recado pronto para o WhatsApp. */
  function recado() {
    const TEMAS = [['', 'Ainda não sei', ''], ['bio', 'Bioestimuladores', 'bioestimuladores de colágeno'], ['laser', 'Laser CO₂ fracionado', 'laser CO₂ fracionado'], ['corpo', 'Protocolos para glúteos', 'os protocolos para glúteos'], ['harmonizacao', 'Harmonização facial', 'harmonização facial']];
    const TURNOS = [['', 'Tanto faz', ''], ['manha', 'Manhã', 'de manhã'], ['tarde', 'Tarde', 'à tarde']];
    const est = { tema: '', turno: '' };
    function texto() {
      const nome = $('nome').value.trim(), t = TEMAS.find(function (k) { return k[0] === est.tema; })[2], h = TURNOS.find(function (k) { return k[0] === est.turno; })[2];
      return 'Olá! ' + (nome ? 'Meu nome é ' + nome + '. ' : '') + 'Vi o site da Serene Clinic e quero marcar uma avaliação' + (t ? ' para saber sobre ' + t : '') + '.' + (h ? ' Para mim é melhor ' + h + '.' : '');
    }
    function atualiza() { const m = texto(); $('recado').textContent = m; $('enviar').href = 'https://wa.me/5527996329060?text=' + encodeURIComponent(m); }
    function monta(onde, lista, chave) {
      lista.forEach(function (k) { const b = document.createElement('button'); b.type = 'button'; b.textContent = k[1]; b.dataset.v = k[0]; b.setAttribute('aria-pressed', k[0] === est[chave]); b.addEventListener('click', function () { escolhe(onde, chave, k[0]); }); onde.appendChild(b); });
    }
    function escolhe(onde, chave, v) { est[chave] = v; onde.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); }); atualiza(); }
    monta($('temas'), TEMAS, 'tema'); monta($('turnos'), TURNOS, 'turno');
    $('nome').addEventListener('input', atualiza); $('monta').addEventListener('submit', function (e) { e.preventDefault(); });
    document.querySelectorAll('[data-tema]').forEach(function (a) { a.addEventListener('click', function () { escolhe($('temas'), 'tema', a.dataset.tema); }); });
    atualiza();
  }

  menu(); cena(); laser(); sol(); recado();
})();
