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

  // cores em números, para a noite virar papel sem salto
  const NOITE = { corpo: [[214, 104, 48, .34], [110, 62, 42, .2], [26, 38, 54, .3], [11, 17, 24, 0]], rosto: [[248, 176, 126], [118, 140, 168]], forca: .78, cabelo: [[246, 196, 158], [150, 168, 196], [120, 140, 172]], todo: [[255, 244, 228, 1], [234, 221, 203, 1], [150, 162, 184, .6]], traco: [255, 230, 206] };
  const PAPEL = { corpo: [[255, 252, 246, 1], [250, 243, 232, 1], [240, 230, 214, 1], [232, 220, 202, 1]], rosto: [[40, 52, 66], [90, 100, 112]], forca: .5, cabelo: [[40, 50, 64], [60, 72, 88], [80, 92, 108]], todo: [[20, 28, 38, 1], [28, 38, 50, 1], [40, 52, 66, .75]], traco: [24, 32, 44] };
  const entre = function (a, b, t) { return Array.isArray(a) ? a.map(function (v, i) { return entre(v, b[i], t); }) : a + (b - a) * t; };
  function paleta(t) { if (t <= 0) return NOITE; if (t >= 1) return PAPEL; const o = {}; Object.keys(NOITE).forEach(function (k) { o[k] = entre(NOITE[k], PAPEL[k], t); }); return o; }
  const rgba = function (c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a * (c[3] == null ? 1 : c[3])).toFixed(3) + ')'; };
  const TRACO = [[.92, 2], [.36, 1], [.42, 1.6], [.66, 1.4], [.62, 1.4], [.2, 1.2]];

  /* cam = {x, y, s}: onde fica a ponta do nariz e o tamanho. realce = [de, ate, força] em pontos do contorno */
  function desenha(c, xy, mapa, h, cam, cor, nasce, realces, contorno) {
    const s = cam.s, ox = cam.x - 1.2 * s, oy = cam.y - 65 * s, lin = Math.max(1, s / 3.4);
    const traca = function (g, de, ate) { let i = (g.de + (de || 0)) * 2; const f = (g.de + (ate == null ? g.n : ate)) * 2; c.beginPath(); c.moveTo(ox + xy[i] * s, oy + xy[i + 1] * s); const salto = passo * 2 * (g.tipo === 'todo' || g.tipo === 'traco' || g.tipo === 'orelha' ? 1 / passo : 1); for (i += salto; i < f; i += salto) c.lineTo(ox + xy[i] * s, oy + xy[i + 1] * s); c.lineTo(ox + xy[f - 2] * s, oy + xy[f - 1] * s); };
    const grad = function (cs, em) { const g = c.createLinearGradient(ox, oy, ox + 108 * s, oy + 10 * s); cs.forEach(function (k, i) { g.addColorStop(em[i], typeof k === 'string' ? k : rgba(k, 1)); }); return g; };
    const todo = mapa[mapa.length - 1];
    c.lineJoin = c.lineCap = 'round';
    c.save();
    traca(todo); c.clip();
    c.globalAlpha = nasce; c.fillStyle = grad(cor.corpo, [0, .24, .6, 1]); c.fill(); c.globalAlpha = 1;
    const cab = grad([rgba(cor.cabelo[0], .62 * h * nasce), rgba(cor.cabelo[1], .36 * h * nasce), rgba(cor.cabelo[2], .12 * h * nasce)], [0, .42, 1]);
    for (let k = 0; k < mapa.length - 1; k++) {
      const g = mapa[k], t = g.t;
      if (g.tipo === 'rosto') { c.strokeStyle = rgba(entre(cor.rosto[0], cor.rosto[1], t), (cor.forca * Math.pow(1 - t, 1.45) + .05) * nasce); c.lineWidth = lin * .8; }
      else if (g.tipo === 'cabelo') { c.strokeStyle = cab; c.lineWidth = lin * .8; }
      else if (g.tipo === 'orelha') { c.strokeStyle = rgba(cor.traco, .5 * nasce); c.lineWidth = lin; }
      else { c.strokeStyle = rgba(cor.traco, TRACO[g.t][0] * nasce); c.lineWidth = lin * TRACO[g.t][1] * .8; }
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
    c.globalAlpha = contorno == null ? 1 : contorno; traca(todo); c.stroke(); c.globalAlpha = 1;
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

  /* ===== 2. Cena: a luz corre no perfil do Dr. André, descola da foto, gira e vira outro rosto ===== */
  // O contorno dele, medido na foto (décimos de pixel, diferença para o ponto anterior), na mesma ordem dos perfis
  const DELE = [7720,8000,-27,-64,-37,-86,-44,-104,-48,-113,-50,-116,-49,-114,-45,-103,-46,-94,-49,-92,-50,-90,-49,-90,-44,-91,-36,-95,-26,-98,-14,-110,-3,-122,4,-128,9,-125,10,-114,9,-96,5,-70,36,-23,41,-11,41,-15,38,-20,40,-15,42,-11,41,-13,47,-17,46,-17,47,-19,46,-19,45,-20,46,-20,47,-18,42,-16,43,-15,41,-19,40,-22,39,-22,36,-28,29,-35,27,-48,19,-52,10,-54,4,-55,-2,-55,-2,-55,11,-54,6,-13,7,-12,8,-12,8,-11,8,-11,8,-12,9,-12,8,-10,9,-11,8,-11,8,-11,7,-11,5,-13,2,-14,0,-14,0,-15,-1,-14,-2,-14,-1,-15,-2,-14,2,-14,5,-14,9,-11,10,-10,11,-10,9,-10,8,-12,6,-13,5,-11,5,-10,5,-11,4,-11,3,-11,1,-12,-1,-12,-3,-13,-4,-13,-4,-14,-3,-13,-2,-14,-1,-13,0,-14,-1,-18,-1,-18,-3,-18,-2,-17,-1,-18,0,-18,3,-17,23,-14,26,7,27,7,28,-2,28,-4,28,-5,27,-7,27,-12,25,-16,22,-20,17,-24,11,-28,6,-29,0,-30,-1,-30,-6,-29,-9,-28,-11,-28,-12,-27,-12,-27,-11,-28,-11,-27,-12,-26,-13,-25,-13,-26,-13,-26,-14,-25,-14,-25,-17,-28,-17,-28,-17,-29,-17,-28,-17,-28,-18,-28,-14,-30,-8,-24,-6,-25,-4,-26,7,-23,4,-24,0,-26,1,-26,4,-27,8,-26,9,-25,11,-25,13,-24,6,-25,17,-20,21,-38,10,-42,-3,-43,-1,-44,-2,-43,-5,-43,-9,-42,-22,-64,-26,-62,-25,-63,-18,-65,-16,-65,-15,-66,-14,-66,25,-31,36,-43,43,-51,45,-56,39,-58,30,-58,14,-55,-1,-53,-10,-54,-19,-54,-26,-55,-33,-55,-38,-54,-43,-55,-49,-55,-57,-57,-64,-57,-68,-56,-72,-54,-74,-52,-76,-49,-77,-45,-80,-43,-82,-41,-86,-39,-89,-36,-91,-34,-95,-32,-100,-31,-105,-32,-109,-30,-110,-26,-111,-21,-109,-14,-106,-6,-104,2,-105,6,-103,13,-103,20,-99,27,-95,36,-91,46,-88,57,-86,69,-83,78,-79,85,-72,89,-66,91,-56,91,-46,92,-37,95,-30,98,-24,101,-20,103,-17,105,-16,106,-14,110,-11,114,-8,117,-5,118,-2,117,-1,114,1,110,3,107,6,105,8,103,10,101,11,98,11,95,11,91,12,89,12,88,14,85,14,81,14,76,12,69,12,62,12,49,15,37,14,29,13,26,9,28,2,35,-5,46,-14,60,-20,70,-26,77,-30,80,-34,77,-37,73,-39,63,-39,53,-40,47,-42,42,-47,39,-52,38,-60,39,-70,42,-79,44,-85,44,-93,45,-100,45,-107,46,-115,47,-121,49,-141,54,-164,61,-176,64,-174,62,-161,56,-136,48,-98,35];
  const FOTO = { alt: 1030, nx: 853.3, ny: 430, k: 3.9 }; // altura da foto, ponta do nariz e pixels por unidade do desenho
  const N = DELE.length / 2, ELE = new Float32Array(N * 2);
  (function () { let x = 0, y = 0; for (let i = 0; i < N; i++) { x += DELE[i * 2]; y += DELE[i * 2 + 1]; ELE[i * 2] = 1.8 + (FOTO.nx - x / 10) / FOTO.k; ELE[i * 2 + 1] = 66 + (y / 10 - FOTO.ny) / FOTO.k; } })();
  const R0 = 22, R1 = 162, EIXO = 50; // do pescoço à raiz do cabelo: é o trecho que acende sobre a foto
  const PARADAS = [.27, .425, .56, .69, .775, .855]; // onde cada rosto está inteiro
  const janelas = [[-1, -.5, .035, .095], [.275, .325, .385, .425], [.425, .47, .525, .565], [.565, .61, .66, .695], [.7, .75, .815, .855]];
  function cena() {
    const cx = $('topo-cena'), pin = $('palco'), cv = $('linha'), foto = $('foto'), sec = $('cirurgias'), mapa = $('mapa'), lado = $('lado');
    if (!cx || !pin || !cv) return null;
    const falas = [$('f0'), $('f1'), $('f2'), $('f3'), $('f4')], ECOS = pequeno ? 18 : 30;
    let W = 0, H = 0, largo = true, p = 0, t0 = 0, luz = 0, chegou = 0, sujo = true, antes = 0, ini, fim, dele, fimLuz, pronto = false; const xy = new Float32Array(perfil(0).xy.length), L = new Float32Array(N * 2), todo0 = perfil(0).mapa[perfil(0).mapa.length - 1].de * 2;
    function medir() {
      W = pin.clientWidth; H = pin.clientHeight; largo = W >= 820 && W > H; sujo = true;
      if (largo) ini = { x: W * .575, y: H * .5, s: Math.min(H * .0047, W * .0031) };
      else ini = { x: W * .16, y: 92 + (H - 390) * .56, s: Math.min(W * .0074, (H - 330) * .0072) };
      const e = foto.offsetHeight / FOTO.alt; dele = { x: foto.offsetLeft + FOTO.nx * e, y: foto.offsetTop + FOTO.ny * e, s: FOTO.k * e };
      // onde o mesmo desenho está na seção seguinte
      const a = sec.getBoundingClientRect(), r = mapa.getBoundingClientRect(), k = encaixe(r.width, r.height); fim = { x: r.left - a.left + k.x, y: r.top - a.top + k.y, s: k.s };
      fimLuz = [r.top - a.top + r.height * .8, r.top - a.top + r.height * .99];
    }
    // da noite ao papel passando pela brasa, como um nascer do sol
    const NO = [11, 17, 24], BR = [172, 92, 52], PA = [244, 236, 223], manha = function (t) { return rgba(t < .5 ? entre(NO, BR, t * 2) : entre(BR, PA, t * 2 - 1), 1); };
    function mostra(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }

    /* a linha solta no ar: e = 0 encostada na foto, e = 1 no lugar do primeiro desenho. Ela gira como uma cabeça que se vira */
    function solta3d(e) {
      const m = suave(trecho(e, .12, .9)), c = -Math.cos(Math.PI * e), z = Math.sin(Math.PI * e), q = perfil(0).xy, s = mix(dele.s, ini.s, e);
      const X = mix(dele.x - (EIXO - 1.8) * dele.s, ini.x + (EIXO - 1.2) * ini.s, e), Y = mix(dele.y, ini.y + ini.s, e) - z * H * .018;
      for (let i = 0; i < N * 2; i += 2) { const x = ELE[i] + (q[todo0 + i] - ELE[i]) * m, y = ELE[i + 1] + (q[todo0 + i + 1] - ELE[i + 1]) * m, f = 1 / (1 + (x - EIXO) * z / 230); L[i] = X + (x - EIXO) * c * s * f; L[i + 1] = Y + (y - 66) * s * f; }
    }
    function fio(c, de, ate) { c.beginPath(); c.moveTo(L[de * 2], L[de * 2 + 1]); for (let i = de + 1; i < ate; i++) c.lineTo(L[i * 2], L[i * 2 + 1]); }
    function luzes(c, e, a) {
      c.lineJoin = c.lineCap = 'round';
      // rastro: gravura que a linha deixa no ar por onde passa
      if (e > 0 && e < 1) for (let k = 1; k <= ECOS; k++) { const f = k / (ECOS + 1), d = e - f; if (d <= 0) break; const o = Math.min(1, d / .05) * Math.exp(-d * 3.6) * (1 - suave(trecho(e, .62, 1))) * .4 * (f < .5 ? 1 : suave(trecho(f, .5, .66))); if (o < .004) continue; solta3d(f); fio(c, f < .5 ? R0 : 0, f < .5 ? R1 + 1 : N); c.strokeStyle = 'rgba(' + (mix(255, 170, f) | 0) + ',' + (mix(168, 184, f) | 0) + ',' + (mix(112, 206, f) | 0) + ',' + (o * a).toFixed(3) + ')'; c.lineWidth = 1; c.stroke(); }
      solta3d(e);
      const y0 = L[R1 * 2 + 1], y1 = L[R0 * 2 + 1], v = suave(luz), corta = mix(y0, y1 + 40, v), forte = mix(.62, 1, trecho(p, .005, .06)) * a;
      const cor = function (r, g, b, o) { const G = c.createLinearGradient(0, y0 - 2, 0, y1 + 2), h = y1 - y0 + 4, P = function (y, k) { G.addColorStop(lim((y - y0 + 2) / h), 'rgba(' + r + ',' + g + ',' + b + ',' + (k * o * forte).toFixed(3) + ')'); }; const pe = suave(trecho(e, .5, .8));
        P(y0 - 2, pe); P(mix(y0, y1, .1), Math.max(pe, v)); const ct = Math.min(corta, y1); P(Math.max(y0 + h * .11, ct - 46), Math.max(pe, luz > 0 ? 1 : 0)); P(Math.max(y0 + h * .12, ct), Math.max(pe, luz < 1 ? 0 : .12)); P(y1 + 2, pe); return G; };
      c.save(); c.globalCompositeOperation = 'lighter';
      [[16, .05], [7, .11], [mix(1.5, Math.max(1, ini.s / 3.4) * 2.1, e), .95]].forEach(function (k, i) { fio(c, R0, R1 + 1); c.lineWidth = k[0]; c.strokeStyle = i < 2 ? cor(240, 122, 53, k[1]) : cor(255, 236, 214, k[1]); c.stroke(); });
      const costas = suave(trecho(e, .5, .8)); // a nuca só se desenha depois da virada, longe do rosto dele
      if (costas > .01) [[0, R0 + 1], [R1, N]].forEach(function (r) { fio(c, r[0], r[1]); c.lineWidth = mix(1.2, Math.max(1, ini.s / 3.4) * 2.1, e); c.strokeStyle = 'rgba(214,216,220,' + (.7 * costas * a).toFixed(3) + ')'; c.stroke(); });
      c.restore();
    }

    function pinta() {
      const giro = suave(trecho(p, largo ? .03 : .045, .265)), rel = suave(trecho(p, .25, .33)), dia = p > .86 ? 1 : 0, tinta = suave(trecho(p, .893, .922)), vai = suave(trecho(p, .845, .97)), c = tela(cv, W, H);
      if (rel < 1) luzes(c, giro, 1 - rel);
      if (rel > 0) {
        let i = 0; while (i < 5 && p > PARADAS[i + 1] - .012) i++;
        let A = perfil(i), B = A, t = 0; if (i < 5) { t = suave(trecho(p, PARADAS[i] + (i === 0 ? .1 : .055), PARADAS[i + 1] - .012)); if (t > 0) B = perfil(i + 1); } else { t = suave(trecho(p, .855, .965)); B = perfil(0); }
        for (let k = 0; k < xy.length; k++) xy[k] = A.xy[k] + (B.xy[k] - A.xy[k]) * t;
        const f = janelas.map(function (j) { return suave(trecho(p, j[0], j[1])) * (1 - suave(trecho(p, j[2], j[3]))); }), z = ZONAS[escolhida], acende = suave(trecho(p, .92, .99));
        // o terceiro rosto tem cabelo alto: a câmera recua um pouco para ele não entrar no menu
        const alto = suave(trecho(p, .47, .56)) * (1 - suave(trecho(p, .69, .775))), falta = Math.max(0, 80 - (ini.y - 98 * ini.s)) * alto;
        desenha(c, xy, A.mapa, mix(A.h, B.h, t), { x: mix(ini.x, fim.x, vai), y: mix(ini.y, fim.y, vai) + falta * .45, s: mix(ini.s, fim.s, vai) - falta * .55 / 98 }, paleta(tinta), rel, [{ de: 96, ate: 142, a: f[1] }, { de: 26, ate: 50, a: f[2] }, { de: 138, ate: 163, a: f[3] * .9 }, { de: z.de, ate: z.ate, a: acende, c: z.c, zona: z.zona }], rel);
        // o pescoço some na sombra; o ponto onde some vai até o da próxima seção
        const f1 = Math.min(H * (largo ? .95 : .82), ini.y + 86 * ini.s), y0 = mix(f1 - H * .24, fimLuz[0], vai), y1 = mix(f1, fimLuz[1], vai), G = c.createLinearGradient(0, y0, 0, y1); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, '#000'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = G; c.fillRect(0, y0, W, H - y0 + 2); c.globalCompositeOperation = 'source-over';
      }
      falas.forEach(function (el, k) { const j = janelas[k], a = suave(trecho(p, j[0], j[1])) * (1 - suave(trecho(p, j[2], j[3]))); mostra(el, a, (k && p < (j[1] + j[2]) / 2 ? 1 : -1) * (1 - a) * 28); });
      const some = suave(largo ? trecho(p, .085, .235) : trecho(p, .06, .165)); foto.style.opacity = (1 - some).toFixed(3); foto.style.visibility = some >= 1 ? 'hidden' : 'visible'; foto.style.transform = 'translate3d(' + (-W * .035 * giro).toFixed(1) + 'px,0,0)';
      // amanhece por trás do rosto
      const dentro = manha(suave(trecho(p, .86, .93))), fora = manha(suave(trecho(p, .885, .96)));
      pin.style.background = dia > 0 ? 'radial-gradient(75% 90% at ' + (mix(ini.x + 45 * ini.s, fim.x + 45 * fim.s, vai) / W * 100).toFixed(1) + '% 46%,' + dentro + ',' + fora + ')' : ''; sec.style.background = dia > 0 ? fora : '';
      const l = suave(trecho(p, .925, .995)); lado.style.opacity = l.toFixed(3); lado.inert = l < .5; amanheceu = p > .885;
      const fica = p > .9995; if (fica !== pronto) { pronto = fica; mapa.style.visibility = fica ? 'visible' : ''; pin.style.visibility = fica ? 'hidden' : '';  }
    }
    const alvo = function () { return lim(-cx.getBoundingClientRect().top / Math.max(1, cx.offsetHeight - H)); };
    p = alvo(); if (p > .02) luz = 1;
    const denovo = function () { medir(); acorda(); }; foto.addEventListener('load', denovo);
    if (window.ResizeObserver) new ResizeObserver(denovo).observe(sec);
    return {
      medir: medir,
      passo: function (agora) {
        const dt = Math.min(.05, (agora - antes) / 1000 || .016); antes = agora;
        const a = alvo(); if (a === p && luz >= 1 && !sujo) return false;
        p += (a - p) * (1 - Math.exp(-dt * 7)); if (Math.abs(a - p) < .0003) p = a;
        if (luz < 1) { if (!t0) t0 = agora + 350; luz = lim((agora - t0) / 2400); }
        sujo = false; pinta(); return p !== a || luz < 1;
      }
    };
  }
  let amanheceu = false, escolhida = 'rosto';

  /* ===== 3. Toque na região: rosto, papada ou pescoço acendem no desenho ===== */
  const ZONAS = {
    rosto: { de: 44, ate: 146, c: [30, 70, 40], zona: [[-10, 34], [44, 34], [52, 62], [47, 90], [30, 101], [10, 104], [-10, 100]] },
    papada: { de: 14, ate: 38, c: [31, 108, 22], zona: [[2, 94], [34, 94], [56, 80], [72, 100], [64, 134], [2, 126]] },
    pescoco: { de: 1, ate: 20, c: [50, 136, 36], zona: [[-10, 170], [30, 106], [58, 98], [84, 104], [90, 170]] }
  };
  const encaixe = function (w, h) { const s = Math.min(w / 134, h / 155); return { x: (w - 128 * s) / 2 + 2 * s, y: h - 85 * s, s: s }; };
  function regioes() {
    const cv = $('mapa'), caixa = $('regioes'); if (!cv || !caixa) return null;
    const itens = Array.from(caixa.querySelectorAll('.reg')), nomes = Object.keys(ZONAS), forca = { rosto: 1, papada: 0, pescoco: 0 };
    let atual = 'rosto', sujo = true;
    function escolhe(n, mover) {
      atual = escolhida = n; sujo = true;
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
        if (sujo) { sujo = false; const P = perfil(0); desenha(tela(cv, r.width, r.height), P.xy, P.mapa, 1, encaixe(r.width, r.height), PAPEL, 1, nomes.map(function (n) { const z = ZONAS[n]; return { de: z.de, ate: z.ate, a: forca[n], c: z.c, zona: z.zona }; })); }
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
  function barra() { const b = $('barra'); return { medir: function () {}, passo: function () { b.classList.toggle('is-solida', calmo ? window.scrollY > 40 : amanheceu); return false; } }; }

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
  partes.forEach(function (p) { p.medir(); }); mensagem(); menu(); acorda();
  window.addEventListener('scroll', acorda, { passive: true });
  window.addEventListener('resize', function () { partes.forEach(function (p) { p.medir(); }); acorda(); });
  // Os outros cinco rostos são calculados aos poucos, sem travar a abertura
  const depois = window.requestIdleCallback || function (f) { return setTimeout(f, 60); };
  (function prepara(i) { if (i < PERFIS.length && !calmo) depois(function () { perfil(i); prepara(i + 1); }); })(1);
  window.__rosto = { perfil: perfil, desenha: desenha, NOITE: NOITE, PAPEL: PAPEL };
})();
