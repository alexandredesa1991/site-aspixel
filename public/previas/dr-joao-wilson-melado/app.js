(function () {
  'use strict';
  const FONE = '5527999554142', $ = id => document.getElementById(id), raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), tr = (v, a, b) => lim((v - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, sua = t => t * t * (3 - 2 * t), sai = t => 1 - Math.pow(1 - t, 3), mola = t => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);

  /* Menu */
  const abre = $('abre-menu'), gav = $('gaveta');
  const menu = v => { abre.setAttribute('aria-expanded', v); abre.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); gav.hidden = !v; };
  abre.addEventListener('click', () => menu(gav.hidden)); gav.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !gav.hidden) { menu(false); abre.focus(); } });

  /* ---------- A coluna ---------- */
  const VS = '#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}';
  const FS = `#version 300 es
precision highp float;out vec4 o;uniform vec2 R;uniform vec4 CAM;uniform vec3 ANC;uniform sampler2D A,B,D1,D2,D3,D4;uniform float DF,BN,FIM,PA,CL,AR,MS,FT,ML;uniform vec2 LN;uniform vec2 PT[27];uniform float TOT;uniform vec4 BL[7];uniform vec3 CO[7];uniform vec4 SO;
const vec3 PALIDO=vec3(.898,.957,.925),ROXO=vec3(.812,.722,.965),AZUL=vec3(.588,.855,.976),VERDE=vec3(.737,.925,.588),LARANJA=vec3(1.,.765,.490),BRANCO=vec3(.957,.976,.965);
float onda(vec2 w){return .035*sin(w.x*4.2)+.02*sin(w.x*9.+1.);}
vec3 papel(vec2 w){float e=.004+fwidth(w.y),y=w.y+onda(w);vec3 c=mix(AZUL,ROXO,smoothstep(-e,e,y+.92));c=mix(VERDE,c,smoothstep(-e,e,y+3.27));return mix(LARANJA,c,smoothstep(-e,e,y+4.74));}
vec2 uvA(vec2 w){return vec2((w.x+.78)/1.27,(.47-w.y)/6.19);}
float dentro(vec2 u){return step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}
float cai(float x){return smoothstep(0.,.08,x)*smoothstep(1.,.92,x);}
float se(vec2 p,float r){p=abs(p)+1e-5;return pow(pow(p.x,2.5)+pow(p.y,2.5),.4)-r;}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
vec3 linha(vec2 w){float d=9.,s=0.;float lado=0.;if(abs(w.x-.035)>.24)return vec3(9.,0.,0.);float a0=LN.x*TOT,a1=LN.y*TOT,ac=0.;
 for(int i=0;i<26;i++){vec2 a=PT[i],b=PT[i+1]-a;float l=length(b);float t0=clamp((a0-ac)/l,0.,1.),t1=clamp((a1-ac)/l,0.,1.);if(t1>t0){float t=clamp(dot(w-a,b)/(l*l),t0,t1);vec2 q=w-a-b*t;float e=length(q);if(e<d){d=e;s=ac+t*l;lado=(b.x*q.y-b.y*q.x)/l;}}ac+=l;}return vec3(d,lado,s);}
void main(){vec2 q=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 s=(q-ANC.xy)*vec2(asp,1.)*CAM.z;float cs=cos(ANC.z),sn=sin(ANC.z);mat2 M=mat2(cs,sn,-sn,cs);vec2 w=CAM.xy+M*s;
 vec3 pp=mix(PALIDO,papel(w),BN);pp=mix(pp,BRANCO,FIM);float luzf=1.-.10*length((q-vec2(.38,.72))*vec2(1.,.9));vec3 c=pp*luzf*1.035;
 // sombra macia no papel
 vec2 of=M*vec2(.17,-.20)*(.35+.65*smoothstep(.8,4.,CAM.z));vec2 us=uvA(w-of);float sh=dentro(us)*textureLod(A,us,5.4).a;vec2 u2=uvA(w-of*.35);sh=max(sh*.75,dentro(u2)*textureLod(A,u2,3.8).a*.8);c=mix(c,pp*pp*.70,sh*.42*PA);
 vec2 u=uvA(w);if(dentro(u)>.5&&PA>0.){vec4 a=texture(A,u);
  if(CL>0.){vec2 v=vec2(u.x,-4.0-w.y);if(dentro(v)>.5){vec4 b=texture(B,v);vec2 d=vec2((w.x+.36)/.62,(-4.42-w.y)/.44);if(dentro(d)>.5&&DF>0.){float b0=cai(d.x)*cai(d.y);
     b=mix(b,texture(D1,d),clamp(DF,0.,1.)*b0);b=mix(b,texture(D2,d),clamp(DF-1.,0.,1.)*b0);b=mix(b,texture(D3,d),clamp(DF-2.,0.,1.)*b0);b=mix(b,texture(D4,d),clamp(DF-3.,0.,1.)*b0);}
    a=mix(a,b,CL*smoothstep(0.,.10,v.y)*smoothstep(1.,.90,v.y));}}
  vec3 k=a.a>.001?a.rgb/a.a:vec3(0);
  float ro=smoothstep(.05,.16,min(k.r,k.b)-k.g),az=smoothstep(.04,.14,k.b-max(k.r,k.g))*(1.-ro),ve=smoothstep(.04,.14,k.g-max(k.r,k.b)),la=smoothstep(.18,.30,k.r-k.g)*(1.-ro),nt=clamp(1.-ro-az-ve-la,0.,1.);
  float y=w.y;float r0=smoothstep(-.95,-.89,y),r1=(1.-r0)*smoothstep(-3.34,-3.24,y),r3=1.-smoothstep(-4.78,-4.68,y),r2=clamp(1.-r0-r1-r3,0.,1.);
  vec4 sel=vec4(1.-min(abs(AR),1.),1.-min(abs(AR-1.),1.),1.-min(abs(AR-2.),1.),1.-min(abs(AR-3.),1.));float tenho=dot(vec4(ro,az,ve,la),sel)+nt*dot(vec4(r0,r1,r2,r3),sel);
  float lu=dot(k,vec3(.35,.5,.15));vec3 mono=mix(pp*pp*.62,mix(pp,vec3(1.),.72),smoothstep(.10,.92,lu*1.12));k=mix(k,mono,(1.-clamp(tenho,0.,1.))*MS);
  c=mix(c,k,a.a*PA);}
 if(LN.y>LN.x){vec3 so=linha(w-of*.5);c=mix(c,c*c*.8,smoothstep(.075,.0,so.x)*.38*smoothstep(.12,.3,so.z));vec3 l=linha(w);float r=.034,fw=fwidth(w.y)*1.2;float t=clamp(l.y/r,-1.,1.);float z=sqrt(max(1.-min(l.x/r,1.)*min(l.x/r,1.),0.));vec3 k=vec3(1.,.77,.06)*(.70+.36*z-.10*t);k+=vec3(.9,.85,.7)*pow(max(1.-abs(t+.42)*2.2,0.),3.)*.40;c=mix(c,min(k,1.),smoothstep(r+fw,r-fw,l.x)*smoothstep(.05,.20,l.z));}
 // as peças que viram a marca
 if(BL[0].z>0.){vec2 g=vec2(q.x*asp,q.y);float d[7];for(int i=0;i<7;i++)d[i]=se(g-BL[i].xy,BL[i].z);float kk=BL[0].z*6.4*ML+.0001;float a=sm(d[0],d[1],kk),b=sm(d[2],d[3],kk);float D=min(a,b);vec3 k;float r=BL[0].z;
  if(a<b){k=mix(CO[1],CO[0],smoothstep(-.6,.6,(d[1]-d[0])/r));}else{k=mix(CO[3],CO[2],smoothstep(-.6,.6,(d[3]-d[2])/r));}
  vec2 e0=a<b?BL[1].xy:BL[3].xy,e1=a<b?BL[0].xy:BL[2].xy;vec2 dr=e1-e0;float gr=clamp(dot(g-e0,dr)/dot(dr,dr)*.72+.14,0.,1.);vec3 vd=gr<.5?mix(vec3(0.,.863,.608),vec3(0.,.604,.459),gr*2.):mix(vec3(0.,.604,.459),vec3(0.,.263,.216),gr*2.-1.);k=mix(k,vd,ML*ML*ML);
  for(int i=4;i<7;i++)if(d[i]<D){D=d[i];k=CO[i];r=BL[i].z;}
  float sb=9.;for(int i=0;i<7;i++)sb=min(sb,se(g-BL[i].xy-vec2(.012,-.018),BL[i].z));c*=1.-.24*smoothstep(.03,-.02,sb)*(1.-FT);
  vec2 n2=vec2(dFdx(D),dFdy(D));n2/=max(length(n2),1e-5);float h=clamp(-D/(r*.62),0.,1.);vec3 n=normalize(vec3(n2*(1.-h)*1.1,.35+h));vec3 l=normalize(vec3(-.5,.75,.62));float df=.74+.36*max(dot(n,l),0.);float sp=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),46.)*.55;vec3 pl=k*df+sp;k=mix(pl,k,FT);float px=1.2/R.y;c=mix(c,k,smoothstep(px,-px,D));}
 c=mix(c,pp,max(SO.x*smoothstep(.50,.06,q.x),SO.y*smoothstep(.52,.30,q.y)));c=mix(c,pp,max(SO.z*smoothstep(.70,.84,q.y),SO.w*smoothstep(.41,.27,q.y)));
 float gz=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;o=vec4(c+gz/220.,1.);}`;
  // p, centro x e y, altura vista, giro, âncora x e y
  const CAM = {
    d: [[0, -.12, -2.62, 3.75, -.90, .56, .53], [.035, -.12, -2.62, 3.75, -.90, .56, .53], [.145, -.10, -.42, 1.62, .10, .70, .52], [.235, -.12, -.56, 1.60, .06, .70, .52], [.33, -.20, -2.02, 1.95, -.05, .70, .5], [.405, -.20, -2.16, 1.95, -.05, .70, .5], [.485, -.12, -3.86, 1.80, .05, .70, .5], [.555, -.12, -3.96, 1.78, .05, .70, .5], [.625, .0, -4.60, 1.02, 0, .68, .52], [.695, .0, -4.62, .98, 0, .68, .52], [.765, .03, -5.62, 1.55, 0, .68, .52], [.80, .03, -5.70, 1.58, 0, .68, .52], [.865, -.14, -2.62, 7.0, 0, .5, .5], [1, -.14, -2.62, 7.0, 0, .5, .5]],
    m: [[0, -.10, -2.30, 5.0, -.60, .55, .52], [.035, -.10, -2.30, 5.0, -.60, .55, .52], [.145, -.14, -.40, 2.35, .08, .5, .66], [.235, -.14, -.50, 2.3, .06, .5, .66], [.33, -.16, -2.02, 2.7, -.04, .5, .64], [.405, -.16, -2.12, 2.7, -.04, .5, .64], [.485, -.13, -3.90, 2.5, .04, .5, .65], [.555, -.13, -3.98, 2.45, .04, .5, .65], [.625, -.03, -4.60, 1.72, 0, .5, .66], [.695, -.03, -4.62, 1.66, 0, .5, .66], [.765, -.02, -5.50, 2.2, 0, .5, .66], [.80, -.02, -5.56, 2.2, 0, .5, .66], [.865, -.14, -2.62, 7.6, 0, .5, .5], [1, -.14, -2.62, 7.6, 0, .5, .5]]
  };
  const NERVO = [-.010, -4.60, .022, -4.68, .062, -4.79, .085, -4.92, .04, -5.08, -.03, -5.26, -.05, -5.46, .01, -5.68, .09, -5.90, .12, -6.14, .07, -6.42, .0, -6.72, -.02, -7.05, .03, -7.45, .06, -7.95];
  // peças: quatro regiões e três discos; destino nas medidas da marca (690 x 260)
  const ALVO = [[128.8, 50, 34.5], [46, 121, 34.5], [193, 121, 34.5], [111, 192, 34.5], [51.5, 50, 22.4], [121.5, 122.4, 20.6], [182.6, 194, 20.6]], DE = [[-.10, -.36], [-.24, -2.05], [-.08, -3.98], [-.24, -5.10], [-.12, -.98], [-.16, -3.22], [-.10, -4.66]];
  const COR = [[.60, .31, .88], [.10, .66, .94], [.38, .80, .20], [1, .49, .08], [.965, .94, .895], [.965, .94, .895], [.965, .94, .895]], ESC = [0, .204, .169];

  function fio() { const n = NERVO.length / 2, q = i => { i = Math.max(0, Math.min(n - 1, i)); return [NERVO[2 * i], NERVO[2 * i + 1]]; }, r = []; for (let k = 0; k < 27; k++) { const s = k / 26 * (n - 1), i = Math.min(n - 2, Math.floor(s)), t = s - i, a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); for (const j of [0, 1]) r.push(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); } return r; }

  function cena() {
    const cx = $('cena'), palco = $('palco'), cv = $('coluna'); if (calmo || !window.IntersectionObserver) return;
    const g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g) return;
    const P = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(x)); return; } g.attachShader(P, x); }
    g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return; g.useProgram(P); const U = n => U[n] || (U[n] = g.getUniformLocation(P, n));
    ['A', 'B', 'D1', 'D2', 'D3', 'D4'].forEach((n, i) => g.uniform1i(U(n), i)); { const f = fio(); let s = 0; for (let i = 0; i < 26; i++) s += Math.hypot(f[2 * i + 2] - f[2 * i], f[2 * i + 3] - f[2 * i + 1]); g.uniform2fv(U('PT'), f); g.uniform1f(U('TOT'), s); } raiz.classList.add('anda');
    const poe = (un, img, mip) => { g.activeTexture(g.TEXTURE0 + un); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); if (mip) g.generateMipmap(g.TEXTURE_2D); };
    const pega = n => { const i = new Image(); i.decoding = 'async'; i.src = './assets/' + n + '.webp'; return i.decode().then(() => i); };
    let W = 0, H = 0, m = false, corte = 1, mostra = 0, primeira = true, viva = false, perto = false, rodando = false, antes = 0, naTela = false, marca = null, dfo = 0; const lento = [];
    function mede() { W = palco.clientWidth; H = palco.clientHeight; m = W / H < 1.05; raiz.classList.toggle('em-pe', m); const dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(3.2e6 / (W * H))) * corte; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.viewport(0, 0, cv.width, cv.height); const r = $('fim-marca').getBoundingClientRect(), p = palco.getBoundingClientRect(); marca = { x: r.left - p.left, y: r.top - p.top, e: r.width / 690 }; acorda(); }
    const texto = (el, a, x = 0, y = 0) => { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; };
    const vai = (p, a, b, c, d) => sai(tr(p, a, b)) * (1 - tr(p, c, d));
    let T = 0, sel = 0, pede = false;
    function quadro(dt) {
      if (pede) { pede = false; mede(); }
      T += dt; const alvo = lim((parseFloat(getComputedStyle(palco).top) - cx.getBoundingClientRect().top) / Math.max(1, cx.offsetHeight - H)); mostra += (alvo - mostra) * Math.min(1, dt * 9); if (primeira) { mostra = alvo; primeira = false; } const p = mostra;
      if (p > .2 && !perto && viva) { perto = true; Promise.all(['perto', 'disco-1', 'disco-2', 'disco-3', 'disco-4'].map(pega)).then(L => { L.forEach((i, k) => poe(k + 1, i, k === 0)); perto = 2; }).catch(() => { }); }
      const K = CAM[m ? 'm' : 'd']; let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const e = sua(tr(p, K[i][0], K[i + 1][0])), c = K[i].map((v, j) => mix(v, K[i + 1][j], e)); if (!m) { const a = W / H; c[3] *= Math.max(1, mix(1, 1.62 / a, 1 - tr(p, .05, .14))); }
      c[4] += .022 * Math.sin(T * .7) * (1 - tr(p, .02, .10));
      const ini = 1 - tr(p, .03, .085); texto($('abre'), ini, 0, -30 * (1 - ini)); const fo = sua(tr(p, .02, .12)); $('retrato').style.transform = 'translate3d(' + (fo * 130).toFixed(1) + '%,' + (-fo * 30).toFixed(1) + '%,0) rotate(' + (fo * 14).toFixed(2) + 'deg)'; $('retrato').style.visibility = fo > .99 ? 'hidden' : 'visible';
      const F = [vai(p, .125, .17, .225, .26), vai(p, .31, .35, .395, .43), vai(p, .47, .51, .548, .58), vai(p, .605, .645, .688, .715), vai(p, .735, .77, .797, .825)]; F.forEach((a, k) => texto($('fala' + (k + 1)), a, m ? 0 : -46 * (1 - a), m ? 34 * (1 - a) : 0));
      $('selo').style.opacity = (1 - tr(p, .82, .86)).toFixed(2);
      const junta = sua(tr(p, .905, .955)), fim = tr(p, .968, .985); $('fim-pecas').style.opacity = fim > .5 ? 1 : 0; const ab = sua(tr(p, .960, .994)); $('fim-nome').style.clipPath = 'inset(-5% ' + (100 - ab * 101).toFixed(1) + '% -5% 0)'; $('fecho').style.visibility = p > .9 ? 'visible' : 'hidden'; $('fim-diz').style.opacity = tr(p, .98, .996).toFixed(2);
      if (!viva) return;
      const ar = p < .27 ? 0 : p < .44 ? 1 : p < .60 ? 2 : 3; sel += (ar - sel) * Math.min(1, dt * 7); if (Math.abs(ar - sel) > 1.2) sel = ar; dfo = 4 * sua(tr(p, .63, .685)) * (1 - tr(p, .81, .85));
      g.uniform2f(U('R'), cv.width, cv.height); g.uniform4f(U('CAM'), c[1], c[2], c[3], 0); g.uniform3f(U('ANC'), c[5], c[6], c[4]); g.uniform1f(U('BN'), tr(p, .06, .13)); g.uniform1f(U('FIM'), sua(tr(p, .815, .87))); g.uniform1f(U('CL'), perto === 2 ? tr(p, .57, .60) * (1 - tr(p, .82, .85)) : 0); g.uniform1f(U('DF'), perto === 2 ? dfo : 0);
      g.uniform1f(U('AR'), sel); g.uniform1f(U('MS'), sua(tr(p, .08, .14)) * (1 - sua(tr(p, .58, .62)))); g.uniform2f(U('LN'), sua(tr(p, .80, .85)), sua(tr(p, .665, .775))); g.uniform1f(U('PA'), 1 - sua(tr(p, .868, .895)));
      const so = Math.max(...F); g.uniform4f(U('SO'), m ? 0 : so * .55, m ? so * .94 : 0, m ? ini * .88 : 0, m ? ini * .96 : 0);
      // peças
      const b = [], co = []; for (let k = 0; k < 7; k++) { const at = k < 4 ? k * .006 : .01 + (k - 4) * .006, nasce = mola(tr(p, .862 + at, .893 + at)), v = sua(tr(p, .895 + at, .943 + at)); const x0 = (DE[k][0] - c[1]) / c[3] + .5 * W / H, y0 = (DE[k][1] - c[2]) / c[3] + .5, x1 = (marca.x + ALVO[k][0] * marca.e) / H, y1 = 1 - (marca.y + ALVO[k][1] * marca.e) / H, r0 = [.062, .085, .078, .066, .026, .03, .03][k] * (m ? .8 : 1), r1 = ALVO[k][2] * marca.e / H * (k < 4 ? 1 - .05 * junta : 1), arco = Math.sin(v * Math.PI) * (k % 2 ? -.07 : .07); b.push(mix(x0, x1, v) + arco, mix(y0, y1, v), p < .862 ? 0 : Math.max(1e-4, mix(r0, r1, v) * nasce) * (fim >= 1 ? 0 : 1), 0); const f = k > 3 ? v : 0; co.push(...COR[k].map((q, z) => mix(q, ESC[z], f))); }
      g.uniform4fv(U('BL'), b); g.uniform3fv(U('CO'), co); g.uniform1f(U('ML'), Math.max(.0001, junta)); g.uniform1f(U('FT'), sua(tr(p, .945, .97))); g.drawArrays(g.TRIANGLES, 0, 3);
      lento.push(dt); if (lento.length === 50) { const q = lento.sort((a, b) => a - b)[25]; lento.length = 0; if (q > .026 && corte > .5) { corte *= .75; pede = true; } }
    }
    function laco(t) { const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t; if (naTela && !document.hidden) { quadro(dt); requestAnimationFrame(laco); } else rodando = false; }
    function acorda() { if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(laco); } }
    document.addEventListener('visibilitychange', acorda); new IntersectionObserver(e => { naTela = e[0].isIntersecting; if (naTela) acorda(); }).observe(cx);
    let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { mede(); quadro(0); }, 120); }); mede(); if (document.fonts) document.fonts.ready.then(mede);
    pega('coluna').then(i => { poe(0, i, true); viva = true; raiz.classList.add('viva'); acorda(); }).catch(() => raiz.classList.remove('anda', 'viva'));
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
  toque(); cena();
})();
