(function () {
  'use strict';
  const $ = (id) => document.getElementById(id), ZAP = '5511982156783', raiz = document.documentElement;
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), tr = (v, a, b) => lim((v - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, suave = (t) => t * t * (3 - 2 * t);
  const zap = (t) => 'https://wa.me/' + ZAP + '?text=' + encodeURIComponent(t);

  /* ---------- Menu e topo ---------- */
  function menu() {
    const b = $('menu-bt'), m = $('menu'), topo = $('topo-site'), cena = $('festa');
    const abre = (v) => { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); m.hidden = !v; };
    b.addEventListener('click', () => abre(m.hidden));
    m.addEventListener('click', (e) => { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) { abre(false); b.focus(); } });
    const solido = () => { const r = cena.getBoundingClientRect(), f = r.bottom < innerHeight * 0.99 || (raiz.classList.contains('motion') && -r.top / Math.max(1, r.height - innerHeight) > 0.915); topo.classList.toggle('solido', f); $('barra').classList.toggle('vista', cena.getBoundingClientRect().bottom < innerHeight * 0.4); };
    addEventListener('scroll', solido, { passive: true }); addEventListener('resize', solido); solido();
  }

  /* ---------- Balões que formam o til ---------- */
  function til() {
    const t = $('til'), n = 11, cor = [0, 1, 3, 2, 4, 0, 3, 1, 2, 0, 4];
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), im = new Image(); im.src = './assets/b' + cor[i] + '.webp'; im.alt = '';
      im.style.left = (k * 100).toFixed(1) + '%'; im.style.top = (50 - Math.sin(k * Math.PI * 2) * 34).toFixed(1) + '%';
      im.style.setProperty('--d', (i * 0.045).toFixed(2) + 's'); im.style.setProperty('--x', ((i % 2 ? 1 : -1) * (20 + (i * 37) % 60)) + 'px'); im.style.setProperty('--g', ((i * 53) % 24 - 12) + 'deg'); t.appendChild(im);
    }
  }

  /* ---------- Cena: luz de verdade calculada antes, somada aqui ---------- */
  const CAM = [0, 2.6, 6], PASSO = Math.PI / 48, PESO = [0.6, 0.8, 0.6, 0.6, 0.7, 0.7, 1, 0];
  const FS = `#version 300 es
precision highp float;precision highp int;precision mediump sampler2DArray;
in vec2 q;out vec4 O;
uniform vec4 J,VS,VR,VO;uniform sampler2D sala,luz;uniform sampler2DArray gira,obj;uniform vec3 c[8];uniform vec4 G;uniform vec4 B;uniform vec3 co,cl,cr;uniform float grade,tempo,feixe;uniform vec3 f1,f2;uniform vec2 veu;
vec3 dec(vec3 s){s=pow(s,vec3(2.2));return s/max(vec3(.012),1.-s);}
float atl(int i,vec2 t){float n=grade;vec2 g=vec2(n,8./n);vec2 k=vec2(float(i%int(n)),float(i/int(n)));t=clamp(t,.004,.996);float v=texture(luz,(k+t)/g).r;return v*v;}
vec3 ac(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float cone(vec2 p,vec2 o,float a,float w){vec2 d=p-o;float s=sin(a),k=cos(a);float l=d.x*s-d.y*k;float x=(d.x*k+d.y*s)/max(l,.01);return smoothstep(w,0.,abs(x))*smoothstep(0.,.15,l)*exp(-l*1.5);}
void main(){
 vec2 p=mix(J.xy,J.zw,q);vec2 t=(p-VS.xy)/(VS.zw-VS.xy);t.y=1.-t.y;
 vec3 r=dec(texture(sala,t).rgb);float bo=0.;
 if(G.w>0.){vec2 g=(p-VR.xy)/(VR.zw-VR.xy);if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.){float m=smoothstep(0.,.03,g.x)*smoothstep(1.,.97,g.x)*smoothstep(0.,.03,g.y)*smoothstep(1.,.97,g.y)*G.w;g.y=1.-g.y;vec3 a=dec(texture(gira,vec3(g,G.x)).rgb),b=dec(texture(gira,vec3(g,G.y)).rgb);r=mix(r,mix(a,b,G.z),m);bo=m*smoothstep(-.245,-.29,p.y)*smoothstep(-.60,-.54,p.y)*smoothstep(.335,.29,abs(p.x));}}
 vec3 s=vec3(0.);for(int i=0;i<7;i++)s+=c[i]*atl(i,t);float gl=atl(7,t)*8.;s+=c[7]*gl;
 if(bo>0.){vec3 z=vec3(0.);float n=0.;for(int k=-3;k<=3;k++){vec2 o=t+vec2(float(k)*.036/(VS.z-VS.x),0.);if(abs(p.x+float(k)*.036)>.33)continue;n+=1.;for(int i=0;i<7;i++)z+=c[i]*atl(i,o);z+=c[7]*gl;}s=mix(s,z/n,bo);}
 vec3 x=r*s;
 if(B.w>0.){ // o que sobe de dentro da cuba
  vec2 a=vec2(0.,-.255);vec2 k=(p-a-vec2(0.,B.y))/B.z+a;vec2 o=(k-VO.xy)/(VO.zw-VO.xy);
  if(o.x>0.&&o.x<1.&&o.y>0.&&o.y<1.){o.y=1.-o.y;vec4 w=texture(obj,vec3(o,B.x));
   float sp=1.;{float d=(1.25-2.6)/min(p.y,-.001);float z=6.-d;float X=p.x*d;if(z>0.&&X*X+z*z>1.27)sp=0.;float d1=(1.425-2.6)/min(p.y,-.001),d2=(1.368-2.6)/min(p.y,-.001);float z1=6.-d1,z2=6.-d2;float R1=(p.x*d1)*(p.x*d1)+z1*z1,R2=(p.x*d2)*(p.x*d2)+z2*z2;if(z1>0.&&R1>1.85&&R2<1.85)sp=0.;}
   float al=w.a*sp*B.w;if(al>.004){vec3 e=dec(w.rgb);float h=smoothstep(-.16,.16,p.x);e*=co+cl*(1.-h)+cr*h;x=mix(x,e,al);}}}
 x+=f1*cone(p,vec2(-.62,.55),.62+.22*sin(tempo*.7),.14)*feixe+f2*cone(p,vec2(.60,.55),-.62+.22*sin(tempo*.9+1.),.14)*feixe;
 x*=mix(1.,smoothstep(veu.x,veu.y,p.x),.62);
 x=pow(ac(x),vec3(1./2.2));x+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;O=vec4(x,1.);
}`;
  const VB = `#version 300 es
in vec3 a;uniform vec4 J;uniform float tam;out float e;void main(){vec2 p=(a.xy-J.xy)/(J.zw-J.xy);gl_Position=vec4(p*2.-1.,0.,1.);gl_PointSize=tam;e=a.z;}`;
  const FB = `#version 300 es
precision mediump float;in float e;out vec4 O;uniform vec3 cor;void main(){float d=length(gl_PointCoord-.5)*2.;float h=exp(-d*d*9.)*.85+smoothstep(.20,.10,d)*.9;float s=pow(max(0.,1.-abs(gl_PointCoord.x-.5)*26.),2.)*smoothstep(1.,.1,d)+pow(max(0.,1.-abs(gl_PointCoord.y-.5)*26.),2.)*smoothstep(1.,.1,d);O=vec4(cor*(h+s*.28)*e*smoothstep(1.,.7,d),1.);}`;
  // cores dos refletores em cada volta: esquerda, direita, frente, fitas, painel, globo
  const CLIMA = [
    { l: [2.1, 0.25, 1.5], r: [0.25, 0.6, 2.6], k: 0.55, s: [0.3, 1.4, 1.5], p: [1.5, 0.9, 1.6], g: 0.0, n: 0.5, w: 1 },
    { l: [2.3, 0.75, 0.15], r: [1.6, 0.2, 1.9], k: 0.62, s: [0.3, 1.5, 0.8], p: [1.6, 1.3, 0.6], g: 0.0, n: 0.4, w: 1 },
    { l: [0.4, 0.8, 2.5], r: [2.1, 0.3, 1.0], k: 0.66, s: [0.4, 0.9, 1.9], p: [1.0, 1.2, 1.8], g: 0.0, n: 0.4, w: 1 },
    { l: [2.3, 0.7, 0.2], r: [2.4, 1.0, 0.2], k: 0.70, s: [1.5, 0.9, 0.3], p: [1.7, 1.3, 0.6], g: 0.0, n: 0.4, w: 1 },
    { l: [0.75, 0.08, 1.5], r: [0.08, 0.35, 1.6], k: 0.16, s: [1.6, 0.2, 1.7], p: [0.9, 0.3, 1.9], g: 1.15, n: 0.3, w: 0.35 },
    { l: [0.55, 0.16, 0.5], r: [0.6, 0.22, 0.25], k: 0.34, s: [1.0, 0.45, 0.2], p: [1.1, 0.8, 0.5], g: 0.0, n: 0.5, w: 1.25 }];

  function cena() {
    const sec = $('festa'), palco = $('palco'), cv = $('tela'), voltas = Array.from($('voltas').children), liga = $('liga'), abre = $('abre');
    const semCena = () => { raiz.classList.remove('motion'); const n = $('fundo'); if (!n.querySelector('img')) { const i = new Image(); i.alt = 'Brinquedo giratório da Zãn Festas com as luzes acesas'; i.src = './assets/' + (innerWidth < 960 ? 'p' : 'g') + '/parado.webp'; n.appendChild(i); } liga.addEventListener('click', () => $('pacote').scrollIntoView()); $('liga-t').textContent = 'Ver a festa'; };
    if (!raiz.classList.contains('motion')) return semCena();
    const g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__guarda });
    if (!g) return semCena();
    const prog = (v, f) => { const P = g.createProgram(); [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(P, o); }); g.linkProgram(P); const u = {}; const n = g.getProgramParameter(P, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = g.getActiveUniform(P, i).name.replace('[0]', ''); u[k] = g.getUniformLocation(P, k); } return g.getProgramParameter(P, g.LINK_STATUS) ? { P, u } : null; };
    const A = prog('#version 300 es\nout vec2 q;void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);q=v;gl_Position=vec4(v*2.-1.,0,1);}', FS), L = prog(VB, FB);
    if (!A || !L) return semCena();
    const vao = g.createVertexArray(), vaoL = g.createVertexArray(), buf = g.createBuffer(); g.bindVertexArray(vaoL); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, 32 * 12, g.DYNAMIC_DRAW); const la = g.getAttribLocation(L.P, 'a'); g.enableVertexAttribArray(la); g.vertexAttribPointer(la, 3, g.FLOAT, false, 0, 0);
    const pts = new Float32Array(96);
    let W = 0, H = 0, ar = 1, pasta = '', V, pronto = false, temGira = 0, temObj = 0, dpr = 1, lento = 0, sujo = true;
    const tex = (un, alvo) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + un); g.bindTexture(alvo, t); [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER].forEach((k) => g.texParameteri(alvo, k, g.LINEAR)); [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach((k) => g.texParameteri(alvo, k, g.CLAMP_TO_EDGE)); return t; };
    const pega = async (u) => createImageBitmap(await (await fetch('./assets/' + u)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    async function carrega(p) {
      pasta = p; pronto = false; temGira = temObj = 0; V = p === 'g' ? [-1.15, -0.62, 0.62, 0.22] : [-0.42, -0.78, 0.42, 0.62];
      const [s, l] = await Promise.all([pega(p + '/sala.webp'), pega(p + '/luzes.webp')]); if (pasta !== p) return;
      tex(0, g.TEXTURE_2D); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, s); tex(1, g.TEXTURE_2D); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, l);
      const vazio = (un) => { tex(un, g.TEXTURE_2D_ARRAY); g.texStorage3D(g.TEXTURE_2D_ARRAY, 1, g.RGBA8, 2, 2, 1); }; vazio(2); vazio(3);
      pronto = sujo = true; acorda(); raiz.classList.add('viva');
      const depois = async () => {
        const o = await Promise.all([1, 2, 3, 4, 5].map((i) => pega(p + '/o' + i + '.webp'))); if (pasta !== p) return;
        tex(3, g.TEXTURE_2D_ARRAY); g.texStorage3D(g.TEXTURE_2D_ARRAY, 1, g.RGBA8, o[0].width, o[0].height, 5); o.forEach((b, i) => g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, i, b.width, b.height, 1, g.RGBA, g.UNSIGNED_BYTE, b)); temObj = 1; sujo = true; acorda();
        const t0 = await pega(p + '/v00.webp'); if (pasta !== p) return; tex(2, g.TEXTURE_2D_ARRAY); g.texStorage3D(g.TEXTURE_2D_ARRAY, 1, g.RGBA8, t0.width, t0.height, 24); g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, 0, t0.width, t0.height, 1, g.RGBA, g.UNSIGNED_BYTE, t0);
        for (let i = 1; i < 24; i += 4) { const b = await Promise.all([0, 1, 2, 3].filter((k) => i + k < 24).map((k) => pega(p + '/v' + String(i + k).padStart(2, '0') + '.webp'))); if (pasta !== p) return; for (let k = 0; k < b.length; k++) { g.activeTexture(g.TEXTURE2); g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, i + k, b[k].width, b[k].height, 1, g.RGBA, g.UNSIGNED_BYTE, b[k]); if (k % 2) await new Promise(requestAnimationFrame); } }
        temGira = 1; acorda();
      };
      if (document.readyState === 'complete') depois(); else addEventListener('load', depois, { once: true });
    }
    function mede() {
      W = palco.clientWidth; H = palco.clientHeight; ar = W / H; const area = W < 961 ? 1.05e6 : 2.6e6; dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(area / (W * H))) * (lento ? 0.72 : 1);
      const p = ar < 0.95 ? 'p' : 'g'; if (p !== pasta) carrega(p).catch(semCena); sujo = true;
    }
    function janela(p) {
      let w, h, u0, v0;
      if (pasta === 'g') { h = 0.84; w = h * ar; if (w > 1.77) { w = 1.77; h = w / ar; } u0 = lim(-(ar > 1.25 ? 0.665 : 0.62) * w, -1.15, 0.62 - w); v0 = -0.62 + (0.84 - h) * 0.25; }
      else { w = lim(Math.max(0.63, 1.2 * ar), 0.63, 0.84); h = Math.min(1.4, w / ar); w = h * ar; u0 = -w / 2; v0 = lim(-0.58 - 0.17 * h, -0.78, 0.62 - h); }
      const z = suave(tr(p, 0.86, 0.965)); if (z > 0) { const w1 = Math.min(0.30, 0.17 * ar), h1 = w1 / ar, e = Math.pow(w1 / w, z), cx = u0 + w / 2, cy = v0 + h / 2, k = (1 - e) / (1 - w1 / w); const X = mix(cx, 0, k), Y = mix(cy, -0.035, k); w *= e; h *= e; u0 = X - w / 2; v0 = Y - h / 2; }
      return [u0, v0, u0 + w, v0 + h];
    }
    const est = { forca: 0, ang: -0.5, vel: 0, obj: -1, sobe: 0, alvo: -1, cl: JSON.parse(JSON.stringify(CLIMA[0])), p: 0, tempo: 0, festa: 0, texto: -2 };
    let apertou = false, rodando = false, antes = 0;
    const prog01 = () => lim((36 * 0 - sec.getBoundingClientRect().top) / Math.max(1, sec.offsetHeight - H));
    function pinta(p) {
      const lar = Math.round(W * dpr), alt = Math.round(H * dpr); if (cv.width !== lar || cv.height !== alt) { cv.width = lar; cv.height = alt; }
      const J = janela(p), f = est.forca, c = est.cl, t = est.tempo; g.viewport(0, 0, lar, alt); g.disable(g.BLEND); g.useProgram(A.P); g.bindVertexArray(vao); const u = A.u;
      g.uniform4fv(u.J, J); g.uniform4fv(u.VS, V); g.uniform4f(u.VR, -0.345, -0.60, 0.345, -0.10); g.uniform4f(u.VO, -0.24, -0.34, 0.24, 0.04); g.uniform1i(u.sala, 0); g.uniform1i(u.luz, 1); g.uniform1i(u.gira, 2); g.uniform1i(u.obj, 3); g.uniform1f(u.grade, pasta === 'g' ? 2 : 4); g.uniform1f(u.tempo, t);
      const acesas = Math.min(32, f * 1.45 * 32), fe = suave(tr(f, 0.55, 1)), pul = 0.92 + 0.08 * Math.sin(t * 5.2), pn = tr(f, 0.35, 0.5), noite = mix(1, c.n, fe);
      const tint = (r, gg, b, k) => [r * k, gg * k, b * k], C = [tint(0.42, 0.44, 1.0, 4.4 * noite), tint(...c.p, mix(0.16, 1.15, pn)), tint(1.5, 1.05, 0.62, 1.5 * acesas / 32 * c.w * pul), tint(...c.s, 1.35 * tr(f, 0.45, 0.65) * (0.9 + 0.1 * Math.sin(t * 7))), tint(...c.l, 1.25 * fe), tint(...c.r, 1.25 * fe), tint(1, 0.92, 0.95, mix(0.17, 1.15 * c.k, fe)), tint(1, 0.94, 0.86, c.g * fe * (0.82 + 0.18 * Math.sin(t * 9)))];
      const F = new Float32Array(24); C.forEach((v, i) => F.set(v, i * 3)); g.uniform3fv(u.c, F);
      const q = ((est.ang % 24) + 24) % 24, a = Math.floor(q); g.uniform4f(u.G, a, (a + 1) % 24, q - a, temGira ? tr(est.vel, 0.02, 0.25) : 0);
      const so = est.sobe, osc = est.obj === 3 ? 0.012 * Math.sin(t * 1.6) : 0, ks = 1.0 - Math.pow(1 - lim(so), 3), quique = Math.sin(lim(so) * Math.PI) * 0.03; g.uniform4f(u.B, Math.max(0, est.obj), (ks - 1) * 0.36 + quique + osc, 1.22, temObj && est.obj >= 0 && so > 0.01 ? 1 : 0);
      const tom = (v, k) => [v[0] * k, v[1] * k, v[2] * k]; g.uniform3f(u.co, 0.62 * mix(0.6, 1, tr(c.k, 0.1, 0.5)) + 0.25 * c.w, 0.58 * mix(0.6, 1, tr(c.k, 0.1, 0.5)) + 0.19 * c.w, 0.62 * mix(0.6, 1, tr(c.k, 0.1, 0.5)) + 0.12 * c.w); g.uniform3fv(u.cl, tom(c.l, 0.36)); g.uniform3fv(u.cr, tom(c.r, 0.36));
      g.uniform1f(u.feixe, fe * (1 - tr(p, 0.86, 0.9))); g.uniform3fv(u.f1, tom(c.l, 0.16)); g.uniform3fv(u.f2, tom(c.r, 0.16));
      const vz = 1 - tr(p, 0.85, 0.9); if (pasta === 'g') g.uniform2f(u.veu, mix(-9, J[0] - 0.05, vz), mix(-8, -0.30, vz)); else g.uniform2f(u.veu, -9, -8); 
      g.drawArrays(g.TRIANGLES, 0, 3);
      if (acesas > 0.01) {
        const rot = (est.ang + 0.5) * PASSO; for (let i = 0; i < 32; i++) { const ordem = (i * 1 + 24) % 32, a = (i + 0.5) * Math.PI / 16 - rot, x = Math.sin(a) * 1.265, z = Math.cos(a) * 1.265, d = 6 - z; let e = lim(acesas - ordem); if (f > 0.95) e *= 0.62 + 0.38 * Math.sin(i * Math.PI / 2 - t * 6); if (z < 0 && est.obj >= 0 && est.sobe > 0.3 && Math.abs(x) < 0.7) e *= 0.25; pts[i * 3] = x / d; pts[i * 3 + 1] = (1.258 - 2.6) / d; pts[i * 3 + 2] = e; }
        g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.useProgram(L.P); g.bindVertexArray(vaoL); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferSubData(g.ARRAY_BUFFER, 0, pts); g.uniform4fv(L.u.J, J); g.uniform1f(L.u.tam, 0.062 / (J[2] - J[0]) * lar); g.uniform3f(L.u.cor, 1.0, 0.80, 0.50); g.drawArrays(g.POINTS, 0, 32);
      }
    }
    function passo(agora) {
      const dt = lim((agora - antes) / 1000, 0.001, 0.05); if (antes && agora - antes > 34 && agora - antes < 200) { if (++lento === 40) { mede(); } } else if (lento < 40 && lento > 0) lento -= 0.5; if (lento < 40 && lento >= 1) { /* só conta quadro lento */ } antes = agora;
      const p = est.p = prog01(), r = sec.getBoundingClientRect(), vista = r.bottom > 0 && r.top < innerHeight;
      const fr = tr(p, 0.004, 0.11), af = apertou || p > 0.11 ? 1 : fr; est.forca += lim(af - est.forca, -dt * 1.6, dt * 0.8);
      const v = est.forca > 0.9 && !window.__guarda ? 1 : 0; est.vel += (v - est.vel) * (1 - Math.exp(-dt * (v ? 1.6 : 3.2))); if (!v && est.vel < 0.02) est.vel = 0;
      if (est.vel > 0) { est.tempo += dt; est.ang += est.vel * dt * 21; if (!v && est.vel < 0.25) { est.ang += (Math.round(est.ang + 0.5) - 0.5 - est.ang) * 0.1; } } else if (est.forca > 0) est.tempo += dt; if (est.vel === 0) est.ang = -0.5;
      const i = p < 0.135 || p > 0.875 ? -1 : Math.min(4, Math.floor((p - 0.135) / 0.145));
      est.alvo = est.forca > 0.7 ? i : -1; if (est.obj !== est.alvo) { est.sobe -= dt * 3.6; if (est.sobe <= 0) { est.sobe = 0; est.obj = est.alvo; } } else if (est.obj >= 0) est.sobe = Math.min(1, est.sobe + dt * 1.5);
      const alvo = CLIMA[i + 1], k = 1 - Math.exp(-dt * 4); ['l', 'r', 's', 'p'].forEach((n) => { for (let j = 0; j < 3; j++) est.cl[n][j] += (alvo[n][j] - est.cl[n][j]) * k; }); ['k', 'g', 'n', 'w'].forEach((n) => { est.cl[n] += (alvo[n] - est.cl[n]) * k; });
      const tx = p < 0.075 ? -1 : i >= 0 ? i : p > 0.875 ? 9 : -2;
      if (tx !== est.texto) { est.texto = tx; abre.classList.toggle('some', tx !== -1); voltas.forEach((l, n) => l.classList.toggle('vez', n === tx)); palco.classList.toggle('longe', tx !== -1); }
      const fim = p > 0.915; palco.classList.toggle('fim', fim); liga.setAttribute('aria-pressed', est.forca > 0.05 && af > 0.05 ? 'true' : 'false'); liga.classList.toggle('on', af > 0.2); $('liga-t').textContent = apertou || est.forca > 0.5 ? (p < 0.09 ? 'Desligar' : 'Festa ligada') : 'Ligar a festa';
      if (pronto && vista && !(fim && p > 0.985)) pinta(p);
      const quieto = est.forca === 0 && est.vel === 0 && est.sobe === 0 && !apertou && p < 0.004;
      if (vista && !document.hidden && !(quieto && !sujo)) { sujo = false; requestAnimationFrame(passo); } else { rodando = false; antes = 0; }
    }
    function acorda() { if (!rodando) { rodando = true; antes = 0; requestAnimationFrame(passo); } }
    liga.addEventListener('click', () => { apertou = !apertou; if (!apertou && est.p > 0.004) { window.scrollTo({ top: 0, behavior: 'smooth' }); } acorda(); });
    addEventListener('scroll', acorda, { passive: true }); document.addEventListener('visibilitychange', acorda); new ResizeObserver(() => { mede(); acorda(); }).observe(palco);
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); semCena(); });
    mede(); window.__cena = { est, janela, aperta: (v) => { apertou = v; acorda(); } };
  }

  /* ---------- Mesa de controle ---------- */
  function controle() {
    const itens = [['Brinquedo giratório', 'Gira, acende e leva a turma toda sentada em roda.'], ['Brinquedão', 'Túnel, rede e bolinhas para gastar energia sem sair do salão.'], ['Fliperama', 'Alavanca, botão e fila para a próxima partida.'], ['Robô', 'Ele entra no meio da festa e vira a atração do salão.'], ['Balada', 'A luz do salão baixa, o som sobe e até os adultos dançam.'], ['Retrospectiva', 'A história do aniversariante para a família toda ver.']], cx = $('botoes'), px = [[17.36, 29.72, 26.8, 25.13], [30.42, 29.72, 50, 25.13], [43.47, 29.72, 73.2, 25.13], [56.53, 29.72, 22.96, 44.81], [69.58, 29.72, 50, 44.81], [82.64, 29.72, 77.04, 44.81]], lx = [-12, -7, -2, 2, 7, 12], luz = [];
    const bt = itens.map(([t, d], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cb cb--' + i; b.setAttribute('aria-pressed', i ? 'false' : 'true'); b.innerHTML = '<span>' + t + '</span>'; const l = document.createElement('i'); l.className = 'brilho' + (i ? '' : ' on'); [b, l].forEach((n) => ['--x', '--y', '--mx', '--my'].forEach((k, m) => n.style.setProperty(k, px[i][m]))); l.style.setProperty('--r', 6.2); b.style.setProperty('--lx', lx[i]); cx.appendChild(l); luz.push(l); b.addEventListener('click', () => { bt.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); luz.forEach((x) => x.classList.toggle('on', x === l)); $('visor-t').textContent = t; $('visor-p').textContent = d; }); cx.appendChild(b); return b; });
  }

  /* ---------- Monte a festa ---------- */
  const CORES = [['azul e amarelo', '#1450D2', '#FFC21A'], ['rosa e champanhe', '#F0669F', '#EBCFAE'], ['verde e marrom', '#3C8A3F', '#A9713F'], ['vermelho e branco', '#D21824', '#F6F3EC'], ['roxo e laranja', '#6A27B8', '#F57B18'], ['lilás e verde-água', '#A78AE6', '#74D3BB']], TURNOS = [['No almoço', 'no horário do almoço', 1, 0], ['À tarde', 'à tarde', 0.62, 0.30], ['À noite', 'à noite', 0, 1]];
  function monte() {
    const cv = $('mesa3d'), g = cv.getContext('2d'), e = { cor: 0, turno: 1, idade: 5 }, W = cv.width, H = cv.height; let dados = null, atual = null, fila = 0;
    const lin = new Float32Array(256); for (let i = 0; i < 256; i++) { const s = Math.pow(i / 255, 2.2); lin[i] = s / Math.max(0.012, 1 - s); }
    const saida = new Uint8ClampedArray(4096); for (let i = 0; i < 4096; i++) { const x = i / 512, y = lim((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)); saida[i] = 255 * Math.pow(y, 1 / 2.2); }
    const hex = (h) => [1, 3, 5].map((k) => Math.pow(parseInt(h.substr(k, 2), 16) / 255, 2.2) / 0.84);
    function calcula() {
      const [, a, b] = CORES[e.cor], A = hex(a), B = hex(b), [, , kd, kn] = TURNOS[e.turno], im = g.createImageData(W, H), o = im.data, { d, n, m } = dados, quente = e.turno === 1 ? [1.12, 0.96, 0.78] : [1, 1, 1];
      for (let i = 0; i < o.length; i += 4) { const ma = m[i] / 255, mb = m[i + 1] / 255; for (let c = 0; c < 3; c++) { let x = lin[d[i + c]] * kd * quente[c] + lin[n[i + c]] * kn; if (ma + mb > 0.01) { let t = 1 - ma - mb + ma * A[c] + mb * B[c]; const br = lim((x - 1.1) / 2.2); t += (1 - t) * br * 0.75; x *= t; } o[i + c] = saida[Math.min(4095, x * 512 | 0)]; } o[i + 3] = 255; }
      const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(im, 0, 0); return c;
    }
    function numero() { // número de luz dentro do arco
      const t = String(e.idade), n = e.turno === 2; g.save(); g.font = '800 ' + (t.length > 1 ? 74 : 88) + 'px Sniglet, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const x = W / 2, y = H * 0.332;
      g.shadowColor = n ? '#ff9a2e' : 'rgba(255,170,60,.9)'; g.shadowBlur = n ? 34 : 18; g.strokeStyle = '#ffd98a'; g.lineWidth = 9; g.strokeText(t, x, y); g.shadowBlur = 8; g.strokeStyle = '#fff6df'; g.lineWidth = 4; g.strokeText(t, x, y); g.restore(); }
    function mostra() { if (!dados) return; const nova = calcula(), velha = atual, id = ++fila, t0 = performance.now(); atual = nova; const q = (t) => { if (id !== fila) return; const k = velha && raiz.classList.contains('motion') ? lim((t - t0) / 420) : 1; g.globalAlpha = 1; if (velha) g.drawImage(velha, 0, 0); g.globalAlpha = k; g.drawImage(nova, 0, 0); g.globalAlpha = 1; numero(); if (k < 1) requestAnimationFrame(q); }; requestAnimationFrame(q); }
    async function carrega() { const ler = async (u) => { const i = new Image(); i.src = './assets/' + u; await i.decode(); const c = document.createElement('canvas'); c.width = W; c.height = H; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(i, 0, 0, W, H); return k.getImageData(0, 0, W, H).data; }; const [d, n, m] = await Promise.all(['mesa-dia.webp', 'mesa-noite.webp', 'mesa-cor.webp'].map(ler)); await document.fonts.load('800 80px Sniglet').catch(() => {}); dados = { d, n, m }; mostra(); }
    function recado() {
      const pes = Number($('gente').value), dt = $('data').value, tema = $('tema').value.trim().replace(/[.\s]+$/, ''), nome = $('nome').value.trim(), dia = dt ? dt.split('-').reverse().join('/') : '';
      const t = 'Olá! Vim pelo site da Zãn Festas e quero um orçamento. Festa de ' + e.idade + (e.idade === 1 ? ' ano' : ' anos') + (pes > 0 ? ', para cerca de ' + Math.round(pes) + ' convidados' : '') + (dia ? ', em ' + dia : '') + ', ' + TURNOS[e.turno][1] + '. ' + (tema ? 'Tema: ' + tema + ', nas cores ' : 'Cores: ') + CORES[e.cor][0] + '.' + (nome ? ' Meu nome é ' + nome + '.' : '');
      $('recado').textContent = t; $('enviar').href = zap(t);
    }
    const grupo = (cx, lista, chave, fab) => { const bs = lista.map((x, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); fab(b, x); b.addEventListener('click', () => esc(i)); b.addEventListener('keydown', (ev) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (!d) return; ev.preventDefault(); const j = (i + d + lista.length) % lista.length; esc(j); bs[j].focus(); }); cx.appendChild(b); return b; }); cx.setAttribute('role', 'radiogroup'); const marca = () => bs.forEach((b, i) => { b.setAttribute('aria-checked', i === e[chave]); b.tabIndex = i === e[chave] ? 0 : -1; }); const esc = (i) => { e[chave] = i; marca(); recado(); mostra(); }; marca(); };
    grupo($('cores'), CORES, 'cor', (b, x) => { b.className = 'cor'; b.style.setProperty('--a', x[1]); b.style.setProperty('--b', x[2]); b.innerHTML = '<i aria-hidden="true"></i>' + x[0].charAt(0).toUpperCase() + x[0].slice(1); });
    grupo($('turnos'), TURNOS, 'turno', (b, x) => { b.className = 'tn'; b.textContent = x[0]; });
    const idade = (d) => { e.idade = lim(e.idade + d, 1, 15); $('idade').textContent = e.idade; $('menos').disabled = e.idade === 1; $('mais').disabled = e.idade === 15; recado(); if (atual) { fila++; g.drawImage(atual, 0, 0); numero(); } };
    $('menos').addEventListener('click', () => idade(-1)); $('mais').addEventListener('click', () => idade(1)); ['gente', 'data', 'tema', 'nome'].forEach((i) => $(i).addEventListener('input', recado)); recado();
    if ('IntersectionObserver' in window) { const o = new IntersectionObserver((x) => { if (x[0].isIntersecting) { o.disconnect(); carrega().catch(() => {}); } }, { rootMargin: '900px' }); o.observe(cv); } else carrega();
  }

  menu(); til(); controle(); monte(); cena();
})();
