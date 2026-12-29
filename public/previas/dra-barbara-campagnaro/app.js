(function () {
  'use strict';
  const FONE = '5527999157254', $ = id => document.getElementById(id), raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), tr = (v, a, b) => lim((v - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, sua = t => t * t * (3 - 2 * t), sai = t => 1 - Math.pow(1 - t, 3);
  const zap = t => 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(t);

  /* Menu */
  const abre = $('abre-menu'), gav = $('gaveta');
  const menu = v => { abre.setAttribute('aria-expanded', v); abre.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); gav.hidden = !v; };
  abre.addEventListener('click', () => menu(gav.hidden)); gav.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !gav.hidden) { menu(false); abre.focus(); } });

  /* Um laço só: cada parte se registra e só roda enquanto está na tela */
  const partes = []; let rodando = false, antes = 0;
  function laco(t) { const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t; let vivo = false; if (!document.hidden) for (const p of partes) if (p.naTela) { p.quadro(dt, t / 1000); vivo = true; } if (vivo) requestAnimationFrame(laco); else rodando = false; }
  function acorda() { if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(laco); } }
  document.addEventListener('visibilitychange', acorda);
  function parte(el, quadro) { const p = { naTela: false, quadro }; partes.push(p); new IntersectionObserver(e => { p.naTela = e[0].isIntersecting; if (p.naTela) acorda(); }).observe(el); return p; }

  /* ---------- A cena: o nervo, o sinal e o nome ---------- */
  const TRONCO = { d: [[0.33,0.27],[0.386,0.3],[0.443,0.33],[0.497,0.363],[0.548,0.402],[0.598,0.442],[0.645,0.484],[0.687,0.532],[0.718,0.588],[0.738,0.648],[0.749,0.711],[0.75,0.774],[0.741,0.837],[0.72,0.897],[0.691,0.954],[0.657,1.008],[0.619,1.059],[0.579,1.109],[0.537,1.157],[0.491,1.202],[0.443,1.244],[0.395,1.287],[0.348,1.329],[0.302,1.374],[0.259,1.421],[0.219,1.471],[0.18,1.521],[0.143,1.574],[0.111,1.629],[0.087,1.688],[0.077,1.751],[0.082,1.814],[0.098,1.876],[0.121,1.936],[0.147,1.994],[0.177,2.05],[0.217,2.1],[0.26,2.147],[0.303,2.195],[0.339,2.248],[0.364,2.306],[0.383,2.367],[0.399,2.429],[0.411,2.492],[0.423,2.555],[0.433,2.618],[0.44,2.681],[0.431,2.744],[0.43,2.76]], m: [[-0.02,0.29],[0.034,0.324],[0.087,0.359],[0.136,0.4],[0.183,0.444],[0.218,0.497],[0.241,0.556],[0.256,0.617],[0.265,0.68],[0.27,0.743],[0.269,0.807],[0.262,0.871],[0.245,0.932],[0.221,0.992],[0.194,1.049],[0.165,1.107],[0.138,1.165],[0.11,1.222],[0.081,1.279],[0.053,1.337],[0.028,1.396],[0.009,1.457],[-0.007,1.518],[-0.02,1.581],[-0.028,1.645],[-0.03,1.709],[-0.025,1.772],[-0.015,1.835],[-0.002,1.898],[0.01,1.961],[0.021,2.024],[0.03,2.087],[0.039,2.151],[0.048,2.214],[0.055,2.278],[0.06,2.341],[0.062,2.405],[0.063,2.469],[0.064,2.533],[0.064,2.597],[0.063,2.661],[0.063,2.725],[0.062,2.789],[0.062,2.853],[0.059,2.885]] };
  const CENA = {
    d: { V: [-1.05, 0, 1.05, 3.45], raio: .10, cer: 2.62, cam: [[0, 0, 1], [.06, .02, 1], [.24, .72, 1], [.33, .80, 1], [.47, 1.36, 1], [.58, 1.44, 1], [.70, 2.40, 1.02], [.80, 2.44, 1.03], [.905, 4.5, 1], [1, 4.5, 1]], ag: [[.20, 1.60, 1], [.235, 1.94, 1], [-.02, 1.56, 1]] },
    m: { V: [-.40, -.02, .40, 3.36], raio: .07, cer: 2.80, cam: [[0, -.235, 1.13], [.05, -.22, 1.13], [.22, .60, 1], [.33, .68, 1], [.46, 1.24, 1], [.58, 1.32, 1], [.70, 2.36, 1], [.80, 2.40, 1], [.905, 4.5, 1], [1, 4.5, 1]], ag: [[.07, 1.52, .5], [.05, 1.84, .5], [-.075, 1.64, .5]] }
  };
  const AG = [{ V: [.16, 1.56, 1.45, 2.10], p: [.20, 1.60], d: [.60, .78] }, { V: [.20, 1.90, 1.45, 2.36], p: [.235, 1.94], d: [.86, .50] }, { V: [-1.45, 1.52, .02, 2.06], p: [-.02, 1.56], d: [-.70, .70] }];
  const VS = '#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}';
  const FS = `#version 300 es
precision highp float;out vec4 o;uniform vec2 R;uniform vec4 CAM,V,FX;uniform sampler2D A,B,S,FA,FB,TX;uniform float T,K,CALMA,TF;uniform vec3 SO;uniform vec4 NM;uniform float S0,EN,ND;
float pacote(float f){f=fract(f);return exp(-f*mix(24.,11.,CALMA))*(1.-exp(-f*f*mix(1500.,420.,CALMA)));}
float pulso(float s,float g){float f=T-(s-S0)*K-g*.075;return pacote(f)+(1.-CALMA)*(pacote(f-.13)+pacote(f-.26));}
vec3 ac(vec3 x){x*=.62;return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 brilho(vec3 e){float E=e.x+e.y+e.z;return ac(E*vec3(5.2,2.25,.52)+E*E*vec3(1.6,1.5,.8));}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){vec2 q=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 w=vec2(CAM.x+(q.x-.5)*CAM.z*asp,CAM.y+q.y*CAM.z);
 float vg=1.-length((q-vec2(.62,.48))*vec2(1.,.95));vec3 c=mix(vec3(.0035,.020,.028),vec3(.010,.066,.084),smoothstep(.1,1.,vg));
 // amanhecer: acima do cérebro o fundo vira a areia da recepção
 float y=w.y;c=mix(c,vec3(.075,.020,.045),smoothstep(3.42,3.72,y));c=mix(c,vec3(.56,.26,.20),smoothstep(3.62,3.98,y));c=mix(c,vec3(.838,.737,.597),smoothstep(3.86,4.42,y));
 vec2 u=(w-V.xy)/(V.zw-V.xy);if(u.y<1.02&&u.y>-.001&&u.x>-.02&&u.x<1.02){float cai=mix(1.,smoothstep(.0,.05,u.y),CAM.w);cai*=ND;vec4 b=texture(A,vec2(u.x,1.-u.y))*cai;float s=texture(S,u).r;vec2 v=vec2(u.x,1.-u.y);
  vec3 p=vec3(pulso(s,0.),pulso(s,1.),pulso(s,2.));vec3 e=texture(B,v).rgb;e*=e*2.2;vec3 h=textureLod(B,v,3.6).rgb;h*=h*2.2;vec3 h2=textureLod(B,v,5.2).rgb;h2*=h2*2.2;
  float f=mix(1.,.86,CALMA);vec3 em=cai*e*(p*.60*f+.004)+cai*(h*p*.085*f+h2*p*.075*f);
  vec3 cb=b.a>0.?b.rgb/b.a:vec3(0);c=mix(c,lin(cb),b.a);c=1.-(1.-c)*(1.-brilho(em));}
 c=mix(c,vec3(.0035,.020,.028),max(max(SO.x*smoothstep(.62,.12,q.x),SO.y*smoothstep(.52,.22,q.y)),SO.z*smoothstep(.60,.86,q.y)));
 // o feixe que vira o nome: NM = centro y, meia altura, abertura, frente
 if(NM.z>0.){float vv=(q.y-NM.x)/(2.*NM.y)+.5;if(vv>-1.6&&vv<2.6){float uu=(q.x-.5)*R.x/(2.*NM.y*R.y)*.1083+.5;float fu0=smoothstep(NM.w-.02,NM.w+.62,q.x);float ab=NM.z*mix(.5,1.75,fu0);float m1=smoothstep(ab+.012,ab-.012,abs(vv-.5));float m2=(vv>-.5&&vv<1.5)?texture(TX,vec2(q.x,1.-(vv+.5)*.5)).a:0.;float fr=smoothstep(NM.w-.10,NM.w,q.x);float al=mix(m2,m1,fr)*smoothstep(EN,EN-.22,q.x+abs(vv-.5)*.05);
  vec2 fu=vec2(uu,.5-(vv-.5)/max(ab*2.,.02)*.70);vec3 fb=lin(texture(FA,fu).rgb);vec3 fe=texture(FB,fu).rgb;fe*=fe*2.2;float xx=q.x*1.1;vec3 fp=vec3(pacote(TF-xx),pacote(TF-xx-.03),pacote(TF-xx-.06));float cal=dot(fe,fp);vec3 k=mix(fb,vec3(.105,.006,.024),.45);k=mix(k,vec3(.62,.060,.045),min(1.,cal*.9)*.85);k=1.-(1.-k)*(1.-brilho(fe*mix(0.,.14,fr)*fp+fe*exp(-pow((q.x-NM.w-.02)*13.,2.))*.42));c=mix(c,k,al);}}
 float gr=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;o=vec4(pow(c,vec3(1./2.2))+gr/200.,1.);}`;

  /* ---------- A abertura: um fio calmo atrás da Dra. Bárbara, que engrossa e vira feixe de fibras ---------- */
  const FF = `#version 300 es
precision highp float;out vec4 o;uniform vec2 R,C;uniform vec4 G;uniform vec3 M;uniform sampler2D FA,FB;uniform float N,AL,OK;
// G = direção x, direção y, meia espessura, altura da onda (px) · M = comprimento da onda, avanço, pixels por ponto
float onda(float x){float f=fract(x);return exp(-pow((f-.5)/.034,2.))-.40*exp(-pow((f-.572)/.038,2.))+.11*exp(-pow((f-.39)/.05,2.))+.12*exp(-pow((f-.71)/.07,2.));}
float pacote(float f){f=fract(f);return exp(-f*9.)*(1.-exp(-f*f*420.));}
vec3 ac(vec3 x){x*=.62;return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 brilho(vec3 e){float E=e.x+e.y+e.z;return ac(E*vec3(5.2,2.25,.52)+E*E*vec3(1.6,1.5,.8));}
void main(){vec2 d=gl_FragCoord.xy-C;float x=dot(d,G.xy),y=dot(d,vec2(-G.y,G.x)),L=M.x,k=x/L-M.y,h=G.z,px=M.z;
 float w=onda(k),dw=(onda(k+.002)-onda(k-.002))/.004*G.w/L;float hh=h*(1.+.035*smoothstep(8.,60.,h/px)*sin(x/h*.55+1.));float q=abs(y-w*G.w)/sqrt(1.+dw*dw);
 float mac=.75*px+(1.-AL)*hh*.9;float a=smoothstep(hh+.75*px,hh-2.*mac+.75*px,q);float f=fract(k),luz=exp(-pow((f-.5)/.15,2.));
 vec3 fina=mix(vec3(.455,.078,.184),vec3(.89,.58,.17),luz);
 float v=clamp((y-w*G.w)/hh,-1.,1.),g=smoothstep(3.,20.,h/px)*OK;vec2 u=vec2(x/(2.*h)*.1083,.5-v*.35);
 vec3 fb=pow(texture(FA,u).rgb,vec3(2.2))*(1.12-.62*v*v);vec3 fe=texture(FB,u).rgb;fe*=fe*2.2;vec3 p=vec3(pacote(-k+.5),pacote(-k+.46),pacote(-k+.42));vec3 fi=1.-(1.-fb)*(1.-brilho(fe*p*.62));
 vec3 c=mix(fina,pow(fi,vec3(1./2.2)),g);
 // halo de luz: leve de dia, mais quente à noite
 float r=(14.+h/px*.5)*px,fora=max(0.,q-hh),ha=exp(-fora*fora/(r*r))*luz*mix(.20,.34,N);vec3 hc=vec3(.98,.66,.26);
 float A=a+(1.-a)*ha;o=vec4(c*a+hc*ha*(1.-a),A)*AL;}`;
  function programa(g, v, f) { const P = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(x)); return null; } g.attachShader(P, x); } g.linkProgram(P); return g.getProgramParameter(P, g.LINK_STATUS) ? P : null; }
  function fio() {
    const cv = $('fio'), g = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!g) return null; const P = programa(g, VS, FF); if (!P) return null; g.useProgram(P);
    const U = {}; ['R', 'C', 'G', 'M', 'N', 'AL', 'OK', 'FA', 'FB'].forEach(n => U[n] = g.getUniformLocation(P, n)); g.uniform1i(U.FA, 0); g.uniform1i(U.FB, 1); let W = 0, H = 0, e = 1, ok = 0, fase = .28, limpo = true;
    const vazio = u => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([90, 20, 40, 255])); }; vazio(0); vazio(1);
    const tex = (u, i) => { g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.MIRRORED_REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.generateMipmap(g.TEXTURE_2D); };
    return {
      mede(w, h, d) { if (!W && w <= 700) fase = -.1; W = w; H = h; e = Math.min(d, 2); cv.width = Math.round(w * e); cv.height = Math.round(h * e); g.viewport(0, 0, cv.width, cv.height); },
      texturas(a, b) { tex(0, a); tex(1, b); ok = 1; },
      // x, y em pixels da tela (y para baixo), ângulo, meia espessura, altura da onda, noite, presença
      pinta(dt, x, y, ang, meia, alt, noite, al) {
        if (al <= 0) { if (!limpo) { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); cv.style.visibility = 'hidden'; limpo = true; } return; } if (limpo) { cv.style.visibility = 'visible'; limpo = false; }
        fase = (fase + dt * .13) % 1000; g.uniform2f(U.R, cv.width, cv.height); g.uniform2f(U.C, x * e, (H - y) * e); g.uniform4f(U.G, Math.cos(ang), Math.sin(ang), meia * e, alt * e); g.uniform3f(U.M, (W > 700 ? Math.max(560, W * .46) : 330) * e, fase, e); g.uniform1f(U.N, noite); g.uniform1f(U.AL, al); g.uniform1f(U.OK, ok); g.drawArrays(g.TRIANGLES, 0, 3);
      }
    };
  }

  function cena() {
    const cx = $('cena'), palco = $('palco'), cv = $('nervo'); if (calmo || !window.IntersectionObserver) return raiz.classList.remove('leve');
    const g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g) return raiz.classList.remove('leve');
    const P = programa(g, VS, FS), linha = P && fio(); if (!P || !linha) return raiz.classList.remove('leve'); g.useProgram(P);
    const U = {}; ['R', 'CAM', 'V', 'A', 'B', 'S', 'FA', 'FB', 'TX', 'T', 'K', 'CALMA', 'TF', 'SO', 'NM', 'S0', 'EN', 'ND'].forEach(n => U[n] = g.getUniformLocation(P, n)); ['A', 'B', 'S', 'FA', 'FB', 'TX'].forEach((n, i) => g.uniform1i(U[n], i));
    raiz.classList.add('anda');
    const tex = {}; const poe = (un, img, o = {}) => { const t = tex[un] || (tex[un] = g.createTexture()); g.activeTexture(g.TEXTURE0 + un); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, o.rep || g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, o.rep || g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, o.mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); if (o.mip) g.generateMipmap(g.TEXTURE_2D); };
    const pega = n => { const i = new Image(); i.decoding = 'async'; i.src = './assets/' + n + '.webp'; return i.decode().then(() => i); };
    let W = 0, H = 0, L = null, C = null, dpr = 1, corte = 1, mostra = 0, T = .62, TF = 0, s0 = null, viva = false, alvos = [];
    // distância percorrida pelo sinal em cada ponto da imagem: da ponta dos nervos até o topo
    function mapa() {
      const X = TRONCO[L], V = C.V, nx = 56, ny = Math.round(nx * (V[3] - V[1]) / (V[2] - V[0])), d = new Float32Array(nx * ny), ac = [0]; for (let i = 1; i < X.length; i++) ac.push(ac[i - 1] + Math.hypot(X[i][0] - X[i - 1][0], X[i][1] - X[i - 1][1]));
      const fim = ac[ac.length - 1], q = X[X.length - 1];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = mix(V[0], V[2], (i + .5) / nx), y = mix(V[1], V[3], (j + .5) / ny); let b = 9, s = 0;
        for (let k = 0; k < X.length - 1; k++) { const ax = X[k][0], ay = X[k][1], dx = X[k + 1][0] - ax, dy = X[k + 1][1] - ay, m = dx * dx + dy * dy || 1, t0 = ((x - ax) * dx + (y - ay) * dy) / m, t = k ? lim(t0) : Math.min(1, t0), e = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (e < b) { b = e; s = ac[k] + t * Math.sqrt(m); } }
        const lado = s - Math.max(0, b - C.raio) * .95, cer = fim + Math.hypot(x - q[0], y - q[1]), z = sua(tr(y, C.cer - .06, C.cer + .02)); d[j * nx + i] = y < C.cer - .06 ? lado : mix(lado, cer, z); }
      const t = tex[2] || (tex[2] = g.createTexture()); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.R16F, nx, ny, 0, g.RED, g.FLOAT, d); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b);
    }
    let meia = 80;
    function nome() { // o nome desenhado como máscara
      const el = $('fecho-nome'), cs = getComputedStyle(el), f = parseFloat(cs.fontSize), junto = W > 700, li = junto ? [el.textContent.trim().replace(/\s+/g, ' ')] : [...el.children].map(s => s.textContent), k = document.createElement('canvas'), al = f * 1.04; meia = li.length * al * .5 + f * .02; k.width = Math.round(W * dpr); k.height = Math.round(meia * 4 * dpr);
      const c = k.getContext('2d'); c.scale(dpr, dpr); c.font = '800 ' + f + 'px Spectral, Georgia, serif'; if ('letterSpacing' in c) c.letterSpacing = (-.02 * f) + 'px'; c.textAlign = 'center'; c.fillStyle = '#fff'; li.forEach((t, i) => c.fillText(t, W / 2, meia * 2 + (i - (li.length - 1) / 2) * al + f * .27)); poe(5, k, { pre: true }); $('fecho').style.setProperty('--meio', meia + 'px');
    }
    // o fio passa entre a frase e o nome, atrás dela
    let yFio = 0, onda = 50, palcoX = 0, largP = 1; const capa = $('capa'), claro = $('claro'), nevoa = $('nevoa'), pessoa = $('pessoa'), cab = $('cabeca');
    function lugar() { const a = palco.getBoundingClientRect().top, t = $('abre').style.transform; $('abre').style.transform = 'none'; onda = W > 700 ? Math.min(64, H * .066) : Math.min(38, H * .05); yFio = $('abre-pe').getBoundingClientRect().top - a - onda * .42 - (W > 700 ? 30 : 6 + H * (H > 760 ? .09 : .062)); $('abre').style.transform = t; palcoX = pessoa.offsetLeft + pessoa.offsetWidth * .5; largP = pessoa.offsetWidth; }
    async function monta() {
      const n = palco.clientWidth / palco.clientHeight < 1.05 ? 'm' : 'd'; W = palco.clientWidth; H = palco.clientHeight; dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(3.2e6 / (W * H))) * corte; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.viewport(0, 0, cv.width, cv.height); nome(); linha.mede(W, H, dpr); lugar();
      raiz.classList.toggle('prato-m', n === 'm'); if (n !== L) { L = n; C = CENA[n]; viva = false; mapa(); const [a, b, f, h] = await Promise.all([pega('nervo-' + n), pega('luz-' + n), pega('faixa'), pega('faixa-luz')]); if (L !== n) return; poe(0, a, { pre: true, mip: true }); poe(1, b, { mip: true }); poe(3, f, { rep: g.MIRRORED_REPEAT, mip: true }); poe(4, h, { rep: g.MIRRORED_REPEAT }); linha.texturas(f, h); viva = true; raiz.classList.add('viva'); }
      agulhas(); acorda();
    }
    function agulhas() { const cx2 = $('espetos'); if (!cx2.children.length) AG.forEach((a, i) => { const m = new Image(); m.alt = ''; m.src = './assets/agulha-' + (i + 1) + '.webp'; cx2.append(m); }); }
    const texto = (el, a, y = 0) => { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; };
    const alvo = () => lim(-cx.getBoundingClientRect().top / Math.max(1, cx.offsetHeight - H));
    const ABRE = .30;
    // pulou a cena por um link do menu: a barra volta ao petróleo na hora
    addEventListener('scroll', () => { if (cx.getBoundingClientRect().bottom < 120) cab.classList.remove('dia', 'noite', 'sai'); }, { passive: true });
    // a barra acompanha a luz da cena com uma cor lisa, e a letra troca uma vez só, no ponto em que preto e branco dão o mesmo contraste
    const DIA = [221, 229, 235], NOITE = [13, 42, 51], cor = (a, b, t) => a.map((v, i) => Math.round(mix(v, b[i], t))), rgb = c => 'rgb(' + c.join(',') + ')', luzDe = c => { const f = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
    function barra(noite, livre) {
      const fundo = cor(DIA, NOITE, noite), L = luzDe(fundo), escura = 1.05 / (L + .05) >= (L + .05) / .05, dentro = livre && mostra < .84, t = tr(noite, .04, .28), z = tr(noite, .62, .85), st = cab.style;
      cab.classList.toggle('dia', dentro && !escura); cab.classList.toggle('noite', dentro && escura); cab.classList.toggle('sai', livre && mostra >= .84);
      st.setProperty('--fundo', rgb(fundo)); st.setProperty('--n', sua(tr(noite, 0, .28)).toFixed(3)); st.setProperty('--letra', rgb(escura ? cor([255, 255, 255], [251, 243, 230], z) : cor([14, 47, 57], [0, 0, 0], t))); st.setProperty('--letra-2', rgb(escura ? cor([255, 255, 255], [251, 243, 230], z) : cor([51, 84, 93], [0, 0, 0], t))); st.setProperty('--traco', noite < .04 ? 'var(--vinho)' : noite > .85 ? 'var(--luz)' : 'currentColor');
    }
    function abertura(dt, s, cy, hv, cxv, Q) { // s: 0 na luz do dia, 1 com o nervo inteiro
      const txt = sua(tr(s, 0, .22)), noite = sua(tr(s, .14, .46)), un = H / hv, vira = sua(tr(s, .30, .68)); capa.style.visibility = s >= .94 ? 'hidden' : 'visible'; const livre = gav.hidden && cx.getBoundingClientRect().bottom > 120; barra(noite, livre);
      if (s >= .94) return linha.pinta(dt, 0, 0, 0, 1, 0, 1, 0);
      const el = $('abre'); el.style.opacity = (1 - txt).toFixed(3); el.style.visibility = txt > .99 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + ((W > 700 ? -34 : -10) * txt).toFixed(1) + 'px,0)'; el.inert = txt > .5;
      claro.style.opacity = nevoa.style.opacity = (1 - noite).toFixed(3); // a câmera passa ao lado dela: ela sai inteira pela direita, já na penumbra
      const passa = tr(s, .24, .62), vai = passa * passa * (2 - passa); pessoa.style.visibility = passa >= 1 ? 'hidden' : 'visible'; pessoa.style.filter = noite > .002 ? 'brightness(' + mix(1, .22, noite).toFixed(3) + ')' : 'none';
      pessoa.style.transform = 'translate3d(' + (vai * (W - palcoX + largP * .75)).toFixed(1) + 'px,' + (vai * H * .10).toFixed(1) + 'px,0) scale(' + (1 + .03 * sua(tr(s, 0, .3)) + .42 * vai).toFixed(4) + ')';
      const meia = C.raio * un * 1.02, fino = 1.15, cresce = sua(tr(s, .10, .64)), X = (Q[0] - cxv) * un + W / 2, Y = H - (Q[1] - cy) * un;
      linha.pinta(dt, mix(W / 2, X, vira), mix(yFio, Y, vira), Q[2] * vira, fino * Math.pow(meia / fino, cresce), onda * (1 - sua(tr(s, .12, .5))), noite, 1 - sua(tr(s, .64, .88)));
    }
    const lento = []; let primeira = true, pede = false;
    function quadro(dt, agora) {
      if (pede) { pede = false; monta(); }
      const t = alvo(); mostra += (t - mostra) * (1 - Math.exp(-dt * 7.5)); if (primeira) { mostra = t; primeira = false; } const s = tr(mostra, 0, ABRE), p = tr(mostra, ABRE * .78, 1), K = C ? C.cam : null; if (!K) return;
      let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const e = sua(tr(p, K[i][0], K[i + 1][0])); let cy = mix(K[i][1], K[i + 1][1], e), hv = mix(K[i][2], K[i + 1][2], e); const larg = C.V[2] - C.V[0], asp = W / H; hv = Math.min(hv, larg * .995 / asp); const sobra = Math.max(0, (larg - hv * asp) / 2), cxw = L === 'd' ? Math.min(sobra, asp < 1.7 ? .30 * tr(1.75, asp, 1.75 + .45) + (1.75 - asp) * .42 : 0) : 0;
      // chegada: a câmera sai de dentro do feixe e recua até o nervo inteiro
      const zc = sua(tr(s, .60, 1)), Q = L === 'd' ? [.645, .484, .73, .46] : [.232, .53, 1.24, .42]; let cxv = cxw; if (zc < 1) { hv = Q[3] * Math.pow(hv / Q[3], zc); cy = mix(Q[1] - Q[3] * .5, cy, zc); cxv = mix(Q[0], cxw, zc); }
      const calma = sua(tr(p, .34, .60)), k = mix(.72, .50, calma), rit = mix(.62, .24, calma), sc = cy + hv * .5; if (s0 === null) s0 = sc; T += rit * dt - k * (sc - s0); s0 = sc; T = ((T % 100) + 100) % 100; TF += .16 * dt; TF %= 100;
      const f1 = sai(tr(p, .13, .19)) * (1 - tr(p, .335, .375)), f2 = sai(tr(p, .42, .48)) * (1 - tr(p, .585, .62)), f3 = sai(tr(p, .665, .72)) * (1 - tr(p, .80, .83)), ini = 0; abertura(dt, s, cy, hv, cxv, Q);
      texto($('fala1'), f1, 34 * (1 - f1)); texto($('fala2'), f2, 34 * (1 - f2)); texto($('fala3'), f3, 34 * (1 - f3));
      const abreF = mix(.05, 1, sua(tr(p, .85, .905))) * (p > .822 ? 1 : 0), ent = mix(0, 1.25, sua(tr(p, .822, .865))), fr = mix(-.02, 1.12, tr(p, .90, .97)); const fe = sai(tr(p, .94, .98)); texto($('fecho'), tr(p, .93, .94), 0); const q = document.querySelector('.fecho__que'); q.style.opacity = fe.toFixed(3); $('selo').style.opacity = (tr(s, .60, .80) * (1 - tr(p, .80, .84))).toFixed(3);
      const un = H / hv; [...$('espetos').children].forEach((m, j) => { const a = AG[j], b = C.ag[j], en = sai(tr(p, .33 + j * .045, .43 + j * .045)), of = (1 - en) * .55 * b[2], x0 = b[0] + (a.V[0] - a.p[0]) * b[2] + a.d[0] * of, y1 = b[1] + (a.V[3] - a.p[1]) * b[2] + a.d[1] * of; const larI = (a.V[2] - a.V[0]) * b[2] * un, vis = en > .01 && p < .74; m.style.visibility = vis ? 'visible' : 'hidden'; if (!vis || !m.naturalWidth) return; m.style.opacity = tr(en, 0, .3).toFixed(2); m.style.transform = 'translate3d(' + ((x0 - cxv) * un + W / 2).toFixed(1) + 'px,' + ((cy + hv - y1) * un).toFixed(1) + 'px,0) scale(' + (larI / m.naturalWidth).toFixed(4) + ')'; m.style.transformOrigin = '0 0'; });
      if (!viva) return;
      const d = L === 'd'; g.uniform2f(U.R, cv.width, cv.height); g.uniform1f(U.ND, sua(tr(s, .58, .76))); g.uniform4f(U.CAM, cxv, cy, hv, d ? 0 : 1); g.uniform4f(U.V, ...C.V); g.uniform1f(U.T, T); g.uniform1f(U.K, k); g.uniform1f(U.CALMA, calma); g.uniform1f(U.TF, TF); g.uniform1f(U.S0, sc); g.uniform1f(U.EN, ent);
      g.uniform3f(U.SO, d ? Math.max(ini * .35, f1 * .5, f2 * .62, f3 * (asp < 1.6 ? .85 : .5)) : 0, d ? Math.max(ini, f1 * .7) * .9 * tr(1.72 - asp, 0, .15) : Math.max(ini * .92, f1 * .9, f2 * .92, f3 * .9), d ? 0 : ini * .55); g.uniform4f(U.NM, 1 - .46, meia / H, abreF, fr); g.drawArrays(g.TRIANGLES, 0, 3);
      // aparelho lento: menos nitidez, mesmo movimento
      lento.push(dt); if (lento.length === 50) { const m = lento.sort((a, b) => a - b)[25]; lento.length = 0; if (m > .026 && corte > .5) { corte *= .75; pede = true; } }
    }
    parte(cx, quadro); let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { monta(); if (viva) quadro(0); }, 120); });
    monta().catch(() => { raiz.classList.remove('anda', 'viva'); }); if (document.fonts) document.fonts.ready.then(nome);
  }

  /* ---------- Como é a sua dor: cada palavra tem o seu desenho ---------- */
  const TAU = Math.PI * 2, fra = x => x - Math.floor(x), gau = (x, c, l) => Math.exp(-((x - c) * (x - c)) / (l * l));
  const ONDAS = {
    queima: { v: .55, f: (x, t) => .34 * Math.sin(x * 21 + t * 7) + .26 * Math.sin(x * 37 - t * 11) + .20 * Math.sin(x * 61 + t * 17) + .16 * Math.sin(x * 9 + t * 3), diz: 'Uma linha que não para quieta.', fala: 'uma dor que queima' },
    aperta: { v: .30, f: x => .78 * Math.tanh(5.5 * Math.sin(x * 5.2)) * .95, diz: 'Sobe, segura e demora a soltar.', fala: 'uma dor que aperta' },
    lateja: { v: .42, f: x => { const p = fra(x * .95); return 1.02 * gau(p, .28, .055) + .52 * gau(p, .47, .07) - .22 * gau(p, .37, .03) - .18; }, diz: 'Bate junto com o coração.', fala: 'uma dor que lateja' },
    choque: { v: .8, f: x => { const p = fra(x * .55); if (p < .42 || p > .60) return -.02; const q = (p - .42) / .18, z = [0, .95, -.72, .62, -.9, .4, 0], i = Math.min(5, Math.floor(q * 6)); return mix(z[i], z[i + 1], q * 6 - i); }, diz: 'Quieta por um tempo. De repente, o raio.', fala: 'uma dor que dá choque' },
    cansa: { v: .16, f: x => { const p = fra(x * .42); return p < .12 ? mix(-.55, .55, sua(p / .12)) : mix(.55, -.55, Math.pow((p - .12) / .88, .75)); }, diz: 'Baixa, comprida, o dia inteiro.', fala: 'uma dor que cansa' }
  };
  let onda = 'queima', velha = 'queima', troca = 1, fase = 0;
  function sente() {
    const cv = $('onda'), c = cv.getContext('2d'); let W = 0, H = 0, e = 1;
    const mede = () => { e = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * e; cv.height = H * e; }; mede(); addEventListener('resize', mede);
    // feixe de cinco fios; o sinal corre por dentro
    const FIOS = [[-1, '#6d1b36', .9], [-.5, '#8e2a45', 1.1], [0, '#c75a4f', 1.6], [.5, '#83264a', 1.1], [1, '#4f1f45', .9]];
    function quadro(dt, t) {
      if (!W) return mede(); troca = Math.min(1, troca + dt * 1.8); const k = sua(troca), a = ONDAS[velha], b = ONDAS[onda]; fase += dt * mix(a.v, b.v, k); c.setTransform(e, 0, 0, e, 0, 0); c.clearRect(0, 0, W, H); const esc = Math.min(1.35, 700 / W + .35), am = H * .36, n = Math.ceil(W / 3), Y = [];
      for (let i = 0; i <= n; i++) { const u = i / n, x = u * 3.2 / esc * Math.min(1, W / 900 + .25) - fase; Y.push(mix(a.f(x, t), b.f(x, t), k) * am); }
      c.lineJoin = c.lineCap = 'round'; const traca = (d, l, cor) => { c.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, y = H / 2 - Y[i] * (1 - Math.abs(d) * .10) + d * (5 + 2.5 * Math.sin(u * 9 + d * 3 + t * .4)); i ? c.lineTo(u * W, y) : c.moveTo(0, y); } c.lineWidth = l; c.strokeStyle = cor; c.stroke(); };
      c.globalCompositeOperation = 'source-over'; for (const [d, cor, l] of FIOS) { traca(d, l * 3.4, cor); traca(d, l * .8, 'rgba(255,205,190,.35)'); }
      const g = c.createLinearGradient(0, 0, W, 0), pos = fra(t * .22) * 1.5 - .25; [[-.24, 0], [-.05, .65], [0, 1], [.015, 0]].forEach(([d, o]) => { const s = lim(pos + d); g.addColorStop(s, 'rgba(255,190,96,' + (pos + d < 0 || pos + d > 1 ? 0 : o) + ')'); });
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .16; traca(0, 26, g); c.globalAlpha = .3; traca(0, 12, g); c.globalAlpha = 1; traca(0, 4.5, g); traca(-.5, 2, g); traca(.5, 2, g);
    }
    if (calmo) return; parte(cv, quadro);
  }
  function recado() {
    const bt = [...document.querySelectorAll('#palavras button')], marcado = n => document.querySelector('input[name=' + n + ']:checked').value;
    function escreve() { const nm = $('nome').value.trim().replace(/\s+/g, ' '), t = 'Olá, Dra. Bárbara! ' + (nm ? 'Meu nome é ' + nm + '. ' : '') + 'Tenho ' + ONDAS[onda].fala + ', ' + marcado('tempo') + '. Gostaria de marcar uma consulta ' + marcado('lugar') + '.'; $('texto').textContent = t; $('enviar').href = zap(t); $('onda-diz').textContent = ONDAS[onda].diz; }
    function escolhe(b, foco) { if (b.dataset.onda !== onda) { velha = onda; onda = b.dataset.onda; troca = 0; } bt.forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; }); if (foco) b.focus(); escreve(); }
    bt.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.addEventListener('click', () => escolhe(b)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); escolhe(bt[(i + d + bt.length) % bt.length], true); } }); });
    document.querySelectorAll('.recado input').forEach(i => i.addEventListener('input', escreve)); escreve();
  }
  if (!calmo) raiz.classList.add('ondas'); recado(); cena(); sente();
})();
