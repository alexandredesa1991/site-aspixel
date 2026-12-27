/* Vidro: desenha o para-brisa riscado, a luz que acende os riscos, a politriz e o que existe do lado de fora.
   Um riscado só brilha quando está atravessado em relação à luz: por isso os riscos parecem girar em volta dela. */
(function () {
  'use strict';
  const VS = `#version 300 es
  in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}`;
  const COM = `precision highp float;uniform vec4 C;uniform vec2 E;`; // C: escala e deslocamento palco->tela ; E: tamanho do palco
  const FFORA = `#version 300 es
  ${COM}in vec2 v;out vec4 o;uniform sampler2D F,B,M,P,W,K,Z;uniform float s,ft,ex,foco,film,ang,mk;uniform vec4 L[6];uniform vec3 Lc;uniform int nL;uniform vec4 D;uniform vec4 cb[3];uniform vec3 piv;uniform vec4 lg;uniform int mode;
  float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
  float n(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec2 q=(vec2(v.x,1.-v.y)-C.zw)/C.xy;vec2 u=q/E;float T=texture(M,u).r;float pol=mode==1?T:smoothstep(0.,.012,s-T);
   float va=0.;if(mode==0){vec2 r=q-piv.xy;float a=atan(r.x,-r.y);va=smoothstep(.012,-.012,a-ang);pol=max(pol,max(va,film));}
   float hz=1.-pol;vec3 nit=texture(F,u).rgb,bor=texture(B,u).rgb;float fo=max(hz*(mode==1?.93:.80),foco);vec3 c=mix(nit,bor,fo);c*=mix(1.,.62,hz)*ex;
   // disco e máquina, do lado de fora do vidro
   float som=0.;
   if(D.z>0.){vec2 w=q-D.xy;vec2 k=vec2(cos(D.w),sin(D.w));w=vec2(w.x*k.x+w.y*k.y,-w.x*k.y+w.y*k.x)/D.z;vec2 m=(w+vec2(176.,201.))/vec2(821.,451.);
    // cabo
    float dc=1e5,tt=0.;vec2 p0=cb[0].xy;for(int i=1;i<=9;i++){float t=float(i)/9.;vec2 p1=mix(mix(cb[0].xy,cb[1].xy,t),mix(cb[1].xy,cb[2].xy,t),t);vec2 e=p1-p0,g=q-p0;float z=clamp(dot(g,e)/dot(e,e),0.,1.);float d=length(g-e*z);if(d<dc){dc=d;tt=dot(normalize(vec2(-e.y,e.x)),g-e*z);}p0=p1;}
    float rc=7.2*D.z;float ac=smoothstep(rc+.9,rc-.9,dc);if(q.y<cb[0].y-4.||q.x<cb[0].x-3.)ac=0.;float sh=.030+.13*exp(-pow((tt/rc-.35)/.28,2.));c=mix(c,vec3(sh,sh*1.06,sh*1.2)*1.2,ac);
    float ds=length(w*vec2(1.,1.03))/155.;c*=1.-.45*smoothstep(1.35,.95,ds);
    if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){vec4 x=texture(P,m);float lz=.50+.20*pol+.55*L[0].z*exp(-length(q-L[0].xy)/300.);c=c*(1.-x.a)+x.rgb*lz*mix(vec3(1.),vec3(1.12,.98,.80),L[0].z*.6*exp(-length(q-L[0].xy)/420.));som=x.a;}
    // pasta espremida na borda do disco
    float an=atan(w.y,w.x);float bo=exp(-pow((ds-1.035-.03*n(vec2(an*9.,2.)))/.030,2.))*smoothstep(.25,.7,n(vec2(an*16.,4.))+.25);c=mix(c,vec3(.62,.67,.72),bo*.8);}
   // película de pasta que fica depois da passada
   if(mode==0){float dt=s-T;float st=texture(Z,u).r;
    float fi=smoothstep(.0,.010,dt)*(.70*exp(-max(dt,0.)/.045)+.02+.62*ft);fi*=st*1.25*(1.-va)*(1.-film);if(T>1.5)fi=0.;
    vec3 luz=vec3(.34,.39,.46)+bor*1.3;c=mix(c,min(luz,vec3(.86)),clamp(fi,0.,.88)*(1.-som*.0));}
   // clarão: o risco espalha a luz e apaga o que está atrás
   float gs=.55+.45*n(q*.9)*n(q*.27+3.);
   for(int i=0;i<nL;i++){vec2 r=q-L[i].xy;float d=length(r),R=L[i].w,I=L[i].z;float w1=1./(1.+pow(d/(R*.55),2.));float gl=w1*w1*1.0*mix(.30,1.,hz)+hz*(.30/(1.+pow(d/(R*2.2),2.)));
    vec3 lc=mix(vec3(1.,.985,.95),Lc,smoothstep(.0,R*1.3,d));float nuc=smoothstep(R*.34,R*.16,d)*1.4;
    // poeira que acende perto da luz
    float pz=step(.9965,h(floor(q*.62)))*hz*2.2*exp(-d/(R*2.6));
    c+=I*(gl*lc*(.82+.18*gs*hz)+nuc*vec3(1.,.97,.90)+pz*lc)*(1.-som*.82);}
   // marca deixada pela palheta
   if(mode==0&&mk>0.){vec2 m=(q-lg.xy)/lg.zw;if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){float a=texture(K,m).r;c=mix(c,vec3(.97,.985,1.),a*va*mk);}}
   if(mode==0&&ang>-1.62&&ang<1.62){vec2 r=q-piv.xy;float ca=sin(ang),sa=-cos(ang);vec2 w=vec2(r.x*ca+r.y*sa,-r.x*sa+r.y*ca)/piv.z;vec2 m=vec2((w.x+.045)/1.045,.5+(w.y)/.1045);
    float rs=exp(-pow((w.y+.020)/.010,2.))*step(.2,w.x)*step(w.x,.98);c=mix(c,vec3(.80,.86,.92),rs*.45*(.6+.4*n(vec2(w.x*60.,1.))));
    if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){vec4 x=texture(W,m);c=c*(1.-x.a)+x.rgb;}}
   c+=(h(gl_FragCoord.xy)-.5)/170.;o=vec4(c,1.);}`;
  const FDENTRO = `#version 300 es
  ${COM}in vec2 v;out vec4 o;uniform sampler2D I,Y;uniform float ky,cl;void main(){vec2 q=(vec2(v.x,1.-v.y)-C.zw)/C.xy;vec2 u=q/E;vec4 x=texture(I,u);vec3 k=texture(Y,u).rgb;o=vec4(x.rgb*cl+k*ky*x.a,x.a);}`;
  const VRISCO = `#version 300 es
  ${COM}in vec2 a;in vec4 p;in vec4 r;uniform vec4 L[6];uniform int nL;uniform vec3 Lc;uniform sampler2D M,I;uniform float s,px,ang,film,gan;uniform vec3 piv;uniform vec4 D;uniform int mode,temI;out vec3 cor;out float x,y;
  // p: x,y,ângulo,comprimento ; r: largura, força, sorteio, tipo (1 = arco do limpador)
  void main(){vec2 u=p.xy/E;float T=textureLod(M,u,0.).r;float pol=mode==1?T:smoothstep(0.,.012,s-T);if(mode==0){vec2 w=p.xy-piv.xy;pol=max(pol,max(film,step(atan(w.x,-w.y),ang)));}
   int k=int(r.z*float(nL)*.9999);vec4 l=L[k];vec2 d=p.xy-l.xy;float R=length(d)+1.;d/=R;float th=p.z;
   if(r.w<.5){float tg=atan(d.x,-d.y);float dl=mod(tg-th+.19635,.3927)-.19635;th=tg-dl;}
   vec2 t=vec2(cos(th),sin(th));float al=abs(dot(t,d));float I0=exp(-pow(al/(r.w>.5?.17:.105),2.));
   float q=l.w;float f=1./(1.+pow(R/(q*2.3),2.6))+.012;I0=(I0*f*1.75+.010+.06*f)*r.y*l.z*(1.-pol)*gan;
   if(temI==1)I0*=1.-textureLod(I,u,0.).a;
   if(D.z>0.){vec2 w=(p.xy-D.xy)/D.z;I0*=mix(.12,1.,smoothstep(.95,1.1,length(w)/155.));}
   float wd=max(r.x,1.15/px);vec2 nn=vec2(-t.y,t.x);float mei=a.x*p.w*.5,cv=r.w>.5?0.:mei*mei/(R+30.)*.42;vec2 g=p.xy+t*mei+nn*a.y*wd*1.6-d*cv;x=a.y*1.6;y=r.w>.5?0.:a.x;
   float hu=fract(r.z*37.+R*.011);vec3 ir=.55+.45*cos(6.28318*(hu+vec3(0.,.33,.67)));cor=mix(mix(vec3(1.),Lc,.55),ir*1.25,.26)*I0*min(1.,r.x*px/1.15);
   vec2 z=g*C.xy+C.zw;gl_Position=vec4(z.x*2.-1.,1.-z.y*2.,0,1);if(I0<.012)gl_Position=vec4(2,2,0,1);}`;
  const FRISCO = `#version 300 es
  precision highp float;in vec3 cor;in float x,y;out vec4 o;void main(){float g=exp(-x*x*2.6)*(1.-y*y*y*y);o=vec4(cor*g,0.);}`;

  function criar(canvas, cfg) {
    const g = canvas.getContext('webgl2', {alpha: false, antialias: false, powerPreference: 'high-performance'});
    if (!g) return null;
    const prog = (vs, fs) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const u = {}; return {p, u: n => n in u ? u[n] : (u[n] = g.getUniformLocation(p, n))}; };
    const PF = prog(VS, FFORA), PD = prog(VS, FDENTRO), PR = prog(VRISCO, FRISCO), [W, H] = cfg.palco, tx = {};
    const textura = (nome, un, dado, mip, w, h) => { const t = tx[nome] || (tx[nome] = {t: g.createTexture(), un}); g.activeTexture(g.TEXTURE0 + un); g.bindTexture(g.TEXTURE_2D, t.t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      if (dado instanceof Float32Array) g.texImage2D(g.TEXTURE_2D, 0, g.R16F, w, h, 0, g.RED, g.FLOAT, dado); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, dado);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); if (mip) g.generateMipmap(g.TEXTURE_2D); };
    const im = cfg.img; const vazio = document.createElement('canvas'); vazio.width = vazio.height = 1;
    textura('F', 0, im.fora);
    // versão sem foco: reduz em etapas e amplia suave
    let c = im.fora, w = im.fora.naturalWidth, h = im.fora.naturalHeight; while (w > 130) { const e = document.createElement('canvas'); e.width = w = Math.round(w / 2); e.height = h = Math.round(h / 2); const x = e.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); c = e; }
    const b2 = document.createElement('canvas'); b2.width = w * 4; b2.height = h * 4; const xb = b2.getContext('2d'); xb.imageSmoothingQuality = 'high'; xb.globalAlpha = 1; xb.drawImage(c, 0, 0, b2.width, b2.height); for (let i = 1; i <= 8; i++) { xb.globalAlpha = 1 / (i + 1); const an = i * .785; xb.drawImage(c, Math.cos(an) * 5, Math.sin(an) * 5, b2.width, b2.height); }
    textura('B', 1, b2); textura('P', 3, im.politriz || vazio, true); textura('W', 4, im.palheta || vazio, true); textura('K', 5, im.marca || vazio, true); textura('I', 6, im.dentro || vazio); textura('Y', 7, im.chave || vazio);
    if (cfg.mapa) textura('M', 2, cfg.mapa.d, false, cfg.mapa.w, cfg.mapa.h); else textura('M', 2, cfg.mascara);

    // rastro da pasta: voltas do disco, uma por cima da outra
    if (cfg.mapa) {
      const e = document.createElement('canvas'), k = 900 / Math.max(W, H); e.width = Math.round(W * k); e.height = Math.round(H * k); const x = e.getContext('2d'); let q = 99; const rn = () => (q = (q * 16807) % 2147483647) / 2147483647; x.fillStyle = '#000'; x.fillRect(0, 0, e.width, e.height); x.scale(k, k); x.strokeStyle = '#fff'; x.lineCap = 'round';
      for (const [y0, dir] of cfg.fileiras) for (let j = 0; j < 210; j++) { const r = 22 + rn() * 112, f = rn() * 6.28, xs = -200 + rn() * (W + 200), voltas = .25 + rn() * rn() * 2.6, fino = rn() < .3; x.globalAlpha = fino ? .06 + rn() * .16 : .03 + rn() * .075; x.lineWidth = fino ? .8 + rn() * 1.6 : 5 + rn() * 17; x.beginPath(); for (let a = 0; a < voltas * 6.28; a += .14) { const X = xs + a * 13 * dir + r * Math.cos(a + f), Y = y0 + r * .92 * Math.sin(a + f); a ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); }
      textura('Z', 8, e);
    }
    // riscos
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, R = [];
    const [x0, y0, x1, y1] = cfg.vidro;
    for (let i = 0; i < cfg.riscos; i++) { const l = rnd(); R.push(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), rnd() * 3.1416, 9 + 92 * l * l * l + 14 * rnd(), .5 + rnd() * .8, .25 + Math.pow(rnd(), 3) * 1.6, rnd(), 0); }
    for (const [px, py, r0, r1, n] of cfg.arcos || []) for (let i = 0; i < n; i++) { const r = r0 + (r1 - r0) * rnd(), f = .15 + Math.pow(rnd(), 2) * 1.1, a0 = rnd() * 2.4, a1 = a0 + .3 + rnd() * 1.6; let k = rnd(); for (let a = a0; a < a1; a += 15 / r) { if (rnd() < .06) k = rnd(); const X = px + Math.sin(a - 1.3) * r, Y = py - Math.cos(a - 1.3) * r; if (X < x0 || X > x1 || Y < y0 || Y > y1) continue; R.push(X, Y, a - 1.3, 15.6, .7 + rnd() * .5, f * (.4 + k), rnd(), 1); } }
    const N = R.length / 8, tri = g.createBuffer(), inst = g.createBuffer(), va1 = g.createVertexArray(), va2 = g.createVertexArray();
    g.bindBuffer(g.ARRAY_BUFFER, tri); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1, ...[-1, -.5, 0, .5, 1].flatMap(x => [x, -1, x, 1])]), g.STATIC_DRAW); g.bindBuffer(g.ARRAY_BUFFER, inst); g.bufferData(g.ARRAY_BUFFER, new Float32Array(R), g.STATIC_DRAW);
    g.bindVertexArray(va1); g.bindBuffer(g.ARRAY_BUFFER, tri); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.bindVertexArray(va2); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindBuffer(g.ARRAY_BUFFER, inst); ['p', 'r'].forEach((n, i) => { const l = g.getAttribLocation(PR.p, n); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 4, g.FLOAT, false, 32, i * 16); g.vertexAttribDivisor(l, 1); });
    g.disable(g.DEPTH_TEST);

    let dpr = Math.min(devicePixelRatio || 1, cfg.dpr || 1.75), larg = 0, alt = 0, cam = [1, 1, 0, 0], esc = 1, novo = true;
    const api = {
      medir() { larg = canvas.clientWidth; alt = canvas.clientHeight; const k = Math.max(larg / W, alt / H); esc = k; const ax = cfg.ax == null ? .5 : cfg.ax, ay = cfg.ay == null ? .5 : cfg.ay; const w = W * k, h = H * k; cam = [w / larg / W * W, h / alt, (larg - w) * ax / larg, (alt - h) * ay / alt]; cam = [k / larg, k / alt, cam[2], cam[3]]; novo = true; },
      paraPalco(x, y) { return [(x / larg - cam[2]) / cam[0], (y / alt - cam[3]) / cam[1]]; },
      paraTela(x, y) { return [(x * cam[0] + cam[2]) * larg, (y * cam[1] + cam[3]) * alt]; },
      get escala() { return esc; },
      mascara(cv) { textura('M', 2, cv); },
      menos() { if (dpr > 1) { dpr = Math.max(1, dpr * .75); novo = true; return true; } return false; },
      desenhar(e) {
        if (novo) { const w = Math.round(larg * dpr), h = Math.round(alt * dpr); if (!w || !h) return; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } novo = false; }
        g.viewport(0, 0, canvas.width, canvas.height); for (const n in tx) { g.activeTexture(g.TEXTURE0 + tx[n].un); g.bindTexture(g.TEXTURE_2D, tx[n].t); }
        const L = new Float32Array(24); e.luzes.forEach((l, i) => L.set(l, i * 4)); const nL = e.luzes.length, cor = cfg.cor || [1, .66, .30], piv = cfg.piv || [0, 0, 1], D = e.disco || [0, 0, 0, 0];
        const com = P => { g.useProgram(P.p); g.uniform4f(P.u('C'), ...cam); g.uniform2f(P.u('E'), W, H); };
        com(PF); [['F', 0], ['B', 1], ['M', 2], ['P', 3], ['W', 4], ['K', 5], ['Z', 8]].forEach(([n, i]) => g.uniform1i(PF.u(n), i));
        g.uniform1f(PF.u('s'), e.s || 0); g.uniform1f(PF.u('ft'), e.fim || 0); g.uniform1f(PF.u('ex'), e.ex == null ? 1 : e.ex); g.uniform1f(PF.u('foco'), e.foco || 0); g.uniform1f(PF.u('film'), e.limpo || 0); g.uniform1f(PF.u('ang'), e.ang == null ? -9 : e.ang); g.uniform1f(PF.u('mk'), e.marca || 0);
        g.uniform4fv(PF.u('L'), L); g.uniform1i(PF.u('nL'), nL); g.uniform3f(PF.u('Lc'), ...cor); g.uniform4f(PF.u('D'), ...D); g.uniform3f(PF.u('piv'), ...piv); g.uniform4f(PF.u('lg'), ...(cfg.lugarMarca || [0, 0, 1, 1])); g.uniform1i(PF.u('mode'), cfg.mapa ? 0 : 1);
        if (D[2]) { const k = [Math.cos(D[3]), Math.sin(D[3])], fx = (806 - 176) * D[2], fy = (410 - 201) * D[2], a = [D[0] + fx * k[0] - fy * k[1], D[1] + fx * k[1] + fy * k[0]]; g.uniform4fv(PF.u('cb'), new Float32Array([a[0], a[1], 0, 0, a[0] + 190 * D[2] + 60, a[1] + 60, 0, 0, a[0] + 330 * D[2] + (e.cabo || 0), H * 1.02, 0, 0])); }
        g.disable(g.BLEND); g.bindVertexArray(va1); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
        g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); com(PR); g.uniform4fv(PR.u('L'), L); g.uniform1i(PR.u('nL'), nL); g.uniform3f(PR.u('Lc'), ...cor); g.uniform1i(PR.u('M'), 2); g.uniform1i(PR.u('I'), 6); g.uniform1i(PR.u('temI'), im.dentro ? 1 : 0); g.uniform1f(PR.u('s'), e.s || 0); g.uniform1f(PR.u('px'), esc * dpr); g.uniform1f(PR.u('ang'), e.ang == null ? -9 : e.ang); g.uniform1f(PR.u('film'), e.limpo || 0); g.uniform1f(PR.u('gan'), cfg.ganho || 1); g.uniform3f(PR.u('piv'), ...piv); g.uniform4f(PR.u('D'), ...D); g.uniform1i(PR.u('mode'), cfg.mapa ? 0 : 1);
        g.bindVertexArray(va2); g.drawArraysInstanced(g.TRIANGLE_STRIP, 4, 10, N);
        if (im.dentro) { g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); com(PD); g.uniform1i(PD.u('I'), 6); g.uniform1i(PD.u('Y'), 7); g.uniform1f(PD.u('ky'), e.chave || 0); g.uniform1f(PD.u('cl'), e.claro == null ? 1 : e.claro); g.bindVertexArray(va1); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
      }
    };
    api.medir(); return api;
  }
  // mapa do momento em que o disco passa em cada ponto do vidro
  function mapear(pts, raio, W, H) {
    const w = 200, h = Math.round(200 * H / W), d = new Float32Array(w * h).fill(1.9); let tot = 0; const ac = [0]; for (let i = 1; i < pts.length; i++) ac.push(tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const em = t => { const q = Math.max(0, Math.min(1, t)) * tot; let i = 1; while (i < ac.length - 1 && ac[i] < q) i++; const k = (q - ac[i - 1]) / (ac[i] - ac[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; };
    const passos = Math.ceil(tot / 14), f = W / w; for (let n = 0; n <= passos; n++) { const t = n / passos, [cx, cy] = em(t), a = Math.max(0, Math.floor((cx - raio * 1.3) / f)), b = Math.min(w - 1, Math.ceil((cx + raio * 1.3) / f)), c = Math.max(0, Math.floor((cy - raio * 1.3) / f)), e = Math.min(h - 1, Math.ceil((cy + raio * 1.3) / f)); for (let y = c; y <= e; y++) for (let x = a; x <= b; x++) { const r = Math.hypot((x + .5) * f - cx, (y + .5) * f - cy) / raio; if (r > 1.3) continue; const z = Math.max(0, r - .80), v = t + z * z * 7; const i = y * w + x; if (v < d[i]) d[i] = v; } }
    return {d, w, h, em, tot};
  }
  window.Vidro = {criar, mapear};
})();
