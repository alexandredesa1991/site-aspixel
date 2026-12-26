/* Motor: polias torneadas e correia frisada em WebGL, sem biblioteca. Tudo é desenhado por código. */
window.Motor = function (tela, palavras) {
  'use strict';
  const g = tela.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!g) return null;
  const MEIA = 11;
  const MUNDOS = {
    largo: { W: 2400, H: 1500, P: [[430, 1110, 240, 1], [370, 480, 190, 1], [1190, 235, 155, 1], [2030, 480, 185, 1], [1960, 1130, 220, 1], [1195, 1330, 125, -1]] },
    alto: { W: 1300, H: 2400, P: [[270, 2010, 235, 1], [215, 1130, 135, 1], [285, 420, 200, 1], [1040, 440, 185, 1], [1060, 1930, 205, 1], [690, 2210, 115, -1]] }
  };

  /* ---------- Sombreadores ---------- */
  const VS = `#version 300 es
  layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aU;
  uniform mat4 uM; uniform vec4 uC; uniform vec2 uDes; out vec3 vP, vN, vL, vU;
  void main(){ float c=cos(uC.w), s=sin(uC.w); mat2 r=mat2(c,s,-s,c); vec3 p=vec3(r*aP.xy,aP.z*1.5)+uC.xyz; vP=p; vL=aP; vN=vec3(r*aN.xy,aN.z); vU=aU; vec4 q=uM*vec4(p,1.); q.xy+=uDes*q.w; gl_Position=q; }`;
  const FS = `#version 300 es
  precision highp float; in vec3 vP, vN, vL, vU; out vec4 o;
  uniform int uModo, uTipo; uniform vec3 uOlho; uniform vec4 uC, uMundo; uniform float uOff, uR, uGasta; uniform sampler2D uSombra, uTexto;
  float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float nz(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  float caixa(vec3 d, vec3 n, vec2 s, float f){ float t=dot(d,n); if(t<=0.) return 0.; vec3 v=normalize(cross(vec3(0,1,0),n)), w=cross(n,v); vec2 q=abs(vec2(dot(d,v),dot(d,w)))/t; vec2 a=smoothstep(s+f,s-f,q); return a.x*a.y; }
  vec3 env(vec3 d){
    vec3 c=mix(vec3(.012,.014,.03),vec3(.20,.23,.32),smoothstep(-.7,1.,d.y)); c=mix(c,vec3(.004,.02,.20),smoothstep(.1,-.8,d.z));
    c+=vec3(1.,.98,.95)*5.2*caixa(d,normalize(vec3(-.55,.75,.62)),vec2(.8,.26),.12);
    c+=vec3(.75,.85,1.)*2.6*caixa(d,normalize(vec3(.9,.15,.5)),vec2(.2,.9),.12);
    c+=vec3(1.,.66,.10)*.9*caixa(d,normalize(vec3(-.2,-.8,.55)),vec2(.8,.16),.16); return c; }
  /* aço torneado: o reflexo se espalha na direção do raio e forma o leque de luz */
  vec3 torneado(vec3 V, vec3 N, vec3 R, float e){ vec3 c=vec3(0); float s=0.; for(int i=-3;i<=3;i++){ float k=float(i)/3.; float w=1.-.55*k*k; c+=env(reflect(-V,normalize(N+R*k*e)))*w; s+=w; } return c/s; }
  float smax(float a,float b,float k){ float x=max(k-abs(a-b),0.)/k; return max(a,b)+x*x*k*.25; }
  float furo(vec2 p){
    float q=length(p), a=atan(p.y,p.x), r1=max(.42,uR*.26)+.16, r2=uR-.3, d=1.;
    if(uTipo==0){ for(int i=0;i<4;i++){ float f=(float(i)+.5)/4., R=mix(r1+.02,r2-.02,f), n=14., x=mod(a+float(i)*.17,6.28318/n)-3.14159/n; d=min(d,length(vec2(q-R,R*x))-.085); } return d; }
    if(uTipo==2){ float n=6., x=mod(a,6.28318/n)-3.14159/n, R=(r1+r2)*.5; return length(vec2(q-R,R*x))-(r2-r1)*.40; }
    if(uTipo==5) return 1.;
    float n=uTipo==1?3.:uTipo==3?5.:9., w=uTipo==1?.22:uTipo==3?.15:.085, x=mod(a+(uTipo==1?.35*q/uR:0.),6.28318/n)-3.14159/n;
    return smax(smax(r1-q,q-r2,.12),w-q*sin(3.14159/n-abs(x)),.16); }
  float som(vec2 p){ return texture(uSombra,(p-uMundo.xy)/uMundo.zw).r; }
  vec3 parede(vec3 p, vec3 V){
    float s=som(p.xy+vec2(-.38,.52)); float s2=texture(uSombra,(p.xy-uMundo.xy)/uMundo.zw).g; float l=(1.-.78*s)*(1.-.6*s2);
    float lz=smoothstep(17.,1.,length((p.xy-uOlho.xy*vec2(.9,.9))-vec2(-2.,2.5)));
    vec3 c=mix(vec3(.0025,.008,.085),vec3(.004,.022,.36),lz); float gr=nz(p.xy*90.)*.5+nz(p.xy*34.)*.5; vec3 n=normalize(vec3((nz(p.xy*34.)-.5)*.012,(nz(p.yx*34.)-.5)*.012,1.));
    c*=.93+.14*gr; return c*l; }
  void main(){
    vec3 V=normalize(uOlho-vP), N=normalize(vN), c;
    if(uModo==0){ c=parede(vP,V); }
    else if(uModo==3){ float a=texture(uTexto,vU.xy).r; float s=som(vP.xy+vec2(-.38,.52)), s2=texture(uSombra,(vP.xy-uMundo.xy)/uMundo.zw).g; float t=nz(vP.xy*vec2(26.,30.))*.6+nz(vP.xy*110.)*.4;
      vec3 y=vec3(1.,.50,.012)*(.80+.16*t)*(1.-.80*s)*(1.-.55*s2); a*=smoothstep(.06,.2,t+.12)*uGasta; o=vec4(pow(clamp(y,0.,1.),vec3(1./2.2)),a); return; }
    else if(uModo==1){ /* correia */
      float s=vU.x-uOff, z=vL.z; bool fora=vU.z>.5&&vU.z<1.5; bool lado=vU.z>1.5&&vU.z<2.5; vec3 b=vec3(.011,.0115,.014); float br=.05;
      float gr=nz(vec2(s*70.,z*70.)); vec3 n=normalize(N+(vec3(nz(vec2(s*55.,z*55.)),nz(vec2(s*55.+9.,z*55.)),nz(vec2(s*55.,z*55.+7.)))-.5)*.16);
      if(fora){ float per=7.2, u=fract(s/per); float t=texture(uTexto,vec2(u,.0415+(.5-z)*.12)).r; float gasto=smoothstep(.12,.34,nz(vec2(s*9.,z*22.))*.6+gr*.4); b=mix(b,vec3(.92,.46,.012),t*gasto); br=mix(.05,.025,t); float tr=abs(fract(z*22.)-.5); b*=.82+.36*tr; }
      if(lado){ float m=abs(fract(s/1.8)-.5)*1.8; b=mix(b,vec3(.95,.48,.012),smoothstep(.10,.08,m)*step(0.,vL.z)*(.75+.25*gr)); b+=vec3(.02)*smoothstep(.012,.0,abs(vU.y-.035)); }
      if(vU.z<.5){ float ra=step(.80,nz(vec2(floor(s*7.)*3.1,floor(z*6.)*7.7)))*smoothstep(.10,.03,abs(fract(s*7.)-.5+(nz(vec2(z*30.,floor(s*7.)))-.5)*.35)); b*=1.-.8*ra; b*=1.5; }
      float d=max(dot(n,normalize(vec3(-.5,.75,.6))),0.)*1.7+max(dot(n,normalize(vec3(.8,.1,.55))),0.)*.7+.28; float fr=pow(1.-max(dot(V,n),0.),4.);
      vec3 rf=(env(reflect(-V,n))+env(reflect(-V,normalize(n+vec3(.2,.1,0))))+env(reflect(-V,normalize(n-vec3(.2,.1,0)))))/3.; c=b*d*1.4+rf*(br+.35*fr); c*=mix(.4,1.,smoothstep(-1.,.6,vP.z)); if(vU.z<.5) c*=.35+.65*smoothstep(-.02,-.11,vU.y); }
    else { /* polia */
      float q=length(vL.xy); vec2 er=normalize(vP.xy-uC.xy); vec3 R=vec3(er,0.); vec3 aco=vec3(.80,.81,.84); float e=.42; bool face=N.z>.6; float esc=1.;
      float risco=nz(vec2(q*150.,1.))*.6+nz(vec2(q*420.,3.))*.4; bool alma=vU.z>.5; float df=1.; vec3 dentro=vec3(0);
      if(uTipo==5) aco=vec3(.20,.21,.24);
      if(alma){ float d=furo(vL.xy); vec2 ex=vec2(.012,0.); df=d; vec2 gr=vec2(furo(vL.xy+ex.xy)-d,furo(vL.xy+ex.yx)-d)/.012; float cc=cos(uC.w), ss=sin(uC.w); gr=mat2(cc,ss,-ss,cc)*gr;
        if(d<.03){ vec3 rd=-V; vec2 pas=rd.xy/max(-rd.z,.15); pas=mat2(cc,-ss,ss,cc)*pas; float bate=0.; for(int i=1;i<=7;i++){ float t=float(i)/7.*.42; if(furo(vL.xy+pas*t)>0.){ bate=1.-t/.42; break; } }
          vec3 fundo=vec3(.0015,.004,.035); vec3 par=aco*(.05+.38*bate*bate)*(.55+.45*max(dot(-normalize(vec3(gr,0.)),normalize(vec3(-.5,.75,.2))),0.)*2.); dentro=bate>0.?par:fundo; }
        float chf=smoothstep(.055,.0,abs(d-.02)); N=normalize(N-vec3(gr,0.)*chf*.9*step(-.01,d)); e*=1.-.5*chf; esc=mix(.8,1.,smoothstep(.0,.2,d)); }
      float aa=fwidth(df); float V1=1.-max(dot(V,N),0.); vec3 rf=face?torneado(V,normalize(N+R*(risco-.5)*.10),R,e):(env(reflect(-V,N))+env(reflect(-V,normalize(N+vec3(0,0,.35))))+env(reflect(-V,normalize(N-vec3(0,0,.35)))))/3.;
      c=rf*aco*(.62+.35*pow(V1,5.))+aco*.035*(1.+max(dot(N,normalize(vec3(-.5,.75,.6))),0.)*2.); c*=.88+.24*risco; c*=esc;
      if(vU.z<-.5){ c=c*.35+vec3(1.,.50,.012)*(max(dot(N,normalize(vec3(-.5,.75,.6))),0.)*.75+.10)+rf*.10; }
      c*=mix(.10,1.,smoothstep(-1.1,.6,vP.z)); if(alma) c*=mix(.42,1.,smoothstep(uR-.16,uR-.62,q))*mix(.5,1.,smoothstep(max(.42,uR*.26)-.02,max(.42,uR*.26)+.30,q)); if(alma) c=mix(dentro,c,smoothstep(-aa,aa,df)); }
    c=c/(1.+max(c-.55,0.)*.75); o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);
  }`;
  function compila(t, s) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; }
  const prog = g.createProgram(); g.attachShader(prog, compila(g.VERTEX_SHADER, VS)); g.attachShader(prog, compila(g.FRAGMENT_SHADER, FS)); g.linkProgram(prog); g.useProgram(prog);
  const U = {}; ['uM', 'uC', 'uDes', 'uModo', 'uTipo', 'uOlho', 'uMundo', 'uOff', 'uR', 'uGasta', 'uSombra', 'uTexto'].forEach(function (n) { U[n] = g.getUniformLocation(prog, n); });

  function malha(v, idx) {
    const a = g.createVertexArray(); g.bindVertexArray(a); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW);
    [0, 1, 2].forEach(function (i) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 3, g.FLOAT, false, 36, i * 12); });
    const e = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, e); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx), g.STATIC_DRAW); return { a: a, n: idx.length, livra: function () { g.deleteVertexArray(a); g.deleteBuffer(b); g.deleteBuffer(e); } };
  }
  function torno(perfil, N, plano) { /* perfil: [raio, z, marca]; gira em torno de z */
    const v = [], id = [];
    for (let k = 0; k < perfil.length - 1; k++) { const A = perfil[k], B = perfil[k + 1]; let nr = -(B[1] - A[1]), nz = B[0] - A[0]; const l = Math.hypot(nr, nz) || 1; nr = -nr / l; nz = -nz / l; const base = v.length / 9;
      for (let i = 0; i <= N; i++) { const t = i / N * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
        if (plano) { if (i === N) break; const t2 = (i + 1) / N * Math.PI * 2, m = (t + t2) / 2, q = v.length / 9; [[A, t], [B, t], [A, t2], [B, t2]].forEach(function (w) { v.push(w[0][0] * Math.cos(w[1]), w[0][0] * Math.sin(w[1]), w[0][1], Math.cos(m) * nr, Math.sin(m) * nr, nz, 0, 0, A[2] || 0); }); id.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); }
        else [A, B].forEach(function (w) { v.push(w[0] * c, w[0] * s, w[1], nr * c, nr * s, nz, 0, 0, A[2] || 0); }); }
      if (!plano) for (let i = 0; i < N; i++) { const q = base + i * 2; id.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } }
    return malha(v, id);
  }
  function polia(r, lisa) {
    const h = Math.max(.42, r * .26), p = [[r * .6, -.6], [r + .1, -.6], [r + .12, -.55], [r, -.51]];
    if (!lisa) for (let i = 0; i < 6; i++) { const z = -.5 + i / 6; p.push([r, z + .015], [r - .07, z + .06], [r - .07, z + .105], [r, z + .15]); }
    p.push([r, .51], [r + .11, .54], [r + .13, .565], [r + .13, .61], [r + .1, .64], [r - .11, .64], [r - .15, .61], [r - .2, .30, 1], [h + .03, .24], [h, .28], [h, .66], [h - .05, .71], [0.001, .71]);
    return torno(p.map(function (a) { return a; }), 128);
  }
  const parafuso = torno([[.235, .70, -1], [.235, .90, -1], [.19, .95, -1], [.001, .96, -1]], 6, true);

  function caminho(P) {
    const n = P.length, seg = [], pts = [];
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], ra = (a[2] + MEIA) * a[3], rb = (b[2] + MEIA) * b[3], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), t = Math.atan2(dy, dx) - Math.acos((ra - rb) / d); seg.push([a[0] + Math.cos(t) * ra, a[1] + Math.sin(t) * ra, b[0] + Math.cos(t) * rb, b[1] + Math.sin(t) * rb]); }
    for (let i = 0; i < n; i++) { const s = seg[i], k = Math.max(2, Math.round(Math.hypot(s[2] - s[0], s[3] - s[1]) / 60)); for (let j = 0; j < k; j++) pts.push([s[0] + (s[2] - s[0]) * j / k, s[1] + (s[3] - s[1]) * j / k]);
      const p = P[(i + 1) % n], q = seg[(i + 1) % n], r = p[2] + MEIA, sg = p[3], a0 = Math.atan2(s[3] - p[1], s[2] - p[0]); let da = Math.atan2(q[1] - p[1], q[0] - p[0]) - a0; while (da * sg < 0) da += sg * 2 * Math.PI; while (da * sg > 2 * Math.PI) da -= sg * 2 * Math.PI;
      const m = Math.max(2, Math.round(Math.abs(da) * r / 7)); for (let j = 0; j < m; j++) pts.push([p[0] + Math.cos(a0 + da * j / m) * r, p[1] + Math.sin(a0 + da * j / m) * r]); }
    return pts;
  }
  function correia(pts) { /* seção: costas lisas, laterais e seis frisos em V */
    const S = [[.10, -.47, 1], [.10, .47, 1], [.07, .5, 2], [-.02, .5, 0]]; for (let i = 0; i < 6; i++) { const z = .5 - i / 6; S.push([-.02, z - .012, 0], [-.115, z - .058, 0], [-.115, z - .108, 0], [-.02, z - .154, 0]); } S.push([-.02, -.5, 2], [.07, -.5, 1], [.10, -.47, 1]);
    const n = pts.length, v = [], id = [], N = []; let L = 0; const ac = [0]; for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); N.push([-(b[1] - a[1]) / l, (b[0] - a[0]) / l]); const c = pts[(i + 1) % n]; L += Math.hypot(c[0] - pts[i][0], c[1] - pts[i][1]); ac.push(L); }
    for (let k = 0; k < S.length - 1; k++) { const A = S[k], B = S[k + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]), nt = (B[1] - A[1]) / l, nzz = -(B[0] - A[0]) / l, base = v.length / 9;
      for (let i = 0; i <= n; i++) { const p = pts[i % n], m = N[i % n]; [A, B].forEach(function (w) { v.push(p[0] + m[0] * w[0], p[1] + m[1] * w[0], w[1], m[0] * nt, m[1] * nt, nzz, ac[i], w[0], A[2]); }); }
      for (let i = 0; i < n; i++) { const q = base + i * 2; id.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } }
    const M = malha(v, id); M.L = L; return M;
  }

  /* ---------- Texturas: sombra na parede e palavras pintadas ---------- */
  function textura(unidade, c) { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + unidade); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, unidade ? g.REPEAT : g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.generateMipmap(g.TEXTURE_2D); const af = g.getExtension('EXT_texture_filter_anisotropic'); if (af) g.texParameteri(g.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; }
  let texSombra, texTexto;
  function sombra(M, pts) {
    const k = .3, m = 400, c = document.createElement('canvas'); c.width = (M.W + 2 * m) * k; c.height = (M.H + 2 * m) * k; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'lighter';
    [['#ff0000', 24, 34], ['#00ff00', 12, 26]].forEach(function (q) { const F = 5000; x.save(); x.shadowColor = q[0]; x.shadowBlur = q[1]; x.shadowOffsetX = F; x.setTransform(k, 0, 0, k, m * k - F, m * k); x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = q[2]; x.lineJoin = 'round'; x.beginPath(); pts.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath(); x.stroke(); M.P.forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], p[2], 0, 7); x.fill(); }); x.restore(); });
    if (texSombra) g.deleteTexture(texSombra); texSombra = textura(0, c); return [-(M.W / 2 + m) / 100, -(M.H / 2 + m) / 100, (M.W + 2 * m) / 100, (M.H + 2 * m) / 100];
  }
  const LARG = [];
  function letras() {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 2048; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 2048); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
    palavras.forEach(function (w, i) { x.font = '900 380px "Saira Extra Condensed", "Arial Narrow", sans-serif'; LARG[i] = Math.min(1000, x.measureText(w).width); x.fillText(w, (i % 2) * 1024 + 8, Math.floor(i / 2) * 420 + 330, 1000); });
    x.font = '800 150px "Saira Extra Condensed", "Arial Narrow", sans-serif'; x.letterSpacing = '10px'; x.fillText('CP MECÂNICA', 60, 1860); x.font = '600 100px "Saira Extra Condensed", "Arial Narrow", sans-serif'; x.fillText('OFICINA E AUTOPEÇAS', 1010, 1845);
    if (texTexto) g.deleteTexture(texTexto); texTexto = textura(1, c); if (mundo) palavrasNaParede();
  }

  let mundo = null, nome = '', polias = [], fita, quadros = [], caixaMundo, largoTela = 1, altoTela = 1;
  const plano = malha([-90, -90, -.98, 0, 0, 1, 0, 0, 0, 90, -90, -.98, 0, 0, 1, 0, 0, 0, -90, 90, -.98, 0, 0, 1, 0, 0, 0, 90, 90, -.98, 0, 0, 1, 0, 0, 0], [0, 1, 2, 2, 1, 3]);
  function palavrasNaParede() {
    quadros.forEach(function (q) { q.livra(); }); quadros = palavras.map(function (w, i) { const c = mundo.C[i], pos = mundo.palavra(i, c, LARG[i] / 380), e = pos[2] / 268, l = (LARG[i] + 16) * e, y0 = pos[1] - 70 * e, y1 = pos[1] + 350 * e, u = (i % 2) * .5, u1 = u + (LARG[i] + 16) / 2048, v0 = 1 - (Math.floor(i / 2) * 420 + 400) / 2048, v1 = 1 - (Math.floor(i / 2) * 420 - 20 + (i < 2 ? 20 : 0)) / 2048, yy = i < 2 ? y1 - 20 * e : y1;
      const z = -.97; return malha([pos[0], y0, z, 0, 0, 1, u, v0, 0, pos[0] + l, y0, z, 0, 0, 1, u1, v0, 0, pos[0], yy, z, 0, 0, 1, u, v1, 0, pos[0] + l, yy, z, 0, 0, 1, u1, v1, 0], [0, 1, 2, 2, 1, 3]); });
  }
  function monta(qual) {
    if (qual === nome) return; nome = qual; const M = MUNDOS[qual]; polias.forEach(function (p) { p.livra(); }); if (fita) fita.livra();
    const pts = caminho(M.P); caixaMundo = sombra(M, pts); const cv = function (p) { return [(p[0] - M.W / 2) / 100, (M.H / 2 - p[1]) / 100]; };
    mundo = { C: M.P.map(function (p) { const q = cv(p); return [q[0], q[1], p[2] / 100, p[3]]; }), alto: qual === 'alto' };
    /* posição da palavra: [x esquerdo, linha de base, altura da maiúscula] */
    mundo.palavra = function (i, c, prop) { const A = mundo.alto ? 1.45 : 2.15, l = prop * 380 / 268 * A; if (mundo.alto) return [c[0] - l / 2 + (i < 2 || i === 2 ? .35 : -.35), c[1] + c[2] + .75, A]; return i === 2 ? [c[0] - 1.1, c[1] - c[2] - 1.75 - A, A] : [c[0] - c[2] - (i === 3 ? .45 : .75) - l, c[1] - A / 2 + (i === 4 ? .75 : i === 3 ? -1 : 0), A]; };
    polias = M.P.map(function (p) { return polia(p[2] / 100, p[3] < 0); }); fita = correia(pts.map(cv)); if (LARG.length) palavrasNaParede();
  }

  /* ---------- Câmera e quadro ---------- */
  function matriz(olho, alvo, fov, asp) {
    const n = function (a) { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }, x = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }, d = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
    const f = n([olho[0] - alvo[0], olho[1] - alvo[1], olho[2] - alvo[2]]), r = n(x([0, 1, 0], f)), u = x(f, r), F = 1 / Math.tan(fov / 2), a = .5, b = 90, A = (b + a) / (a - b), B = 2 * b * a / (a - b), e = [-d(r, olho), -d(u, olho), -d(f, olho)];
    return [r[0] * F / asp, u[0] * F, f[0] * A, -f[0], r[1] * F / asp, u[1] * F, f[1] * A, -f[1], r[2] * F / asp, u[2] * F, f[2] * A, -f[2], e[0] * F / asp, e[1] * F, e[2] * A + B, -e[2]];
  }
  g.enable(g.DEPTH_TEST); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.uniform1i(U.uSombra, 0); g.uniform1i(U.uTexto, 1);
  /* cam: {alvo:[x,y,z], olho:[dx,dy,dz], des:[x,y]}; dist é medida pela largura que deve caber na tela */
  function desenha(cam, off, forca) {
    g.viewport(0, 0, tela.width, tela.height); const asp = tela.width / tela.height, fov = .56, dist = cam.cabe / (2 * Math.tan(fov / 2) * asp), k = dist / Math.hypot(cam.olho[0], cam.olho[1], cam.olho[2]), olho = [cam.alvo[0] + cam.olho[0] * k, cam.alvo[1] + cam.olho[1] * k, cam.alvo[2] + cam.olho[2] * k];
    g.uniformMatrix4fv(U.uM, false, matriz(olho, cam.alvo, fov, asp)); g.uniform2f(U.uDes, cam.des[0], cam.des[1]); g.uniform3f(U.uOlho, olho[0], olho[1], olho[2]); g.uniform4f(U.uMundo, caixaMundo[0], caixaMundo[1], caixaMundo[2], caixaMundo[3]); g.uniform1f(U.uOff, off);
    g.clear(g.DEPTH_BUFFER_BIT); const pinta = function (m, modo) { g.uniform1i(U.uModo, modo); g.bindVertexArray(m.a); g.drawElements(g.TRIANGLES, m.n, g.UNSIGNED_INT, 0); };
    g.uniform4f(U.uC, 0, 0, 0, 0); pinta(fita, 1);
    polias.forEach(function (p, i) { const c = mundo.C[i]; g.uniform4f(U.uC, c[0], c[1], 0, -c[3] * off / (c[2] + .11)); g.uniform1f(U.uR, c[2]); g.uniform1i(U.uTipo, i); pinta(p, 2); pinta(parafuso, 2); });
    g.uniform4f(U.uC, 0, 0, 0, 0); pinta(plano, 0); g.enable(g.BLEND); quadros.forEach(function (q, i) { const f = forca ? forca[i] : 1; if (f > .01) { g.uniform1f(U.uGasta, f); pinta(q, 3); } }); g.disable(g.BLEND);
  }
  return { monta: monta, letras: letras, desenha: desenha, centros: function () { return mundo.C; }, gl: g };
};

(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); }, raiz = document.documentElement;
  const movimento = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const limitar = function (v) { return Math.max(0, Math.min(1, v)); }, trecho = function (v, a, b) { return limitar((v - a) / (b - a)); };
  const suave = function (t) { return t * t * t * (t * (t * 6 - 15) + 10); }, mistura = function (a, b, t) { return a + (b - a) * t; };
  const abreLink = function (texto) { return 'https://wa.me/5527999661999?text=' + encodeURIComponent(texto); };

  /* Paradas da câmera: polia, desvio, lado do olho, largura que cabe na tela, lugar na tela */
  const CAM = {
    largo: [
      { p: 0, d: [0, 0], o: [5, -3, 9], c: 11.5, s: [.42, -.04] }, { p: 0, d: [0, 0], o: [-4, 3, 9], c: 15, s: [.36, .14] }, { p: 1, d: [0, 0], o: [-5, 4, 9], c: 14, s: [.36, .12] },
      { p: 2, d: [0, 0], o: [-3, 4, 9], c: 13.5, s: [-.16, .42] }, { p: 3, d: [0, 0], o: [-4, 3, 9], c: 14.5, s: [.4, .16] }, { p: 4, d: [0, 0], o: [-4, 4, 9], c: 17, s: [.42, .02] }, { p: -1, d: [0, .1], o: [0, 1.6, 10], c: 24.5, s: [0, -.03] }],
    alto: [
      { p: 4, d: [0, 0], o: [-4, -2.5, 9], c: 4.3, s: [.1, -.56] }, { p: 0, d: [0, 0], o: [-3, 3, 9], c: 5.8, s: [-.02, -.1] }, { p: 1, d: [0, 0], o: [3, 3, 9], c: 5.4, s: [0, -.1] },
      { p: 2, d: [0, 0], o: [-3, 3, 9], c: 6.4, s: [0, -.1] }, { p: 3, d: [0, 0], o: [4, 3, 9], c: 5.6, s: [.1, -.1] }, { p: 4, d: [0, 0], o: [-3, 3, 9], c: 5.9, s: [.12, -.1] }, { p: -1, d: [0, .2], o: [0, 1, 9], c: 13.2, s: [0, -.03] }]
  };
  /* Tempo da cena: anda, trava um instante, anda de novo */
  const CHEGA = [0, .125, .28, .435, .59, .745, .93], SAI = [.03, .195, .35, .505, .66, .815, 1];
  const indice = function (p) { for (let i = 0; i < 6; i++) { if (p <= SAI[i]) return i; if (p < CHEGA[i + 1]) return i + suave(trecho(p, SAI[i], CHEGA[i + 1])); } return 6; };

  const fitas = Array.from(document.querySelectorAll('.fita__anda')), topo = $('cabecalho'), secao = $('cena'), palco = $('palco');
  let motor = null;
  if (movimento) { try { motor = window.Motor($('motor'), ['FREIO', 'ÓLEO', 'CORREIA', 'PNEUS', 'INJEÇÃO']); } catch (e) { motor = null; } }
  raiz.classList.add('vivo'); raiz.classList.toggle('motion', !!motor);

  const abre = $('abre'), passos = Array.from(document.querySelectorAll('.passo')), botoes = Array.from(document.querySelectorAll('.marchas button')), selo = $('selo'), marchas = $('marchas');
  let nitidez = 1, antes = 0, lentos = 0, baixo = false, forma = 1, estilo = 'largo', mostrado = 0, rodando = false, visivel = true, ultimo = -1;
  const mostra = function (el, v) { el.style.opacity = v.toFixed(3); el.style.visibility = v < .01 ? 'hidden' : 'visible'; };
  function alvo() { const r = secao.getBoundingClientRect(); return limitar(-r.top / Math.max(1, r.height - palco.offsetHeight)); }
  function camera(i) { const k = CAM[estilo][i], c = k.p < 0 ? [0, 0] : motor.centros()[k.p]; return { alvo: [c[0] + k.d[0], c[1] + k.d[1], 0], olho: k.o, cabe: estilo === 'largo' ? k.c : i === 6 ? Math.max(k.c, 26.4 * forma) : k.c * (baixo && i ? 1.15 : Math.max(1, forma * 1.6)), des: baixo && i < 6 ? [k.s[0], k.s[1] - (i ? .08 : .16)] : k.s }; }
  function cena(p) {
    const x = indice(p), i = Math.min(5, Math.floor(x)), t = x - i, a = camera(i), b = camera(i + 1), m = function (u, v) { return u.map(function (q, j) { return mistura(q, v[j], t); }); };
    const meio = Math.sin(t * Math.PI), cam = { alvo: m(a.alvo, b.alvo), olho: m(a.olho, b.olho), cabe: mistura(a.cabe, b.cabe, t) + meio * (i && i < 5 ? 1.6 : .6), des: m(a.des, b.des) };
    const forca = [1, 2, 3, 4, 5].map(function (n) { return trecho(1 - Math.abs(x - n), .28, .8); });
    motor.desenha(cam, x * 6.4 + p * 2.4, forca);
    mostra(abre, 1 - trecho(x, .06, .4)); passos.forEach(function (el, n) { const v = trecho(1 - Math.abs(x - n - 1), .55, .92); mostra(el, v); el.style.transform = 'translate3d(0,' + ((x - n - 1) * -46).toFixed(1) + 'px,0)'; });
    mostra(selo, trecho(x, 5.7, 5.97)); mostra(marchas, trecho(x, .3, .8) * (1 - trecho(x, 5.3, 5.7)));
    const atual = Math.round(x) - 1; botoes.forEach(function (bt, n) { if (n === atual) bt.setAttribute('aria-current', 'step'); else bt.removeAttribute('aria-current'); });
  }
  function mede() {
    if (!motor) return; const w = palco.clientWidth, h = palco.clientHeight, novo = w < 820 || w <= h ? 'alto' : 'largo', dpr = Math.min(window.devicePixelRatio || 1, w < 820 ? 2 : 1.5), c = $('motor');
    const W = Math.round(w * dpr * nitidez), H = Math.round(h * dpr * nitidez); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } estilo = novo; forma = w / h; baixo = novo === 'alto' && h / w < 1.9; motor.monta(novo); ultimo = -1;
  }
  /* Aparelho lento: a cena perde um pouco de nitidez para continuar fluida */
  function vigia(agora) { const d = agora - antes; antes = agora; if (d < 5 || d > 400) return; lentos = d > 26 ? lentos + 1 : Math.max(0, lentos - .5); if (lentos > 7 && nitidez > .45) { nitidez *= .75; lentos = 0; mede(); } }
  function volta(agora) {
    rodando = false; if (motor && visivel && agora) vigia(agora); const y = window.scrollY; let continua = false;
    fitas.forEach(function (f) { const v = f.classList.contains('em-pe') ? 144 : 860; f.style.transform = f.classList.contains('em-pe') ? 'translate3d(0,' + (-(y * .55) % v).toFixed(1) + 'px,0)' : 'translate3d(' + (-(y * .7) % v).toFixed(1) + 'px,0,0)'; });
    if (motor) { const q = alvo(), d = q - mostrado; mostrado = Math.abs(d) < .0004 ? q : mostrado + d * .16; if (visivel && mostrado !== ultimo) { cena(mostrado); ultimo = mostrado; } continua = visivel && mostrado !== q; }
    const fim = secao.getBoundingClientRect().bottom; topo.classList.toggle('solido', fim < palco.offsetHeight - 8 || !$('gaveta').hidden || (!motor && y > 40));
    if (continua) pede();
  }
  function pede() { if (!rodando) { rodando = true; requestAnimationFrame(volta); } }
  /* Computador sem placa de vídeo: fica a versão parada, que também é completa */
  function mediaDoQuadro() { const g = motor.gl, px = new Uint8Array(4); let t = 0; for (let i = 0; i < 3; i++) { if (i === 1) t = performance.now(); motor.desenha(camera(0), i, [0, 0, 0, 0, 0]); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } return (performance.now() - t) / 2; }
  mede(); if (motor && mediaDoQuadro() > 90) { motor = null; raiz.classList.remove('motion'); }
  mostrado = motor ? alvo() : 0; volta();
  window.addEventListener('scroll', pede, { passive: true }); window.addEventListener('resize', function () { mede(); pede(); });
  if (motor) {
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel) { ultimo = -1; pede(); } }).observe(palco);
    const f = '"Saira Extra Condensed"'; Promise.all(['900 100px ' + f, '800 100px ' + f, '600 100px ' + f].map(function (n) { return document.fonts.load(n, 'ÇÃÓ'); })).then(function () { motor.letras(); ultimo = -1; pede(); }, function () { motor.letras(); });
    $('motor').addEventListener('webglcontextlost', function () { motor = null; raiz.classList.remove('motion'); [abre, selo].concat(passos).forEach(function (el) { el.removeAttribute('style'); }); });
    botoes.forEach(function (bt, n) { bt.addEventListener('click', function () { const r = secao.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + r.top + (CHEGA[n + 1] + .03) * (r.height - palco.offsetHeight), behavior: 'smooth' }); }); });
  }

  /* Menu do celular */
  const menu = $('menu'), gaveta = $('gaveta');
  function abreMenu(v) { gaveta.hidden = !v; menu.setAttribute('aria-expanded', v); menu.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); pede(); }
  menu.addEventListener('click', function () { abreMenu(gaveta.hidden); }); gaveta.addEventListener('click', function (e) { if (e.target.closest('a')) abreMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !gaveta.hidden) { abreMenu(false); menu.focus(); } });

  /* Painel do carro: cada luz acende e explica o que fazer */
  const LUZES = {
    oleo: ['Luz do óleo', 'Pare num lugar seguro e desligue o motor. Rodar sem pressão de óleo pode travar o motor.', 'a luz do óleo'],
    bateria: ['Luz da bateria', 'Pode ser o alternador, que parou de carregar. Às vezes é a correia que soltou. Venha antes que o carro apague.', 'a luz da bateria'],
    motor: ['Luz da injeção', 'O carro achou algo fora do normal. Se a luz estiver piscando, alivie o pé e traga logo.', 'a luz da injeção'],
    freio: ['Luz do freio', 'Veja se o freio de mão está solto. Se a luz continuar acesa, não siga viagem: pode faltar fluido.', 'a luz do freio'],
    pneu: ['Luz do pneu', 'Algum pneu perdeu pressão. Pare num lugar seguro e calibre. Se acender de novo, traga para a gente ver.', 'a luz do pneu']
  };
  const luzes = Array.from(document.querySelectorAll('[data-luz]'));
  luzes.forEach(function (b) { b.addEventListener('click', function () { const l = LUZES[b.dataset.luz]; luzes.forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); $('luz-nome').textContent = l[0]; $('luz-texto').textContent = l[1]; $('luz-link').href = abreLink('Olá, CP Mecânica! No meu carro acendeu ' + l[2] + '. O que eu faço?'); }); });

  /* Conferência de viagem: o que for marcado vira mensagem */
  const ficha = $('ficha'), previa = $('previa'), enviar = $('enviar'), conta = $('conta');
  function escreve() {
    const itens = Array.from(ficha.querySelectorAll('input[type=checkbox]:checked')).map(function (i) { return i.value; }), carro = $('carro').value.trim(), quando = $('quando').value, nome = $('nome').value.trim();
    const lista = itens.length > 1 ? itens.slice(0, -1).join(', ') + ' e ' + itens[itens.length - 1] : itens[0];
    const t = 'Olá, CP Mecânica!' + (nome ? ' Meu nome é ' + nome + '.' : '') + ' Vou pegar estrada' + (quando ? ' ' + quando : '') + ' e quero revisar o carro' + (carro ? ' (' + carro + ')' : '') + '.' + (lista ? ' Preciso conferir: ' + lista + '.' : ' Podem fazer a conferência completa?') + ' Tem horário?';
    previa.textContent = t; enviar.href = abreLink(t); conta.textContent = itens.length ? itens.length + (itens.length > 1 ? ' itens para conferir' : ' item para conferir') : 'Nada marcado ainda';
  }
  ficha.addEventListener('input', escreve); ficha.addEventListener('change', escreve); ficha.addEventListener('submit', function (e) { e.preventDefault(); }); escreve();
})();
