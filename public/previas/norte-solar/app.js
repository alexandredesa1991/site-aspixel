(function () {
  'use strict';
  const ZAP = '5527998998351';
  const $ = (id) => document.getElementById(id);
  const raiz = document.documentElement;
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const limitar = (v) => Math.max(0, Math.min(1, v));
  const trecho = (v, a, b) => limitar((v - a) / (b - a));
  const mistura = (a, b, t) => a + (b - a) * t;
  const suave = (t) => t * t * (3 - 2 * t);
  const sair = (t) => 1 - Math.pow(1 - t, 3);

  /* ======================================================================
     1. Cena: o drone desce, a terra gira e a agulha encontra o norte.
        As duas fotos aéreas são do mesmo lugar. O retângulo das placas é a régua
        que permite passar de uma para a outra sem corte.
     ====================================================================== */
  const ALT = 1 / 3.75; // altura do conjunto de placas quando a largura vale 1

  function homografia(q) { // cantos da foto (px) para o retângulo das placas, centrado em 0,0
    const m = [[-0.5, -ALT / 2], [0.5, -ALT / 2], [0.5, ALT / 2], [-0.5, ALT / 2]], A = [];
    m.forEach(function (w, i) {
      const x = w[0], y = w[1], X = q[i][0], Y = q[i][1];
      A.push([x, y, 1, 0, 0, 0, -X * x, -X * y, X], [0, 0, 0, x, y, 1, -Y * x, -Y * y, Y]);
    });
    for (let c = 0; c < 8; c++) {
      let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      const t = A[c]; A[c] = A[p]; A[p] = t;
      for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k]; }
    }
    const h = A.map((l, i) => l[8] / l[i]);
    return new Float32Array([h[0], h[3], h[6], h[1], h[4], h[7], h[2], h[5], 1]);
  }

  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `
precision highp float;
uniform vec2 T,C,L; uniform float R,z,ang,ag,usa,luz,noite,D; uniform mat3 H7; uniform vec4 A4; uniform vec2 O4;
uniform sampler2D alto,usina;
const vec2 F=vec2(848.,472.); const float AL=${(ALT / 2).toFixed(5)};
float ss(float a,float b,float x){return smoothstep(a,b,x);}
vec2 dobra(vec2 p){p=abs(p-3.)+3.;return (F-3.)-abs((F-3.)-p);}
vec3 nitido(sampler2D t,vec2 p){ // ampliação com curva de Catmull-Rom
  vec2 q=p-.5,f=fract(q),b=q-f+.5;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);
  vec2 w12=w1+w2,o=w2/w12;vec2 a=(b-1.)/F,m=(b+o)/F,c=(b+2.)/F;
  vec3 r=texture2D(t,vec2(m.x,m.y)).rgb*w12.x*w12.y+texture2D(t,vec2(a.x,m.y)).rgb*w0.x*w12.y+texture2D(t,vec2(c.x,m.y)).rgb*w3.x*w12.y+texture2D(t,vec2(m.x,a.y)).rgb*w12.x*w0.y+texture2D(t,vec2(m.x,c.y)).rgb*w12.x*w3.y;
  return max(r/(w12.x*w12.y+(w0.x+w3.x)*w12.y+w12.x*(w0.y+w3.y)),0.);}
float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.98,78.23)),dot(i+vec2(1,0),vec2(12.98,78.23)),dot(i+vec2(0,1),vec2(12.98,78.23)),dot(i+vec2(1,1),vec2(12.98,78.23))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
vec3 ceu(vec3 d){float s=ss(.52,.92,dot(d,normalize(vec3(-.5,-.7,.4))));float t=ss(.8,.98,dot(d,normalize(vec3(.75,.45,.4))));return vec3(.34,.42,.5)*(.55+.45*d.z)+vec3(1.,.97,.9)*s*1.5+vec3(.7,.85,1.)*t*.7;}
float losango(vec2 p,float w,float c){return (abs(p.x)/w+abs(p.y)/c-1.)*w*.96;}
void main(){
  vec2 px=vec2(gl_FragCoord.x,T.y-gl_FragCoord.y),q=(px-L)/R;float r=length(q),dentro=ss(1.004,.996,r);
  vec2 g=q*(r<1.?.90+.10*r*r*r*r:1.);
  float c=cos(ang),s=sin(ang);vec2 w=C+vec2(c*g.x+s*g.y,-s*g.x+c*g.y)/z;
  vec2 p4=O4+vec2(A4.x*w.x+A4.y*w.y,A4.z*w.x+A4.w*w.y);
  vec3 cor=dentro>0.?nitido(alto,dobra(p4)):texture2D(alto,dobra(p4)/F).rgb;
  vec2 alem=max(max(-p4,p4-F),0.);cor=mix(cor,vec3(.22,.25,.17),ss(0.,105.,length(alem)));
  vec3 h=H7*vec3(w,1.);vec2 p7=h.xy/h.z;
  vec2 b=min(p7,F-p7);float borda=0.;if(usa>0.&&h.z>.05&&min(b.x,b.y)>-20.)borda=ss(2.,62.,b.x+ruido(w*26.)*34.-14.)*ss(2.,58.,b.y+ruido(w*22.+9.)*34.-14.)*usa;
  if(borda>0.){vec3 u=dentro>0.?nitido(usina,clamp(p7,vec2(3.),F-3.)):texture2D(usina,clamp(p7,vec2(3.),F-3.)/F).rgb;cor=mix(cor,u,borda);}
  if(dentro>0.){float verde=ss(.0,.10,cor.g-cor.b);
  float gr=(ruido(w*z*R*.55/D)-.5)*.10+(ruido(w*z*R*.23/D)-.5)*.08;cor*=1.+gr*verde;}
  // de longe, as placas vêm da foto próxima, reduzida com média: nítidas desde o começo
  vec2 pb=abs(w)-vec2(.497,AL-.003);float so7=ss(.004,-.004,max(pb.x,pb.y))*(1.-borda)*step(.05,h.z);
  if(so7>0.){vec3 m=vec3(0.);for(int i=0;i<3;i++)for(int j=0;j<3;j++){vec2 k=(vec2(float(i),float(j))-1.)*.34/(z*R);vec3 hh=H7*vec3(w+k,1.);m+=texture2D(usina,clamp(hh.xy/hh.z,vec2(3.),F-3.)/F).rgb;}cor=mix(cor,m/9.*1.12,so7);}
  // placas: a luz atravessa quando a agulha encontra o norte
  vec2 pn=abs(w)-vec2(.5,AL);float pl=ss(.004,-.004,max(pn.x,pn.y));
  float f=w.x+w.y*.9-mix(-1.1,1.15,luz);
  cor=mix(cor,cor*1.12+vec3(.0,.015,.05),pl);
  float bri=dot(cor,vec3(.33));cor+=pl*(vec3(1.,.93,.76)*exp(-f*f*90.)*(.42+.55*bri)+vec3(.42,.56,.86)*exp(-f*f*7.)*(.10+.42*bri))*ss(0.,.05,luz)*ss(1.,.93,luz);
  cor=mix(vec3(dot(cor,vec3(.3,.59,.11))),cor,1.14);cor=pow(max(cor,0.),vec3(1.08))*1.08;
  // fora da lente: a paisagem recua
  float lum=dot(cor,vec3(.3,.59,.11));vec3 fora=mix(vec3(lum),cor,.86)*vec3(.60,.64,.56);fora=fora/(1.+fora*.55);fora*=1.-.45*noite;
  vec3 lente=cor*mix(1.,.80,ss(.55,1.,r));lente*=1.-.72*noite;lente+=vec3(.0,.012,.05)*noite;
  cor=mix(fora,lente,dentro);
  // agulha
  float ca=cos(ag),sa=sin(ag);vec2 n=vec2(ca*q.x+sa*q.y,-sa*q.x+ca*q.y);
  vec2 qs=q-vec2(.030,.042);vec2 ns=vec2(ca*qs.x+sa*qs.y,-sa*qs.x+ca*qs.y);
  float so=min(losango(ns,.072,.84),length(ns)-.10);cor*=1.-.52*ss(.030,-.030,so)*dentro;
  float e=1.6/R;float d=losango(n,.072,.84);
  float lado=n.x>0.?1.:-1.;vec3 nn=vec3(lado*.62,0.,.785);nn=vec3(ca*nn.x,sa*nn.x,nn.z);
  vec3 rf=reflect(vec3(0,0,-1),nn);float df=max(0.,dot(nn,normalize(vec3(-.5,-.62,.7))));
  bool nor=n.y<0.;vec3 base=nor?vec3(1.,.735,.03):vec3(.80,.84,.88);
  vec3 ac=base*(.34+.72*df)+ceu(rf)*(nor?.16:.30);ac+=base*ss(.0045,.0,abs(n.x))*.35;ac*=mix(1.,.80,ss(-.012,0.,d));
  ac+=vec3(1.,.8,.2)*ss(0.,.3,luz)*.22*(nor?1.:0.);
  cor=mix(cor,ac,ss(e,-e,d)*dentro*(nor?1.:1.-.88*noite));
  float dh=length(q);vec3 nh=normalize(vec3(q*(dh>.074?7.5:2.2),1.));float an=atan(q.y,q.x);
  vec3 cu=vec3(.62,.66,.70)*(.35+.6*max(0.,dot(nh,normalize(vec3(-.5,-.62,.7)))))+ceu(reflect(vec3(0,0,-1),nh))*.35+vec3(.5)*(pow(abs(cos(an-.9)),18.)+.6*pow(abs(cos(an+.7)),30.))*ss(.075,.02,dh)*.55;
  cu*=ss(.018,.026,dh)*.5+.5;cor=mix(cor,cu,ss(e,-e,dh-.092));
  gl_FragColor=vec4(cor,1.);
}`;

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
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = {}; ['T', 'C', 'L', 'R', 'z', 'ang', 'ag', 'usa', 'luz', 'noite', 'D', 'H7', 'A4', 'O4', 'alto', 'usina'].forEach((n) => { u[n] = gl.getUniformLocation(pr, n); });
    const textura = (i, src) => {
      const im = new Image(); im.decoding = 'async'; im.src = src;
      return im.decode().then(function () {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        for (const p of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]);
      });
    };
    gl.uniform1i(u.alto, 0); gl.uniform1i(u.usina, 1);
    gl.uniformMatrix3fv(u.H7, false, homografia([[61.8, 216.4], [810.6, 208], [853, 408], [23.5, 417.6]]));
    // foto alta: semelhança tirada dos quatro cantos do mesmo conjunto de placas
    gl.uniform4f(u.A4, 109.6, 3.5 / ALT, -11.9, 29.5 / ALT); gl.uniform2f(u.O4, 467.2, 374.5);
    return { gl: gl, u: u, pronto: Promise.all([textura(0, './assets/alto.webp'), textura(1, './assets/usina.webp')]) };
  }

  function cena() {
    const cena = $('topo'), palco = $('palco'), tela = $('voo'), bus = $('bussola'), marca = $('marca-cena');
    if (!cena || semMovimento) return;
    const m = motor(tela); if (!m) return;
    raiz.classList.add('motion');
    const gl = m.gl, u = m.u, falas = [$('f1'), $('f2'), $('f3'), $('f4')], norte = $('norte-luz');
    let W, H, dens, larg, geo, visto = 0, vel = 0, agulha = -2.35, rodando = false, vivo = false, antes = 0, lentos = 0, teto = 2;

    function medir() {
      W = palco.clientWidth; H = palco.clientHeight; larg = W >= 900;
      dens = Math.min(devicePixelRatio || 1, teto, larg ? 1.5 : 1.6);
      tela.width = Math.round(W * dens); tela.height = Math.round(H * dens); gl.viewport(0, 0, tela.width, tela.height);
      const b = bus.offsetWidth / 1.14;
      geo = { x0: bus.offsetLeft + bus.offsetWidth / 2, y0: bus.offsetTop + bus.offsetHeight / 2, d: b,
        x1: W / 2, y1: larg ? H * 0.535 : H * 0.5, e1: Math.min(larg ? H * 0.80 : H * 0.78, W * (larg ? 0.6 : 1.17)) / b };
    }
    const mostra = (el, a, y) => { el.style.opacity = a.toFixed(3); el.style.visibility = a < 0.01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; };

    function pintar(p) {
      const desce = suave(trecho(p, 0.04, 0.66)), gira = suave(trecho(p, 0.16, 0.70)), centro = suave(trecho(p, 0.66, 0.82));
      const luz = trecho(p, 0.70, 0.90), fim = suave(trecho(p, 0.84, 0.95));
      const x = mistura(geo.x0, geo.x1, centro), y = mistura(geo.y0, geo.y1, centro), e = mistura(1, geo.e1, centro);
      const R = geo.d / 2 * e * 0.795;
      const z = 0.92 * Math.pow(3.0 / 0.92, desce), ang = mistura(-1.02, 0, gira);
      const cx = mistura(-0.10, 0, suave(trecho(p, 0.02, 0.5))), cy = mistura(-0.44, -0.035, suave(trecho(p, 0.02, 0.5)));
      gl.uniform2f(u.T, tela.width, tela.height); gl.uniform2f(u.L, x * dens, y * dens); gl.uniform1f(u.R, R * dens); gl.uniform1f(u.D, dens);
      gl.uniform2f(u.C, cx, cy); gl.uniform1f(u.z, z); gl.uniform1f(u.ang, ang); gl.uniform1f(u.ag, agulha);
      gl.uniform1f(u.usa, suave(trecho(p, 0.14, 0.34))); gl.uniform1f(u.luz, luz); gl.uniform1f(u.noite, fim);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      bus.style.transform = 'translate3d(' + (x - geo.x0).toFixed(2) + 'px,' + (y - geo.y0).toFixed(2) + 'px,0) scale(' + e.toFixed(4) + ')';
      const s1 = trecho(p, 0.07, 0.15); mostra(falas[0], 1 - s1, -s1 * 40);
      const e2 = sair(trecho(p, 0.17, 0.25)), s2 = trecho(p, 0.38, 0.44); mostra(falas[1], e2 * (1 - s2), (1 - e2) * 46 - s2 * 34);
      const e3 = sair(trecho(p, 0.45, 0.53)), s3 = trecho(p, 0.625, 0.685); mostra(falas[2], e3 * (1 - s3), (1 - e3) * 46 - s3 * 34);
      const e4 = sair(trecho(p, 0.71, 0.76)), s4 = trecho(p, 0.82, 0.86); mostra(falas[3], e4 * (1 - s4), (1 - e4) * 30 - s4 * 20);
      norte.style.opacity = (suave(trecho(p, 0.69, 0.74))).toFixed(3);
      const mk = sair(trecho(p, 0.86, 0.97)); marca.style.opacity = mk.toFixed(3); marca.style.visibility = mk < 0.01 ? 'hidden' : 'visible';
      marca.style.transform = 'translate3d(' + (x - geo.x1).toFixed(1) + 'px,' + (y - geo.y1).toFixed(1) + 'px,0) scale(' + mistura(0.82, 1, mk).toFixed(3) + ')';
      return ang;
    }
    const alvo = () => limitar(-cena.getBoundingClientRect().top / Math.max(1, cena.offsetHeight - H));

    function laco(t) {
      const dt = Math.min(0.034, (t - antes) / 1000 || 0.016); if (vivo && t - antes > 40 && t - antes < 200) lentos++; antes = t;
      const p = alvo(); visto += (p - visto) * (1 - Math.pow(0.0009, dt * 1.6)); if (Math.abs(p - visto) < 0.0005) visto = p;
      const ang = pintar(visto);
      // agulha com peso: passa do ponto, volta e assenta
      for (let i = 0; i < 2; i++) { vel += ((ang - agulha) * 46 - vel * 3.1) * dt / 2; agulha += vel * dt / 2; }
      if (lentos > 24 && teto > 1.1) { teto = Math.max(1.1, dens * 0.75); lentos = 0; medir(); }
      const parou = visto === p && Math.abs(vel) < 0.0015 && Math.abs(ang - agulha) < 0.0008;
      if (parou) { agulha = ang; pintar(visto); rodando = false; } else requestAnimationFrame(laco);
    }
    const acordar = () => { if (!rodando && vivo) { rodando = true; antes = performance.now(); requestAnimationFrame(laco); } };

    medir(); visto = alvo(); if (visto > 0.02) agulha = -0.6;
    m.pronto.then(function () { vivo = true; pintar(visto); raiz.classList.add('voando'); acordar(); }).catch(function () { raiz.classList.remove('motion'); });
    let perto = true;
    new IntersectionObserver((x) => { perto = x[0].isIntersecting; if (perto) acordar(); }).observe(cena);
    addEventListener('scroll', () => { if (perto) acordar(); }, { passive: true });
    addEventListener('resize', () => { bus.style.transform = ''; medir(); if (vivo) pintar(visto); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { bus.style.transform = ''; medir(); if (vivo) pintar(visto); });
    tela.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); vivo = false; raiz.classList.remove('motion', 'voando'); });
  }

  /* ======================================================================
     2. Para onde o seu telhado olha? Vira resposta e mensagem.
     ====================================================================== */
  const LADOS = ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'];
  const RESPOSTA = {
    norte: ['É o lado que mais recebe sol.', 'Ao longo do ano, é a melhor direção para a placa no Brasil. Falta conferir sombra e inclinação.'],
    nordeste: ['Muito bom. Pega bem a manhã.', 'Fica perto do norte e recebe o sol mais cedo. Falta conferir sombra e inclinação.'],
    noroeste: ['Muito bom. Pega bem a tarde.', 'Fica perto do norte e segura o sol até mais tarde. Falta conferir sombra e inclinação.'],
    leste: ['Funciona. O forte é a manhã.', 'Rende menos que o norte, mas funciona. O projeto leva isso em conta na hora de escolher as placas.'],
    oeste: ['Funciona. O forte é a tarde.', 'Rende menos que o norte, mas funciona. O projeto leva isso em conta na hora de escolher as placas.'],
    sudeste: ['Recebe menos sol.', 'Antes de decidir, vale ver se outro lado do telhado olha para o norte, o leste ou o oeste.'],
    sudoeste: ['Recebe menos sol.', 'Antes de decidir, vale ver se outro lado do telhado olha para o norte, o leste ou o oeste.'],
    sul: ['É o lado que menos recebe sol.', 'Não desista ainda. Vale olhar o outro lado do telhado, a garagem ou um pedaço de terreno livre.']
  };
  const LUGAR = { casa: 'uma casa', comercio: 'um comércio', rural: 'uma propriedade rural' };

  function telhado() {
    const disco = $('disco'), tela = $('casa'), alca = $('alca'); if (!disco) return;
    const g = tela.getContext('2d'), est = { ang: 40, lugar: 'casa', sabe: true };
    const botoes = Array.from(document.querySelectorAll('[data-lugar]')), naoSei = $('nao-sei'), nome = $('nome');

    function desenhar() {
      const d = Math.min(2, devicePixelRatio || 1), t = tela.clientWidth; if (!t) return;
      if (tela.width !== Math.round(t * d)) tela.width = tela.height = Math.round(t * d);
      const S = tela.width, u = S / 2, a = est.ang * Math.PI / 180;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, S); g.save(); g.beginPath(); g.arc(u, u, u, 0, 7); g.clip();
      const ch = g.createRadialGradient(u * 0.8, u * 0.6, 0, u, u, u * 1.1);
      if (est.lugar === 'comercio') { ch.addColorStop(0, '#a9a69c'); ch.addColorStop(1, '#6d6b64'); } else { ch.addColorStop(0, '#8fa552'); ch.addColorStop(1, '#40602c'); }
      g.fillStyle = ch; g.fillRect(0, 0, S, S);
      // capim ou piso: pontos fixos
      let sem = 7; const al = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 2600; i++) { g.fillStyle = est.lugar === 'comercio' ? (i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)') : (i % 2 ? 'rgba(214,226,140,.16)' : 'rgba(20,44,14,.2)'); const s = u * (0.004 + al() * 0.009); g.fillRect(al() * S, al() * S, s, s * 1.6); }
      g.translate(u, u); g.rotate(a); g.scale(u, u);
      const luz = (nx, ny) => { const c = Math.cos(a), s = Math.sin(a), x = c * nx - s * ny, y = s * nx + c * ny; return x * -0.5 + y * -0.62; };
      const tom = (h, s, l, nx, ny) => 'hsl(' + h + ' ' + s + '% ' + Math.max(8, Math.min(92, l + 17 * luz(nx, ny))).toFixed(1) + '%)';
      const poli = (pts, cor) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = cor; g.fill(); };
      const sombra = (pts, alto) => { const c = Math.cos(-a), s = Math.sin(-a), dx = c * alto * 0.5 - s * alto * 0.62, dy = s * alto * 0.5 + c * alto * 0.62; g.save(); g.filter = 'blur(' + (u * 0.012).toFixed(1) + 'px)'; for (const k of [0.4, 0.75, 1]) poli(pts.map((p) => [p[0] + dx * k, p[1] + dy * k]), 'rgba(8,20,12,.30)'); g.restore(); };
      const linhas = (x0, y0, x1, y1, passo, cor, larg) => { g.strokeStyle = cor; g.lineWidth = larg; g.beginPath(); for (let x = x0; x <= x1 + 1e-6; x += passo) { g.moveTo(x, y0); g.lineTo(x, y1); } g.stroke(); };
      const placas = (x0, y0, nx, ny, w, h) => {
        const sol = Math.max(0, Math.cos(a)), lf = 19 + 9 * sol;
        g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x0 + 0.008, y0 + 0.012, nx * w, ny * h);
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
          const x = x0 + i * w, y = y0 + j * h, b = g.createLinearGradient(x, y, x + w, y + h);
          b.addColorStop(0, 'hsl(222 62% ' + (lf + 6 + 26 * sol * Math.exp(-Math.pow((i - j * 0.8) - nx * 0.42, 2) * 0.9)) + '%)'); b.addColorStop(1, 'hsl(226 66% ' + (lf - 6) + '%)');
          g.fillStyle = '#dfe6ee'; g.fillRect(x, y, w, h); g.fillStyle = b; g.fillRect(x + 0.004, y + 0.004, w - 0.008, h - 0.008);
          g.strokeStyle = 'rgba(214,226,246,.34)'; g.lineWidth = 0.002; g.beginPath(); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); for (let k = 1; k < 4; k++) { g.moveTo(x + w * k / 4, y); g.lineTo(x + w * k / 4, y + h); } g.stroke();
        }
      };
      if (est.lugar === 'casa') {
        const A = [-0.56, -0.42], B = [0.56, -0.42], C = [0.56, 0.42], E = [-0.56, 0.42], P = [-0.2, 0], Q = [0.2, 0];
        sombra([A, B, C, E], 0.22);
        const agua = (pts, nx, ny, hor) => { g.save(); poli(pts, tom(17, 54, 43, nx, ny)); g.clip(); if (hor) { linhas(-0.6, -0.5, 0.6, 0.5, 0.034, 'rgba(70,22,8,.42)', 0.010); linhas(-0.592, -0.5, 0.6, 0.5, 0.034, 'rgba(255,196,150,.20)', 0.006); } else { g.rotate(Math.PI / 2); linhas(-0.6, -0.7, 0.6, 0.7, 0.034, 'rgba(70,22,8,.42)', 0.010); linhas(-0.592, -0.7, 0.6, 0.7, 0.034, 'rgba(255,196,150,.20)', 0.006); } g.restore(); };
        agua([A, B, Q, P], 0, -1, true); agua([E, C, Q, P], 0, 1, true); agua([A, P, E], -1, 0, false); agua([B, Q, C], 1, 0, false);
        g.strokeStyle = 'hsl(18 48% 62%)'; g.lineWidth = 0.022; g.lineCap = 'round'; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(P[0], P[1]); g.lineTo(E[0], E[1]); g.moveTo(B[0], B[1]); g.lineTo(Q[0], Q[1]); g.lineTo(C[0], C[1]); g.moveTo(P[0], P[1]); g.lineTo(Q[0], Q[1]); g.stroke();
        placas(-0.25, -0.375, 5, 2, 0.1, 0.155);
      } else if (est.lugar === 'comercio') {
        const T = [[-0.62, -0.46], [0.62, -0.46], [0.62, 0.46], [-0.62, 0.46]];
        sombra(T, 0.3); poli(T, '#e7e5de'); g.save(); g.beginPath(); g.rect(-0.58, -0.42, 1.16, 0.84); g.clip();
        poli([[-0.58, -0.42], [0.58, -0.42], [0.58, 0.42], [-0.58, 0.42]], tom(205, 9, 66, 0, -1)); linhas(-0.58, -0.42, 0.58, 0.42, 0.05, 'rgba(40,54,64,.30)', 0.012); linhas(-0.57, -0.42, 0.58, 0.42, 0.05, 'rgba(255,255,255,.35)', 0.008);
        g.restore(); placas(-0.48, -0.36, 9, 2, 0.105, 0.165); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0.27, 0.16, 0.2, 0.18); g.fillStyle = '#f3f3ef'; g.fillRect(0.25, 0.13, 0.2, 0.18); g.strokeStyle = '#9aa1a5'; g.lineWidth = 0.008; g.beginPath(); g.arc(0.35, 0.22, 0.06, 0, 7); g.stroke();
      } else {
        poli([[-0.72, -0.34], [0.72, -0.34], [0.7, 0.4], [-0.7, 0.38]], 'rgba(196,140,82,.55)'); const T = [[-0.6, -0.24], [0.6, -0.24], [0.6, 0.24], [-0.6, 0.24]];
        sombra(T, 0.12); placas(-0.6, -0.24, 12, 3, 0.1, 0.16);
      }
      // seta: a frente das placas
      g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = u * 0.03; g.beginPath(); g.moveTo(0, -0.735); g.lineTo(0.07, -0.61); g.lineTo(0.024, -0.625); g.lineTo(0.024, -0.49); g.lineTo(-0.024, -0.49); g.lineTo(-0.024, -0.625); g.lineTo(-0.07, -0.61); g.closePath(); g.fill();
      g.restore();
    }

    const lado = () => LADOS[Math.round(((est.ang % 360) + 360) % 360 / 45) % 8];
    function mensagem() {
      const n = nome.value.trim();
      return 'Olá! Vi o site da Norte Solar e quero um orçamento de energia solar para ' + LUGAR[est.lugar] + '. ' +
        (est.sabe ? (est.lugar === 'rural' ? 'O lugar das placas olha' : 'O telhado olha') + ' para o ' + lado() + ', pelo que consegui ver.' : 'Não sei dizer para que lado fica o norte.') +
        (n ? ' Meu nome é ' + n + '.' : '') + ' Posso mandar uma foto do lugar?';
    }
    function atualizar() {
      const l = lado(), r = est.sabe ? RESPOSTA[l] : ['Sem problema.', 'Mande a localização ou uma foto pelo WhatsApp. A direção a gente confere com a bússola na visita.'];
      $('lado').textContent = est.sabe ? 'Olha para o ' + l : 'Não sei o lado';
      $('resposta').textContent = r[0]; $('explica').textContent = r[1];
      alca.style.transform = 'rotate(' + est.ang.toFixed(1) + 'deg)'; $('pega').setAttribute('aria-valuenow', String(Math.round((est.ang % 360 + 360) % 360))); $('pega').setAttribute('aria-valuetext', l);
      naoSei.setAttribute('aria-pressed', est.sabe ? 'false' : 'true'); disco.classList.toggle('apagado', !est.sabe);
      const m = mensagem(); $('texto-zap').textContent = m; $('enviar').href = 'https://wa.me/' + ZAP + '?text=' + encodeURIComponent(m);
      desenhar();
    }
    let mira = null, quadro = 0;
    function andar() { // gira até a direção escolhida
      quadro = 0; let f = ((mira - est.ang) % 360 + 540) % 360 - 180;
      if (semMovimento || Math.abs(f) < 0.5) { est.ang = mira; mira = null; atualizar(); return; }
      est.ang += f * 0.2; atualizar(); quadro = requestAnimationFrame(andar);
    }
    const ir = (gr) => { est.sabe = true; mira = gr; if (!quadro) quadro = requestAnimationFrame(andar); };
    const grau = (e) => { const r = disco.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 180 / Math.PI; };
    const pega = $('pega'); let segura = false;
    pega.addEventListener('pointerdown', (e) => { segura = true; pega.setPointerCapture(e.pointerId); mira = null; est.sabe = true; e.preventDefault(); pega.focus({ preventScroll: true }); });
    pega.addEventListener('pointermove', (e) => { if (segura) { est.ang = grau(e); atualizar(); } });
    ['pointerup', 'pointercancel'].forEach((n) => pega.addEventListener(n, () => { if (segura) { segura = false; ir(Math.round(est.ang / 45) * 45); } }));
    pega.addEventListener('keydown', (e) => { const s = { ArrowRight: 45, ArrowUp: 45, ArrowLeft: -45, ArrowDown: -45 }[e.key]; const base = Math.round((mira === null ? est.ang : mira) / 45) * 45; if (s) { e.preventDefault(); ir(base + s); } else if (e.key === 'Home') { e.preventDefault(); ir(0); } });
    disco.addEventListener('click', (e) => { if (!pega.contains(e.target)) ir(Math.round(grau(e) / 45) * 45); });
    naoSei.addEventListener('click', () => { est.sabe = !est.sabe; atualizar(); });
    botoes.forEach((b) => b.addEventListener('click', () => { est.lugar = b.dataset.lugar; botoes.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); atualizar(); }));
    nome.addEventListener('input', atualizar); addEventListener('resize', desenhar);
    est.ang = 45; atualizar();
  }

  /* 3. Menu e barra do celular */
  function menu() {
    const b = $('abre-menu'), g = $('gaveta'), topo = $('cabeca');
    const por = (v) => { b.setAttribute('aria-expanded', v ? 'true' : 'false'); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; };
    b.addEventListener('click', () => por(g.hidden)); g.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => por(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !g.hidden) { por(false); b.focus(); } });
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => topo.classList.toggle('fora', !e[0].isIntersecting), { rootMargin: '-97% 0px 0px 0px' }).observe($('topo'));
  }

  menu(); telhado(); cena();
})();
