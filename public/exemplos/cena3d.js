// Peças em 3D com luz e sombra para os exemplos da AS Pixel. WebGL 2 puro, sem biblioteca.
// Medidas em centímetros. Cada peça: { malha, cor, tipo, m } com tipo 0 liso, 1 madeira, 2 metal, 3 cerâmica, 4 luz.
export const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cruz: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  uni: (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); },
};
export const M = {
  id: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
  mul: (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  em: (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]),
  esc: (x, y = x, z = x) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]),
  gx: (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); },
  gy: (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); },
  gz: (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
  tudo: (...l) => l.reduce((a, b) => M.mul(a, b)),
};
export const linear = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);

/* ---------- Malhas ---------- */
export function bloco(w, h, d, b = 0.3) {
  const p = [], n = [], q = [w / 2, h / 2, d / 2]; b = Math.min(b, ...q.map((v) => v * 0.9)); const S = 3;
  // Cada face é uma grade; os cantos são arredondados empurrando os pontos para a esfera do canto
  const ponto = (e, s, u, v) => { const r = [0, 0, 0]; r[e] = s * q[e]; r[(e + 1) % 3] = u; r[(e + 2) % 3] = v; const c = r.map((x, i) => Math.max(-q[i] + b, Math.min(q[i] - b, x))), t = V.uni(V.sub(r, c)); return [c.map((x, i) => x + t[i] * b), t]; };
  const passos = (m) => { const l = []; for (let i = 0; i <= S; i++) l.push(-m + b * (i / S)); return [...l, ...l.map((x) => -x).reverse()]; };
  for (let e = 0; e < 3; e++) for (const s of [-1, 1]) {
    const U = passos(q[(e + 1) % 3]), W = passos(q[(e + 2) % 3]);
    for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < W.length - 1; j++) {
      const A = ponto(e, s, U[i], W[j]), B = ponto(e, s, U[i + 1], W[j]), C = ponto(e, s, U[i + 1], W[j + 1]), D = ponto(e, s, U[i], W[j + 1]);
      for (const T of s > 0 ? [[A, B, C], [A, C, D]] : [[A, C, B], [A, D, C]]) for (const k of T) { p.push(...k[0]); n.push(...k[1]); }
    }
  }
  return { p: new Float32Array(p), n: new Float32Array(n) };
}
// Torno: perfil = [[raio, altura], ...] de baixo para cima (por fora) e de volta por dentro
export function torno(perfil, S = 72, onda = null) {
  const p = [], n = [], L = perfil.length;
  const nr = perfil.map((_, i) => { const a = perfil[Math.max(0, i - 1)], b = perfil[Math.min(L - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...t) || 1; return [t[1] / l, -t[0] / l]; });
  const pt = (i, j) => { const a = (j / S) * Math.PI * 2, r = perfil[i][0] * (onda ? onda(a, perfil[i][1]) : 1); return [[Math.cos(a) * r, perfil[i][1], Math.sin(a) * r], [Math.cos(a) * nr[i][0], nr[i][1], Math.sin(a) * nr[i][0]]]; };
  for (let i = 0; i < L - 1; i++) for (let j = 0; j < S; j++) for (const k of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) { const [a, b] = pt(...k); p.push(...a); n.push(...b); }
  return { p: new Float32Array(p), n: new Float32Array(n) };
}
// Tubo por uma linha de pontos (alça, argola)
export function tubo(pts, raio, S = 14) {
  const p = [], n = [], r = typeof raio === 'function' ? raio : () => raio; let ref = [0.3, 0.1, 1];
  const aneis = pts.map((c, i) => { const t = V.uni(V.sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])); const u = V.uni(V.cruz(t, ref)), v = V.cruz(u, t); ref = v; return Array.from({ length: S + 1 }, (_, j) => { const a = (j / S) * Math.PI * 2, d = [0, 1, 2].map((k) => u[k] * Math.cos(a) + v[k] * Math.sin(a)), R = r(i / (pts.length - 1)); return [c.map((x, k) => x + d[k] * R), d]; }); });
  for (let i = 0; i < aneis.length - 1; i++) for (let j = 0; j < S; j++) for (const [a, b] of [[i, j], [i + 1, j + 1], [i, j + 1], [i, j], [i + 1, j], [i + 1, j + 1]]) { p.push(...aneis[a][b][0]); n.push(...aneis[a][b][1]); }
  return { p: new Float32Array(p), n: new Float32Array(n) };
}
// Recorte: contorno no plano (sentido anti-horário) com espessura e quina chanfrada
export function recorte(pts, esp, ch = 0.12) {
  const p = [], n = [], L = pts.length, area = (l) => l.reduce((s, a, i) => { const b = l[(i + 1) % l.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  if (area(pts) < 0) pts = [...pts].reverse();
  const nr = pts.map((_, i) => { const a = pts[(i + L - 1) % L], b = pts[(i + 1) % L], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
  const den = pts.map((q, i) => [q[0] - nr[i][0] * ch, q[1] - nr[i][1] * ch]), z = esp / 2;
  const tri = (a, b, c, na, nb, nc) => { p.push(...a, ...b, ...c); n.push(...na, ...nb, ...nc); };
  const idx = [...Array(L).keys()], cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let voltas = 0;
  while (idx.length > 2 && voltas++ < 4000) { let achou = false; for (let i = 0; i < idx.length; i++) { const A = idx[(i + idx.length - 1) % idx.length], B = idx[i], C = idx[(i + 1) % idx.length], a = den[A], b = den[B], c = den[C]; if (cr(a, b, c) <= 1e-9) { if (Math.abs(cr(a, b, c)) < 1e-9) { idx.splice(i, 1); achou = true; break; } continue; } if (idx.some((k) => k !== A && k !== B && k !== C && cr(a, b, den[k]) > 0 && cr(b, c, den[k]) > 0 && cr(c, a, den[k]) > 0)) continue; tri([...a, z], [...b, z], [...c, z], [0, 0, 1], [0, 0, 1], [0, 0, 1]); tri([...a, -z], [...c, -z], [...b, -z], [0, 0, -1], [0, 0, -1], [0, 0, -1]); idx.splice(i, 1); achou = true; break; } if (!achou) break; }
  for (let i = 0; i < L; i++) { const j = (i + 1) % L, A = pts[i], B = pts[j], a = den[i], b = den[j], na = [...nr[i], 0], nb = [...nr[j], 0], q = (P, Q, R, S2, x) => { tri(P, Q, R, ...x[0]); tri(P, R, S2, ...x[1]); };
    q([...A, -z + ch], [...B, -z + ch], [...B, z - ch], [...A, z - ch], [[na, nb, nb], [na, nb, na]]);
    const fa = V.uni([...nr[i], 1]), fb = V.uni([...nr[j], 1]), ta = V.uni([...nr[i], -1]), tb = V.uni([...nr[j], -1]);
    q([...A, z - ch], [...B, z - ch], [...b, z], [...a, z], [[fa, fb, fb], [fa, fb, fa]]); q([...a, -z], [...b, -z], [...B, -z + ch], [...A, -z + ch], [[ta, tb, tb], [ta, tb, ta]]); }
  return { p: new Float32Array(p), n: new Float32Array(n) };
}

const VS = `#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; 
uniform mat4 uM, uVP; uniform vec2 uNdc; out vec3 vN, vW, vO, vD;
void main(){ vec3 P = aP; vec4 w = uM*vec4(P,1.); vW=w.xyz; vO=P; vN=mat3(uM)*aN; vD=aN; gl_Position=uVP*w; gl_Position.xy+=uNdc*gl_Position.w; }`;
const SOM = `uniform highp sampler2DShadow uMapa; uniform mat4 uLVP;
float som(vec3 w, float raio, int n, float v){ vec3 q=(uLVP*vec4(w,1.)).xyz*.5+.5; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.) return 1.; float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.2831,s=0.; for(int i=0;i<n;i++){ float r=sqrt((float(i)+.5)/float(n)),t=float(i)*2.39996+a; s+=texture(uMapa,vec3(q.xy+vec2(cos(t),sin(t))*r*raio,q.z-v)); } return s/float(n); }`;
const FS = `#version 300 es
precision highp float; precision highp int; in vec3 vN, vW, vO, vD; out vec4 o;
uniform vec3 uCor, uCor2, uL, uOlho, uAmb, uFio; uniform int uTipo; uniform float uVeio, uCorte, uForte, uAlfa; ${SOM}
float h(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 estudio(vec3 r){ float y=r.y; vec3 c=mix(uAmb*.55, vec3(1.), smoothstep(-.35,.9,y)); c+=vec3(1.5)*smoothstep(.55,.62,y)*smoothstep(.35,.25,abs(r.x-.25)); c+=vec3(.9)*smoothstep(.18,.1,abs(r.x+.72))*smoothstep(-.1,.2,y); return c; }
void main(){
  vec3 n=normalize(vN), v=normalize(uOlho-vW); if(!gl_FrontFacing) n=-n;
  vec3 c=uCor; float br=60., es=.22, me=0.;
  if(uTipo==1){ // madeira: anéis de crescimento cortados ao longo do fio
    vec3 e=abs(uFio), q=e.x>.5?vO.xyz:(e.y>.5?vO.yxz:vO.zxy); q+=uVeio*vec3(7.,3.1,5.7);
    float w=ns(q*vec3(.03,.10,.10))*7.+ns(q*vec3(.012,.05,.05))*9.;
    float an=length(q.yz*vec2(.35,1.)+vec2(9.,14.)+w*.55); float f=fract(an*.42); float linha=smoothstep(.0,.55,f)*smoothstep(1.,.82,f);
    float poro=smoothstep(.62,.9,ns(q*vec3(.35,7.,7.))); c=mix(uCor2,uCor,linha*.75+.25*ns(q*vec3(.06,1.6,1.6))); c*=1.-.22*poro; br=26.; es=.10;
  } else if(uTipo==2){ me=1.; br=90.; es=.5; }
  else if(uTipo==3){ // cerâmica: esmalte até uma linha que escorre, barro cru embaixo
    float a=atan(vO.z,vO.x), lim=uCorte+sin(a*3.+uVeio)*.35+sin(a*7.+uVeio*2.)*.18; float g=smoothstep(lim-.06,lim+.06,vO.y); if(uCorte<14. && dot(vO.xz,vD.xz)<.02*length(vO.xz) && vD.y>-.2 && uCorte>0.) g=1.; // por dentro é sempre esmaltada
    float t=ns(vO*vec3(3.,9.,3.)); c=mix(uCor2*(.86+.2*t), uCor*(.93+.1*ns(vO*.9))*mix(.8,1.,smoothstep(lim,lim+1.1,vO.y)), g); c*=1.-.35*g*step(.965,ns(vO*5.5)); br=mix(10.,130.,g); es=mix(.03,.55,g); }
  float nl=max(dot(n,uL),0.), s=nl>0.?som(vW+n*.35,.0042,10,.0009):0.;
  vec3 amb=mix(uAmb*.5, vec3(1.02), n.y*.5+.5);
  vec3 d=c*(vec3(1.06,1.,.92)*1.75*nl*s+amb*.72);
  vec3 r=reflect(-v,n); float fr=pow(1.-max(dot(n,v),0.),4.);
  vec3 hh=normalize(uL+v); float sp=pow(max(dot(n,hh),0.),br)*es*s*2.;
  vec3 x=mix(d*.62+sp+estudio(r)*es*(.05+.5*fr), c*estudio(r)*(.55+.45*s)*1.1+sp*c*2., me);
  if(uTipo==4){ o=vec4(pow(clamp(c*uForte,0.,1.),vec3(1./2.2))*uAlfa,uAlfa); return; }
  x=x*(1.+x*.1)/(1.+x*.32); o=vec4(pow(clamp(x,0.,1.),vec3(1./2.2))*uAlfa,uAlfa);
}`;
const CV = `#version 300 es
precision highp float; layout(location=0) in vec2 aP; uniform mat4 uVP; uniform vec2 uNdc; uniform float uTam; uniform vec3 uCen; out vec3 vW; void main(){ vW=vec3(aP.x*uTam+uCen.x,uCen.y,aP.y*uTam+uCen.z); gl_Position=uVP*vec4(vW,1.); gl_Position.xy+=uNdc*gl_Position.w; }`;
const CF = `#version 300 es
precision highp float; precision highp int; in vec3 vW; out vec4 o; uniform vec3 uTinta, uCen; uniform float uTam, uF; ${SOM}
void main(){ float s=1.-som(vW,.022,20,.0006), k=1.-som(vW,.006,8,.0006); float a=(s*.34+k*.2)*uF*smoothstep(uTam*.95,uTam*.45,length(vW.xz-uCen.xz)); o=vec4(uTinta*a,a); }`;

export function palco3d(canvas, { nitidez = 2, sombra = 2048 } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
  const pc = prog(VS, FS), pf = prog(VS, '#version 300 es\nprecision mediump float; void main(){}'), ch = prog(CV, CF);
  const malhas = new WeakMap();
  const subir = (m) => { if (malhas.has(m)) { const g = malhas.get(m); if (m.sujo) { m.sujo = false; gl.bindBuffer(gl.ARRAY_BUFFER, g.b[0]); gl.bufferData(gl.ARRAY_BUFFER, m.p, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, g.b[1]); gl.bufferData(gl.ARRAY_BUFFER, m.n, gl.DYNAMIC_DRAW); g.q = m.p.length / 3; } return g; } const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = [m.p, m.n].map((d, i) => { const x = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, x); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0); return x; }); gl.bindVertexArray(null); const g = { vao, b, q: m.p.length / 3 }; malhas.set(m, g); return g; };
  const vc = gl.createVertexArray(); gl.bindVertexArray(vc); const bc = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bc); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  const mapa = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, mapa); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, sombra, sombra, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, mapa, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const persp = (f, a, n, r) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, (2 * r * n) / (n - r), 0]); };
  const olhar = (e, c) => { const z = V.uni(V.sub(e, c)), x = V.uni(V.cruz([0, 1, 0], z)), y = V.cruz(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]); };
  let fator = 1;
  // q = { pecas, centro, raio, giro, alto, caixa:{x,y,w,h}, larg, alt, fundo, chao, sombra, luz }
  function desenhar(q) {
    const dpr = Math.min(devicePixelRatio || 1, nitidez) * fator, W = Math.round(canvas.clientWidth * dpr), H = Math.round(canvas.clientHeight * dpr); if (!W || !H) return; if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const F = q.lente ?? 0.42, asp = W / H, cx = q.caixa ?? { x: 0, y: 0, w: 1, h: 1 }, C = q.centro, R = q.raio;
    const D = Math.max(q.alt / cx.h, q.larg / (cx.w * asp)) / (2 * Math.tan(F / 2)) + R * 0.4, al = q.alto ?? 0.3, gi = q.giro ?? 0;
    const olho = [C[0] + Math.sin(gi) * Math.cos(al) * D, C[1] + Math.sin(al) * D, C[2] + Math.cos(gi) * Math.cos(al) * D];
    const VP = M.mul(persp(F, asp, D * 0.05, D * 4 + R * 4), olhar(olho, C)), ndc = [(cx.x + cx.w / 2) * 2 - 1, 1 - (cx.y + cx.h / 2) * 2];
    const L = V.uni(q.luz ?? [0.55, 1, 0.7]), lo = C.map((c, i) => c + L[i] * R * 3), LVP = M.mul(new Float32Array([1 / (R * 1.5), 0, 0, 0, 0, 1 / (R * 1.5), 0, 0, 0, 0, -2 / (R * 6), 0, 0, 0, -1.02, 1]), olhar(lo, C));
    const f = linear(q.fundo ?? '#ffffff').map((v) => Math.max(v, 0.06)); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, sombra, sombra); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(pf.p); gl.uniformMatrix4fv(pf.u.uVP, false, LVP); gl.uniform2f(pf.u.uNdc, 0, 0);
    for (const x of q.pecas) { if (x.some || x.semSombra) continue; const g = subir(x.malha); gl.bindVertexArray(g.vao); gl.uniformMatrix4fv(pf.u.uM, false, x.m); gl.drawArrays(gl.TRIANGLES, 0, g.q); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, mapa);
    gl.useProgram(pc.p); const u = pc.u; gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform2fv(u.uNdc, ndc); gl.uniformMatrix4fv(u.uLVP, false, LVP); gl.uniform1i(u.uMapa, 0); gl.uniform3fv(u.uL, L); gl.uniform3fv(u.uOlho, olho); gl.uniform3fv(u.uAmb, q.amb ?? f);
    for (const x of q.pecas) { if (x.some) continue; const g = subir(x.malha), al2 = x.alfa ?? 1; gl.bindVertexArray(g.vao); if (al2 < 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } else gl.disable(gl.BLEND); gl.uniformMatrix4fv(u.uM, false, x.m); gl.uniform3fv(u.uCor, linear(x.cor)); gl.uniform3fv(u.uCor2, linear(x.cor2 ?? x.cor)); gl.uniform1i(u.uTipo, x.tipo ?? 0); gl.uniform1f(u.uVeio, x.veio ?? 0); gl.uniform3fv(u.uFio, x.fio ?? [1, 0, 0]); gl.uniform1f(u.uCorte, x.corte ?? 0); gl.uniform1f(u.uForte, x.forte ?? 1); gl.uniform1f(u.uAlfa, al2); gl.drawArrays(gl.TRIANGLES, 0, g.q); }
    if (q.chao !== null) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.useProgram(ch.p); const c = ch.u, cen = [C[0], q.chao ?? 0, C[2]]; gl.uniformMatrix4fv(c.uVP, false, VP); gl.uniform2fv(c.uNdc, ndc); gl.uniformMatrix4fv(c.uLVP, false, LVP); gl.uniform1i(c.uMapa, 0); gl.uniform1f(c.uTam, R * 2.6); gl.uniform3fv(c.uCen, cen); gl.uniform1f(c.uF, q.sombra ?? 1); gl.uniform3fv(c.uTinta, f.map((v) => v * 0.1)); gl.bindVertexArray(vc); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); }
    gl.bindVertexArray(null); gl.disable(gl.BLEND);
  }
  return { desenhar, gl, reduzir() { fator = Math.max(0.55, fator * 0.8); } };
}

// Laço que só roda com a cena à vista e baixa a nitidez se o aparelho sofrer
export function laco(alvo, quadro, motor) {
  let ativo = false, vendo = false, antes = 0, n = 0, lentos = 0;
  const passo = (t) => { ativo = false; if (!vendo || document.hidden) return; const dt = Math.min(50, t - antes || 16); antes = t; if (++n > 20 && n < 140) { if (dt > 30) lentos++; if (n === 139 && lentos > 55) { motor?.reduzir(); n = 20; lentos = 0; } } if (quadro(t, dt) !== false) pedir(); };
  const pedir = () => { if (!ativo) { ativo = true; requestAnimationFrame(passo); } };
  new IntersectionObserver((e) => { vendo = e[e.length - 1].isIntersecting; if (vendo) pedir(); }, { rootMargin: '10% 0px' }).observe(alvo);
  document.addEventListener('visibilitychange', pedir); return pedir;
}
export const limitar = (v) => Math.min(1, Math.max(0, v)), trecho = (p, a, b) => limitar((p - a) / (b - a)), suave = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
