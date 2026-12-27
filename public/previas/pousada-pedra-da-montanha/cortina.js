/* Cortina de linho em WebGL, sem biblioteca. Usada na abertura e na janela do pedido. */
(function () {
  'use strict';
  const RUIDO = `
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.;a*=.5;}return s;}`;

  // Malha do pano: u vai do meio da janela até a parede, v vai do teto ao chão
  const PANO_V = `
attribute vec2 a;uniform vec4 uCam,uFixa;uniform vec2 uRes;uniform float uLado,uT,uVento,uModo;uniform vec4 uGeo,uGeo2;uniform float uO[12];
varying float vU,vY,vV,vDx,vO;varying vec2 vPos,vRep;
float abre(float v){float f=clamp(v,0.,1.)*10.999;float r=0.;for(int i=0;i<12;i++){float w=max(0.,1.-abs(f-float(i)));r+=w*uO[i];}return r;}
float px(float u,float y,float ty,float o,float vv){
  float hw=uGeo.y;float s=1.-log(1.+exp((1.-(y-ty)/max(uGeo2.x-ty,1.))*8.))/8.;s=clamp(s,0.,1.);
  float fechado=u*hw-3.5*(1.-u)*min(vv*9.,1.)+(1.-u)*(1.-u)*vv*vv*vv*vv*uVento*(5.2+4.*sin(uT*.9));
  float larg=mix(uGeo2.z,uGeo2.z*1.9,clamp((y-uGeo2.x)/95.,0.,1.));
  float preso=mix(u*hw,hw+4.-larg*(1.-u),pow(s,1.75));
  float correr=hw-uGeo2.z*(1.-u);
  return mix(fechado,mix(preso,correr,uModo),o);
}
void main(){
  float u=a.x,v=a.y,ty=mix(uGeo.z,uGeo.w,u);float o=abre(v);
  float y=mix(ty,uGeo2.y,v);
  float x=px(u,y,ty,o,v),x2=px(u+.012,y,ty,o,v);
  vDx=max((x2-x)/.012,3.);
  float w=uVento*v*(1.-.6*o);
  x+=w*(1.5*sin(y*.021-uT*1.25+u*5.)+1.1*sin(y*.011-uT*.7+u*11.));
  vU=u;vV=v;vY=y;vO=o;
  vPos=vec2(uGeo.x+uLado*x,y);
  float hw=uGeo.y;vRep=vec2(uGeo.x+uLado*(u*hw-3.5*(1.-u)*min(v*9.,1.)),y);
  vRep=(vRep-uFixa.xy)*uFixa.z+uRes*.5;
  vec2 s=(vPos-uCam.xy)*uCam.z+uRes*.5;
  gl_Position=vec4(s.x/uRes.x*2.-1.,1.-s.y/uRes.y*2.,0,1);
}`;
  const PANO_F = `
precision highp float;varying float vU,vY,vV,vDx,vO;varying vec2 vPos,vRep;
uniform sampler2D uMasc,uTxt;uniform vec2 uRes;uniform vec4 uGeo;uniform float uLado,uDia,uAmb,uVela,uSome,uN,uModo,uTemTxt,uT,uEsc;uniform vec3 uTom;
${RUIDO}
void main(){
  float u=vU,y=vY,sd=uLado*1.7;
  float a1=u*7.3+sd+y*.0035,a2=u*19.+sd*2.+y*.011;
  float f=uN*u+.34*sin(a1)+.16*sin(a2)+.1*sin(y*.018+u*31.);
  float df=uN+.34*7.3*cos(a1)+.16*19.*cos(a2)+3.1*cos(y*.018+u*31.);
  float p=6.2832*f,h=sin(p)+.3*sin(2.*p+1.7+sd)+.34*sin(.5*p+y*.007);
  float dh=(cos(p)+.6*cos(2.*p+1.7+sd)+.17*cos(.5*p+y*.007))*6.2832*df;
  float A=mix(mix(1.7,4.1,smoothstep(0.,.7,vV)),1.5,vO)*(.72+.5*ns(vec2(u*9.+sd,y*.006)));
  float m=A*dh/vDx;m=m/(1.+abs(m)*.12);
  float c=1./sqrt(1.+m*m);float nx=-m*c*uLado;
  // trama do linho: fio torto, mais grosso aqui e ali
  vec2 q=vec2(u*uGeo.y,y);
  float fio=ns(vec2(q.x*2.6,q.y*.05))*.5+ns(vec2(q.x*.05+9.,q.y*2.6))*.5;
  float fino=ns(q*vec2(5.2,.7))+ns(q*vec2(.7,5.2))-1.;
  vec3 linho=vec3(.90,.83,.72)*(.86+.24*fio+.1*fino);
  float luz=mix(texture2D(uMasc,clamp((vPos+vec2(nx*7.,0.))/vec2(588.,640.),0.,1.)).b,1.,uModo);
  float barra=smoothstep(.028,.02,u)+smoothstep(.985,.992,vV)*.6;
  float grossura=(1./c-1.)*.62+barra*.55+max(0.,-h)*.14;
  float passa=exp(-grossura);
  float alto=clamp((y-uGeo.z)/330.,0.,1.);
  vec3 sol=mix(vec3(1.,.87,.68),vec3(1.,.95,.84),alto)*(.62+.52*alto);
  float mancha=.88+.24*ns(vPos*.012+vec2(uT*.05,0.));
  vec3 cor=linho*linho*sol*luz*passa*uDia*1.95*mancha;
  cor+=linho*sol*exp(-u*34.)*smoothstep(.35,1.,vV)*uDia*(1.-vO)*.42;
  float oc=.5+.5*smoothstep(-1.3,.9,h);
  cor+=linho*uTom*uAmb*(.35+.5*c+.3*nx)*oc;
  float dv=length((vPos-vec2(285.,150.))/vec2(130.,95.));
  cor+=linho*vec3(1.,.46,.15)*uVela*(.5+.5*c)*oc/(1.+dv*dv*dv);
  if(uTemTxt>.5){
    vec2 t=vRep/uRes;float k=texture2D(uTxt,t).a,k2=texture2D(uTxt,t-vec2(1.6,1.6)/uRes).a,k3=texture2D(uTxt,t+vec2(1.6,1.6)/uRes).a;
    float ponto=.5+.5*sin((vRep.x*.55+vRep.y)*1.9);
    vec3 linha=vec3(.30,.085,.035)*(.62+.42*ponto)*(.5+.75*passa*luz)*(.6+.5*oc);
    linha+=vec3(.5,.25,.14)*max(0.,k-k2)*.55;
    cor*=1.-.35*max(0.,k2-k)*(1.-k);
    cor=mix(cor,linha,k*.96);
  }
  cor=1.-exp(-cor*1.5);cor=pow(cor,vec3(.92));
  cor+=(hs(gl_FragCoord.xy)-.5)*.022;
  gl_FragColor=vec4(cor,1.)*(1.-uSome);
}`;
  const TELA_V = 'attribute vec2 a;varying vec2 t;void main(){t=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}';
  // Fundo: quarto real, depois manhã e fim de tarde, com a neblina entre um e outro
  const FUNDO_F = `
precision highp float;varying vec2 t;uniform sampler2D uQ,uMasc,uM,uP;uniform vec2 uRes;uniform vec4 uCam,uCM,uCP;uniform float uLuz,uClarao,uFora,uTarde,uNevoa,uT,uFrente,uNoite;
${RUIDO}
vec2 esp(vec2 p){return 1.-abs(1.-abs(p));}
void main(){
  vec2 s=t*uRes;vec3 c=vec3(0.);float al=1.;
  if(uFora<.5){
    vec2 r=(s-uRes*.5)/uCam.z+uCam.xy;vec2 k=r/vec2(588.,640.);
    vec4 m=texture2D(uMasc,clamp(k,0.,1.));
    if(k.x<0.||k.x>1.||k.y<0.||k.y>1.)m=vec4(0.);
    if(uFrente>.5&&m.r+m.g<.004)discard;
    vec3 f=texture2D(uQ,esp(k)).rgb;
    float vela=1./(1.+pow(length((r-vec2(285.,150.))/vec2(250.,140.)),2.2));
    float brasa=max(smoothstep(.32,.85,f.r-f.b*.75)*smoothstep(.5,.95,f.r),smoothstep(.62,.85,f.g)*smoothstep(.55,.75,vela)*step(r.y,200.));
    vec3 esc=f*mix(vec3(.27,.23,.24),vec3(.74,.50,.36),vela);
    float chao=smoothstep(480.,640.,r.y)*smoothstep(330.,40.,abs(r.x-285.));
    esc+=f*vec3(1.,.8,.58)*chao*.30;
    float cama=smoothstep(405.,455.,r.y)*smoothstep(590.,640.,r.y+smoothstep(0.,1.,1.)*200.)*(1.-smoothstep(170.,330.,abs(r.x-300.)))*smoothstep(.2,.55,f.g);
    float banho=smoothstep(432.,446.,r.y)*smoothstep(20.,70.,r.x)*(1.-smoothstep(178.,186.,r.x));
    esc+=f*vec3(1.,.84,.64)*(cama*1.0+banho*.62);
    esc=mix(esc,f*1.08,brasa);
    vec3 cl=f*mix(1.,1.07,uLuz);
    c=mix(esc,cl,uLuz);
    if(uFrente<.5){c=mix(c,mix(f*1.2,vec3(1.,.94,.78),.72*(1.-uLuz)),m.b*(1.-uLuz)*.95);}
    vec2 b=max(abs(k-.5)-.5,0.);c*=exp(-(b.x*26.+b.y*4.));c*=1.-.45*smoothstep(.42,.5,abs(k.x-.5))*(1.-uLuz*.8);
    vec2 v=t-.5;c*=1.-dot(v,v)*mix(.55,.25,uLuz);
    if(uFrente>.5){al=m.r;c=c*al+vec3(1.,.52,.16)*m.g*m.g*mix(.7,.18,uLuz);}
  }else{
    vec2 dm=(s-uCM.xy)/uCM.z,dp=(s-uCP.xy)/uCP.z;
    vec2 km=dm/vec2(1080.,760.);
    vec3 man=texture2D(uM,clamp(esp(km),.001,.999)).rgb;
    man=mix(man,man*vec3(1.05,1.,.93)+.02,1.);
    float n=fb(vec2(s.x*.0026+uT*.018,s.y*.006-uT*.006));
    float fundo=smoothstep(.80,1.12,t.y+n*.42-.2);
    man=mix(man,vec3(.90,.93,.94),fundo*.92);
    vec2 kp=dp/vec2(1270.,330.);
    vec3 tar=texture2D(uP,clamp(vec2(kp.x,kp.y),vec2(.002,.006),vec2(.998,.985))).rgb;
    float ceu=clamp((-dp.y)/520.,0.,1.);
    vec3 alto=mix(vec3(.985,.915,.885),vec3(.70,.74,.88),smoothstep(0.,.9,ceu));
    float nu=fb(vec2(s.x*.0022+uT*.006,s.y*.009));
    alto=mix(alto,vec3(1.,.80,.70),smoothstep(.5,.78,nu)*.5*(1.-ceu*.6));
    tar=mix(tar,alto,smoothstep(26.,-46.,dp.y));
    float baixo=smoothstep(268.,326.,dp.y+(n-.5)*70.);
    vec3 serra=mix(vec3(.30,.15,.14),vec3(.085,.055,.075),smoothstep(300.,560.,dp.y));
    float n2=fb(vec2(s.x*.0035-uT*.012,s.y*.012));
    serra+=vec3(.42,.27,.25)*smoothstep(.45,.85,n2)*smoothstep(470.,280.,dp.y)*.55;
    tar=mix(tar,serra,baixo);
    tar*=mix(vec3(1.),vec3(.93,.90,.97),uNoite);
    c=mix(man,tar,uTarde);
    float ne=fb(vec2(s.x*.0032+uT*.03,s.y*.0055+uT*.01));
    float en=smoothstep(1.-uNevoa*1.25,1.35-uNevoa*1.0,ne+.22);
    c=mix(c,mix(vec3(.93,.94,.94),vec3(.97,.90,.87),uTarde),clamp(en,0.,1.)*step(.001,uNevoa));
  }
  c=mix(c,vec3(1.,.965,.90),uClarao*al);
  c+=(hs(gl_FragCoord.xy)-.5)*.018*al;
  gl_FragColor=vec4(c,al);
}`;
  // Vista da janela do pedido: foto parada, com reflexo leve do vidro
  const VISTA_F = `
precision highp float;varying vec2 t;uniform sampler2D uQ;uniform vec2 uRes;uniform vec4 uCam;uniform float uLuz;
void main(){vec2 k=(t*uRes-uCam.xy)/uCam.zw;vec3 c=texture2D(uQ,clamp(k,0.,1.)).rgb;c*=mix(.8,1.,uLuz);gl_FragColor=vec4(c,1.);}`;

  function programa(gl, vs, fs) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) {
      const s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = {l: gl.getUniformLocation(p, a.name), t: a.type, n: a.size}; }
    return {p: p, u: u};
  }

  window.Cortina = function (canvas, frente) {
    const gl = canvas.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance'});
    if (!gl) return null;
    const pano = programa(gl, PANO_V, PANO_F), tela = programa(gl, TELA_V, frente === 'janela' ? VISTA_F : FUNDO_F);
    const NX = 110, NY = 34, pts = [], idx = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) pts.push(i / NX, j / NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * (NX + 1) + i; idx.push(k, k + 1, k + NX + 1, k + 1, k + NX + 2, k + NX + 1); }
    const bMalha = gl.createBuffer(), bIdx = gl.createBuffer(), bTela = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bMalha); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, bTela); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    function textura(fonte) {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
      return t;
    }
    const vazio = textura(new ImageData(1, 1));
    function usar(prog, v) {
      gl.useProgram(prog.p); let un = 0;
      for (const k in prog.u) {
        const q = prog.u[k], x = v[k];
        if (q.t === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + un); gl.bindTexture(gl.TEXTURE_2D, x || vazio); gl.uniform1i(q.l, un++); }
        else if (x === undefined) continue;
        else if (q.n > 1) gl.uniform1fv(q.l, x);
        else if (q.t === gl.FLOAT) gl.uniform1f(q.l, x);
        else if (q.t === gl.FLOAT_VEC2) gl.uniform2fv(q.l, x);
        else if (q.t === gl.FLOAT_VEC3) gl.uniform3fv(q.l, x);
        else if (q.t === gl.FLOAT_VEC4) gl.uniform4fv(q.l, x);
      }
    }
    return {
      gl: gl, textura: textura,
      apagar: function (t) { if (t) gl.deleteTexture(t); },
      tamanho: function (w, h, dpr) { const W = Math.round(w * dpr), H = Math.round(h * dpr); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } gl.viewport(0, 0, W, H); },
      tela: function (v) { usar(tela, v); gl.bindBuffer(gl.ARRAY_BUFFER, bTela); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); },
      pano: function (v) { usar(pano, v); gl.bindBuffer(gl.ARRAY_BUFFER, bMalha); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); }
    };
  };

  // Peso do tecido: 12 faixas penduradas uma na outra; quem puxa é a faixa do meio, a barra chega depois
  window.Peso = function (inicio) {
    const n = 12, pos = new Float32Array(n).fill(inicio), vel = new Float32Array(n);
    return {
      pos: pos,
      ir: function (v) { pos.fill(v); vel.fill(0); },
      passo: function (alvo, dt) {
        let mexe = false; const k = Math.max(1, Math.ceil(dt / 0.008)), h = dt / k;
        for (let s = 0; s < k; s++) for (let i = 0; i < n; i++) {
          const d = Math.abs(i / (n - 1) - 0.5) * 2, forca = i > n / 2 ? 95 - 66 * d : 95 - 30 * d;
          vel[i] += ((alvo - pos[i]) * forca - vel[i] * (2 * Math.sqrt(forca) * (i > n / 2 ? 0.62 : 0.95))) * h;
          pos[i] += vel[i] * h;
        }
        for (let i = 0; i < n; i++) if (Math.abs(alvo - pos[i]) > 0.0008 || Math.abs(vel[i]) > 0.002) mexe = true;
        return mexe;
      }
    };
  };
})();
