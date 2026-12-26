/* Pátio de aço: perfis em 3D desenhados em WebGL2, sem biblioteca. Exporta window.Patio. */
(function () {
  'use strict';
  const lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  const mix = function (a, b, t) { return a + (b - a) * t; };
  const suave = function (t) { t = lim(t, 0, 1); return t * t * (3 - 2 * t); };
  const trecho = function (p, a, b) { return lim((p - a) / (b - a), 0, 1); };

  /* ---------- matrizes ---------- */
  function mult(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
  function olhar(o, t) { const n = function (v) { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }, x = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }; const f = n([o[0] - t[0], o[1] - t[1], o[2] - t[2]]), s = n(x([0, 1, 0], f)), u = x(f, s), d = function (a) { return -(a[0] * o[0] + a[1] * o[1] + a[2] * o[2]); }; return new Float32Array([s[0], u[0], f[0], 0, s[1], u[1], f[1], 0, s[2], u[2], f[2], 0, d(s), d(u), d(f), 1]); }

  /* ---------- seções: contorno em sentido anti-horário, com cantos arredondados ---------- */
  function contorno(pts) { const out = [], N = pts.length; pts.forEach(function (p, i) { const r = p[2] || 0; if (!r) { out.push([p[0], p[1]]); return; } const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], ua = [a[0] - p[0], a[1] - p[1]], ub = [b[0] - p[0], b[1] - p[1]], la = Math.hypot(ua[0], ua[1]), lb = Math.hypot(ub[0], ub[1]); const A = [p[0] + ua[0] / la * r, p[1] + ua[1] / la * r], B = [p[0] + ub[0] / lb * r, p[1] + ub[1] / lb * r], C = [A[0] + B[0] - p[0], A[1] + B[1] - p[1]]; const t0 = Math.atan2(A[1] - C[1], A[0] - C[0]); let dt = Math.atan2(B[1] - C[1], B[0] - C[0]) - t0; while (dt > Math.PI) dt -= 2 * Math.PI; while (dt < -Math.PI) dt += 2 * Math.PI; for (let k = 0; k <= 6; k++) out.push([C[0] + r * Math.cos(t0 + dt * k / 6), C[1] + r * Math.sin(t0 + dt * k / 6)]); }); return out; }
  const quadrado = function (l, r) { return contorno([[-l, -l, r], [l, -l, r], [l, l, r], [-l, l, r]]); };
  const PERFIS = {
    i: { fora: contorno([[-.5, -.68, .02], [.5, -.68, .02], [.5, -.53, .03], [.065, -.5, .1], [.065, .5, .1], [.5, .53, .03], [.5, .68, .02], [-.5, .68, .02], [-.5, .53, .03], [-.065, .5, .1], [-.065, -.5, .1], [-.5, -.53, .03]]), alt: 1.36 },
    u: { fora: contorno([[-.33, -.64, .17], [.33, -.64, .02], [.33, -.51, .02], [-.2, -.51, .05], [-.2, .51, .05], [.33, .51, .02], [.33, .64, .02], [-.33, .64, .17]]), alt: 1.28 },
    l: { fora: contorno([[-.52, -.52, .02], [.52, -.52, .02], [.52, -.39, .07], [-.39, -.39, .12], [-.39, .52, .07], [-.52, .52, .02]]), alt: 1.04 },
    q: { fora: quadrado(.52, .16), dentro: quadrado(.425, .07), alt: 1.04 },
    c: { fora: contorno([[-.07, -.07, .012], [.07, -.07, .012], [.07, .07, .012], [-.07, .07, .012]]), alt: .14 }
  };
  function triangular(P) { const id = P.map(function (_, i) { return i; }), T = [], cr = function (a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }; let g = 0; while (id.length > 3 && g++ < 4000) { let ok = false; for (let i = 0; i < id.length; i++) { const a = id[(i + id.length - 1) % id.length], b = id[i], c = id[(i + 1) % id.length]; if (cr(P[a], P[b], P[c]) <= 1e-9) continue; if (id.some(function (k) { return k !== a && k !== b && k !== c && cr(P[a], P[b], P[k]) >= -1e-9 && cr(P[b], P[c], P[k]) >= -1e-9 && cr(P[c], P[a], P[k]) >= -1e-9; })) continue; T.push(a, b, c); id.splice(i, 1); ok = true; break; } if (!ok) id.splice(0, 1); } T.push(id[0], id[1], id[2]); return T; }

  /* Malha: 0..1 em z é o comprimento; vértice = posição, normal, luz ambiente, percurso no contorno, tipo (0 lado, 1 corte) */
  function malha(perfil) {
    const v = [], aneis = [perfil.fora]; if (perfil.dentro) aneis.push(perfil.dentro.slice().reverse());
    const segs = []; aneis.forEach(function (R) { R.forEach(function (p, i) { segs.push([p, R[(i + 1) % R.length]]); }); });
    function luz(p, n) { let s = 0, w = 0; for (let k = -7; k <= 7; k++) { const a = Math.atan2(n[1], n[0]) + k / 7.5 * Math.PI / 2, d = [Math.cos(a), Math.sin(a)], c = Math.cos(k / 7.5 * Math.PI / 2), o = [p[0] + n[0] * .004, p[1] + n[1] * .004]; let perto = 9; segs.forEach(function (g) { const e = [g[1][0] - g[0][0], g[1][1] - g[0][1]], q = d[0] * e[1] - d[1] * e[0]; if (Math.abs(q) < 1e-7) return; const h = [g[0][0] - o[0], g[0][1] - o[1]], t = (h[0] * e[1] - h[1] * e[0]) / q, u = (h[0] * d[1] - h[1] * d[0]) / q; if (t > .002 && u >= 0 && u <= 1 && t < perto) perto = t; }); s += c * (perto > 8 ? 1 : Math.min(1, perto / 1.4) * .5); w += c; } return s / w; }
    const e = .011;
    aneis.forEach(function (R) { const N = R.length, ne = R.map(function (p, i) { const q = R[(i + 1) % N], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; }); let c = 0;
      const nv = function (i, j) { const a = ne[i], b = ne[j]; if (a[0] * b[0] + a[1] * b[1] < .8) return null; const l = Math.hypot(a[0] + b[0], a[1] + b[1]); return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; };
      const dentro = function (i) { const a = ne[(i + N - 1) % N], b = ne[i], k = e / Math.max(.4, 1 + a[0] * b[0] + a[1] * b[1]); return [R[i][0] - (a[0] + b[0]) * k, R[i][1] - (a[1] + b[1]) * k]; };
      for (let i = 0; i < N; i++) { const j = (i + 1) % N, p = R[i], q = R[j], n1 = nv((i + N - 1) % N, i) || ne[i], n2 = nv(i, j) || ne[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), a1 = luz(p, ne[i]), a2 = luz(q, ne[i]);
        const A = [p[0], p[1], 0, n1[0], n1[1], 0, a1, c, 0], B = [q[0], q[1], 0, n2[0], n2[1], 0, a2, c + l, 0], A2 = A.slice(), B2 = B.slice(); A2[2] = B2[2] = 1; v.push(A, B2, B, A, A2, B2);
        const pi = dentro(i), pj = dentro(j), s = .7071, bi = [pi[0], pi[1], 0, n1[0] * s, n1[1] * s, s, 1, c, 1], bj = [pj[0], pj[1], 0, n2[0] * s, n2[1] * s, s, 1, c + l, 1], b1 = [p[0], p[1], 0, n1[0] * s, n1[1] * s, s, 1, c, 1], b2 = [q[0], q[1], 0, n2[0] * s, n2[1] * s, s, 1, c + l, 1]; v.push(b1, b2, bj, b1, bj, bi);
        c += l; }
      R.miolo = R.map(function (_, i) { return dentro(i); }); });
    const topo = function (p) { return [p[0], p[1], 0, 0, 0, 1, 1, 0, 1]; };
    if (perfil.dentro) { const F = aneis[0].miolo, D = aneis[1].miolo, N = F.length; for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = topo(F[i]), b = topo(F[j]), c = topo(D[N - 1 - i]), d = topo(D[N - 1 - j]); v.push(a, b, d, a, d, c); } }
    else triangular(aneis[0].miolo).forEach(function (i) { v.push(topo(aneis[0].miolo[i])); });
    return new Float32Array(v.flat());
  }

  /* ---------- sombreadores ---------- */
  const VS = `#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 k;
  uniform mat4 PV, SV; uniform float esp; uniform vec4 pos; uniform vec4 giro; uniform float comp;
  out vec3 P, N, L; out vec3 K; out vec4 S; out float Z;
  vec3 g(vec3 a){ a=vec3(a.x*giro.x-a.y*giro.y,a.x*giro.y+a.y*giro.x,a.z); return vec3(a.x*giro.z+a.z*giro.w,a.y,-a.x*giro.w+a.z*giro.z); }
  void main(){ L=vec3(p.xy,-p.z*comp); P=g(L)+pos.xyz; N=g(n); K=k; Z=p.z*comp; S=SV*vec4(P,1.); gl_Position=PV*vec4(P.x,P.y*esp,P.z,1.); }`;
  const FS_S = `#version 300 es
  precision highp float; void main(){}`;
  const FS = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  in vec3 P, N, L; in vec3 K; in vec4 S; in float Z; out vec4 cor;
  uniform vec3 olho, sol, ceu, ceuAlto; uniform sampler2DShadow mapa; uniform float esp, tipo, sem, comp, brilho, tinta; uniform vec2 tela;
  float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float r(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  float sombra(vec3 n){ vec3 s=S.xyz/S.w*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) return 1.; float b=.0009+.0022*(1.-max(0.,dot(n,sol))),o=0.; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++) o+=texture(mapa,vec3(s.xy+vec2(x,y)*1.5/2048.,s.z-b)); return o/9.; }
  /* galpão imaginado: claraboia comprida, porta alaranjada à direita, chão escuro */
  vec3 galpao(vec3 d,float a){ float w=.08+a*.5; vec3 c=mix(vec3(.018,.03,.055),vec3(.09,.15,.25),smoothstep(-.3,.9,d.y)); 
    c+=vec3(1.5,1.75,2.1)*smoothstep(w,0.,abs(d.x+.42)-.13)*smoothstep(.05,.55,d.y)/(1.+a*2.2);
    c+=vec3(1.2,1.35,1.6)*smoothstep(w,0.,abs(d.x-.3)-.07)*smoothstep(.1,.6,d.y)/(1.+a*2.2);
    c+=vec3(5.2,1.75,.3)*smoothstep(.62+a*.4,0.,length(d-normalize(vec3(.95,.16,.1))))/(1.+a);
    c+=vec3(.75,.85,1.)*smoothstep(.75+a*.5,.1,length(d-normalize(vec3(-.35,.5,.85))));
    return mix(c,vec3(.02,.025,.035),smoothstep(.02,-.25,d.y)); }
  void main(){ vec3 V=normalize(olho-P),n=normalize(N); float corte=step(.5,K.z),ao=K.x,rug,metal=1.; vec3 b;
    vec2 u=vec2(K.y*9.+sem*31.,L.z*.16+sem*7.);
    if(tipo>1.5){ /* chão de concreto */ float m=r(P.xz*.7)*.5+r(P.xz*3.1)*.3+r(P.xz*13.)*.2; b=vec3(.040,.052,.074)*(.5+.8*m); rug=.5-.2*r(P.xz*.45); metal=0.; ao=1.; n=normalize(vec3((r(P.xz*21.)-.5)*.05,1.,(r(P.zx*21.)-.5)*.05)); vec2 j=abs(fract(P.xz/vec2(6.4,6.4)+.5)-.5)*6.4; b*=mix(.42,1.,smoothstep(.015,.05,min(j.x,j.y))); }
    else if(tipo>.5){ /* madeira do calço */ float v=r(vec2(L.z*1.6,L.x*34.+L.y*21.)+sem*9.); b=mix(vec3(.24,.13,.06),vec3(.52,.33,.17),v); rug=.85; metal=0.; ao=.8; }
    else if(corte>.5){ /* corte de serra: arcos finos e brilho */ vec2 q=L.xy-vec2(-7.,-5.+sem); float a=length(q),f=length(fwidth(q))*150.,o=sin(a*300.+r(L.xy*5.)*2.)*(1.-smoothstep(.6,2.4,f)); n=normalize(n+vec3(normalize(q),0.)*o*.035); b=mix(vec3(.50,.54,.60),vec3(.92,.94,.97),r(L.xy*2.2+sem*5.)*.75+r(vec2(a*70.,sem*9.))*.35); rug=.34+.06*o; metal=.5; if(tinta>.5) { float t=smoothstep(.36,.62,r(L.xy*3.4+sem*11.)+.42); b=mix(b,vec3(.95,.2,.005),t); metal=mix(metal,0.,t); rug=mix(rug,.5,t); } }
    else { /* laminado: carepa azulada, riscos no comprimento, ferrugem leve */ float ri=r(vec2(u.x*7.,u.y*2.5))-.5,ri2=r(vec2(u.x*26.,u.y*5.))-.5,ca=r(vec2(u.x*.55,u.y*3.4)),fe=smoothstep(.62,.95,r(vec2(u.x*.9+4.,u.y*4.+9.))*.65+r(vec2(u.x*5.,u.y*19.))*.4); vec3 t=normalize(cross(n,vec3(0,0,1)+1e-4)); n=normalize(n+t*(ri*.07+ri2*.05)); b=mix(vec3(.27,.31,.37),vec3(.62,.65,.69),ca*.75+ri*.55+.12); b=mix(b,vec3(.34,.19,.115),fe*.5); rug=.31+.2*ca+.28*fe; metal=.92-.5*fe; if(tinta>.5){ float t=smoothstep(.62,.5,Z+r(vec2(K.y*7.,sem*9.))*.16); b=mix(b,vec3(.9,.17,.004),t); metal=mix(metal,0.,t); rug=mix(rug,.45,t); }
      float boca=exp(-Z*1.5)+exp(-(comp-Z)*1.5); ao=mix(ao,1.,.38*min(1.,boca)); }
    float nv=max(.03,dot(n,V)); vec3 H=normalize(V+sol); float nl=max(0.,dot(n,sol)),nh=max(0.,dot(n,H)),vh=max(0.,dot(V,H)),a2=pow(rug,4.),D=a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.)),k=rug*rug*.5,G=1./((nv*(1.-k)+k)*(nl*(1.-k)+k)*4.);
    vec3 F0=mix(vec3(.04),b,metal),F=F0+(1.-F0)*pow(1.-vh,5.),dif=b*(1.-metal)/3.1416; float so=nl>0.?sombra(normalize(N)):0.; vec3 lz=vec3(1.,.93,.82)*4.6*brilho;
    vec3 c=(dif+F*D*G)*nl*so*lz; vec3 R=reflect(-V,n),Fa=F0+(max(vec3(1.-rug),F0)-F0)*pow(1.-nv,5.); vec3 amb=mix(vec3(.05,.065,.09),vec3(.22,.27,.35),n.y*.5+.5);
    float chao=mix(.45,1.,smoothstep(-.2,1.1,P.y)); if(tipo>1.5) chao=1.;
    c+=(galpao(R,rug)*Fa*mix(.35,1.,so*.5+.5)+amb*b*(1.-metal*.55))*ao*ao*chao*brilho;
    float d=length(P.xz-vec2(0.,-3.)); float nev=tipo>1.5?smoothstep(6.,30.,d):smoothstep(16.,46.,d); c=mix(c,ceu,nev);
    c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); c=pow(clamp(c,0.,1.),vec3(1./2.2)); vec3 fu=pow(clamp(ceu*(2.51*ceu+.03)/(ceu*(2.43*ceu+.59)+.14),0.,1.),vec3(1./2.2)); c=mix(c,fu,tipo>1.5?smoothstep(18.,34.,d):0.); if(esp<0.) c=mix(c,fu,smoothstep(0.,2.6,P.y));
    cor=vec4(c+(h(gl_FragCoord.xy)-.5)/200.,tipo>1.5?mix(1.,.66+.2*r(P.xz*1.3)-.16*pow(1.-nv,3.),1.-smoothstep(12.,24.,d)):1.); }`.replace('*giroS()', '');

  function criar(canvas, opcoes) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!(opcoes && opcoes.guardar) }); if (!gl) return null;
    function prog(vs, fs) { const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) { const s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p: p, u: u }; }
    let A, B; try { A = prog(VS, FS); B = prog(VS, FS_S); } catch (e) { console.warn(e.message); return null; }
    const malhas = {}; function subir(d) { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); [0, 1, 2].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); }); return { a: a, n: d.length / 9 }; }
    Object.keys(PERFIS).forEach(function (k) { malhas[k] = subir(malha(PERFIS[k])); });
    const q = 60; malhas.chao = subir(new Float32Array([[-q, q], [q, q], [q, -q], [-q, q], [q, -q], [-q, -q]].map(function (c) { return [c[0], 0, c[1], 0, 1, 0, 1, 0, 0]; }).flat()));
    const T = 2048, tex = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, T, T); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); }); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.drawBuffers([gl.NONE]);
    gl.enable(gl.DEPTH_TEST);
    let largo = true, barras = [], vaos = [], arrumacao = {};

    /* ---------- pátio: onde cada barra começa e onde ela descansa ---------- */
    function arrumar(L) {
      largo = L; barras = []; const col = L ? 13 : 5, passo = 1.16, y2 = 1.36 + .14, y3 = y2 + 1.04 + .14, W = col * passo; let s = 3; const al = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
      const ini = L ? { i: [-3.3, 0], u: [-1.25, 0], l: [.95, 0], q: [3.1, 0] } : { i: [-.78, 0], q: [.78, 0], u: [-.86, 1.5], l: [.76, 1.5] };
      const xc = function (c) { return (c - (col - 1) / 2) * passo; }, meio = Math.floor(col / 2);
      const heroi = { i: [xc(meio - 1), 0, 0], q: [xc(L ? meio - 2 : meio - 1), y2, 0], l: [xc(L ? meio + 2 : meio + 1), y2, 0], u: [0, 0, 1] };
      const nU = L ? 11 : 4, pU = L ? 1.31 : 1.33, xu = function (c) { return (c - (nU - 1) / 2) * pU; }; heroi.u = [xu(L ? 6 : 2), y3, 1];
      const por = function (k, x, y, deitado, h) { barras.push({ k: k, x: x, y: y, z: (al() - .5) * .22, d: deitado, h: h, s: al(), t: al(), tinta: !h && al() < .3 ? 1 : 0, comp: 12 + al() * .6 }); };
      for (let c = 0; c < col; c++) { if (c !== meio - 1) por('i', xc(c), 0, 0); const t = c <= (L ? 6 : 2) ? 'q' : 'l', x = xc(c); if (Math.abs(x - heroi.q[0]) > .1 && Math.abs(x - heroi.l[0]) > .1) por(t, x, y2, 0); }
      for (let c = 0; c < nU; c++) if (Math.abs(xu(c) - heroi.u[0]) > .1) por('u', xu(c), y3, 1);
      ['i', 'u', 'l', 'q'].forEach(function (k, n) { barras.push({ k: k, x: heroi[k][0], y: heroi[k][1], z: .02 * n, d: heroi[k][2], h: 1, n: L ? n : { i: 0, u: 1, l: 2, q: 3 }[k], ini: ini[k], s: .13 + n * .21, tinta: 0, comp: 12.2, t: 0 }); });
      arrumacao = { W: W, y2: y2, y3: y3, topo: y3 + .66, col: col };
    }

    const FOV = 26 * Math.PI / 180;
    /* Enquadramento: a caixa (cx, cy, largura, altura) ocupa o retângulo r da tela, visto de guinada/inclinação */
    function pose(o, asp) { const r = o.r, t = Math.tan(FOV / 2), dw = o.w / (2 * t * asp * (r[2] - r[0])), dh = o.h / (2 * t * (r[3] - r[1])); return { c: o.c, d: Math.max(dw, dh), g: o.g, i: o.i, sx: r[0] + r[2] - 1, sy: 1 - r[1] - r[3] }; }
    const entre = function (a, b, t) { const m = function (k) { return mix(a[k], b[k], t); }; return { c: a.c.map(function (v, i) { return mix(v, b.c[i], t); }), d: Math.exp(mix(Math.log(a.d), Math.log(b.d), t)), g: m('g'), i: m('i'), sx: m('sx'), sy: m('sy') }; };

    function desenhar(p, tela) {
      const w = canvas.width, h = canvas.height, asp = w / h, L = asp > .95; if (!barras.length || L !== largo) arrumar(L);
      const a = arrumacao, V = tela;
      // onde a pilha está e quanto cada barra já cresceu
      const cresce = [.07, .19, .31, .43], junta = trecho(p, .58, .8), lista = [];
      barras.forEach(function (b) { let x, y, z, comp, rz = 0; if (b.h) { const c = suave(trecho(p, cresce[b.n], cresce[b.n] + .13)), at = [.0, .3, .16, .2][b.n], v = suave(trecho(junta, at, at + .45)), alt = PERFIS[b.k].alt / 2; comp = .03 + (b.comp - .03) * c; const y0 = b.ini[1] + alt, arco = Math.sin(v * Math.PI) * (b.y > b.ini[1] ? 1.7 : .12); rz = b.d ? -Math.PI / 2 * v : 0; x = mix(b.ini[0], b.x, v); y = mix(y0, b.y + (b.d ? .33 : alt), v) + arco; z = b.z * v; }
        else { const nv = b.y > 2 ? .5 : b.y > 1 ? .28 : 0, v = 1 - Math.pow(1 - trecho(junta, nv + b.t * .18, nv + b.t * .18 + .34), 3); if (v <= 0) return; comp = b.comp; x = b.x; y = b.y + (b.d ? .33 : PERFIS[b.k].alt / 2); z = b.z - (1 - v) * 34; rz = b.d ? -Math.PI / 2 : 0; }
        lista.push({ k: b.k, p: [x, y, z], g: [Math.cos(rz), Math.sin(rz), 1, 0], c: comp, s: b.s, tinta: b.tinta, tipo: 0 }); });
      // calços de madeira
      const calco = function (y, z, larg, v) { if (v > 0) lista.push({ k: 'c', p: [-larg / 2, y - .07, z - (1 - v) * 30], g: [1, 0, 0, 1].map(function (q, i) { return i === 2 ? 0 : i === 3 ? -1 : q; }), c: larg, s: (y * 3.1 + z * .37) % 1, tinta: 0, tipo: 1 }); };
      if (!L) { const f = 1 - trecho(junta, 0, .02); [-.5, -4, -8].forEach(function (z) { if (trecho(p, .07, .2) * 12 > -z || z > -1) calco(1.5, z, 2.7, 1); }); }
      const vc = 1 - Math.pow(1 - trecho(junta, .1, .4), 3), vd = 1 - Math.pow(1 - trecho(junta, .35, .65), 3);
      [-.9, -5.6, -10.6].forEach(function (z) { if (L || junta > .1) calco(a.y2, z, a.W, vc); calco(a.y3, z, a.W, vd); });

      // câmera
      const P = function (o) { return pose(o, asp); }, eixo = L ? [0, .62, 0] : [0, 1.4, 0];
      const k0 = P({ c: eixo, w: L ? 8.1 : 3.3, h: L ? 1.5 : 2.9, g: 0, i: .05, r: V.abre });
      const alvo = function (k) { const b = barras.find(function (x) { return x.h && x.k === k; }); return [b.ini[0], b.ini[1] + .6, -1.6]; };
      const lado = function (k, g, i) { return P({ c: alvo(k), w: L ? 5.4 : 3.9, h: L ? 3.2 : 3.2, g: g, i: i, r: V.meio }); };
      const k1 = lado('i', .62, .3), k2 = lado('u', .7, .26), k3 = lado('l', .78, .34), k4 = lado('q', .66, .3), k5 = P({ c: [0, 1.6, -2.5], w: a.W * 1.05, h: 4, g: .42, i: .34, r: [0, .3, 1, .95] }), k6 = P({ c: [0, a.topo / 2, 0], w: a.W * (L ? .97 : .985), h: a.topo, g: 0, i: .1, r: V.fim });
      const passos = [[0, k0], [.06, k0], [.17, k1], [.22, k1], [.29, k2], [.34, k2], [.41, k3], [.46, k3], [.53, k4], [.58, k4], [.7, k5], [.88, k6], [1, k6]]; let c = k6; for (let i = 0; i < passos.length - 1; i++) if (p <= passos[i + 1][0]) { c = entre(passos[i][1], passos[i + 1][1], suave(trecho(p, passos[i][0], passos[i + 1][0]))); break; }
      const O = [c.c[0] + c.d * Math.sin(c.g) * Math.cos(c.i), c.c[1] + c.d * Math.sin(c.i), c.c[2] + c.d * Math.cos(c.g) * Math.cos(c.i)], f = 1 / Math.tan(FOV / 2), n = Math.max(.5, c.d - 16), F = c.d + 60;
      const PV = mult(new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, -c.sx, -c.sy, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0]), olhar(O, c.c));
      const sol = [-.46, .74, .49], sl = Math.hypot(sol[0], sol[1], sol[2]), sd = sol.map(function (v) { return v / sl; }), sc = [mix(c.c[0], 0, junta), 1, -4.5], R = 9.5, SV = mult(new Float32Array([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / 22, 0, 0, 0, 0, 1]), olhar([sc[0] + sd[0] * 14, sc[1] + sd[1] * 14, sc[2] + sd[2] * 14], sc)); 

      function passar(G) { const u = G.u; gl.useProgram(G.p); gl.uniformMatrix4fv(u.SV, false, SV); lista.forEach(function (b) { const m = malhas[b.k]; gl.uniform4f(u.pos, b.p[0], b.p[1], b.p[2], 0); gl.uniform4f(u.giro, b.g[0], b.g[1], b.g[2], b.g[3]); gl.uniform1f(u.comp, b.c); if (u.tipo) { gl.uniform1f(u.tipo, b.tipo); gl.uniform1f(u.sem, b.s); gl.uniform1f(u.tinta, b.tinta); } gl.bindVertexArray(m.a); gl.drawArrays(gl.TRIANGLES, 0, m.n); }); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, T, T); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(B.p); gl.uniformMatrix4fv(B.u.PV, false, SV); gl.uniform1f(B.u.esp, 1); passar(B);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); const ce = [.006, .0165, .044], cs = ce.map(function (x) { return Math.pow(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 1 / 2.2); }); gl.clearColor(cs[0], cs[1], cs[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(A.p); gl.uniformMatrix4fv(A.u.PV, false, PV); gl.uniform3fv(A.u.olho, O); gl.uniform3fv(A.u.sol, sd); gl.uniform3fv(A.u.ceu, ce); gl.uniform1f(A.u.brilho, 1); gl.uniform1i(A.u.mapa, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1f(A.u.esp, -1); passar(A); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1f(A.u.esp, 1); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE); gl.uniform1f(A.u.tipo, 2); gl.uniform4f(A.u.pos, 0, 0, 0, 0); gl.uniform4f(A.u.giro, 1, 0, 1, 0); gl.uniform1f(A.u.comp, -1); gl.bindVertexArray(malhas.chao.a); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disable(gl.BLEND); passar(A);
      // altura, na tela (0 a 1), da borda da frente do topo da pilha: é onde o nome se apoia
      const y = [PV[4] * a.topo + PV[12], PV[5] * a.topo + PV[13], 0, PV[7] * a.topo + PV[15]]; return { topo: .5 - y[1] / y[3] / 2 };
    }
    return { desenhar: desenhar, perdeu: function () { return gl.isContextLost(); } };
  }
  window.Patio = { criar: criar };
})();
