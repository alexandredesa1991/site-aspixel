/* Luz de inspeção sobre a foto real da oficina. A foto não se move nem muda:
   são duas exposições dela, e a luz decide qual aparece em cada ponto. */
(function () {
  'use strict';
  const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `#version 300 es
precision highp float;
uniform sampler2D f; uniform vec2 tam, foco; uniform vec4 rec; uniform float dpr, zoom;
uniform vec4 tubo; uniform float forca, frente, geral, marca, relogio; uniform vec3 emb; uniform vec4 zona; uniform float zf;
out vec4 cor;
float seg(vec2 p, vec2 a, vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
float acaso(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
/* capô, em pixels da foto original */
const vec2 C[9]=vec2[9](vec2(228.,970.),vec2(330.,905.),vec2(520.,832.),vec2(760.,758.),vec2(1085.,700.),vec2(1085.,1016.),vec2(560.,1006.),vec2(420.,1052.),vec2(350.,1000.));
float capo(vec2 p){ float d=dot(p-C[0],p-C[0]),s=1.; for(int i=0,j=8;i<9;j=i,i++){ vec2 e=C[j]-C[i],w=p-C[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); d=min(d,dot(b,b)); bvec3 c=bvec3(p.y>=C[i].y,p.y<C[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c)))s*=-1.; } return s*sqrt(d); }
float beira(float x){ return x<520. ? mix(970.,832.,pow(clamp((x-228.)/292.,0.,1.),.82)) : mix(832.,700.,pow(clamp((x-520.)/565.,0.,1.),.92)); }
/* emblema: anel e asas, em unidades do raio */
const vec2 A[8]=vec2[8](vec2(-1.436,-.309),vec2(-.319,-.128),vec2(0.,.185),vec2(.302,-.128),vec2(1.416,-.309),vec2(1.460,-.211),vec2(0.,.292),vec2(-1.453,-.218));
float asa(vec2 p){ float d=dot(p-A[0],p-A[0]),s=1.; for(int i=0,j=7;i<8;j=i,i++){ vec2 e=A[j]-A[i],w=p-A[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); d=min(d,dot(b,b)); bvec3 c=bvec3(p.y>=A[i].y,p.y<A[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c)))s*=-1.; } return s*sqrt(d); }
vec2 emblema(vec2 p){ float r=abs(length(p)-.92)-.077; if(abs(p.x)>.5) r=max(r,min(p.y+.16,.077-p.y)); return vec2(r,asa(p)); }
void main(){
  vec2 s=vec2(gl_FragCoord.x,tam.y*dpr-gl_FragCoord.y)/dpr;
  float k=max(tam.x/rec.z,tam.y/rec.w)*zoom; vec2 so=(tam-rec.zw*k)*foco; vec2 o=(s-so)/k; vec2 orig=o+rec.xy;
  vec3 c=texture(f,o/rec.zw).rgb;
  float l=dot(c,vec3(.3,.59,.11));
  vec3 noite=mix(vec3(l),c,.55)*vec3(.80,.92,1.10); noite=pow(noite,vec3(1.5))*.25*(1.-marca*.62); noite=noite/(1.+noite*1.5);
  vec3 dia=pow(c,vec3(1.06))*1.10;
  /* tubo */
  vec2 a=tubo.xy,b=tubo.zw,n=normalize(vec2(b.y-a.y,a.x-b.x)); float U=min(tam.x*.62,tam.y)/900.;
  float d=seg(s,a,b), lado=dot(s-a,n), alc=mix(120.,215.,smoothstep(500.,1300.,tam.x));
  float e=forca/(1.+pow(d/alc,2.2));
  float aberto=frente*smoothstep(40.,-150.,lado*sign(n.x));
  float E=clamp(max(e*1.12,aberto*.80)*geral,0.,1.15);
  /* emblema aceso */
  vec2 q=(s-emb.xy)/emb.z; vec2 m=emblema(q); float dm=min(m.x,m.y)*emb.z;
  E=max(E,marca*.20/(1.+pow(max(dm,0.)/(alc*.5),2.)));
  vec3 x=mix(noite,dia,E);
  /* reflexo no capô: o ponto espelhado na beira da lataria */
  vec2 bm=orig-vec2(588.,908.); bm=vec2(bm.x*.917-bm.y*.399,bm.x*.399+bm.y*.917); float ma=smoothstep(4.,-16.,capo(orig))*smoothstep(.94,1.06,length(bm/vec2(132.,40.))); float be=beira(orig.x), fu=orig.y-be;
  vec2 r=vec2(orig.x-fu*.42+18.*sin(orig.y*.021+orig.x*.004),be-fu*2.3-20.); vec2 rs=(r-rec.xy)*k+so;
  float dr=seg(rs,a,b); float faixa=exp(-pow(dr/(15.*U+5.),2.))*.95+exp(-dr/(60.*U+18.))*.34;
  vec2 mr=emblema((rs-emb.xy)/emb.z); float dmr=min(mr.x,mr.y)*emb.z;
  float brilho=ma*(forca*geral*faixa*.80+marca*(smoothstep(5.,-4.,dmr)*.55+exp(-max(dmr,0.)/34.)*.22))*mix(1.,.45,clamp(fu/260.,0.,1.));
  x+=brilho*vec3(.90,.97,1.05);
  /* zona do texto: a exposição não passa do limite */
  vec2 zz=max(abs(s-zona.xy)-zona.zw,0.); float z=zf*exp(-dot(zz,zz)/9000.); x=mix(x,x*.42/(1.+x*1.5),z);
  /* halo e vidro do tubo */
  float R=8.5*U+1.5; float ar=exp(-d/(26.*U+6.))*.40+exp(-d/(130.*U+20.))*.17;
  x+=forca*ar*vec3(.72,.88,1.08)*(1.-z*.8);
  x*=mix(.45,1.,smoothstep(0.,120.,s.y));
  x=mix(x,.72+.28*(1.-exp(-(x-.72)/.28)),step(.72,x));
  vec2 dir=normalize(b-a); float t=dot(s-a,dir),L=length(b-a),raio=abs(dot(s-a,n));
  float dentro=smoothstep(R+.8,R-.8,raio)*step(0.,t)*step(t,L);
  float perfil=sqrt(max(0.,1.-pow(raio/R,2.)));
  float ponta=max(smoothstep(46.*U,45.*U,t),smoothstep(L-46.*U,L-45.*U,t));
  float anel=.55+.45*step(.5,fract(min(t,L-t)/(7.*U)));
  float bri=pow(max(0.,1.-abs((dot(s-a,n)/R)+.35)),3.);
  vec3 metal=vec3(.05,.06,.075)+perfil*.16*anel+bri*.5;
  vec3 vidro=mix(vec3(.62,.80,1.),vec3(1.02),smoothstep(.15,.75,perfil))*(.12+.95*forca);
  x=mix(x,mix(vidro,metal,ponta),dentro*step(.02,geral));
  /* letreiro: caixa de acrílico leitoso */
  float ac=smoothstep(.8,-.8,dm); x+=marca*(exp(-max(dm,0.)/(20.*U+8.))*.30+exp(-max(dm,0.)/(100.*U+30.))*.16)*vec3(.74,.89,1.06);
  x=mix(x,mix(vec3(.80,.90,1.),vec3(1.),smoothstep(0.,-7.,dm)),ac*marca);
  x+=(acaso(s+relogio)-.5)*.018;
  cor=vec4(x,1.);
}`;
  function prog(g, fs) {
    const P = g.createProgram();
    for (const [t, src] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) { const s = g.createShader(t); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) { console.error(g.getShaderInfoLog(s)); return null; } g.attachShader(P, s); }
    g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return null;
    g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(P, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    const u = {}; return { u: function (n) { return n in u ? u[n] : (u[n] = g.getUniformLocation(P, n)); } };
  }
  window.criarLuz = function (tela, foto, img, guarda) {
    const g = tela.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: !!guarda }); if (!g) return null;
    const p = prog(g, FS); if (!p) return null;
    const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t);
    try { g.texImage2D(g.TEXTURE_2D, 0, g.RGB8, g.RGB, g.UNSIGNED_BYTE, img); } catch (e) { return null; }
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    let W = 0, H = 0, D = 1;
    return {
      medir: function (w, h, d) { W = w; H = h; D = d; tela.width = Math.round(w * d); tela.height = Math.round(h * d); g.viewport(0, 0, tela.width, tela.height); },
      desenhar: function (e) {
        const u = p.u; g.uniform2f(u('tam'), W, H); g.uniform2f(u('foco'), e.foco[0], e.foco[1]); g.uniform4f(u('rec'), foto.x, foto.y, foto.w, foto.h); g.uniform1f(u('dpr'), D); g.uniform1f(u('zoom'), e.zoom || 1);
        g.uniform4f(u('tubo'), e.tubo[0], e.tubo[1], e.tubo[2], e.tubo[3]); g.uniform1f(u('forca'), e.forca); g.uniform1f(u('frente'), e.frente); g.uniform1f(u('geral'), e.geral); g.uniform1f(u('marca'), e.marca); g.uniform1f(u('relogio'), 0);
        g.uniform3f(u('emb'), e.emb[0], e.emb[1], e.emb[2]); g.uniform4f(u('zona'), e.zona[0], e.zona[1], e.zona[2], e.zona[3]); g.uniform1f(u('zf'), e.zona[4]);
        g.drawArrays(g.TRIANGLES, 0, 3);
      }
    };
  };
  window.criarPrograma = prog;
})();
