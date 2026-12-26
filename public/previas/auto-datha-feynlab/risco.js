/* Painel de lataria: as marcas só brilham quando a direção delas cruza a da luz, como na pintura de verdade. */
(function () {
  'use strict';
  const FS = `#version 300 es
precision highp float;
uniform vec2 tam, luz; uniform float dpr, acesa; uniform vec3 tipo; out vec4 cor;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h2(vec2 p){ return vec2(h1(p),h1(p+17.7)); }
float risco(vec2 p, float ang, float L, float curva, float g){ float c=cos(ang),n=sin(ang); vec2 q=vec2(c*p.x+n*p.y,-n*p.x+c*p.y); q.y+=curva*q.x*q.x; return smoothstep(g,0.,abs(q.y))*smoothstep(L,L*.55,abs(q.x)); }
float linha(vec2 p, vec2 a, vec2 b, float amp){ vec2 d=b-a; float t=clamp(dot(p-a,d)/dot(d,d),0.,1.); vec2 n=normalize(vec2(-d.y,d.x)); return dot(p-a-d*t,n)-amp*sin(t*3.3)*(1.-t*.3)+step(1.,abs(t-.5)*2.)*999.; }
void main(){
  vec2 s=vec2(gl_FragCoord.x,tam.y*dpr-gl_FragCoord.y)/dpr, v=s-luz; float d=length(v), esc=clamp(tam.x/1200.,.62,1.);
  vec2 rad=v/max(d,1.);
  /* chapa preta com um vinco, para a luz ter onde escorregar */
  float x=s.x/tam.x, vinco=tam.y*(.70-.13*x+.05*sin(x*3.)), dv=s.y-vinco;
  vec3 c=mix(vec3(.020,.024,.031),vec3(.050,.062,.084),smoothstep(tam.y,0.,s.y));
  c*=dv>0.?mix(.42,1.,smoothstep(0.,150.,dv)):1.; c+=vec3(.11,.13,.155)*exp(-abs(dv+5.)/7.)*(.35+.65*exp(-abs(s.x-luz.x)/(300.*esc)));
  float larg=exp(-d/(300.*esc));
  c+=vec3(.17,.225,.31)*larg*acesa*.80;
  /* grão metálico */
  vec2 gp=floor(s*1.4); float gr=h1(gp); c+=vec3(.75,.88,1.)*step(.988,gr)*larg*.28*acesa*h1(gp+3.);
  /* marcas de lavagem */
  float m=0.; if(tipo.x>.01){ for(int i=0;i<8;i++){ float fi=float(i), T=(34.+fi*9.)*esc; vec2 b=s/T+fi*7.31, id=floor(b), fr=fract(b);
    for(int a=-1;a<=1;a++)for(int e=-1;e<=1;e++){ vec2 o=vec2(a,e), k=id+o; vec2 r=h2(k+fi*3.1); float ang=h1(k+9.+fi)*6.2832; vec2 p=(fr-o-r)*T; vec2 dir=vec2(cos(ang),sin(ang)); float br=pow(1.-abs(dot(dir,rad)),7.); m+=risco(p,ang,T*.95,(h1(k+5.)-.5)*.012/esc,.95)*(br+.010)*(.35+.65*r.x); } }
    c+=vec3(.86,.94,1.)*m*tipo.x*acesa*(exp(-d/(175.*esc))*1.5+.02); }
  vec2 ce=vec2(tam.x*(tam.x>820.?.60:.5),tam.y*.42);
  /* risco leve */
  if(tipo.y>.01){ float r=linha(s,ce+vec2(-230.,70.)*esc,ce+vec2(250.,-74.)*esc,16.); float r2=linha(s,ce+vec2(-120.,96.)*esc,ce+vec2(150.,16.)*esc,-9.);
    float g=.05+1.15*exp(-d/(150.*esc)); c+=vec3(.85,.93,1.)*tipo.y*g*acesa*(smoothstep(1.15,0.,abs(r))*.95+smoothstep(.9,0.,abs(r2))*.6); }
  /* risco fundo: chegou embaixo da tinta */
  if(tipo.z>.01){ vec2 j=s+vec2(0.,.7*sin(s.x*.33)+.5*sin(s.x*.71+2.)); float r=linha(j,ce+vec2(-250.,58.)*esc,ce+vec2(236.,-50.)*esc,-20.); vec2 da=vec2(486.,-108.)*esc; float tt=clamp(dot(s-ce-vec2(-250.,58.)*esc,da)/dot(da,da),0.,1.); float w=((2.7+1.5*sin(s.x*.021)+.8*sin(s.x*.09))*esc+.9)*pow(4.*tt*(1.-tt),.42);
    float il=.30+.95*larg*acesa; float den=smoothstep(w+.7,w-.7,abs(r))*step(.004,tt)*step(tt,.996);
    c=mix(c,vec3(.006),smoothstep(w+3.6,w,abs(r+1.8))*step(.01,tt)*step(tt,.99)*tipo.z*.85); c=mix(c,vec3(.66,.68,.69)*il,den*tipo.z); c+=vec3(.9,.96,1.)*tipo.z*larg*acesa*smoothstep(1.4,0.,abs(r-w-.7))*step(.01,tt)*step(tt,.99)*.8; }
  /* a lâmpada refletida */
  float R=17.*esc+3.; c+=acesa*vec3(.80,.91,1.06)*(exp(-max(d-R,0.)/(9.+7.*esc))*.62+exp(-d/(80.*esc))*.26);
  float an=smoothstep(R+1.,R-1.,d); vec2 lp=v/(R*.36); vec2 gl=fract(lp)-.5; float led=.72+.28*smoothstep(.46,.2,length(gl)); c=mix(c,vec3(.95,.98,1.)*led*1.06,an*acesa);
  c+=(h1(s)-.5)*.012; cor=vec4(c,1.);
}`;
  window.criarRisco = function (tela, guarda) {
    const g = tela.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: !!guarda }); if (!g || !window.criarPrograma) return null;
    const p = window.criarPrograma(g, FS); if (!p) return null; let W = 0, H = 0, D = 1;
    return {
      medir: function (w, h, d) { W = w; H = h; D = d; tela.width = Math.round(w * d); tela.height = Math.round(h * d); g.viewport(0, 0, tela.width, tela.height); },
      desenhar: function (x, y, t, acesa) { g.uniform2f(p.u('tam'), W, H); g.uniform2f(p.u('luz'), x, y); g.uniform1f(p.u('dpr'), D); g.uniform1f(p.u('acesa'), acesa); g.uniform3f(p.u('tipo'), t[0], t[1], t[2]); g.drawArrays(g.TRIANGLES, 0, 3); }
    };
  };
})();
