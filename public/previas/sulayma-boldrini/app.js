(function () {
  'use strict';
  const ZAP = '5527997219089';
  const $ = (id) => document.getElementById(id);
  const raiz = document.documentElement;
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const limitar = (v) => Math.max(0, Math.min(1, v));
  const trecho = (v, a, b) => limitar((v - a) / (b - a));
  const mistura = (a, b, t) => a + (b - a) * t;
  const suave = (t) => t * t * (3 - 2 * t);
  const sair = (t) => 1 - Math.pow(1 - t, 3);

  /* ======================================================================
     1. Cena: ripas de madeira que giram entre o dia lá fora e a sala.
        Cada ripa é uma peça com largura, espessura, quina e sombra própria.
     ====================================================================== */
  const MAX = 10;
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `
precision highp float;
uniform vec2 T; uniform vec4 P[${MAX}]; uniform float qtd,larg,esp,dia,vela,brasa,dupla; uniform vec4 FS_,FV,G;
uniform sampler2D sala,velas,mad,grav;
const float CD=3.1;
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float cr(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
// quanto da luz passa entre as ripas a partir de um ponto
float passa(vec2 q,vec2 L,float mole,float eu){float f=1.;
  for(int j=0;j<${MAX};j++){if(float(j)>=qtd)break;if(abs(float(j)-eu)<.5)continue;vec2 d=vec2(P[j].x,0.)-q;float ao=dot(d,L);if(ao<0.)continue;
    float pe=abs(cr(d,L)),h=larg*.5*abs(cr(P[j].zw,L))+esp*.5*abs(dot(P[j].zw,L));float m=mole*(.25+ao);f*=ss(h-m,h+m,pe);}
  return f;}
float borda=0.;
vec3 foto(vec2 s){vec2 u=FS_.xy+vec2(s.x,-s.y)*FS_.zw;float fora=max(max(-u.y,u.y-1.),max(-u.x,u.x-1.));vec3 c=texture2D(sala,clamp(u,.002,.998)).rgb;borda=ss(.0,.10,fora);return c;}
vec3 chama(vec2 s){vec2 u=FV.xy+vec2(s.x,-s.y)*FV.zw;float fora=max(max(-u.y,u.y-1.),max(-u.x,u.x-1.));vec3 c=texture2D(velas,clamp(u,.002,.998)).rgb;borda=mix(borda,ss(.0,.10,fora),vela);return c;}
vec3 dentro(vec2 s){
  vec3 f=foto(s);float l=dot(f,vec3(.3,.59,.11));
  vec2 q=vec2(s.x*1.34+s.y*.30,1.05);float fx=passa(q,normalize(vec2(-.50,-.86)),.055,-1.);
  vec3 claro=f*(vec3(.36,.345,.345)+vec3(.62,.605,.57)*fx);
  float quente=ss(.0,.35,f.r-f.b);float lamp=ss(.72,1.,l);
  vec3 baixa=pow(f,vec3(1.35))*vec3(.60,.43,.31)*.72+f*lamp*vec3(.75,.42,.18)*.75+f*quente*vec3(.32,.16,.06)*.55;
  vec3 c=mix(baixa,claro,dia);
  if(vela>0.){vec3 v=chama(s);float lv=dot(v,vec3(.3,.59,.11));float br=ss(.60,.98,v.r-v.b*.45);vec3 w=pow(v,vec3(1.7))*vec3(.74,.49,.32)*.86+v*br*vec3(1.15,.66,.26)*.80;c=mix(c,w,vela);}
  return mix(c,vec3(.125,.066,.040),borda);}
vec3 raio(vec2 s){
  vec2 ro=vec2(0.,-CD),rd=vec2(s.x,CD);float tm=9.;vec2 lo=vec2(0.);float eu=-1.,ex=P[0].y;vec2 U=vec2(1.,0.);float bx=0.;
  for(int i=0;i<${MAX};i++){if(float(i)>=qtd)break;vec2 u=P[i].zw,w=vec2(-u.y,u.x),o=ro-vec2(P[i].x,0.);
    vec2 O=vec2(dot(o,u),dot(o,w)),D=vec2(dot(rd,u),dot(rd,w));D+=vec2(D.x==0.?1e-5:0.,D.y==0.?1e-5:0.);
    vec2 h=vec2(larg,esp)*.5,a=(-h-O)/D,b=(h-O)/D,n=min(a,b),x=max(a,b);float t=max(n.x,n.y);
    if(t<min(x.x,x.y)&&t>0.&&t<tm){tm=t;lo=O+D*t;eu=float(i);U=u;bx=n.x>n.y?1.:0.;ex=P[i].y;}}
  if(eu<0.)return dentro(s);
  vec2 W=vec2(-U.y,U.x);vec2 p=ro+rd*tm;float y=s.y*tm;
  float lado=lo.y>0.?1.:-1.,ponta=lo.x>0.?1.:-1.;vec2 n=bx>.5?U*ponta:W*lado;
  float ql=larg*.045,d=larg*.5-abs(lo.x);
  if(bx<.5)n=normalize(mix(U*ponta,n,ss(-ql*.25,ql,d)));else n=normalize(mix(W*lado,n,ss(-esp*.02,esp*.18,esp*.5-abs(lo.y))));
  // madeira
  float tab=mod(eu*3.+(lado>0.?1.:0.),4.),ux=bx>.5?.47+lo.y*.10:clamp(lo.x/larg+.5,.012,.988);
  vec2 uv=vec2((tab+ux)*.25,y*.34+eu*.37+(lado>0.?.21:0.));vec3 m=texture2D(mad,uv).rgb;m*=m*1.15;
  float gr=dot(m,vec3(.33));vec3 N=vec3(n.x,0.,n.y);
  // entalhe da marca, no verso das ripas
  float cava=0.;
  if(lado>0.&&bx<.5&&brasa>0.){vec2 g=vec2((ex-lo.x-G.x)/G.z,(y-G.y)/G.w);vec2 gu=vec2(g.x,g.y)+.5;
    if(gu.x>0.&&gu.x<1.&&gu.y>0.&&gu.y<1.){gu.y=1.-gu.y;vec2 e=vec2(.0022,.003);vec3 k=texture2D(grav,gu).rgb;cava=k.r;
      float dx=texture2D(grav,gu+vec2(e.x,0.)).g-texture2D(grav,gu-vec2(e.x,0.)).g,dy=texture2D(grav,gu+vec2(0.,e.y)).g-texture2D(grav,gu-vec2(0.,e.y)).g;
      N=normalize(N+vec3(dx,-dy,0.)*1.5);}}
  vec3 V=normalize(vec3(-s.x*.5,-s.y*.3,-CD));
  // luz do dia, vinda de fora e da esquerda
  vec2 L=normalize(vec2(-.50,-.86));float so=passa(p+n*.004,L,.05,eu);float lam=max(0.,dot(N,normalize(vec3(L.x,.30,L.y))));
  float cima=.72+.38*ss(-1.,1.,s.y);vec3 Hh=normalize(V+normalize(vec3(L.x,.3,L.y)));float br=pow(max(0.,dot(N,Hh)),26.)*(.5+3.*gr);
  vec3 c=m*(vec3(.20,.19,.20)+vec3(2.05,1.95,1.80)*lam*so*cima)*dia+vec3(1.,.96,.9)*br*so*.20*dia;
  // luz da sala, por trás
  float atr=max(0.,N.z)*.9+max(0.,.35+N.z*.65)*.25;vec3 luzs=mix(vec3(.95,.52,.24)*.95,vec3(1.0,.93,.84)*.9,dia);c+=m*luzs*atr*(1.-brasa*.75);
  c+=m*vec3(.30,.19,.13)*(1.-dia)*.55;
  // vela acesa diante da madeira fechada
  if(brasa>0.){vec3 q=vec3(p.x,y,p.y),lz=vec3(.0,-1.02,-.62)-q;float r2=dot(lz,lz);vec3 l=normalize(lz);float la=max(0.,dot(N,l));vec3 h2=normalize(l+V);
    float s2=pow(max(0.,dot(N,h2)),18.)*(.3+4.*gr);vec3 co=vec3(1.,.64,.34);c=mix(c,m*vec3(.34,.24,.19),brasa*.8);
    c+=(m*la*3.9+s2*.16)*co*(1.7/(.55+r2))*brasa;vec3 l3=normalize(vec3(-.7,.8,-.62));c+=m*max(0.,dot(N,l3))*vec3(.62,.52,.47)*1.0*brasa*(1.-.35*length(s*vec2(.5,.7)));}
  c*=mix(1.,.30,cava*brasa);
  float ju=bx>.5?1.:ss(0.,larg*.03,d);c*=mix(.42,1.,ju);
  c=c/(1.+c*.32);return pow(max(c,0.),vec3(.5));}
void main(){float A=T.x/T.y,px=1./T.y;vec2 s=(gl_FragCoord.xy/T*2.-1.)*vec2(A,1.);
  vec3 c=dupla>.5?(raio(s-vec2(px*.5,0.))+raio(s+vec2(px*.5,0.)))*.5:raio(s);gl_FragColor=vec4(c,1.);}`;

  function motor(tela) {
    const gl = tela.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const pr = gl.createProgram();
    for (const par of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(par[0]); gl.shaderSource(s, par[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { if (!gl.isContextLost()) console.warn(gl.getShaderInfoLog(s)); return null; }
      gl.attachShader(pr, s);
    }
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = {}; ['T', 'P', 'qtd', 'larg', 'esp', 'dupla', 'dia', 'vela', 'brasa', 'FS_', 'FV', 'G', 'sala', 'velas', 'mad', 'grav'].forEach((n) => { u[n] = gl.getUniformLocation(pr, n); });
    ['sala', 'velas', 'mad', 'grav'].forEach((n, i) => gl.uniform1i(u[n], i));
    const textura = (i, src, repete) => {
      const im = new Image(); im.decoding = 'async'; im.src = src;
      return im.decode().then(function () {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        const w = repete ? gl.REPEAT : gl.CLAMP_TO_EDGE; if (repete) gl.generateMipmap(gl.TEXTURE_2D);
        for (const p of [[gl.TEXTURE_MIN_FILTER, repete ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, w]]) gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]);
      });
    };
    return { gl: gl, u: u, pronto: Promise.all([textura(0, './assets/sala.webp'), textura(2, './assets/madeira.webp', true)]),
      resto: () => Promise.all([textura(1, './assets/vela.webp'), textura(3, './assets/gravura.webp')]) };
  }

  function cena() {
    const cx = $('topo'), palco = $('palco'), tela = $('ripas');
    if (!cx || semMovimento) return;
    const m = motor(tela); if (!m) return;
    raiz.classList.add('motion');
    const gl = m.gl, u = m.u, falas = [$('f1'), $('f2'), $('f3'), $('f4')], P = new Float32Array(MAX * 4);
    let W, H, A, dens, wide, n, passo, casa = [], visto = 0, entra = 0, rodando = false, vivo = false, tudo = false, antes = 0, lentos = 0, teto = 2;

    function medir() {
      W = palco.clientWidth; H = palco.clientHeight; A = W / H; wide = W >= 900;
      dens = Math.min(devicePixelRatio || 1, teto, wide ? 1.4 : 1.6);
      tela.width = Math.round(W * dens); tela.height = Math.round(H * dens); gl.viewport(0, 0, tela.width, tela.height);
      n = wide ? 9 : W > 560 ? 7 : 5; passo = 2 * A / (n - 0.12);
      casa = []; for (let i = 0; i < n; i++) casa.push((i - (n - 1) / 2) * passo);
      gl.uniform2f(u.T, tela.width, tela.height); gl.uniform1f(u.qtd, n); gl.uniform1f(u.dupla, dens < 1.35 ? 1 : 0); gl.uniform1f(u.larg, passo * 0.985); gl.uniform1f(u.esp, passo * (wide ? 0.13 : 0.15));
      // enquadramento da sala: no celular, a maca e as ripas ocupam a parte de cima
      if (wide) { const e = Math.max(2 * A / (1400 / 788) * 1.52, 2.6), meio = A * (788 / 1400) / e; gl.uniform4f(u.FS_, Math.max(meio + 0.02, 0.685 - meio), 1 - 1 / e, (788 / 1400) / e, 1 / e); }
      else { const alt = 1.30, e = alt; gl.uniform4f(u.FS_, 0.478, 0.735, (788 / 1400) / e, 1 / e); }
      if (wide) { const e = Math.max(2 * A / (4 / 3) * 1.22, 2.4), meio = A * 0.75 / e; gl.uniform4f(u.FV, 1 - meio, 0.54, 0.75 / e, 1 / e); }
      else { const e = 1.62; gl.uniform4f(u.FV, 0.70, 0.62, 0.75 / e, 1 / e); }
      const lg = wide ? Math.min(1.72, A * 1.2) : A * 1.80; gl.uniform4f(u.G, 0, wide ? 0.0 : 0.06, lg, lg * 0.75);
    }
    const mostra = (el, a, y) => { el.style.opacity = a.toFixed(3); el.style.visibility = a < 0.01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; };

    function pintar(p) {
      const g90 = Math.PI / 2;
      for (let i = 0; i < n; i++) {
        const f = i / (n - 1), ini = wide ? mistura(0.10, 1.32, Math.pow(suave(limitar((f - 0.22) / 0.6)), 0.9)) : mistura(1.16, 1.30, f);
        const a0 = ini * (0.62 + 0.38 * entra);
        // abrem da direita para a esquerda, uma a uma
        const o = suave(trecho(p, 0.10 + (1 - f) * 0.13, 0.26 + (1 - f) * 0.13)), fe = suave(trecho(p, 0.60 + f * 0.13, 0.76 + f * 0.13));
        const esq = i < n / 2 - 0.01, k = esq ? i : n - 1 - i, junto = (wide ? 0.105 : 0.07) * (k + 0.2);
        let alvo = (esq ? -1 : 1) * (A - junto); if (!wide && k > 0) alvo = (esq ? -1 : 1) * (A + 0.12 + k * 0.1);
        const ab = o * (1 - fe);
        P[i * 4] = mistura(casa[i], alvo, ab * ab * (3 - 2 * ab)); P[i * 4 + 1] = casa[i];
        const ang = fe > 0 ? mistura(g90, Math.PI, fe) : mistura(a0, g90, o);
        P[i * 4 + 2] = Math.cos(ang); P[i * 4 + 3] = Math.sin(ang);
      }
      const baixa = suave(trecho(p, 0.36, 0.47));
      gl.uniform4fv(u.P, P); gl.uniform1f(u.dia, 1 - baixa); gl.uniform1f(u.vela, tudo ? suave(trecho(p, 0.43, 0.52)) : 0); gl.uniform1f(u.brasa, tudo ? suave(trecho(p, 0.66, 0.88)) : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const s1 = trecho(p, 0.06, 0.13); mostra(falas[0], 1 - s1, -s1 * 36);
      const t = [[0.15, 0.22, 0.35, 0.40], [0.41, 0.48, 0.60, 0.65]];
      t.forEach((q, i) => { const e = sair(trecho(p, q[0], q[1])), s = trecho(p, q[2], q[3]); mostra(falas[i + 1], e * (1 - s), (1 - e) * 40 - s * 28); });
      const e4 = sair(trecho(p, 0.90, 0.98)); mostra(falas[3], e4, (1 - e4) * 24);
      raiz.style.setProperty('--veu', (1 - trecho(p, 0.62, 0.72)).toFixed(3));
    }
    const alvo = () => limitar(-cx.getBoundingClientRect().top / Math.max(1, cx.offsetHeight - H));

    function laco(t) {
      const dt = Math.min(0.034, (t - antes) / 1000 || 0.016); if (t - antes > 40 && t - antes < 200) lentos++; antes = t;
      const p = alvo(); visto += (p - visto) * (1 - Math.pow(0.0012, dt * 1.5)); if (Math.abs(p - visto) < 0.0005) visto = p;
      tempo = Math.min(1, tempo + dt / 1.7); entra = sair(tempo);
      pintar(visto);
      if (lentos > 24 && teto > 1.05) { teto = Math.max(1.05, dens * 0.75); lentos = 0; medir(); }
      if (visto === p && tempo >= 1) rodando = false; else requestAnimationFrame(laco);
    }
    let tempo = 0;
    const acordar = () => { if (!rodando && vivo) { rodando = true; antes = performance.now(); requestAnimationFrame(laco); } };
    medir(); visto = alvo(); if (visto > 0.02) tempo = 1;
    m.pronto.then(function () { vivo = true; pintar(visto); raiz.classList.add('viva'); acordar(); return m.resto(); }).then(function () { tudo = true; if (!rodando) pintar(visto); }).catch(function () { raiz.classList.remove('motion', 'viva'); });
    let perto = true;
    new IntersectionObserver((x) => { perto = x[0].isIntersecting; if (perto) acordar(); }).observe(cx);
    addEventListener('scroll', () => { if (perto) acordar(); }, { passive: true });
    addEventListener('resize', () => { medir(); if (vivo) pintar(visto); });
    tela.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); vivo = false; raiz.classList.remove('motion', 'viva'); });
  }

  /* ======================================================================
     2. A luz da sala e o pedido em ripas
     ====================================================================== */
  function pedido() {
    const luz = $('luz'), quarto = $('quarto'); if (!luz) return;
    const est = { cuidar: 'rosto', quando: '', luz: '' };
    const CUIDAR = { rosto: 'para cuidar do rosto', corpo: 'para cuidar do corpo', pausa: 'só para parar um pouco' };
    const QUANDO = { manha: ' De manhã, durante a semana, é melhor para mim.', tarde: ' À tarde, durante a semana, é melhor para mim.', sabado: ' Sábado de manhã é melhor para mim.' };
    const nome = $('nome');
    function escrever() {
      const n = nome.value.trim();
      const t = 'Olá! Vi o site da Clínica Sulayma Boldrini e quero marcar um horário ' + CUIDAR[est.cuidar] + '.' + (QUANDO[est.quando] || '') + (est.luz ? ' Se der, prefiro a sala com ' + est.luz + '.' : '') + (n ? ' Meu nome é ' + n + '.' : '') + ' Pode me explicar como funciona?';
      $('texto-zap').textContent = t; $('enviar').href = 'https://wa.me/' + ZAP + '?text=' + encodeURIComponent(t);
    }
    function clarear(mexeu) {
      const v = +luz.value / 100, f = v < 0.34 ? ['Bem baixinha', 'a luz bem baixinha', 'Dá até sono.'] : v < 0.72 ? ['Meia-luz', 'meia-luz', 'Dá para ver o teto e esquecer dele.'] : ['Acesa', 'a luz acesa', 'Para quem gosta de ver tudo.'];
      quarto.style.setProperty('--l', v.toFixed(3)); $('luz-nome').textContent = f[0]; $('luz-fala').textContent = f[2]; luz.setAttribute('aria-valuetext', f[0]);
      if (mexeu) { est.luz = f[1]; escrever(); }
    }
    luz.addEventListener('input', () => clarear(true));
    const grupo = (sel, chave, solta) => { const b = Array.from(document.querySelectorAll(sel)); b.forEach((x) => x.addEventListener('click', () => { est[chave] = solta && est[chave] === x.dataset[chave] ? '' : x.dataset[chave]; b.forEach((y) => y.setAttribute('aria-pressed', y.dataset[chave] === est[chave] ? 'true' : 'false')); escrever(); })); };
    grupo('[data-cuidar]', 'cuidar', false); grupo('[data-quando]', 'quando', true);
    document.querySelectorAll('[data-leva]').forEach((a) => a.addEventListener('click', () => { const b = document.querySelector('[data-cuidar="' + a.dataset.leva + '"]'); if (b) b.click(); }));
    nome.addEventListener('input', escrever); clarear(false); escrever();
  }

  function menu() {
    const b = $('abre-menu'), g = $('gaveta'), topo = $('cabeca');
    const por = (v) => { b.setAttribute('aria-expanded', v ? 'true' : 'false'); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; };
    b.addEventListener('click', () => por(g.hidden)); g.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => por(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !g.hidden) { por(false); b.focus(); } });
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => topo.classList.toggle('fora', !e[0].isIntersecting), { rootMargin: '-97% 0px 0px 0px' }).observe($('topo'));
  }

  menu(); pedido(); cena();
})();
