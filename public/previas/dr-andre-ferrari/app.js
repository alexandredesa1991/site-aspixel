(function () {
  'use strict';
  /* ===== 1. Seis perfis: pontos na mesma ordem anatômica, para nariz virar nariz e queixo virar queixo ===== */
  // f: rosto, do peito ao alto da testa (24) · c: contorno do cabelo ou crânio (11) · b: nuca (5) · o: orelha [x,y,escala] · h: força do cabelo
  const PERFIS=[
   {h:1,o:[54,57,1],f:[[13,162],[30,147],[37.5,128],[36.5,112],[29.5,106],[20,104],[12.6,99],[13.4,91],[10.6,86.8],[9.6,83.6],[12.8,81.2],[9.2,78.8],[8.8,76.2],[10.6,73.6],[11.2,71.2],[5.6,70],[1.8,66],[4.2,61],[7.4,56],[9.9,51.6],[12.4,46.4],[10.2,40],[10.4,31],[13.6,22]],
    c:[[19,14],[28,4.5],[42,-1.5],[57,-1],[70,5],[79.5,14.5],[92,13.5],[104,25],[103.5,42],[92,54],[87,68]],b:[[81,85],[78.5,104],[82,124],[99,140],[130,154]]},
   {h:1,r:1.1,o:[55,56,1.04],f:[[4,163],[25,149],[33.5,130],[35,111],[29,106],[19,104.4],[10,99],[12,90],[8.6,86.4],[7,83],[11,80.2],[6.8,77.2],[6.2,74],[9,71.6],[10.4,69.4],[5,68.4],[1,64.4],[3.4,59.6],[6.4,55],[8.8,51],[11,46.6],[8,40.8],[9.6,31.5],[13.2,24]],
    c:[[15,17],[15.5,8],[24,-3.5],[41,-10.5],[60,-9.5],[77,-1.6],[88,11],[94,27],[94,43],[90,57],[86.5,69]],b:[[84.5,84],[84,99],[88,118],[103,135],[136,149]]},
   {h:1,r:2,o:[53,56,.98],f:[[16,162],[33,147],[39.5,128],[38.5,112],[31,105.8],[20,103.2],[12.4,98],[13.2,90.4],[8.6,87],[5.6,83],[9.8,80.2],[5,77.2],[5.6,73.8],[8.8,71.4],[10.2,69.4],[6.2,68.6],[3.2,65],[5.2,60.8],[8,56.6],[10.4,52.6],[12.6,47.6],[9.8,41],[9,31.5],[12,22.5]],
    c:[[12.5,13],[8,0],[15,-15],[33,-28],[59,-32],[85,-25],[103,-7],[110,16],[106,39],[95,58],[84,72]],b:[[78,87],[76,105],[80,125],[97,141],[130,155]]},
   {h:.35,o:[56,59,1.12],f:[[2,163],[23,150],[31,132],[34,116],[27.5,108.4],[18.4,105.4],[10.2,99.6],[13.2,91],[10.6,87.2],[9.4,84.2],[13,81.8],[9.8,79.2],[9,76],[10.8,73.4],[11.8,71.4],[5.6,70.6],[1,66.8],[2,61.2],[4.4,56],[7.4,51.6],[11.6,46.8],[8.2,40.8],[9.4,31],[13.4,21]],
    c:[[19,12],[28,4.6],[41,-1],[56,-2.4],[70,1.4],[82,10],[90,23],[94,38],[93,52],[90,64],[87.5,75]],b:[[86,88],[86.5,102],[91,119],[106,135],[138,149]]},
   {h:1,o:[54,57,.96],f:[[17,162],[34,147],[40,128],[38.5,111.4],[29.6,105.4],[19,103],[12,97.6],[13,90.2],[9.8,86.8],[8,83.4],[11.4,80.8],[7.6,78.2],[7.4,75.2],[9.8,72.6],[11,70.6],[7.2,69.8],[4.2,66],[6.6,61.4],[9.4,57.2],[11.4,53.2],[12.4,48],[10.2,41],[9.8,31.5],[11.6,24]],
    c:[[11.8,17],[15,6.5],[27,-4],[44,-9],[63,-7],[79,1],[91,15],[98,32],[101,50],[101,71],[96,89]],b:[[85,97],[79,109],[82,127],[99,142],[130,156]]},
   {h:1,o:[55,57,1.08],f:[[2,163],[23,150],[31.5,133],[34,119],[28,113.6],[18,111],[8.6,104],[8,94.4],[7.6,88.8],[8,84.6],[11.4,81.8],[7.6,79.2],[5.6,75.8],[7.6,72.6],[10.4,70.2],[5,69.6],[.8,65.8],[2.6,60.4],[5,55.4],[7.6,51],[11.2,46.4],[7.8,40.4],[9.6,31],[13.6,22.5]],
    c:[[16.4,15.5],[17.4,7],[27,-2.6],[42,-7.6],[59,-7],[74,-.6],[85.5,10],[92,25],[93,41],[90,56],[88,69]],b:[[86.5,84],[87,100],[91,118],[106,135],[138,149]]},
  ];
  // Transforma os pontos em linhas suaves e em relevo de gravura
  const Rosto=(()=>{
   const NF=150,NC=90,KF=30,KH=26;
   function cr(P,m){const o=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],d=P[i+2]||P[i+1],h=(p,q)=>Math.sqrt(Math.max(1e-3,Math.hypot(q[0]-p[0],q[1]-p[1]))),t1=h(a,b),t2=t1+h(b,c),t3=t2+h(c,d),L=(p,q,u,v,t)=>(p*(v-t)+q*(t-u))/(v-u);
    for(let k=0;k<m;k++){const t=t1+(t2-t1)*k/m;o.push([0,1].map(j=>{const A=L(a[j],b[j],0,t1,t),B=L(b[j],c[j],t1,t2,t),C=L(c[j],d[j],t2,t3,t);return L(L(A,B,0,t2,t),L(B,C,t1,t3,t),t1,t2,t)}))}}o.push(P[P.length-1]);return o}
   function rs(Q,n){const s=[0];for(let i=1;i<Q.length;i++)s.push(s[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const T=s[s.length-1],o=[];let j=0;for(let i=0;i<n;i++){const t=T*i/(n-1);while(j<s.length-2&&s[j+1]<t)j++;const f=(t-s[j])/Math.max(1e-6,s[j+1]-s[j]);o.push([Q[j][0]+(Q[j+1][0]-Q[j][0])*f,Q[j][1]+(Q[j+1][1]-Q[j][1])*f])}return o}
   function blur(Q,r){if(r<.4)return Q;const n=Q.length,R=Math.ceil(r*2.4);return Q.map((_,i)=>{let x=0,y=0,w=0;for(let k=-R;k<=R;k++){let j=i+k,m=1;if(j<0){j=0}if(j>n-1){j=n-1}const g=Math.exp(-k*k/(2*r*r));x+=Q[j][0]*g;y+=Q[j][1]*g;w+=g}return[x/w,y/w]})}
   function monta(p){
    const all=cr([...p.f,...p.c,...p.b],7),nf=(p.f.length-1)*7+1,F=all.slice(0,nf),C=all.slice(nf-1,nf-1+p.c.length*7+1),B=all.slice(nf-1+p.c.length*7);
    const [ex,ey,es]=p.o,raiz=F[nf-1],nuca=C[C.length-1];
    // linha interna do rosto: pescoço, ângulo da mandíbula, frente da orelha, têmpora
    const I=rs(cr([[70,166],[62,146],[60,128],[59,110],[54,93],[ex-5,ey+18],[ex-7,ey+4],[ex-10,ey-8],[ex-15,ey-17]],10),nf);
    const lin=[];
    for(let k=0;k<KF;k++){const t=k/(KF-1),w=Math.pow(t,1.18),S=blur(F,t*15);
      // a ponta de cima corre pela linha do cabelo
      const hx=raiz[0]+(ex-15-raiz[0])*w,hy=raiz[1]+(ey-17-raiz[1])*w-Math.sin(w*Math.PI)*3;
      const L=S.map((q,i)=>[q[0]+(I[i][0]-q[0])*w,q[1]+(I[i][1]-q[1])*w]);const dx=hx-L[nf-1][0],dy=hy-L[nf-1][1];
      lin.push(L.map((q,i)=>{const z=Math.pow(i/(nf-1),6);return[q[0]+dx*z,q[1]+dy*z]}))}
    const H=rs(cr([raiz,[raiz[0]+13,raiz[1]+4],[ex-15,ey-17],[ex-7,ey-9],[ex+2,ey-13],[ex+10,ey-6],[ex+13,ey+8],[nuca[0]-8,nuca[1]+10],B[7]||nuca],10),C.length);
    const cab=[];for(let k=1;k<KH;k++){const t=k/KH;const S=blur(C,t*7),r=(p.r||0)*Math.sin(Math.PI*Math.min(1,t*1.25+.12));cab.push(S.map((q,i)=>{const z=Math.sin(Math.PI*i/(C.length-1)),a=i*.62+k*2.1,e=r*z;return[q[0]+(H[i][0]-q[0])*t+Math.cos(a)*e,q[1]+(H[i][1]-q[1])*t+Math.sin(a*1.13)*e]}))}
    const or=cr([[-4,8],[-5,0],[-3.4,-8],[3,-12],[9,-9],[9.6,-1],[6,6],[3.4,12],[-1,14],[-3.4,10],[-2.4,5]],6).map(q=>[ex+q[0]*es,ey+q[1]*es]);
    const oi=cr([[-2,6],[1.5,3],[1,-2],[-1,-3],[.6,-6.6],[5,-6],[5.6,0],[3.6,5]],6).map(q=>[ex+q[0]*es,ey+q[1]*es]);
    const N=p.f[20],T=p.f[16],Bc=p.f[10],D=(o,P)=>cr(P,8).map(q=>[o[0]+q[0],o[1]+q[1]]);
    const tr=[D(N,[[5.2,2.4],[7,5],[10.6,6],[14.6,4.6],[16.4,3]]),D(N,[[4.6,-.6],[8,-1.6],[12,-1.2],[16,1]]),D(N,[[.6,-7],[6,-10],[12,-9.6],[19,-6]]),D(T,[[9.6,-5],[12.8,-1.6],[12.4,2.6],[8.6,3.4],[6.6,4.2]]),D(Bc,[[0,0],[3,.2],[6.4,-.2],[9.2,-1.6]]),
     cr([[ex-1,ey+15],[ex-5,ey+27],[ex-13,ey+37],[ex-22,ey+42]],8)];
    return{todo:all,lin,cab,or:[or,oi],tr,h:p.h}}
   return{monta,cr};
  })();

  const $ = function (id) { return document.getElementById(id); };
  const lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  const trecho = function (v, a, b) { return lim((v - a) / (b - a)); };
  const suave = function (t) { return t * t * (3 - 2 * t); };
  const solta = function (t) { return 1 - Math.pow(1 - t, 3); };
  const mix = function (a, b, t) { return a + (b - a) * t; };
  const pequeno = window.innerWidth < 820;
  const passo = pequeno ? 2 : 1; // metade das linhas no celular

  // Junta todas as linhas de um perfil em uma lista só, para misturar dois perfis com uma conta simples
  function achata(m) {
    const grupos = [];
    const poe = function (tipo, k, n, linha) { grupos.push({ tipo: tipo, t: k / n, linha: linha }); };
    m.lin.forEach(function (l, k) { if (k && k % passo === 0) poe('rosto', k, m.lin.length, l); });
    m.cab.forEach(function (l, k) { if (k % passo === 0) poe('cabelo', k, m.cab.length, l); });
    m.or.forEach(function (l, k) { poe('orelha', k, 2, l); });
    m.tr.forEach(function (l, k) { poe('traco', k, 1, l); });
    poe('todo', 0, 1, m.todo);
    const mapa = []; let n = 0;
    grupos.forEach(function (g) { mapa.push({ tipo: g.tipo, t: g.t, de: n, n: g.linha.length }); n += g.linha.length; });
    const xy = new Float32Array(n * 2); let i = 0;
    grupos.forEach(function (g) { g.linha.forEach(function (p) { xy[i++] = p[0]; xy[i++] = p[1]; }); });
    return { xy: xy, mapa: mapa, h: m.h };
  }
  const prontos = [];
  function perfil(i) { return prontos[i] || (prontos[i] = achata(Rosto.monta(PERFIS[i]))); }

  const NOITE = { corpo: ['rgba(214,104,48,.34)', 'rgba(110,62,42,.2)', 'rgba(26,38,54,.3)', 'rgba(11,17,24,0)'], rosto: [248, 176, 126, 118, 140, 168], forca: .78, cabelo: ['rgba(246,196,158,', 'rgba(150,168,196,', 'rgba(120,140,172,'], todo: ['#FFF4E4', '#EADDCB', 'rgba(150,162,184,.6)'], traco: 'rgba(255,230,206,' };
  const PAPEL = { corpo: ['rgba(255,252,246,1)', 'rgba(250,243,232,1)', 'rgba(240,230,214,1)', 'rgba(232,220,202,1)'], rosto: [40, 52, 66, 90, 100, 112], forca: .5, cabelo: ['rgba(40,50,64,', 'rgba(60,72,88,', 'rgba(80,92,108,'], todo: ['#141C26', '#1C2632', 'rgba(40,52,66,.75)'], traco: 'rgba(24,32,44,' };
  const TRACO = [[.92, 2], [.36, 1], [.42, 1.6], [.66, 1.4], [.62, 1.4], [.2, 1.2]];

  /* cam = {x, y, s}: onde fica a ponta do nariz e o tamanho. realce = [de, ate, força] em pontos do contorno */
  function desenha(c, xy, mapa, h, cam, cor, nasce, realces) {
    const s = cam.s, ox = cam.x - 1.2 * s, oy = cam.y - 65 * s, lin = Math.max(1, s / 3.4);
    const traca = function (g, de, ate) { let i = (g.de + (de || 0)) * 2; const f = (g.de + (ate == null ? g.n : ate)) * 2; c.beginPath(); c.moveTo(ox + xy[i] * s, oy + xy[i + 1] * s); const salto = passo * 2 * (g.tipo === 'todo' || g.tipo === 'traco' || g.tipo === 'orelha' ? 1 / passo : 1); for (i += salto; i < f; i += salto) c.lineTo(ox + xy[i] * s, oy + xy[i + 1] * s); c.lineTo(ox + xy[f - 2] * s, oy + xy[f - 1] * s); };
    const grad = function (cs, em) { const g = c.createLinearGradient(ox, oy, ox + 108 * s, oy + 10 * s); cs.forEach(function (k, i) { g.addColorStop(em[i], k); }); return g; };
    const todo = mapa[mapa.length - 1];
    c.lineJoin = c.lineCap = 'round';
    c.save();
    traca(todo); c.clip();
    c.globalAlpha = nasce; c.fillStyle = grad(cor.corpo, [0, .24, .6, 1]); c.fill(); c.globalAlpha = 1;
    const cab = grad([cor.cabelo[0] + .62 * h * nasce + ')', cor.cabelo[1] + .36 * h * nasce + ')', cor.cabelo[2] + .12 * h * nasce + ')'], [0, .42, 1]);
    for (let k = 0; k < mapa.length - 1; k++) {
      const g = mapa[k], t = g.t;
      if (g.tipo === 'rosto') { const r = cor.rosto; c.strokeStyle = 'rgba(' + (mix(r[0], r[3], t) | 0) + ',' + (mix(r[1], r[4], t) | 0) + ',' + (mix(r[2], r[5], t) | 0) + ',' + ((cor.forca * Math.pow(1 - t, 1.45) + .05) * nasce).toFixed(3) + ')'; c.lineWidth = lin * .8; }
      else if (g.tipo === 'cabelo') { c.strokeStyle = cab; c.lineWidth = lin * .8; }
      else if (g.tipo === 'orelha') { c.strokeStyle = cor.traco + .5 * nasce + ')'; c.lineWidth = lin; }
      else { c.strokeStyle = cor.traco + TRACO[g.t][0] * nasce + ')'; c.lineWidth = lin * TRACO[g.t][1] * .8; }
      traca(g); c.stroke();
    }
    // região escolhida: as mesmas linhas do relevo, em brasa, dentro de uma mancha macia
    realces.forEach(function (r) {
      if (!r.zona || r.a < .01) return;
      c.save(); c.beginPath(); r.zona.forEach(function (z, i) { c[i ? 'lineTo' : 'moveTo'](ox + z[0] * s, oy + z[1] * s); }); c.closePath(); c.clip();
      const cx = ox + r.c[0] * s, cy = oy + r.c[1] * s, R = r.c[2] * s, f = c.createRadialGradient(cx, cy, 0, cx, cy, R);
      f.addColorStop(0, 'rgba(226,98,36,' + .5 * r.a + ')'); f.addColorStop(.6, 'rgba(226,98,36,' + .26 * r.a + ')'); f.addColorStop(1, 'rgba(226,98,36,0)'); c.fillStyle = f; c.fillRect(cx - R, cy - R, R * 2, R * 2);
      const l = c.createRadialGradient(cx, cy, 0, cx, cy, R); l.addColorStop(0, 'rgba(176,58,10,' + r.a + ')'); l.addColorStop(.7, 'rgba(196,76,22,' + .8 * r.a + ')'); l.addColorStop(1, 'rgba(196,76,22,0)'); c.strokeStyle = l; c.lineWidth = lin * 1.1;
      mapa.forEach(function (g) { if (g.tipo === 'rosto') { traca(g); c.stroke(); } });
      c.restore();
    });
    c.restore();
    c.strokeStyle = grad(cor.todo, [0, .5, 1]); c.lineWidth = lin * 2.1;
    traca(todo, 0, Math.max(2, Math.round(todo.n * solta(nasce)))); c.stroke();
    realces.forEach(function (r) {
      if (r.a < .01) return;
      [[9, .16], [5, .3], [2.8, 1]].forEach(function (k) { c.strokeStyle = 'rgba(' + (k[1] === 1 ? '255,128,58' : '240,104,40') + ',' + (k[1] * r.a).toFixed(3) + ')'; c.lineWidth = lin * k[0]; traca(todo, r.de, r.ate); c.stroke(); });
    });
  }

  function tela(cv, w, h) {
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return c;
  }

  /* ===== 2. Cena: a linha muda de rosto e para diante do Dr. André ===== */
  const PARADAS = [0, .17, .33, .49, .65, .82];
  function cena() {
    const cx = $('topo-cena'), pin = $('palco'), cv = $('linha');
    if (!cx || !pin || !cv) return null;
    const falas = [$('f0'), $('f1'), $('f2'), $('f3'), $('f4')], foto = $('foto'), marca = $('marca');
    const janelas = [[-1, -.5, .045, .1], [.135, .18, .26, .3], [.3, .345, .42, .46], [.46, .505, .58, .62], [.62, .665, .73, .77]];
    let W = 0, H = 0, largo = true, mostrado = 0, nasce = 0, t0 = 0, ultimo = -1, xy = null, ini, fim;
    function medir() {
      W = pin.clientWidth; H = pin.clientHeight; largo = W >= 820; ultimo = -1;
      if (largo) {
        const alt = Math.min(H, W * .66), s = Math.min(H * .0047, W * .0031); // a foto ocupa a esquerda; o perfil para na altura do olhar
        ini = { x: W * .575, y: H * .5, s: s };
        foto.style.height = alt + 'px'; foto.style.width = alt * 1080 / 1030 + 'px'; foto.style.left = '0px'; foto.style.top = (H - alt) + 'px';
        fim = { x: Math.max(alt * 1.0485 * .787 + W * .075, W * .56), y: H - alt + alt * .417, s: Math.min(s, alt * .0047) };
      } else {
        const w = Math.min(W * 1.16, (H - 330) * 1.05), topo = 92;
        ini = { x: W * .16, y: topo + (H - 390) * .56, s: Math.min(W * .0084, (H - 330) * .0072) };
        foto.style.width = w + 'px'; foto.style.height = w * 1030 / 1080 + 'px'; foto.style.left = (W * .475 - w * .787) + 'px'; foto.style.top = topo + 'px';
        fim = { x: W * .56, y: topo + w * .9537 * .417, s: w * .0053 };
      }
    }
    function mostra(el, a, y) { if (!el) return; el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }
    function pinta(p) {
      let i = 0; while (i < 4 && p > PARADAS[i + 1] - .035) i++;
      const t = suave(trecho(p, PARADAS[i] + .035, PARADAS[i + 1] - .035)), A = perfil(i), B = t > 0 ? perfil(i + 1) : A;
      if (!xy) xy = new Float32Array(A.xy.length);
      for (let k = 0; k < xy.length; k++) xy[k] = A.xy[k] + (B.xy[k] - A.xy[k]) * t;
      const m = suave(trecho(p, .72, .88)), cam = { x: mix(ini.x, fim.x, m), y: mix(ini.y, fim.y, m), s: mix(ini.s, fim.s, m) };
      const forca = janelas.map(function (j) { return solta(trecho(p, j[0], j[1])) * (1 - trecho(p, j[2], j[3])); });
      desenha(tela(cv, W, H), xy, A.mapa, mix(A.h, B.h, t), cam, NOITE, nasce, [{ de: 96, ate: 142, a: forca[1] }, { de: 26, ate: 50, a: forca[2] }, { de: 138, ate: 163, a: forca[3] * .9 }]);
      falas.forEach(function (f, k) { mostra(f, forca[k], (k && p < (janelas[k][1] + janelas[k][2]) / 2 ? (1 - forca[k]) * 34 : -(1 - forca[k]) * 34)); });
      const f = suave(trecho(p, .74, .9)), z = solta(trecho(p, .84, .95));
      foto.style.opacity = f.toFixed(3); mostra(marca, z, (1 - z) * 30);
    }
    const alvo = function () { return lim(-cx.getBoundingClientRect().top / Math.max(1, cx.offsetHeight - H)); };
    medir(); mostrado = alvo(); if (mostrado > .02) nasce = 1;
    return {
      medir: medir,
      passo: function (agora) {
        const r = cx.getBoundingClientRect(); if (r.bottom < -40) return false;
        const a = alvo(); mostrado += (a - mostrado) * .19; if (Math.abs(a - mostrado) < .0005) mostrado = a;
        if (nasce < 1) { if (!t0) t0 = agora; nasce = lim((agora - t0) / 1500); }
        const chave = mostrado + nasce * 10; if (chave !== ultimo) { ultimo = chave; pinta(mostrado); }
        return mostrado !== a || nasce < 1;
      }
    };
  }

  /* ===== 3. Toque na região: rosto, papada ou pescoço acendem no desenho ===== */
  const ZONAS = {
    rosto: { de: 44, ate: 146, c: [30, 70, 40], zona: [[-10, 34], [44, 34], [52, 62], [47, 90], [30, 101], [10, 104], [-10, 100]] },
    papada: { de: 14, ate: 38, c: [31, 108, 22], zona: [[2, 94], [34, 94], [56, 80], [72, 100], [64, 134], [2, 126]] },
    pescoco: { de: 1, ate: 20, c: [50, 136, 36], zona: [[-10, 170], [30, 106], [58, 98], [84, 104], [90, 170]] }
  };
  function regioes() {
    const cv = $('mapa'), caixa = $('regioes'); if (!cv || !caixa) return null;
    const itens = Array.from(caixa.querySelectorAll('.reg')), nomes = Object.keys(ZONAS), forca = { rosto: 1, papada: 0, pescoco: 0 };
    let atual = 'rosto', sujo = true;
    function escolhe(n, mover) {
      atual = n; sujo = true;
      itens.forEach(function (it) { const b = it.querySelector('button'), on = it.dataset.reg === n; b.setAttribute('aria-expanded', on); it.classList.toggle('is-on', on); it.querySelector('.reg__txt').hidden = !on; if (on && mover) b.focus(); });
      acorda();
    }
    itens.forEach(function (it, i) {
      it.querySelector('button').addEventListener('click', function () { escolhe(it.dataset.reg); });
      it.querySelector('button').addEventListener('keydown', function (e) { const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (d) { e.preventDefault(); escolhe(itens[(i + d + itens.length) % itens.length].dataset.reg, true); } });
    });
    cv.addEventListener('click', function (e) { const r = cv.getBoundingClientRect(), y = (e.clientY - r.top) / r.height; escolhe(y < .66 ? 'rosto' : y < .76 ? 'papada' : 'pescoco'); });
    escolhe('rosto');
    return {
      medir: function () { sujo = true; },
      passo: function () {
        let anda = false;
        nomes.forEach(function (n) { const a = n === atual ? 1 : 0; if (forca[n] !== a) { forca[n] = calmo || Math.abs(a - forca[n]) < .01 ? a : forca[n] + (a - forca[n]) * .16; anda = anda || forca[n] !== a; sujo = true; } });
        const r = cv.getBoundingClientRect(); if (!calmo && (r.top > window.innerHeight + 200 || r.bottom < -200)) return false;
        if (sujo) { sujo = false; const P = perfil(0), s = Math.min(r.width / 134, r.height / 155); desenha(tela(cv, r.width, r.height), P.xy, P.mapa, 1, { x: (r.width - 128 * s) / 2 + 2 * s, y: r.height - 85 * s, s: s }, PAPEL, 1, nomes.map(function (n) { const z = ZONAS[n]; return { de: z.de, ate: z.ate, a: forca[n], c: z.c, zona: z.zona }; })); }
        return anda;
      }
    };
  }

  /* ===== 4. A linha do caminho se traça enquanto a seção passa ===== */
  function caminho() {
    const l = $('traco'), s = $('caminho'); if (!l || !s || calmo) return null; let v = -1;
    return { medir: function () { v = -1; }, passo: function () { const r = l.getBoundingClientRect(), t = trecho((window.innerHeight - r.top) / window.innerHeight, .08, .74); if (t !== v) { v = t; l.style.strokeDashoffset = (1 - suave(t)).toFixed(4); } return false; } };
  }

  /* A barra ganha fundo só quando a cena termina */
  function barra() { const b = $('barra'), cx = $('topo-cena'); return { medir: function () {}, passo: function () { b.classList.toggle('is-solida', calmo ? window.scrollY > 40 : cx.getBoundingClientRect().bottom < window.innerHeight - 24); return false; } }; }

  /* ===== 5. Um único laço, que dorme quando nada precisa mudar ===== */
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let partes = [], rodando = false;
  function quadro(agora) { let mais = false; partes.forEach(function (p) { if (p.passo(agora)) mais = true; }); if (mais) window.requestAnimationFrame(quadro); else rodando = false; }
  function acorda() { if (!rodando) { rodando = true; window.requestAnimationFrame(quadro); } }

  /* ===== 6. Mensagem pronta ===== */
  const ZAP = 'https://wa.me/5527998002232?text=';
  function mensagem() {
    const f = $('pedido'), out = $('previa-msg'), a = $('enviar'); if (!f) return;
    function monta() {
      const d = new FormData(f), nome = (d.get('nome') || '').toString().trim(), as = d.get('assunto'), per = d.get('periodo');
      const t = 'Olá! ' + (nome ? 'Meu nome é ' + nome + '. ' : '') + 'Vi o site do Dr. André Ferrari e quero marcar uma consulta' + (as ? ' sobre ' + as : '') + '.' + (per ? ' Para mim, o melhor período é ' + per + '.' : '');
      out.textContent = t; a.href = ZAP + encodeURIComponent(t);
    }
    f.addEventListener('input', monta); f.addEventListener('change', monta); f.addEventListener('submit', function (e) { e.preventDefault(); a.click(); }); monta();
    document.querySelectorAll('[data-assunto]').forEach(function (l) { l.addEventListener('click', function () { const r = f.querySelector('input[name=assunto][value="' + l.dataset.assunto + '"]'); if (r) { r.checked = true; monta(); } }); });
  }

  function menu() {
    const b = $('abre-menu'), g = $('gaveta'); if (!b || !g) return;
    const abre = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; };
    b.addEventListener('click', function () { abre(b.getAttribute('aria-expanded') !== 'true'); });
    g.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { abre(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  }

  document.documentElement.classList.toggle('motion', !calmo);
  partes = [calmo ? null : cena(), regioes(), caminho(), barra()].filter(Boolean);
  mensagem(); menu(); acorda();
  window.addEventListener('scroll', acorda, { passive: true });
  window.addEventListener('resize', function () { partes.forEach(function (p) { p.medir(); }); acorda(); });
  // Os outros cinco rostos são calculados aos poucos, sem travar a abertura
  const depois = window.requestIdleCallback || function (f) { return setTimeout(f, 60); };
  (function prepara(i) { if (i < PERFIS.length && !calmo) depois(function () { perfil(i); prepara(i + 1); }); })(1);
  window.__rosto = { perfil: perfil, desenha: desenha, NOITE: NOITE, PAPEL: PAPEL };
})();
