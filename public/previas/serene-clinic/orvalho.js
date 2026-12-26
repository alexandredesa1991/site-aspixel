/* Orvalho: gotas de água desenhadas em WebGL2. Cada gota soma "altura" e "inclinação" num mapa;
   onde o mapa passa do limite há água, e a inclinação diz para onde a luz desvia.
   PONTOS = x, y e raio de cada gota da palavra SERENE, em milésimos de meia largura (gerado uma vez, a partir da Jost 500). */
(function () {
  'use strict';
  const PONTOS = [258,-110,34,237,-141,26,205,-163,31,170,-179,30,128,-178,31,92,-170,28,64,-143,27,48,-111,31,47,-77,33,71,-44,34,104,-25,34,139,-8,27,173,4,34,210,18,29,241,39,26,261,72,26,264,108,28,252,141,28,222,169,26,186,180,32,148,182,33,108,178,26,76,164,34,47,144,34,29,111,29,404,-188,32,404,-147,26,404,-113,29,403,-73,29,404,-37,28,402,-1,26,401,38,34,401,72,34,403,111,28,403,150,30,402,184,34,440,-184,27,478,-184,31,515,-188,29,550,-184,28,588,-184,33,439,-4,32,480,-5,29,520,-4,34,564,-3,30,438,185,33,478,185,33,515,187,31,552,185,32,587,186,32,725,-184,31,726,-151,30,725,-111,30,727,-74,33,725,-37,32,727,-1,33,728,38,34,728,74,30,725,113,34,726,150,32,727,184,33,764,-186,31,801,-185,32,834,-187,30,875,-175,32,902,-153,30,916,-123,27,922,-89,27,914,-49,29,899,-19,28,871,-1,29,828,11,27,800,11,26,764,9,30,845,47,33,864,74,31,883,100,31,903,131,34,923,157,34,939,184,31,1078,-185,34,1079,-149,28,1078,-109,29,1081,-73,31,1078,-35,30,1079,-1,34,1079,36,30,1078,75,30,1078,113,33,1077,149,28,1081,187,28,1115,-184,28,1154,-186,31,1191,-185,27,1229,-187,30,1265,-187,30,1116,-3,31,1155,-5,30,1200,-2,30,1237,-2,29,1117,187,30,1156,185,29,1192,185,28,1230,184,33,1266,186,28,1405,184,30,1403,149,29,1401,112,33,1401,73,33,1404,38,26,1404,2,34,1404,-39,33,1402,-74,34,1404,-113,28,1405,-150,31,1403,-187,31,1427,-149,26,1447,-119,32,1470,-91,29,1487,-59,30,1510,-30,26,1528,-2,31,1547,32,31,1567,58,30,1586,90,30,1605,118,29,1627,147,32,1647,187,26,1647,149,28,1650,111,28,1650,72,32,1646,36,34,1649,-1,27,1650,-36,33,1647,-74,29,1647,-112,31,1648,-149,27,1650,-185,33,1788,-186,31,1786,-148,29,1784,-114,27,1784,-73,30,1787,-39,30,1788,1,29,1786,35,27,1784,74,29,1788,110,28,1785,147,28,1785,186,26,1823,-184,32,1861,-186,34,1896,-185,28,1936,-185,27,1971,-188,28,1823,-2,29,1863,-4,28,1906,-3,27,1945,-3,34,1823,188,26,1858,187,29,1896,186,34,1935,185,26,1970,188,30];

  const VS_TELA = `#version 300 es
  out vec2 v; void main(){ v = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(v*2.-1.,0.,1.); }`;

  // Amanhecer na praia. b = desfoque, t = hora (0 madrugada, 1 manhã)
  const FS_CENA = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform float t,b,asp;
  float g(float x){return exp(-x*x);}
  void main(){
    vec2 u=v; float h=.40, esc=asp<1.?1.9:1.;
    vec3 ceuT=mix(vec3(.012,.085,.115),vec3(.45,.70,.77),t), ceuM=mix(vec3(.035,.22,.26),vec3(.74,.88,.88),t), ceuB=mix(vec3(.16,.47,.48),vec3(1.,.945,.87),t);
    float y=(u.y-h)/(1.-h);
    vec3 ceu=mix(ceuB,ceuM,smoothstep(-.05,.42,y)); ceu=mix(ceu,ceuT,smoothstep(.3,1.05,y));
    float s=(h-u.y)/h; vec3 mar=mix(mix(vec3(.10,.36,.38),vec3(.70,.86,.85),t),mix(vec3(.006,.055,.075),vec3(.16,.42,.47),t),smoothstep(-.02,.75,s));
    vec2 sol=vec2(.66,h+mix(-.03,.10,t)); float ds=length((u-sol)*vec2(asp,1.));
    vec3 brilho=mix(vec3(.30,.62,.60),vec3(1.,.93,.80),t);
    ceu+=brilho*(.42*g(ds/.30)+mix(.15,.9,t)*g(ds/(.055+b*.5)));
    float faixa=g((u.x-sol.x)/(.05+s*.10+b*.4)); mar+=brilho*faixa*mix(.30,.62,t)*(b>.05?.7:.45+.55*sin(u.y*84.+sin(u.x*40.)*2.));
    vec3 c=mix(mar,ceu,smoothstep(h-.004-b*.35,h+.004+b*.35,u.y));
    float morro=h+.15*g((u.x-.15)/.10)+.085*g((u.x-.33)/.075)+.03*g((u.x-.47)/.05);
    float m=smoothstep(.004+b*.4,-.004-b*.4,u.y-morro)*step(h-.01-b,u.y)*smoothstep(h-.01-b*.5,h+.005+b*.2,u.y);
    c=mix(c,mix(vec3(.006,.07,.085),vec3(.27,.50,.53),t),m*(b>.05?.55:.95));
    for(int i=0;i<14;i++){ float f=float(i); vec2 q=vec2(fract(f*.3819+.07),h+.012+.03*fract(f*.71)+.06*step(.7,fract(f*.53))); float r=.0035+b*(.12+.10*fract(f*.37));
      float d=length((u-q)*vec2(asp,1.)*esc); vec3 k=mix(vec3(1.,.86,.62),vec3(.70,1.,.96),step(.5,fract(f*.47)));
      c+=k*(b>.05?.20*smoothstep(r,r*.72,d):.95*g(d/(r*1.5)))*(1.-t*.88); }
    o=vec4(c,1.); }`;

  const VS_GOTA = `#version 300 es
  layout(location=0) in vec4 a; layout(location=1) in vec2 e; uniform vec2 tela; uniform float esc; out float s; out float el; out float R;
  void main(){ s=e.x; el=e.y; R=a.z; gl_Position=vec4(a.x/tela.x*2.-1.,1.-a.y/tela.y*2.,0.,1.); gl_PointSize=a.z<.25?0.:max(2.,a.z*3.4*esc); }`;
  const FS_GOTA = `#version 300 es
  precision highp float; in float s; in float el; in float R; out vec4 o;
  void main(){ vec2 q=(gl_PointCoord*2.-1.)*1.7; q.y=-q.y;
    float an=atan(q.y,q.x), wob=1.+.045*sin(an*2.+s*6.3)+.035*sin(an*3.+s*17.)+.02*sin(an*5.+s*31.);
    q.x*=1.+el*.45; q.y*=1.-el*.28; q.x*=1.+el*.35*smoothstep(-.2,1.4,q.y);
    float d=length(q)/wob; float w=max(0.,1.-d*d/2.72); w=w*w*w; if(w<=0.) discard;
    float chato=mix(1.,smoothstep(.0,1.,d),smoothstep(16.,60.,R)*.75);
    o=vec4(q*chato*w,w,w*fract(s*7.7)); }`;

  const FS_VIDRO = `#version 300 es
  precision highp float; in vec2 v; out vec4 o;
  uniform sampler2D campo,mic,nit,fosco; uniform vec2 res; uniform float t,px;
  float rnd(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  const float T=.253;
  vec3 agua(vec2 n,float B,vec2 u,float viva){
    float l=min(length(n),1.); vec2 r=vec2(.5)+(u-.5)*.22-n*vec2(.50,.47)*(.55+.55*l*l);
    vec3 c=texture(nit,r).rgb;
    c=mix(c,c*c*1.25,.35);
    float borda=smoothstep(T,T*2.3,B);
    c*=mix(mix(.30,.22,t),1.,borda*.75+.25*smoothstep(1.05,.35,l)); c=mix(c,c*c*vec3(.86,1.02,1.05)*1.12,t*.62);
    c+=vec3(.75,.95,.92)*.34*smoothstep(.45,1.,dot(n,vec2(.42,-.9)))*borda;       // luz que atravessa e sai por baixo
    float jan=smoothstep(.20,.11,length((n-vec2(-.40,.50))*vec2(1.,1.25)));          // reflexo da claridade
    float mini=smoothstep(.10,.03,length(n-vec2(-.13,.66)));
    c+=vec3(1.)*(jan*.92+mini*.35)*viva;
    c+=vec3(1.,.96,.9)*.55*smoothstep(.12,.02,length(n-vec2(.44,-.52)))*viva;
    return c; }
  void main(){
    vec2 u=v; vec4 F=texture(campo,u); vec4 M=texture(mic,u);
    float g=rnd(gl_FragCoord.xy)-.5;
    vec3 base=texture(fosco,u).rgb;
    vec3 veu=mix(vec3(.36,.60,.61),vec3(.93,.975,.97),t);
    float n1=sin(u.x*7.+sin(u.y*5.)*1.7)*.5+sin(u.y*9.-u.x*4.)*.5;
    float nevoa=mix(.20,.46,t)+.035*n1; 
    float limpo=smoothstep(.0,T*.6,F.b);                                             // o vidro fica limpo em volta da gota
    vec3 c=mix(base,veu,nevoa*(1.-.45*limpo));
    c+=g*.020*(1.-limpo*.6);
    // gotinhas de condensação
    float mB=M.b*(1.-smoothstep(.0,T*.35,F.b)); float ma=smoothstep(T*.75,T*1.35,mB);
    if(ma>0.){ vec2 n=M.rg/max(M.b,1e-4); vec3 k=mix(c*.70,agua(n,mB*1.6,u,.55),.62); c=mix(c,k,ma*mix(.85,.6,t)); }
    // sombra e luz que a gota joga no vidro
    float sB=texture(campo,u+vec2(-3.2,5.2)*px/res).b, sB2=texture(campo,u+vec2(-6.,10.)*px/res).b;
    float so=smoothstep(T*.45,T*1.5,sB)*.34+smoothstep(T*.2,T*1.6,sB2)*.16; c*=1.-so*mix(1.,.72,t);
    float w=fwidth(F.b)*.9+1e-4; float a=smoothstep(T-w,T+w,F.b);
    if(a>0.){ vec2 n=F.rg/max(F.b,1e-4); c=mix(c,agua(n,F.b,u,1.),a); }
    float vin=length((u-.5)*vec2(1.,.8)); c*=1.-mix(.55,.10,t)*smoothstep(.35,.95,vin);
    c+=g/255.*2.; o=vec4(c,1.); }`;

  window.criarOrvalho = function (canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return null;

    function prog(vs, fs) {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) {
        const s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      });
      gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p: p, u: u };
    }
    let P;
    try { P = { cena: prog(VS_TELA, FS_CENA), gota: prog(VS_GOTA, FS_GOTA), vidro: prog(VS_TELA, FS_VIDRO) }; } catch (e) { return null; }

    function alvo(w, h, flut) {
      const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texImage2D(gl.TEXTURE_2D, 0, flut ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, flut ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k[0], k[1]); });
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0);
      return { x: x, f: f, w: w, h: h, ok: gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE };
    }
    const nit = alvo(512, 512), fosco = alvo(160, 160); let campo, mic;
    const vao = gl.createVertexArray(), vazio = gl.createVertexArray(), buf = gl.createBuffer(), MAX = 6000, dados = new Float32Array(MAX * 6);
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, dados.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);

    let W = 1, H = 1, esc = 1, hora = -1, sem = 11;
    const rnd = function () { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
    const mexer = function (a, b, k) { return a + (b - a) * k; }, lim = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, sua = function (x) { x = lim(x); return x * x * (3 - 2 * x); };
    let palavra = [], solta = [], toque = [];

    function poe(i, x, y, r, s, e) { const k = i * 6; dados[k] = x; dados[k + 1] = y; dados[k + 2] = r; dados[k + 3] = 0; dados[k + 4] = s; dados[k + 5] = e; }
    function pinta(destino, n) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, destino.f); gl.viewport(0, 0, destino.w, destino.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(P.gota.p); gl.uniform2f(P.gota.u.tela, W, H); gl.uniform1f(P.gota.u.esc, destino.w / W);
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dados, 0, n * 6); gl.drawArrays(gl.POINTS, 0, n); gl.disable(gl.BLEND);
    }

    // livre(x, y) diz quanto espaço há para gota grande ali (0 a 1): o texto da abertura fica limpo
    function medir(w, h, livre, marca) {
      W = w; H = h; const largo = w >= 820; const teto = largo ? 2.6e6 : 1.5e6;
      esc = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(teto / (w * h))); esc = Math.max(1, esc);
      canvas.width = Math.round(w * esc); canvas.height = Math.round(h * esc);
      [campo, mic].forEach(function (a) { if (a) { gl.deleteTexture(a.x); gl.deleteFramebuffer(a.f); } });
      campo = alvo(Math.round(w * esc * 0.62), Math.round(h * esc * 0.62), true); mic = alvo(canvas.width, canvas.height, true);
      if (!campo.ok || !mic.ok) return false;
      sem = 11; const G = largo ? 1 : 0.62;

      // condensação: milhares de gotinhas paradas, desenhadas uma vez só
      const total = Math.min(MAX, Math.round(w * h / (largo ? 260 : 95)));
      const calma = marca.calma; let n = 0;
      for (let i = 0; i < total; i++) { const x = rnd() * w, y = rnd() * h, k = rnd(); if (calma && k > 0.16 && ((x > calma.a && x < calma.b && y > calma.c && y < calma.d) || y < 74)) continue; poe(n++, x, y, (0.9 + 3.6 * Math.pow(rnd(), 3.2)) * (largo ? 1 : 0.8), rnd(), 0); }
      pinta(mic, n);

      // gotas da palavra: posição solta e posição final
      const alvos = []; for (let i = 0; i < PONTOS.length; i += 3) alvos.push([marca.x + PONTOS[i] / 2000 * marca.w, marca.y + PONTOS[i + 1] / 2000 * marca.w, PONTOS[i + 2] / 2000 * marca.w]);
      const sorteia = function (r) { for (let k = 0; k < 40; k++) { const x = rnd() * w, y = -0.04 * h + rnd() * h * 1.02; if (rnd() < livre(x, y, r)) return [x, y]; } return [rnd() * w, rnd() * h * 0.3]; };
      const soltas = [];
      for (let i = 0; i < alvos.length; i++) { const u = rnd(), r = (i < 16 ? 26 + 30 * u : i < 60 ? 12 + 13 * u : 2.6 + 8 * u * u) * G; let p = sorteia(r); for (let k = 0; k < 24 && soltas.some(function (q) { return Math.hypot(q[0] - p[0], q[1] - p[1]) < (q[2] + r) * 1.12; }); k++) p = sorteia(r); soltas.push([p[0], p[1], r]); }
      soltas.sort(function (a, b) { return a[0] - b[0]; }); alvos.sort(function (a, b) { return a[0] - b[0]; });
      palavra = alvos.map(function (a, i) { const s = soltas[i]; return { x0: s[0], y0: s[1], r0: s[2], x1: a[0], y1: a[1], r1: a[2] * 1.02, s: rnd(), d: rnd(), n: rnd() }; });
      solta = []; const m = largo ? 260 : 80;
      for (let i = 0; i < m; i++) { const r = (i < 10 ? 14 + 16 * rnd() : 2.4 + 7 * Math.pow(rnd(), 2)) * G; const p = sorteia(r); const perto = p[1] < marca.y + marca.w * 0.16 && p[1] > marca.y - marca.w * 0.16 - 64 && Math.abs(p[0] - marca.x - marca.w / 2) < marca.w * 0.54; solta.push({ x: p[0], y: p[1], r: r, s: rnd(), n: rnd(), fica: perto ? 0 : rnd() }); }
      hora = -1; return true;
    }

    // p = rolagem da cena (0 a 1); nasce = orvalho se formando ao abrir (0 a 1); agora = tempo, para as gotas do toque
    function desenhar(p, nasce, agora) {
      let n = 0, vivo = false;
      for (const g of palavra) {
        const c = lim((nasce * 1.5 - g.n * 0.5)), cr = c * (2 - c), ini = 0.07 + g.d * 0.16 + (g.x1 / W) * 0.10, t = lim((p - ini) / 0.40), k = sua(t), ky = k * k * (1.6 - 0.6 * k);
        const an = Math.sin(t * Math.PI);
        poe(n++, mexer(g.x0, g.x1, k) + Math.sin(t * 7 + g.s * 9) * 9 * an, mexer(g.y0, g.y1, mexer(ky, k, 0.35)), mexer(g.r0, g.r1, sua(t * 1.15)) * cr, g.s, an * 0.55 * Math.min(1, Math.abs(g.y1 - g.y0) / 260));
      }
      for (const g of solta) {
        const c = lim((nasce * 1.5 - g.n * 0.5)), seca = sua((p - 0.12 - g.n * 0.2) / 0.5);
        poe(n++, g.x, g.y + seca * 36 * g.n, g.r * c * (2 - c) * (1 - seca * (g.fica > 0.72 ? 0.35 : 1)), g.s, seca * 0.2);
      }
      for (const g of toque) { const a = lim((agora - g.t) / 620), e = 1 - Math.pow(1 - a, 3) * Math.cos(a * 9); if (a < 1) vivo = true; poe(n++, g.x, g.y, g.r * Math.max(0, e), g.s, 0); }
      vidro(n, sua((p - 0.24) / 0.60)); return vivo;
    }
    // lista fixa de gotas [x, y, r, semente]: usada nas imagens paradas
    function parado(lista, h) { lista.forEach(function (g, i) { poe(i, g[0], g[1], g[2], g[3], 0); }); vidro(lista.length, h); }
    function vidro(n, h) {
      pinta(campo, n);
      if (Math.abs(h - hora) > 0.002) {
        hora = h; gl.useProgram(P.cena.p); gl.bindVertexArray(vazio);
        [[nit, h * 0.62, 0.014], [fosco, h, 0.16]].forEach(function (c) { gl.bindFramebuffer(gl.FRAMEBUFFER, c[0].f); gl.viewport(0, 0, c[0].w, c[0].h); gl.uniform1f(P.cena.u.t, c[1]); gl.uniform1f(P.cena.u.b, c[2]); gl.uniform1f(P.cena.u.asp, Math.max(0.62, W / H)); gl.drawArrays(gl.TRIANGLES, 0, 3); });
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(P.vidro.p); gl.bindVertexArray(vazio);
      [campo, mic, nit, fosco].forEach(function (a, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, a.x); }); gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(P.vidro.u.campo, 0); gl.uniform1i(P.vidro.u.mic, 1); gl.uniform1i(P.vidro.u.nit, 2); gl.uniform1i(P.vidro.u.fosco, 3);
      gl.uniform2f(P.vidro.u.res, canvas.width, canvas.height); gl.uniform1f(P.vidro.u.px, esc * (W >= 820 ? 1 : 0.55)); gl.uniform1f(P.vidro.u.t, hora);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function tocar(x, y, agora) { toque.push({ x: x, y: y, r: (W >= 820 ? 20 : 15) * (0.7 + rnd() * 0.9), s: rnd(), t: agora }); if (toque.length > 60) toque.shift(); }
    return { medir: medir, desenhar: desenhar, parado: parado, tocar: tocar };
  };
})();
