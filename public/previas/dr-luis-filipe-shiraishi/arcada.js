// Arcada em 3D feita pela AS Pixel: malhas próprias, luz de estúdio e sombra calculadas no navegador.
(() => {
  const VS = `#version 300 es
precision highp float; layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float o;
uniform mat4 V, L; uniform vec3 T; uniform float M; out vec3 w, m; out vec4 s; out float a; out vec3 q;
void main(){ vec3 b=vec3(p.x*M,p.y,p.z); q=b; w=vec3(b.x+T.x,b.z+T.z,b.y+T.y); m=vec3(n.x*M,n.z,n.y); a=o; s=L*vec4(w,1.); gl_Position=V*vec4(w,1.); }`;
  const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec3 w, m, q; in vec4 s; in float a; out vec4 cor;
uniform vec3 olho, luz, fundo, gengivaCor, furo; uniform float tipo, alfa, tom, corte, scan, digital, brilho; uniform sampler2DShadow sm; uniform float px; uniform vec2 centro;
float sombra(vec3 n){ vec3 c=s.xyz/s.w*.5+.5; if(c.x<0.||c.y<0.||c.x>1.||c.y>1.) return 1.; float z=c.z-.0016, r=0.; float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)*6.283;
  for(int i=0;i<10;i++){ float f=float(i); float d=sqrt((f+.5)/10.)*px; float t=f*2.4+g; r+=texture(sm,vec3(c.xy+vec2(cos(t),sin(t))*d,z)); } return r/10.; }
float caixa(vec3 d,vec3 c,vec3 u,vec3 v,vec2 h,float b){ float k=dot(d,c); if(k<=0.) return 0.; vec3 p=d/k-c; vec2 e=abs(vec2(dot(p,u),dot(p,v)))-h; return (1.-smoothstep(-b,b,e.x))*(1.-smoothstep(-b,b,e.y)); }
vec3 estudio(vec3 d,float b){ vec3 c=mix(fundo*.55,mix(fundo,vec3(1),.55),smoothstep(-.5,.9,d.y));
  vec3 A=normalize(vec3(-.62,.62,.55)); c+=vec3(5.,4.85,4.6)*caixa(d,A,normalize(cross(vec3(0,1,0),A)),normalize(cross(A,cross(vec3(0,1,0),A))),vec2(.34,.5),b);
  vec3 B=normalize(vec3(.85,.35,.2)); c+=vec3(1.5,1.65,1.8)*caixa(d,B,normalize(cross(vec3(0,1,0),B)),vec3(0,1,0),vec2(.16,.8),b);
  return c; }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  vec3 n=normalize(m), v=normalize(olho-w); bool tras=!gl_FrontFacing; if(tras) n=-n;
  if(tipo>3.5){ float k=sombra(vec3(0,1,0)); float d=length((w.xz-vec2(0.,14.))/vec2(1.,1.05)); float amb=smoothstep(66.,22.,d); float f=1.-smoothstep(60.,120.,d); cor=vec4(0,0,0,clamp((1.-k)*.34*f+amb*.26,0.,1.)*alfa); return; }
  if(corte>-90. && q.z<corte) discard; // só o que fica acima da linha da prótese
  if(tipo>.5&&tipo<1.5&&furo.z>0.&&length(q.xy-furo.xy)<furo.z&&q.z>-9.) discard;
  float nl=dot(n,luz), sh=nl>0.?mix(0.,sombra(n),smoothstep(0.,.22,nl)):0.; float ao=tras?.8:a; if(tipo<.5) ao=mix(max(a,.62),a,smoothstep(-.5,2.2,q.z)); if(tras){ nl=.55; sh=1.; } float nv=max(dot(n,v),0.); vec3 r=reflect(-v,n);
  vec3 alb, c; float F0=.045, bor=.09, env=1.;
  if(tipo<.5){ float h=q.z; vec3 claro=vec3(.98,.965,.93), natural=vec3(.95,.875,.72), escuro=vec3(.86,.70,.44); alb=tom<.5?mix(claro,natural,tom*2.):mix(natural,escuro,tom*2.-1.); alb*=mix(vec3(.93,.80,.64),vec3(1.),smoothstep(-1.,5.,h)); alb=mix(alb,alb*vec3(.96,.985,1.02),smoothstep(5.5,9.5,h)); }
  else if(tipo<1.5){ alb=gengivaCor; F0=.04; bor=.16; env=.85; if(tras) alb*=vec3(.72,.55,.55); }
  else if(tipo<2.5){ alb=vec3(.60,.62,.66); }
  else alb=vec3(.86,.68,.42);
  if(tipo<1.5){ // esmalte e gengiva deixam a luz entrar um pouco
    vec3 pass=tipo<.5?vec3(.34,.27,.2):vec3(.42,.16,.14); vec3 wrap=clamp((nl+pass)/(1.+pass),0.,1.); vec3 dif=wrap*mix(pass*.55,vec3(1),sh);
    vec3 amb=mix(fundo*.62+.16,vec3(1.),n.y*.5+.5)*mix(vec3(ao*ao),vec3(1),(tipo<.5?vec3(.24,.17,.11):vec3(.26,.10,.10))*(1.-ao*.4));
    c=alb*(dif*vec3(1.08,1.03,.97)*1.02+amb*.62);
    float fr=F0+(1.-F0)*pow(1.-nv,5.)*.75; c+=estudio(r,bor)*fr*env*brilho*mix(.25,1.,ao)*mix(.45,1.,max(sh,step(nl,0.)*.6)); c+=pow(1.-nv,3.)*.10*alb*ao;
  } else { vec3 e=estudio(r,.2)*.62+estudio(normalize(r+n*.5),.5)*.35; c=e*alb*mix(.35,1.,ao); c+=alb*max(nl,0.)*sh*.35; }
  c=aces(c*(tipo<.5?1.12:1.04)); 
  // leitura da câmera: o que já passou pela luz ganha forma, o resto é contorno
  if(digital>0.){ float ang=atan(w.x,w.z-6.); float d=ang-scan; float lido=1.-smoothstep(-.02,.02,d); float e=1.6; vec2 g=abs(fract(vec2(q.z*.9,ang*21.))-.5); vec2 fw=fwidth(vec2(q.z*.9,ang*21.)); float li=max(1.-smoothstep(fw.x*.6,fw.x*1.6,.5-g.x>0.?abs(fract(q.z*.9)-.5):1.),1.-smoothstep(fw.y*.6,fw.y*1.6,abs(fract(ang*21.)-.5)));
    vec3 fio=mix(fundo*1.15,vec3(.55,.95,.9),li*(.35+.5*(1.-nv))); vec3 k=mix(fio,c,lido); k+=vec3(.55,1.,.95)*exp(-abs(d)*26.)*.9; c=mix(c,k,digital); }
  float al=alfa<.995&&tipo>.5&&tipo<1.5?mix(alfa,1.,smoothstep(12.,25.,distance(q.xy,centro))):alfa; cor=vec4(c,1.)*al; }`;
  const VZ = `#version 300 es
precision highp float; layout(location=0) in vec3 p; uniform mat4 L; uniform vec3 T; uniform float M,corte; out float h; void main(){ h=p.z-corte; gl_Position=L*vec4(p.x*M+T.x,p.z+T.z,p.y+T.y,1.); }`, FZ = `#version 300 es
precision mediump float; in float h; void main(){ if(h<0.) discard; }`;
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; };
  const nor = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, cru = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const olhar = (e, c) => { const z = nor(e.map((v, i) => v - c[i])), x = nor(cru([0, 1, 0], z)), y = cru(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
  const linear = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);

  async function criar(tela, url, { nitidez = 1.75, sombra = 1536 } = {}) {
    const gl = tela.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl || !window.DecompressionStream) return null;
    const rs = await fetch(url); if (!rs.ok) return null;
    const buf = await new Response(rs.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const jl = new DataView(buf).getUint32(0, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, jl))), base = 4 + jl;
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
    const P = prog(VS, FS), Z = prog(VZ, FZ), ma = {};
    for (const [nome, m] of Object.entries(cab.m)) {
      const q = m.q, dp = new Int16Array(buf, base + m.p, q * 3), dn = new Int8Array(buf, base + m.n, q * 3), da = new Uint8Array(buf, base + m.a, q), dx = new Int16Array(buf, base + m.x, m.i);
      const o = new ArrayBuffer(q * 16), f = new Float32Array(o), b = new Int8Array(o), ub = new Uint8Array(o);
      for (let c = 0; c < 3; c++) { let l = 0; for (let i = 0; i < q; i++) { l += dp[c * q + i]; f[i * 4 + c] = l / 200; b[i * 16 + 12 + c] = dn[c * q + i]; } } for (let i = 0; i < q; i++) ub[i * 16 + 15] = da[i];
      const ix = new Uint16Array(m.i); let l = 0; for (let i = 0; i < m.i; i++) { l += dx[i]; ix[i] = l; }
      const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, o, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 16, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.UNSIGNED_BYTE, true, 16, 15);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); ma[nome] = { va, n: m.i };
    }
    { const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-130, -120, 0, 130, -120, 0, -130, 150, 0, 130, 150, 0]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.vertexAttrib3f(1, 0, 0, 1); gl.vertexAttrib1f(2, 1); ma.chao = { va, n: 4 }; }
    let ts = sombra; const tx = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, ts, ts); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tx, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    const luz = nor([-0.55, 0.95, 0.42]), R = 74; const vl = olhar(luz.map((v, i) => v * 120 + [0, 0, 14][i]), [0, 0, 14]), ol = new Float32Array([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / 130, 0, 0, 0, -120 / 130, 1]); const Lm = mul(ol, vl);
    let fator = 1, W = 0, H = 0; const DENTES = cab.t;
    const est = { olho: [0, 0, 0] };
    // e: { yaw, pitch, dist, foco:[x,y,z], caixa:{x,y,w,h}, fundo, pecas:[{m,T,M,tipo,alfa,corte,furo}], tom, digital, scan, chao }
    function desenhar(e) {
      const d = Math.min(devicePixelRatio || 1, nitidez) * fator, w = Math.round(tela.clientWidth * d), h = Math.round(tela.clientHeight * d); if (!w || !h) return; if (w !== W || h !== H) { tela.width = W = w; tela.height = H = h; }
      const cy = Math.cos(e.pitch), dir = [Math.sin(e.yaw) * cy, Math.sin(e.pitch), Math.cos(e.yaw) * cy], olho = e.foco.map((v, i) => v + dir[i] * e.dist);
      const c = e.caixa, f = 1 / Math.tan(0.19), A = w / h, esc = Math.min(c.w * A, c.h); const n = 20, fr = 700; // a caixa do texto livre decide lugar e tamanho
      const pr = new Float32Array([f * esc / A, 0, 0, 0, 0, f * esc, 0, 0, -((c.x + c.w / 2) * 2 - 1), (c.y + c.h / 2) * 2 - 1, -(fr + n) / (fr - n), -1, 0, 0, -2 * fr * n / (fr - n), 0]); const Vm = mul(pr, olhar(olho, e.foco));
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, ts, ts); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(Z.p); gl.uniformMatrix4fv(Z.u.L, false, Lm); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3); gl.disable(gl.CULL_FACE);
      for (const p of e.pecas) { if (p.alfa < 0.9) continue; const m = ma[p.m]; gl.uniform3fv(Z.u.T, p.T || [0, 0, 0]); gl.uniform1f(Z.u.M, p.M || 1); gl.uniform1f(Z.u.corte, p.corte ?? -99); gl.bindVertexArray(m.va); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(P.p); const u = P.u;
      gl.uniformMatrix4fv(u.V, false, Vm); gl.uniformMatrix4fv(u.L, false, Lm); gl.uniform3fv(u.olho, olho); gl.uniform3fv(u.luz, luz); gl.uniform3fv(u.fundo, e.fundo); gl.uniform3fv(u.gengivaCor, e.gengiva); gl.uniform1f(u.tom, e.tom); gl.uniform1f(u.digital, e.digital || 0); gl.uniform1f(u.scan, e.scan ?? 9); gl.uniform1f(u.px, 0.0075); gl.uniform1i(u.sm, 0); gl.uniform1f(u.brilho, e.brilho ?? 1); gl.uniform2f(u.centro, DENTES[5][0], DENTES[5][1]);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const pinta = (p, modo) => { const m = ma[p.m]; gl.uniform3fv(u.T, p.T || [0, 0, 0]); gl.uniform1f(u.M, p.M || 1); gl.uniform1f(u.tipo, p.tipo); gl.uniform1f(u.alfa, modo === 'fundo' ? 1 : p.alfa ?? 1); gl.uniform1f(u.corte, p.corte ?? -99); gl.uniform3fv(u.furo, p.furo || [0, 0, 0]); gl.frontFace(p.M === -1 ? gl.CCW : gl.CW); gl.bindVertexArray(m.va); if (p.m === 'chao') gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); else gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); };
      gl.depthMask(false); gl.disable(gl.CULL_FACE); pinta({ m: 'chao', tipo: 4, alfa: e.chao ?? 1, T: [0, 0, -13.05] }); gl.depthMask(true); gl.enable(gl.CULL_FACE);
      const trans = e.pecas.filter((p) => (p.alfa ?? 1) < 0.995), op = e.pecas.filter((p) => (p.alfa ?? 1) >= 0.995);
      gl.cullFace(gl.BACK); for (const p of op) { if (p.corte > -90 || p.furo) { gl.disable(gl.CULL_FACE); pinta(p); gl.enable(gl.CULL_FACE); } else pinta(p); }
      for (const p of trans) { if (p.oco) { gl.cullFace(gl.FRONT); pinta(p, 'fundo'); gl.cullFace(gl.BACK); } }
      for (const p of trans) { gl.colorMask(false, false, false, false); pinta(p); gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL); pinta(p); gl.depthFunc(gl.LESS); }
    }
    return { desenhar, dentes: DENTES, linear, reduzir: () => { fator = Math.max(0.6, fator * 0.8); }, get fator() { return fator; }, gl };
  }
  // Lista de peças de cada momento da explicação
  function pecas(t, s) {
    const p = [], g = t[5], sobe = s.sobe || 0, corte = s.corta ? -3.2 : -99, v = s.vidro || 0;
    for (const M of [1, -1]) for (let i = 0; i < 7; i++) if (M < 0 || i !== 5) p.push({ m: 'd' + i, M, tipo: 0, alfa: 1, T: [0, 0, sobe] });
    p.push({ m: 'geng', M: -1, tipo: 1, alfa: 1, T: [0, 0, sobe], corte });
    p.push({ m: s.inteiro ? 'geng' : 'falta', M: 1, tipo: 1, T: [0, 0, sobe], corte, alfa: 1 - v * 0.64, oco: v > 0, furo: s.furo ? [g[0], g[1], s.furo] : null });
    if (s.corta) { for (const M of [1, -1]) { p.push({ m: 'rebordo', M, tipo: 1, alfa: 1 }); for (const i of [2, 5]) p.push({ m: 'pilar', tipo: 2, alfa: 1, T: [t[i][0] * M, t[i][1], -2.6] }); } }
    if (s.implante != null) p.push({ m: 'implante', tipo: 2, alfa: 1, T: [g[0], g[1], s.implante - 0.3] });
    if (s.pilar != null) p.push({ m: 'pilar', tipo: 3, alfa: 1, T: [g[0], g[1], s.pilar - 0.3] });
    if (s.coroa != null) p.push({ m: s.inteiro ? 'd5' : 'coroa', tipo: 0, alfa: 1, T: [0, 0, s.coroa + sobe] });
    return p;
  }
  window.Arcada = { criar, linear, pecas };
})();
