(function () {
  'use strict';
  const raiz = document.documentElement, $ = id => document.getElementById(id);
  const limitar = v => Math.max(0, Math.min(1, v)), trecho = (v, a, b) => limitar((v - a) / (b - a)), suave = t => t * t * (3 - 2 * t);
  const zap = (n, t) => 'https://wa.me/' + n + '?text=' + encodeURIComponent(t);

  /* Água: uma conta por ponto da tela, com o mapa do rio (fundura e distância da rota) para saber onde vai a esteira */
  const VERT = '#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}';
  const AGUA = `#version 300 es
precision highp float; out vec4 cor;
uniform vec2 R,MU; uniform vec4 B; uniform float U,CB,T,SB,EB; uniform sampler2D M,N;
vec3 n3(vec2 p){return texture(N,p).xyz*2.-1.;}
void main(){
  vec2 w=vec2(gl_FragCoord.x/U,gl_FragCoord.y/U+CB); vec4 m=texture(M,(w+1.)/(MU+2.)); float d=m.r,b=SB-m.g,q=abs(m.b);
  vec3 a=n3(w*vec2(.115,.085)+vec2(.006,-.018)*T),c=n3(w*vec2(.31,.23)+vec2(-.018,-.034)*T),e=n3(w*vec2(.78,.52)+vec2(.03,-.07)*T);
  vec2 n=a.xy*.55+c.xy*.8+e.xy*.55; float mar=1.-smoothstep(5.,17.,b);
  // esteira: dois braços, rastro branco no meio e ondas atravessadas
  float L=7.*EB, ab=.62*EB*2.+.27*max(b+L*.55,0.); float dentro=step(-L*.6,b);
  float br=exp(-pow((q-ab+.10*c.z)/(.11+.018*max(b,0.)),2.))*dentro*exp(-max(b,0.)/7.5);
  float ra=exp(-pow(q/(.50*EB*2.+.045*b),2.))*smoothstep(L*.62,L*.80,b)*exp(-(b-L*.7)/5.5);
  float ond=sin(b*4.6-q*q*.9)*smoothstep(ab,ab*.55,q)*dentro*exp(-max(b,0.)/8.)*mar;
  n+=vec2(0.,ond*.55)+vec2(sign(m.b)*br*.9,0.);
  float grande=a.z*.5+.5;
  vec3 fundo=mix(vec3(.018,.225,.190),vec3(.030,.330,.270),smoothstep(.2,.8,grande));
  float raso=1.-smoothstep(0.,1.25,d); fundo=mix(fundo,vec3(.16,.46,.33),raso*.62); fundo=mix(fundo,vec3(.62,.60,.40),(1.-smoothstep(0.,.30,d))*.62);
  float luz=dot(n,normalize(vec2(-.62,.55)));
  vec3 k=fundo*(1.+.30*luz); k+=vec3(.10,.17,.17)*smoothstep(.25,1.35,luz)*.55; k*=1.-.22*smoothstep(.2,1.3,-luz);
  // reflexo de nuvem, bem de leve, e faíscas de sol
  k=mix(k,vec3(.36,.56,.56),.13*smoothstep(.55,.95,n3(w*.034+vec2(.0,.003)*T).z*.5+.5+.06*luz));
  vec3 f=n3(w*vec2(1.25,.95)+vec2(.05,.02)*T),g=n3(w*vec2(1.7,1.3)-vec2(.03,.06)*T); float sol=smoothstep(.62,.98,f.z*.62+g.x*.55+luz*.12); k+=vec3(1.,.97,.86)*sol*.55*(.35+.65*smoothstep(.45,.8,grande));
  // rede de luz no raso
  k+=vec3(.55,.60,.42)*pow(1.-abs(f.z),7.)*raso*.22;
  vec2 fl=vec2(m.b*1.1,(m.g+T*.55)*.8); float es=n3(fl*vec2(.62,.42)).z*.5+n3(fl*vec2(1.9,1.1)+.3).z*.6; 
  float esp=ra*smoothstep(-.35,.75,es+ra*.55)*.95+br*smoothstep(-.1,.7,es+br*.6)*.85; k=mix(k,vec3(.90,.97,.94),clamp(esp,0.,.92)); k+=vec3(.05,.16,.14)*ra*.6;
  // sombra do barco e espuma no casco
  vec2 l=w-B.xy; vec2 v=vec2(B.w*l.x-B.z*l.y,B.z*l.x+B.w*l.y)/EB; vec2 vs=v-vec2(B.w*.85+B.z*.5,B.z*.85-B.w*.5)*.95; float cy=clamp(vs.y,-5.,2.6); float sh=length(vec2(vs.x*(1.+.12*max(0.,vs.y)),vs.y-cy))-1.35; k*=1.-.52*(1.-smoothstep(-.25,.45,sh));
  float larg=1.70*pow(max(0.,1.-pow(max((v.y+1.)/6.1,0.),2.2)),.8); float ca=abs(v.x)-larg; if(v.y<5.&&v.y>-5.1)k=mix(k,vec3(.92,.98,.95),(1.-smoothstep(.02,.30,ca+.16*c.z))*.75*smoothstep(-5.,2.,v.y));
  float mg=exp(-pow((d-.05-.035*sin(T*.9+w.y*2.+a.x*5.))/.035,2.)); k=mix(k,vec3(.86,.92,.84),mg*.42);
  cor=vec4(k,1.);
}`;

  function cena() {
    const secao = $('inicio'), pino = secao.querySelector('.cena__pino'), mundo = $('mundo'), tela = $('agua'), barco = $('barco'), abre = secao.querySelector('.abre'), selo = $('selo'), veu = $('veu');
    if (!raiz.classList.contains('motion') || !window.RIO) return;
    const g = tela.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!g) { raiz.classList.remove('motion'); return; }
    const vertical = matchMedia('(max-width: 760px), (max-aspect-ratio: 1/1)'), paradas = [...mundo.querySelectorAll('.parada')], aves = [...mundo.querySelectorAll('.garca')], folhas = [...mundo.querySelectorAll('.margem')];
    let nome = '', r, rota, u, W, H, s0, tab, y0, esc, prog, uni = {}, mapa, visivel = true, rodando = false, mostrado = 0, ultimo = 0, vez = 0, antes = 0, media = 16, nitidez = 1;

    function faz(t, src) { const o = g.createShader(t); g.shaderSource(o, src); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; }
    try { prog = g.createProgram(); g.attachShader(prog, faz(g.VERTEX_SHADER, VERT)); g.attachShader(prog, faz(g.FRAGMENT_SHADER, AGUA)); g.linkProgram(prog); g.useProgram(prog); } catch (e) { raiz.classList.remove('motion'); return; }
    ['R', 'MU', 'B', 'U', 'CB', 'T', 'SB', 'EB', 'M', 'N'].forEach(n => uni[n] = g.getUniformLocation(prog, n)); g.uniform1i(uni.M, 0); g.uniform1i(uni.N, 1);
    (function ruido() { // onda que se repete sem emenda: inclinação em x e y, e altura
      const n = 256, h = new Float32Array(n * n), sem = (i, j, p) => { const v = Math.sin(((i % p + p) % p) * 127.1 + ((j % p + p) % p) * 311.7 + p) * 43758.5453; return v - Math.floor(v); };
      for (const [p, a] of [[8, 1], [16, .62], [32, .36], [64, .16]]) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x / n * p, Y = y / n * p, i = Math.floor(X), j = Math.floor(Y), f = suave(X - i), q = suave(Y - j); h[y * n + x] += a * ((sem(i, j, p) * (1 - f) + sem(i + 1, j, p) * f) * (1 - q) + (sem(i, j + 1, p) * (1 - f) + sem(i + 1, j + 1, p) * f) * q - .5); }
      const d = new Uint8Array(n * n * 4), b = v => Math.max(0, Math.min(255, 127.5 + 127.5 * v)); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = (y * n + x) * 4; d[o] = b((h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n]) * 7); d[o + 1] = b((h[(y + 1) % n * n + x] - h[(y + n - 1) % n * n + x]) * 7); d[o + 2] = b(h[y * n + x] * 1.35); d[o + 3] = 255; }
      g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, n, n, 0, g.RGBA, g.UNSIGNED_BYTE, d); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    })();
    const ponto = s => { const k = Math.max(0, Math.min(rota.P.length - 1.001, s / rota.passo)), i = k | 0, f = k - i, a = rota.P[i], b = rota.P[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
    function mapear() {
      const q = 10, w = Math.round((r.W + 2) * q), h = Math.round((r.H + 2) * q), d = new Float32Array(w * h * 4), P = rota.P; let ini = 0;
      for (let j = 0; j < h; j++) { const y = (j + .5) / q - 1; while (ini < P.length - 1 && P[ini][1] < y - 4) ini++; for (let i = 0; i < w; i++) { const x = (i + .5) / q - 1; let m = 1e9, k = ini; for (let n = ini; n < P.length && P[n][1] < y + 4; n += 2) { const e = (P[n][0] - x) ** 2 + (P[n][1] - y) ** 2; if (e < m) { m = e; k = n; } } const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ex = x - P[k][0], ey = y - P[k][1], o = (j * w + i) * 4; d[o] = RIO.agua(r, x, y); d[o + 1] = k * rota.passo + (ex * dx + ey * dy) / l; d[o + 2] = Math.max(-9, Math.min(9, (ex * dy - ey * dx) / l)); } }
      g.activeTexture(g.TEXTURE0); if (!mapa) mapa = g.createTexture(); g.bindTexture(g.TEXTURE_2D, mapa); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.FLOAT, d); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    }
    function medir() {
      const n = vertical.matches ? 'cel' : 'pc'; W = pino.clientWidth; H = pino.clientHeight;
      if (n !== nome) { nome = n; r = RIO.RIOS[n]; rota = RIO.rota(r); mapear(); const poe = q => folhas.forEach((f, i) => { if (q(i)) f.src = './assets/' + nome + '-margem' + i + '.webp'; }); poe(i => i === 3); const resto = () => poe(i => i < 3); if (document.readyState === 'complete') resto(); else addEventListener('load', resto); }
      u = W / r.W; const e = Math.min(devicePixelRatio || 1, n === 'pc' ? .8 : 1) * nitidez; tela.width = Math.round(W * e); tela.height = Math.round(H * e); g.viewport(0, 0, tela.width, tela.height);
      mundo.style.height = r.H * u + 'px'; mundo.style.setProperty('--u', u + 'px'); barco.style.height = 14 * r.barco * u + 'px';
      let i0 = 0; const yi = n === 'pc' ? 5.1 : 6.3; while (rota.P[i0][1] < yi) i0++; s0 = i0 * rota.passo;
      const fim = abre.offsetTop + abre.offsetHeight; y0 = n === 'pc' ? H * .53 : Math.max(H * .60, fim + 14 + 7 * r.barco * u * .97);
      esc = rota.T - s0;
    }
    const alvo = () => limitar((parseFloat(getComputedStyle(pino).top) - secao.getBoundingClientRect().top) / Math.max(1, secao.offsetHeight - H));
    function pinta(p, t) {
      const q = p / .85, s = s0 + esc * limitar(q), c = ponto(s), a = ponto(s - .9), b = ponto(s + .9 > rota.T ? rota.T : s + .9), ang = Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.sin(t * .8) * .010;
      const ys = y0 + (H * (nome === 'pc' ? .56 : .60) - y0) * suave(limitar(q * 5)) + (H * .47 - H * (nome === 'pc' ? .56 : .60)) * suave(trecho(q, .82, 1)), cb = Math.max(0, Math.min(r.H - H / u, c[1] - (H - ys) / u));
      const topo = H - (r.H - cb) * u; mundo.style.transform = 'translate3d(0,' + topo.toFixed(2) + 'px,0)';
      const bx = c[0] * u, by = (r.H - c[1]) * u; barco.style.transform = 'translate3d(' + bx.toFixed(2) + 'px,' + by.toFixed(2) + 'px,0) translate(-50%,-60%) rotate(' + (ang * 57.2958).toFixed(2) + 'deg) scale(' + (1 + .006 * Math.sin(t * 1.3)).toFixed(4) + ')';
      const cb0 = Math.max(0, ponto(s0)[1] - (H - y0) / u); const sai = nome === 'pc' ? 0 : trecho(p, .006, .032); paradas[0].style.opacity = nome === 'pc' ? '' : trecho(p, .030, .058).toFixed(3); abre.style.transform = 'translate3d(0,' + (nome === 'pc' ? (cb - cb0) * u : -sai * 40).toFixed(1) + 'px,0)'; abre.style.opacity = (1 - sai).toFixed(3); abre.style.visibility = sai === 1 ? 'hidden' : '';
      paradas.forEach(x => { const o = x.offsetTop + topo; const k = suave(trecho(o + x.offsetHeight * .5, -40, H * .2)); x.style.setProperty('--k', k.toFixed(3)); x.style.setProperty('--b', Math.sin(t * .9 + o * .001).toFixed(3)); });
      const il = r.ilhas[0], v = trecho(c[1], il[1] - (nome === 'pc' ? 4.2 : 4.6), il[1] + (nome === 'pc' ? 6 : 5.5)); aves.forEach((x, i) => { const k = trecho(v, i * .055, i * .055 + .72), z = k * k * (3 - 2 * k), d = nome === 'pc' ? [[7, 4.6], [9, 6.5], [4.5, 6.8], [10.5, 3.2], [2.2, 7.6]][i] : [[-5.2, 6.4], [-3.4, 7.8], [-6.4, 4.2], [-1.6, 7.2], [-5.6, 8.6]][i], o = [[-.6, .3], [.5, .1], [0, -.5], [.8, .5], [-.9, -.2]][i], X = (il[0] + o[0] * il[2] + d[0] * z) * u, Y = (r.H - il[1] - o[1] * il[3] - d[1] * z) * u, gi = Math.atan2(d[0], d[1]) * 57.3 * Math.min(1, k * 4); x.style.transform = 'translate3d(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px,0) translate(-50%,-50%) rotate(' + gi.toFixed(1) + 'deg) scale(' + (.62 + .75 * z).toFixed(3) + ')'; x.style.opacity = (1 - trecho(k, .78, 1)).toFixed(3); x.style.setProperty('--a', (z * 1.6 * u).toFixed(0) + 'px'); x.classList.toggle('voa', k > 0 && k < 1); });
      const f = trecho(p, .82, .935); veu.style.opacity = (suave(limitar(f * 1.5)) * .93).toFixed(3); selo.style.setProperty('--f', f.toFixed(3)); selo.classList.toggle('pronto', f > .55); selo.style.visibility = f > 0 ? 'visible' : 'hidden'; barco.style.opacity = (1 - trecho(f, .25, .7)).toFixed(3);
      const e = tela.width / W; g.uniform2f(uni.R, tela.width, tela.height); g.uniform2f(uni.MU, r.W, r.H); g.uniform1f(uni.U, u * e); g.uniform1f(uni.CB, cb); g.uniform1f(uni.T, t % 1000); g.uniform1f(uni.SB, s); g.uniform1f(uni.EB, r.barco); g.uniform4f(uni.B, c[0], c[1], Math.sin(ang), Math.cos(ang)); g.drawArrays(g.TRIANGLES, 0, 3);
      if (!vez) { vez = 1; pino.classList.add('viva'); }
    }
    // um laço só: água viva enquanto a cena aparece; dorme fora dela, com a aba escondida ou no modo calmo
    function passo(ms) { if (!visivel || document.hidden) { rodando = false; return; } if (antes && ms - antes < 200) media += (ms - antes - media) * .04; antes = ms; if (media > 27 && nitidez > .6) { nitidez = .6; media = 16; medir(); } // aparelho lento: água um pouco menos nítida
      const q = alvo(), d = q - mostrado; mostrado += d * .16; if (Math.abs(d) < .0003) mostrado = q; if (Math.abs(d) > .0003 || ms - ultimo > 30) { pinta(mostrado, ms / 1000); ultimo = ms; } requestAnimationFrame(passo); }
    function acorda() { if (!rodando && visivel && !document.hidden) { rodando = true; requestAnimationFrame(passo); } }
    new IntersectionObserver(e => { visivel = e[0].isIntersecting; acorda(); }, { rootMargin: '10px' }).observe(secao); document.addEventListener('visibilitychange', acorda);
    medir(); mostrado = alvo(); acorda(); let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw || Math.abs(pino.clientHeight - H) > 2) { lw = innerWidth; medir(); acorda(); } });
    if (document.fonts) document.fonts.ready.then(() => { medir(); });
  }

  function bordo() { // conhecer o barco visto de cima
    const bs = [...document.querySelectorAll('.ponto')], t = $('b-texto'); if (!bs.length) return;
    const vai = b => { bs.forEach(x => x.setAttribute('aria-pressed', x === b)); t.innerHTML = ''; const h = document.createElement('h3'), p = document.createElement('p'); h.textContent = b.dataset.t; p.textContent = b.dataset.x; t.append(h, p); };
    bs.forEach(b => b.addEventListener('click', () => vai(b)));
  }

  function montar() {
    const f = $('monta'), n = $('m-n'), g = $('m-gente'); let q = 4;
    const cores = ['#f1d58c', '#ffffff', '#ff7a2f', '#7fd6cf', '#f3b6c8', '#ffd23e'];
    function gente() { n.textContent = q > 20 ? '20 ou mais' : q; $('m-menos').disabled = q < 2; $('m-mais').disabled = q > 20; while (g.children.length > Math.min(q, 21)) g.lastChild.remove(); while (g.children.length < Math.min(q, 21)) { const i = document.createElement('i'); i.style.background = cores[g.children.length % 6]; g.append(i); } }
    function escreve() {
      const nome = $('m-nome').value.trim(), quando = f.quando.value, mes = $('m-mes').value, x = [f.crianca.checked && 'criança', f.idoso.checked && 'pessoa idosa'].filter(Boolean), quem = f.falar.value; $('m-meses').hidden = quando !== 'mes';
      const d = quando === 'mes' ? 'em ' + mes : quando, pes = q > 20 ? 'mais de 20 pessoas' : q === 1 ? 'uma pessoa' : q + ' pessoas';
      const m = 'Olá! ' + (nome ? 'Aqui é ' + nome + '. ' : '') + 'Vi o site da Escuna Princesinha do Mar e quero saber do passeio ' + d + ', para ' + pes + '.' + (x.length ? ' Vai ' + x.join(' e ') + ' com a gente.' : '') + (f.fechado.checked ? ' Queremos um passeio só para o nosso grupo.' : '') + ' Que dias e horários vocês têm, e qual é o valor?';
      $('m-texto').textContent = m; $('m-envia').href = zap(quem, m); $('m-quem').textContent = quem === '5527999851964' ? 'Thiago' : 'Luisa';
    }
    $('m-menos').addEventListener('click', () => { q = Math.max(1, q - 1); gente(); escreve(); }); $('m-mais').addEventListener('click', () => { q = Math.min(21, q + 1); gente(); escreve(); });
    f.addEventListener('input', escreve); f.addEventListener('submit', e => { e.preventDefault(); $('m-envia').click(); });
    const h = new Date().getMonth(); $('m-mes').selectedIndex = (h + 1) % 12; g.textContent = ''; gente(); escreve();
  }
  function menu() {
    const b = $('menu'), d = $('gaveta'), abre = v => { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); d.hidden = !v; };
    b.addEventListener('click', () => abre(d.hidden)); d.addEventListener('click', e => { if (e.target.closest('a')) abre(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !d.hidden) { abre(false); b.focus(); } });
  }
  function sacola() { const c = [...document.querySelectorAll('.leva input')], r = $('l-res'); c.forEach(x => x.addEventListener('change', () => { const n = c.filter(y => y.checked).length; r.textContent = n === c.length ? 'Tudo na sacola. Pode embarcar.' : n ? (c.length - n === 1 ? 'Falta um.' : 'Faltam dois.') : 'Toque no que já separou.'; })); }
  cena(); bordo(); montar(); menu(); sacola();
})();
