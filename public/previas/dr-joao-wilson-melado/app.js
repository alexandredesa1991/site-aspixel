(function () {
  'use strict';
  const FONE = '5527999554142', $ = id => document.getElementById(id), raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), tr = (v, a, b) => lim((v - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, sua = t => t * t * (3 - 2 * t);

  /* Menu */
  const abre = $('abre-menu'), gav = $('gaveta');
  const menu = v => { abre.setAttribute('aria-expanded', v); abre.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); gav.hidden = !v; };
  abre.addEventListener('click', () => menu(gav.hidden)); gav.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !gav.hidden) { menu(false); abre.focus(); } });

  /* ---------- A foto: o foco sai do rosto e percorre a coluna que ele segura ---------- */
  const VS = '#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}';
  const FS = `#version 300 es
precision highp float;out vec4 o;uniform vec2 R;uniform sampler2D F,B,M;uniform vec4 CA,CB;uniform vec2 AN;uniform float DP,DM,DT,CZ,MU,SE,BR,PO,VI;uniform vec4 LE;uniform vec2 LB;uniform vec4 BL[7];uniform vec3 CO[7];uniform float ML,MA,AB;
const vec2 T=vec2(1067.,1600.);const vec3 NAVY=vec3(.063,.086,.180),BRANCO=vec3(.957,.976,.965);
vec4 desf(sampler2D s,vec2 w,float r){vec2 u=w/T;if(r<.7)return textureLod(s,u,0.);float l=max(log2(r*.42),0.);vec4 c=textureLod(s,u,l);float a=0.;for(int i=1;i<16;i++){a+=2.39996;float q=sqrt(float(i)/15.)*r;c+=textureLod(s,(w+q*vec2(cos(a),sin(a)))/T,l);}return c/16.;}
uniform float EX;float se(vec2 p,float r){p=abs(p)+1e-5;return pow(pow(p.x,EX)+pow(p.y,EX),1./EX)-r;}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
vec2 mundo(vec4 C,vec2 px){float c=cos(C.w),s=sin(C.w);vec2 d=(px-AN)*C.z;return C.xy+vec2(c*d.x+s*d.y,-s*d.x+c*d.y);}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
 vec2 wb=mundo(CB,px),w=mundo(CA,px);
 // fundo: consultório e ele, sem a cor do modelo vazar para o desfoque
 vec3 fu=desf(B,wb,DP).rgb;
 float lu=dot(fu,vec3(.3,.59,.11));fu=mix(fu,mix(vec3(lu),fu,.62)*vec3(.50,.55,.66),CZ);
 fu=mix(fu,NAVY,max(smoothstep(mix(0.,-.34,CZ),mix(.10,.22,CZ),-wb.x/T.x),smoothstep(0.,.10,wb.x/T.x-1.))*(1.-BR));
 float sx=smoothstep(LE.x,LE.y,px.x);fu=mix(NAVY,fu,mix(1.,sx,LE.z));
 // frente: o modelo e as mãos
 float s=dot(w-vec2(260.,460.),vec2(.35,.937));float al=SE<1.?mix(62.,340.,SE):SE<2.?mix(340.,675.,SE-1.):SE<3.?mix(675.,880.,SE-2.):mix(880.,1060.,SE-3.);
 float rf=DM*smoothstep(150.,430.,abs(s-al))+DT;vec4 f=desf(F,w,rf);if(rf<.7){vec4 m=textureLod(F,w/T,1.6);f.rgb=clamp(f.rgb+(f.rgb-m.rgb/max(m.a,.02)*f.a)*.35*step(.96,m.a),0.,f.a);}
 f*=smoothstep(1599.,1575.-DT*3.6,w.y)*step(0.,w.x);float pele=texture(M,w/T).r;
 vec3 k=f.rgb/max(f.a,1e-3);float mx=max(k.r,max(k.g,k.b)),mn=min(k.r,min(k.g,k.b)),st=(mx-mn)/max(mx,.02);
 float ro=smoothstep(.03,.10,min(k.r,k.b)-k.g),az=smoothstep(.10,.24,k.b-k.r)*(1.-ro),ve=smoothstep(.02,.10,k.g-max(k.r,k.b))*(1.-az),la=max(smoothstep(.70,.82,st)*smoothstep(.42,.56,k.r),smoothstep(.17,.32,min(k.r,k.g)-k.b))*(1.-ro)*(1.-ve);
 vec4 q=1.-min(abs(vec4(SE)-vec4(0.,1.,2.,3.)),1.);q.w=max(q.w,step(3.,SE));
 float lar=la*smoothstep(.70,.60,k.g/max(k.r,.01));
 float plast=1.-pele,vivo=clamp(q.x*(1.-smoothstep(118.,150.,s))*(1.-az)+q.y*smoothstep(92.,124.,s)*(1.-smoothstep(548.,600.,s))*(1.-ro)*(1.-ve)+q.z*smoothstep(522.,560.,s)*(1.-smoothstep(775.,812.,s))*(1.-smoothstep(.0,.08,k.b-k.r))*(1.-lar)+q.w*smoothstep(735.,775.,s)*(1.-smoothstep(-.05,.01,k.g-max(k.r,k.b))),0.,1.);
 float l2=dot(k,vec3(.34,.50,.16));vec3 gesso=mix(vec3(.17,.18,.23),vec3(.92,.905,.875),smoothstep(.04,.96,l2*1.12));gesso=mix(l2*vec3(.96,.945,.915),gesso,smoothstep(.05,.20,st));vec3 tom=mix(vec3(l2),k,mix(1.,.84,smoothstep(.2,.5,st)));
 vec3 kk=mix(k,mix(gesso,tom,vivo),plast);kk=mix(kk,mix(vec3(l2),k,.72)*.90,pele*.8);k=mix(k,kk,MU);k*=mix(1.,1.-.30*smoothstep(120.,480.,abs(s-al)),MU);
 k=mix(NAVY,k,mix(1.,smoothstep(-.02,.40,px.x/R.x),MU*LE.z));vec3 c=mix(fu,k,f.a);
 // sombra de baixo, onde fica o texto no celular
 c=mix(c,NAVY,smoothstep(LB.x,LB.y,px.y)*LE.w);
 vec2 v=px/R-.5;c*=1.-VI*dot(v,v)*.55;
 c=mix(c,BRANCO,BR);
 // as quatro cores fora de foco viram as peças da marca
 if(AB>0.){vec2 g=vec2(px.x,R.y-px.y)/R.y;float d[7];for(int i=0;i<7;i++)d[i]=se(g-BL[i].xy,max(BL[i].z,1e-4));float kq=BL[0].z*6.4*ML+.0001;float a=sm(d[0],d[1],kq),e=sm(d[2],d[3],kq);
  vec3 vA,vB;{float r=BL[0].z;vA=mix(CO[1],CO[0],smoothstep(-.6,.6,(d[1]-d[0])/r));vB=mix(CO[3],CO[2],smoothstep(-.6,.6,(d[3]-d[2])/r));
   for(int j=0;j<2;j++){vec2 e0=j==0?BL[1].xy:BL[3].xy,e1=j==0?BL[0].xy:BL[2].xy;vec2 dr=e1-e0;float gr=clamp(dot(g-e0,dr)/dot(dr,dr)*.72+.14,0.,1.);vec3 vd=gr<.5?mix(vec3(0.,.863,.608),vec3(0.,.604,.459),gr*2.):mix(vec3(0.,.604,.459),vec3(0.,.263,.216),gr*2.-1.);if(j==0)vA=mix(vA,vd,MA);else vB=mix(vB,vd,MA);}}
  float pq=1.3/R.y;for(int j=0;j<2;j++){float D=j==0?a:e,sf=max(BL[j*2].w,pq);c=mix(c,j==0?vA:vB,smoothstep(sf,-sf,D)*AB);}
  for(int i=4;i<7;i++){float sf=max(BL[i].w,pq);c=mix(c,CO[i],smoothstep(sf,-sf,d[i])*step(.001,BL[i].z));}}
 float gz=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;o=vec4(c+gz*.016,1.);}`;
  // p, centro na foto (x, y), altura vista em pontos da foto, giro, âncora na tela (x, y)
  const CAM = {
    d: [[.165, 285, 535, 500, .06, .60, .47], [.26, 300, 575, 470, .07, .60, .49], [.335, 365, 755, 470, .08, .61, .49], [.42, 392, 815, 450, .08, .61, .50], [.495, 500, 1070, 455, .07, .68, .50], [.58, 515, 1105, 440, .06, .68, .50], [.65, 562, 1220, 440, .03, .66, .49], [.725, 566, 1262, 425, .01, .66, .49], [.79, 505, 1338, 500, -.01, .65, .50], [.85, 500, 1346, 500, -.01, .65, .50], [.93, 440, 960, 1500, 0, .5, .5], [1, 440, 960, 1640, 0, .5, .5]],
    m: [[.165, 280, 545, 690, .06, .5, .36], [.26, 290, 575, 650, .07, .5, .37], [.335, 365, 755, 680, .08, .5, .36], [.42, 385, 805, 650, .08, .5, .37], [.495, 508, 1060, 650, .07, .5, .36], [.58, 518, 1095, 620, .06, .5, .37], [.65, 560, 1225, 640, .03, .5, .36], [.725, 562, 1262, 620, .01, .5, .37], [.79, 505, 1322, 700, 0, .5, .36], [.85, 500, 1330, 700, 0, .5, .36], [.93, 440, 960, 1750, 0, .5, .5], [1, 440, 960, 1900, 0, .5, .5]]
  };
  // peças: quatro regiões e três discos; destino nas medidas da marca (690 x 260)
  const ALVO = [[128.8, 50, 34.5], [46, 121, 34.5], [193, 121, 34.5], [111, 192, 34.5], [51.5, 50, 22.4], [121.5, 122.4, 20.6], [182.6, 194, 20.6]], DE = [[275, 520], [350, 765], [515, 1080], [580, 1300], [300, 640], [440, 930], [550, 1190]];
  const COR = [[.50, .36, .68], [.22, .58, .76], [.40, .66, .30], [.87, .51, .22], [0, .204, .169], [0, .204, .169], [0, .204, .169]];

  // curva que passa por todos os pontos sem parar nem passar do lugar
  function curva(K) {
    const n = K.length, D = [], M = K.map(() => []); for (let i = 0; i < n - 1; i++) D.push(K[i].map((v, j) => (K[i + 1][j] - v) / (K[i + 1][0] - K[i][0])));
    for (let j = 1; j < K[0].length; j++) for (let i = 0; i < n; i++) { const a = D[i - 1] ? D[i - 1][j] : 0, b = D[i] ? D[i][j] : 0; M[i][j] = a * b > 0 ? 2 * a * b / (a + b) : 0; }
    return p => { let i = 0; while (i < n - 2 && p > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], t = lim((p - K[i][0]) / h), t2 = t * t, t3 = t2 * t; return K[i].map((v, j) => j ? v * (2 * t3 - 3 * t2 + 1) + M[i][j] * h * (t3 - 2 * t2 + t) + K[i + 1][j] * (3 * t2 - 2 * t3) + M[i + 1][j] * h * (t3 - t2) : p); };
  }

  function cena() {
    const cx = $('cena'), palco = $('palco'), cv = $('lente'), foto = $('foto'); if (calmo || !window.IntersectionObserver) return;
    const g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g) return;
    const P = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(x)); return; } g.attachShader(P, x); }
    g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return; g.useProgram(P); const U = n => U[n] || (U[n] = g.getUniformLocation(P, n)); g.uniform1i(U('F'), 0); g.uniform1i(U('B'), 1); g.uniform1i(U('M'), 2); raiz.classList.add('anda');
    const poe = (un, img) => { g.activeTexture(g.TEXTURE0 + un); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.generateMipmap(g.TEXTURE_2D); };
    const pega = n => { const i = new Image(); i.decoding = 'async'; i.src = './assets/' + n + '.webp'; return i.decode().then(() => i); };
    const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const e = c.getContext('2d'); e.imageSmoothingQuality = 'high'; return [c, e]; };
    const frente = (f, k) => { const [c, e] = tela(1067, 1600); e.drawImage(f, 0, 0, 1067, 1600); e.globalCompositeOperation = 'destination-in'; e.drawImage(k, 0, 0, 1067, 1600); return c; };
    // o fundo sem o modelo: o buraco é preenchido com a cor da vizinhança, cada vez mais larga
    const fundo = (f, k) => { const [c, e] = tela(1067, 1600); e.drawImage(f, 0, 0, 1067, 1600); e.globalCompositeOperation = 'destination-out'; for (const [x, y] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) e.drawImage(k, x, y, 1067, 1600); e.globalCompositeOperation = 'destination-over'; let a = c, w = 1067, h = 1600; const L = []; for (let i = 0; i < 8; i++) { w = Math.max(3, w / 2 | 0); h = Math.max(4, h / 2 | 0); const [b, z] = tela(w, h); z.drawImage(a, 0, 0, w, h); L.push(b); a = b; } L.forEach((b, i) => { for (let j = 0; j < (i > 5 ? 6 : 2); j++) e.drawImage(b, 0, 0, 1067, 1600); }); return c; };
    let W = 0, H = 0, m = false, dpr = 1, corte = 1, mostra = 0, primeira = true, viva = false, rodando = false, antes = 0, naTela = false, marca = null, rota = null, ini0 = null, pede = true; const lento = [], fio = $('nervo'), traco = [...fio.querySelectorAll('path')];
    function mede() {
      W = palco.clientWidth; H = palco.clientHeight; m = matchMedia('(max-aspect-ratio: 21/20)').matches; dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(3.4e6 / (W * H))) * corte; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.viewport(0, 0, cv.width, cv.height);
      const r = $('fim-marca').getBoundingClientRect(), p = palco.getBoundingClientRect(), f = foto.getBoundingClientRect(), e = 1067 / f.width; marca = { x: r.left - p.left, y: r.top - p.top, e: r.width / 690 };
      const K = CAM[m ? 'm' : 'd'], ax = K[0][5], ay = K[0][6]; ini0 = { x: (W * ax - (f.left - p.left)) * e, y: (H * ay - (f.top - p.top)) * e, v: H * e, l: (f.left - p.left), w: f.width };
      const a = [ini0.x, ini0.y, Math.log(ini0.v), 0, ax, ay]; rota = curva([[-.01, ...a], [.02, ...a], ...K.map(k => { const q = k.slice(); if (!m) q[3] = Math.max(q[3], q[0] < .9 ? 560 * H / W * 1.18 : 0); q[3] = Math.log(q[3]); return q; })]);
    }
    const texto = (el, a, y = 0) => { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; };
    let T = 0;
    function quadro(dt) {
      if (pede) { pede = false; mede(); }
      T += dt; const alvo = lim((parseFloat(getComputedStyle(palco).top) - cx.getBoundingClientRect().top) / Math.max(1, cx.offsetHeight - H)); mostra += (alvo - mostra) * (1 - Math.exp(-dt * 5.5)); if (primeira || Math.abs(alvo - mostra) < 2e-5) { mostra = alvo; primeira = false; } const p = mostra;
      const c = rota(p), e = Math.exp(c[3]) / H, foco = sua(tr(p, .025, .150)), fora = sua(tr(p, .858, .935));
      const ini = 1 - sua(tr(p, .016, m ? .06 : .08)); texto($('abre'), ini, m ? 0 : -36 * (1 - ini));
      const F = [[.135, .19, .25, .285], [.305, .36, .41, .445], [.465, .52, .57, .605], [.625, .675, .715, .75], [.765, .81, .845, .872]].map(k => [sua(tr(p, k[0], k[1])), sua(tr(p, k[2], k[3]))]); F.forEach((a, k) => texto($('fala' + (k + 1)), a[0] * (1 - a[1]), 30 * (1 - a[0]) - 30 * a[1]));
      const junta = sua(tr(p, .915, .962)), fim = tr(p, .970, .984), ab = sua(tr(p, .960, .994)); $('fim-pecas').style.opacity = fim.toFixed(2); $('fim-nome').style.opacity = ab.toFixed(3); $('fecho').style.visibility = p > .9 ? 'visible' : 'hidden'; $('fim-diz').style.opacity = tr(p, .978, .996).toFixed(2);
      // o nervo, em luz, por cima da foto
      const cs = Math.cos(c[4]) / e, sn = Math.sin(c[4]) / e, X = W * c[5], Y = H * c[6], q = tr(p, .69, .852), some = 1 - tr(p, .862, .892); fio.style.visibility = q > 0 && some > 0 ? 'visible' : 'hidden';
      if (q > 0 && some > 0) { fio.firstElementChild.setAttribute('transform', 'matrix(' + [cs, sn, -sn, cs, X - cs * c[1] + sn * c[2], Y - sn * c[1] - cs * c[2]].map(v => v.toFixed(4)).join() + ')'); fio.style.opacity = some.toFixed(2); traco.forEach((t, i) => { t.style.strokeDashoffset = (1 - sua(q)).toFixed(4); t.style.strokeWidth = ((i ? 2.4 : 11) * e).toFixed(3); }); }
      if (!viva) return;
      const sel = sua(tr(p, .265, .335)) + sua(tr(p, .425, .495)) + sua(tr(p, .585, .65)) + sua(tr(p, .73, .79)), par = foco * .30 * (1 - fora);
      g.uniform2f(U('R'), cv.width, cv.height); g.uniform2f(U('AN'), X * dpr, Y * dpr); g.uniform4f(U('CA'), c[1], c[2], e / dpr, c[4]); g.uniform4f(U('CB'), mix(c[1], ini0.x + 60, par * .9), mix(c[2], ini0.y, par * .55), e / dpr * (1 + par * .55), c[4] * .4);
      g.uniform1f(U('DP'), foco * 17 + fora * 120); g.uniform1f(U('DM'), foco * 11 * (1 - fora)); g.uniform1f(U('DT'), fora * 105); g.uniform1f(U('CZ'), foco * (1 - fora)); g.uniform1f(U('MU'), sua(tr(p, .055, .150)) * (1 - sua(tr(p, .852, .90)))); g.uniform1f(U('SE'), sel); g.uniform1f(U('VI'), foco * (1 - fora));
      const la = foco * (1 - fora); if (m) { g.uniform4f(U('LE'), 0, 1, 0, 1 - fora); g.uniform2f(U('LB'), mix(H * .42, H * .40, la) * dpr, mix(H - 236, H * .74, la) * dpr); }
      else { g.uniform4f(U('LE'), mix(ini0.l, -.06 * W, la) * dpr, mix(ini0.l + ini0.w * .56, .60 * W, la) * dpr, 1 - fora, 1 - fora); g.uniform2f(U('LB'), H * mix(.86, .80, la) * dpr, H * mix(1.35, 1.25, la) * dpr); }
      g.uniform1f(U('EX'), 2 + .5 * sua(tr(p, .92, .955))); g.uniform1f(U('BR'), sua(tr(p, .872, .930)));
      const b = [], co = [], nit = 1 - sua(tr(p, .905, .955)); for (let k = 0; k < 7; k++) { const at = k * .003, v = sua(tr(p, .900 + at, .944 + at)), dx = DE[k][0] - c[1], dy = DE[k][1] - c[2], x0 = (X + cs * dx - sn * dy) / H, y0 = 1 - (Y + sn * dx + cs * dy) / H, x1 = (marca.x + ALVO[k][0] * marca.e) / H, y1 = 1 - (marca.y + ALVO[k][1] * marca.e) / H, r1 = ALVO[k][2] * marca.e / H * (k < 4 ? 1 - .05 * junta : sua(tr(p, .925 + at, .958 + at))), r0 = k < 4 ? [.075, .10, .085, .08][k] * (m ? .8 : 1) : 0; b.push(mix(x0, x1, v), mix(y0, y1, v), mix(r0, r1, v), nit * (k < 4 ? .085 : .02)); co.push(...COR[k]); }
      g.uniform4fv(U('BL'), b); g.uniform3fv(U('CO'), co); g.uniform1f(U('ML'), Math.max(.0001, junta)); g.uniform1f(U('MA'), sua(tr(p, .925, .966))); g.uniform1f(U('AB'), sua(tr(p, .868, .908)) * (1 - tr(p, .985, .994))); g.drawArrays(g.TRIANGLES, 0, 3);
      lento.push(dt); if (lento.length === 50) { const z = lento.sort((a, b) => a - b)[25]; lento.length = 0; if (z > .026 && corte > .5) { corte *= .75; pede = true; } }
    }
    function laco(t) { const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t; if (naTela && !document.hidden) { quadro(dt); requestAnimationFrame(laco); } else rodando = false; }
    function acorda() { if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(laco); } }
    document.addEventListener('visibilitychange', acorda); new IntersectionObserver(e => { naTela = e[0].isIntersecting; if (naTela) acorda(); }).observe(cx);
    let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { pede = true; acorda(); }, 120); }); if (document.fonts) document.fonts.ready.then(() => { pede = true; acorda(); });
    const volta = () => raiz.classList.remove('anda', 'viva'); cv.addEventListener('webglcontextlost', volta);
    Promise.all(['coluna-na-mao', 'mascara', 'maos'].map(pega)).then(([f, k, h]) => { poe(0, frente(f, k)); poe(1, fundo(f, k)); poe(2, h); viva = true; quadro(0); raiz.classList.add('viva'); acorda(); }).catch(volta);
  }

  /* Tratamentos: cada vértebra se desenha quando a linha dela aparece */
  function pilha() {
    if (calmo || !window.IntersectionObserver) return; const P = [...document.querySelectorAll('.peca')], L = [...document.querySelectorAll('#tratamento li')]; $('tratamento').classList.add('traca');
    const o = new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { P[L.indexOf(e.target)].classList.add('feita'); o.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' }); L.forEach(l => o.observe(l));
  }

  /* ---------- Onde dói: toque na parte e a mensagem se escreve ---------- */
  const PARTES = {
    pescoco: { fala: 'no pescoço', diz: 'Pode travar, pesar ou formigar até a mão.' }, meio: { fala: 'no meio das costas', diz: 'Costuma pesar depois de horas na mesma posição.' }, lombar: { fala: 'na lombar', diz: 'É ela que reclama na hora de levantar.' },
    perna: { fala: 'que desce pela perna', diz: 'Às vezes ela começa lá em cima, nas costas.' }, joelho: { fala: 'no joelho', diz: 'Na escada, na corrida ou só de agachar.' }, tornozelo: { fala: 'no tornozelo', diz: 'Virou o pé e nunca mais foi o mesmo?' }
  };
  function toque() {
    const sec = $('dor'), bt = [...document.querySelectorAll('#partes button')], val = n => document.querySelector('input[name=' + n + ']:checked').value;
    function escreve() { const k = sec.dataset.parte, nm = $('nome').value.trim().replace(/\s+/g, ' '), t = 'Olá, Dr. João Wilson! ' + (nm ? 'Meu nome é ' + nm + '. ' : '') + 'Sinto dor ' + PARTES[k].fala + ', ' + val('tempo') + '. ' + val('exame') + ' Gostaria de marcar uma avaliação.'; $('texto').textContent = t; $('diz').textContent = PARTES[k].diz; $('enviar').href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(t); }
    function escolhe(k, foco) { sec.dataset.parte = k; bt.forEach(b => { const s = b.dataset.parte === k; b.setAttribute('aria-checked', s); b.tabIndex = s ? 0 : -1; if (s && foco) b.focus(); }); escreve(); }
    bt.forEach((b, i) => { b.addEventListener('click', () => escolhe(b.dataset.parte)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); escolhe(bt[(i + d + bt.length) % bt.length].dataset.parte, true); } }); });
    document.querySelectorAll('#corpo [data-parte]').forEach(z => z.addEventListener('click', () => escolhe(z.dataset.parte))); document.querySelectorAll('.recado input').forEach(i => i.addEventListener('input', escreve)); escolhe('lombar');
  }
  toque(); cena(); pilha();
})();
