(function(){'use strict';
const $=i=>document.getElementById(i),ZAP='https://wa.me/5527998141418?text=';
const lim=v=>Math.max(0,Math.min(1,v)),tr=(v,a,b)=>lim((v-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t,sua=t=>t*t*(3-2*t);

/* menu */
const menu=$('menu'),gav=$('gaveta');
function abreMenu(s){menu.setAttribute('aria-expanded',s);menu.setAttribute('aria-label',s?'Fechar menu':'Abrir menu');gav.hidden=!s;}
menu.addEventListener('click',()=>abreMenu(gav.hidden));gav.addEventListener('click',e=>{if(e.target.closest('a'))abreMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!gav.hidden){abreMenu(false);menu.focus();}});

/* qual luz acendeu */
const D=JSON.parse($('dados').textContent),bot=[...document.querySelectorAll('.lz')];let luz='motor';
function escreve(){const c=$('carro').value.trim(),n=$('nome').value.trim();
 const m='Olá! Vi o site da Prime Car Service. Acendeu a '+D[luz].m+' no painel do meu carro'+(c?' ('+c+')':'')+'. Quando posso levar para vocês olharem?'+(n?' Meu nome é '+n+'.':'');
 $('msg').textContent=m;$('enviar').href=ZAP+encodeURIComponent(m);}
function escolhe(k){luz=k;const d=D[k];bot.forEach(b=>b.setAttribute('aria-pressed',b.dataset.luz===k));$('res').dataset.cor=d.c;$('res-ic').setAttribute('href','#i-'+k);$('res-t').textContent=d.t;$('res-p').textContent=d.p;escreve();}
bot.forEach(b=>b.addEventListener('click',()=>escolhe(b.dataset.luz)));$('carro').addEventListener('input',escreve);$('nome').addEventListener('input',escreve);

/* cada sinal se mexe uma vez quando aparece */
if('IntersectionObserver'in window){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('toca');o.unobserve(e.target);setTimeout(()=>e.target.classList.remove('toca'),1200);}}),{rootMargin:'-25% 0px -25% 0px'});document.querySelectorAll('.sn').forEach(s=>o.observe(s));}

/* fora da cena o topo fica sólido */
const topo=()=>document.documentElement.classList.toggle('fora',$('cena').getBoundingClientRect().bottom<innerHeight*.97);topo();addEventListener('scroll',topo,{passive:true});

/* cena: o painel liga, a oficina acende e as luzes se apagam uma a uma */
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const html=document.documentElement,cena=$('cena'),pin=cena.querySelector('.cena__pin'),painel=$('painel'),tela=$('tela'),g=tela.getContext('2d'),visor=$('visor'),noite=$('noite'),abre=$('abre'),fim=$('fim');
const falas=[0,1,2].map(i=>$('f'+i)),serv=[0,1,2,3,4].map(i=>$('s'+i));
html.classList.add('motion');
const POS={"d":{"W":2175,"H":925,"ppu":250,"l":[[688,17,800],[707,390,425],[791,390,425],[875,390,425],[959,390,425],[1043,390,425]],"pont":510,"d":[[565.4743322927505,476.70395421436],[1609.525667707249,476.70395421436]],"visor":[860.8,256.3,453.3,419.2]},"m":{"W":1196,"H":1047,"ppu":230,"l":[[230,-104,736],[178,190,391],[290,190,391],[403,190,391],[515,190,391],[627,190,391]],"pont":469,"d":[[598,690.9054804023586]],"visor":[293,154.1,609.9,278.1]}};
let P,pre='',im={},pronto=false,W=0,H=0,dpr=1,U=0,X0=0,Y0=0,atual=0,anda=false;
function carrega(){const p=matchMedia('(max-width:819px)').matches?'m':'d';if(p===pre)return;pre=p;P=POS[p];pronto=false;html.classList.remove('viva');im={};
 const n=['noite','dia','fundo','l0','l1','l2','l3','l4','l5','pont'];Promise.all(n.map(k=>{const i=new Image();i.src='./assets/'+p+'-'+k+'.webp';im[k]=i;return i.decode();})).then(()=>{if(pre===p){pronto=true;desenha(atual);html.classList.add('viva');}}).catch(()=>{});}
function mede(){carrega();W=pin.clientWidth;H=pin.clientHeight;const r=painel.getBoundingClientRect(),q=pin.getBoundingClientRect();U=r.width/P.W;X0=r.left-q.left;Y0=r.top-q.top;dpr=Math.min(devicePixelRatio||1,W>1100?1.5:2);tela.width=Math.round(W*dpr);tela.height=Math.round(H*dpr);
 visor.style.width=P.visor[2]*U+'px';visor.style.height=P.visor[3]*U+'px';}
function mostra(e,a,y){e.style.opacity=a.toFixed(3);e.style.visibility=a<.01?'hidden':'visible';e.style.transform='translate3d(0,'+(y||0).toFixed(1)+'px,0)';}
function desenha(p){
 const cel=pre==='m',desce=sua(tr(p,.30,.42))*(1-sua(tr(p,.84,.93))),es=1-desce*(cel?.06:Math.min(.12,1-W/(P.W*U))),fica=cel?sua(tr(p,.84,.93))*.055*H:0,dy=desce*H*(cel?.175:0)+fica;
 const lum=p<.36?0:p<.375?.55:p<.39?.12:p<.402?.8:p<.414?.35:mix(.35,1,tr(p,.414,.45));
 const dia=lum*(1-.55*tr(p,.86,.95)),liga=mix(.42,1,sua(tr(p,.07,.12)));
 noite.style.opacity=(mix(.86,.0,lum)+.52*tr(p,.86,.94)).toFixed(3);
 // textos
 const ab=1-tr(p,.035,.085);mostra(abre,ab,-(1-ab)*40);abre.style.pointerEvents=ab<.5?'none':'';
 const jan=(e,a,b,c,d)=>{const i=sua(tr(p,a,b)),s=tr(p,c,d);mostra(e,i*(1-s),(1-i)*34-s*26);};
 jan(falas[0],.085,.115,.195,.215);jan(falas[1],.215,.24,.315,.335);jan(falas[2],.335,.365,.455,.475);
 for(let i=0;i<5;i++)jan(serv[i],.475+i*.073,.493+i*.073,.532+i*.073,.548+i*.073);
 const f=sua(tr(p,.86,.93));mostra(fim,f,(1-f)*34);
 const ex=W/2+(X0-W/2)*es,ey=(cel?Y0:H+(Y0-H)*es)+dy;visor.style.transform='translate3d('+(ex+P.visor[0]*U*es).toFixed(1)+'px,'+(ey+P.visor[1]*U*es).toFixed(1)+'px,0) scale('+es.toFixed(4)+')';visor.style.opacity=sua(tr(p,.86,.94)).toFixed(3);
 if(!pronto)return;
 // luzes: a da injeção começa acesa; ao ligar acendem todas; a da bateria sai com o motor; as outras, a cada leitura
 const sai=[.515,.588,.807,.265,.661,.734];
 const forca=sai.map((s,i)=>(i?tr(p,.088,.098):1)*(1-tr(p,s,s+.012)));
 // ponteiros
 const sobe=sua(tr(p,.095,.165)),volta=sua(tr(p,.17,.245)),giro=mix(sobe,.115,volta)*(1-sua(tr(p,.86,.93))),treme=p>.225&&p<.33?Math.sin(p*1500)*.022*tr(p,.225,.25)*(1-tr(p,.31,.33)):0;
 const vel=sobe*(1-volta);
 g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);
 g.setTransform(dpr*U*es,0,0,dpr*U*es,dpr*ex,dpr*ey);
 g.drawImage(im.noite,0,0);if(dia>.01){g.globalAlpha=dia;g.drawImage(im.dia,0,0);}
 g.globalCompositeOperation='lighter';g.globalAlpha=liga;g.drawImage(im.fundo,0,0);
 for(let i=0;i<6;i++)if(forca[i]>.01){const l=P.l[i];g.globalAlpha=forca[i];g.drawImage(im['l'+i],l[0],l[1],l[2],l[2]);}
 g.globalAlpha=mix(.55,1,liga);
 const vals=P.d.length>1?[vel*.86,giro+treme]:[giro+treme];
 P.d.forEach((c,i)=>{g.save();g.translate(c[0],c[1]);g.rotate((-135+270*vals[i])*Math.PI/180);g.drawImage(im.pont,-P.pont/2,-P.pont/2,P.pont,P.pont);g.restore();});
 // barra de leitura no visor
 const le=tr(p,.475,.835);if(le>0&&p<.88){const v=P.visor,m=v[2]*.09,y=v[1]+v[3]*.075;g.globalCompositeOperation='source-over';g.globalAlpha=(1-tr(p,.84,.88))*tr(p,.475,.49);g.fillStyle='#2b2d33';g.fillRect(v[0]+m,y,v[2]-2*m,5);g.fillStyle='#F7D70F';g.fillRect(v[0]+m,y,(v[2]-2*m)*le,5);}
 g.globalAlpha=1;
}
function alvo(){return lim(-cena.getBoundingClientRect().top/Math.max(1,cena.offsetHeight-H));}
function laco(){const t=alvo();atual+=(t-atual)*.22;if(Math.abs(t-atual)<.0005)atual=t;desenha(atual);if(atual!==t)requestAnimationFrame(laco);else anda=false;}
function acorda(){if(!anda&&(cena.getBoundingClientRect().bottom>-200||atual<1)){anda=true;requestAnimationFrame(laco);}}
mede();atual=alvo();desenha(atual);
addEventListener('scroll',acorda,{passive:true});addEventListener('resize',()=>{mede();desenha(atual);acorda();});
})();
