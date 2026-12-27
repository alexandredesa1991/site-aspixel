(()=>{
const $=s=>document.querySelector(s),doc=document.documentElement,FONE='5527992884932';
/* menu */
const menu=$('#menu'),gav=$('#gaveta');
const abre=v=>{gav.hidden=!v;menu.setAttribute('aria-expanded',v);menu.setAttribute('aria-label',v?'Fechar menu':'Abrir menu');cab()};
menu.addEventListener('click',()=>abre(gav.hidden));gav.addEventListener('click',e=>{if(e.target.closest('a'))abre(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!gav.hidden){abre(false);menu.focus()}});
/* espelho que divide sorriso e rosto */
const esp=$('#esp'),puxa=$('#puxa'),fichas=$('#fichas'),nome=$('#nome');
const LADOS={
 s:{t:'Você quer cuidar do sorriso.',v:'Sorriso',o:[['Implante','sobre implante dentário'],['Avaliação dos dentes','dos meus dentes'],['Ainda não sei o que preciso','do meu sorriso. Ainda não sei o que preciso']]},
 r:{t:'Você quer cuidar do rosto.',v:'Rosto',o:[['Harmonização','sobre harmonização facial'],['Lábios','sobre lábios'],['Face Code','para conhecer o Face Code']]},
 d:{t:'Você quer cuidar dos dois.',v:'Os dois',o:[['Sorriso e rosto','para falar do sorriso e do rosto'],['Ainda não sei por onde começar','para falar do sorriso e do rosto. Ainda não sei por onde começar']]}};
let lado='d',op=0;
const texto=()=>{const n=nome.value.trim().replace(/\s+/g,' ');const m=`Olá! ${n?`Sou ${n}. `:''}Vi o site da Maxilar e quero marcar uma avaliação ${LADOS[lado].o[op][1]}.`;$('#msg').textContent=m;$('#enviar').href=`https://wa.me/${FONE}?text=${encodeURIComponent(m)}`};
const monta=()=>{const L=LADOS[lado];$('#quer').textContent=L.t;fichas.replaceChildren(...L.o.map(([t],i)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-pressed',i===op);b.onclick=()=>{op=i;[...fichas.children].forEach((x,k)=>x.setAttribute('aria-pressed',k===i));texto()};return b}));texto()};
const mexe=()=>{const v=+puxa.value;esp.style.setProperty('--v',Math.min(76,Math.max(24,v))+'%');const n=v>58?'s':v<42?'r':'d';$('.esp__t--s').style.opacity=n==='r'?.0:1;$('.esp__t--r').style.opacity=n==='s'?.0:1;puxa.setAttribute('aria-valuetext',LADOS[n].v);if(n!==lado){lado=n;op=0;monta()}};
puxa.addEventListener('input',mexe);nome.addEventListener('input',texto);mexe();monta();
/* cena */
const cena=$('#cena'),pin=cena.querySelector('.cena__pin'),topo=$('.topo');
function cab(){topo.classList.toggle('solida',!gav.hidden||cena.getBoundingClientRect().bottom<innerHeight*.97)}
if(matchMedia('(prefers-reduced-motion:reduce)').matches){return}
doc.classList.add('motion');
const cv=$('#tela'),g=cv.getContext('2d'),boca=$('#boca'),veu=$('#veu'),el={abre:$('#abre'),f1:$('#f1'),f2:$('#f2'),f3:$('#f3'),fim:$('#fim')};
const cel=matchMedia('(max-width:819px)');
const sala=document.querySelector('.fixa picture');sala.className='sala';sala.querySelector('img').loading='eager';pin.prepend(sala);const salaI=sala.querySelector('img');
const N=26,ABR=13;let q=[],par,som,W,H,D,u,cx,cy,pasta='';
const im=s=>{const i=new Image();i.decoding='async';i.src=s;i.onload=()=>{i.ok=1;acorda()};return i};
const carrega=()=>{const p=cel.matches?'p':'g';if(p===pasta)return;pasta=p;som=som||im('./assets/sombra.webp');par=im(`./assets/parede${cel.matches?'-cel':''}.webp`);q=[];q[0]=im(`./assets/${p}/k00.webp`);const resto=()=>{const f=q;if(pasta!==p)return;for(let i=1;i<N;i++)f[i]=im(`./assets/${p}/k${String(i).padStart(2,'0')}.webp`)};if(document.readyState==='complete')resto();else addEventListener('load',resto,{once:true})};
const mede=()=>{carrega();W=pin.clientWidth;H=pin.clientHeight;D=Math.min(devicePixelRatio||1,cel.matches?2:1.5);cv.width=W*D;cv.height=H*D;const a=pin.getBoundingClientRect(),b=boca.getBoundingClientRect();u=b.width/2.64;cx=b.left-a.left+1.32*u;cy=b.top-a.top+.94*u;ult=-1;acorda()};
const cl=(x,a,b)=>Math.min(1,Math.max(0,(x-a)/(b-a))),sv=x=>x*x*(3-2*x),mi=(a,b,t)=>a+(b-a)*t,gs=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
/* contorno da boca: a mesma conta do desenho em 3D */
const furo=(k)=>{const t=k/13,A=t,S=1-.7*t,wd=1+.07*S-.09*A,c=[],b=[];for(let i=0;i<=40;i++){const x=-.93+1.86*i/40,ax=Math.abs(x),L=S*(.21*x*x-.05),m=-.055*gs(x,0,.17)+.03*(gs(x,.36,.24)+gs(x,-.36,.24))-.01,G=Math.pow(Math.max(0,1-(Math.min(ax,1)/.9)**2),.62);c.push([x*wd,L+m*(1-.45*A)+(.15*S+.34*A)*G+.045]);b.push([x*wd,L+m*.75*(1-A)-(.185*S+.6*A)*G-.045])}return[c,b.reverse()]};
let p=0,alvo=0,ult=-1,vivo=0,sub=0;
const lim=()=>{const r=cena.getBoundingClientRect();alvo=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)))};
const mostra=(e,o,y)=>{e.style.opacity=o.toFixed(3);e.style.visibility=o<.01?'hidden':'visible';e.style.transform=e.id==='fim'&&!cel.matches?`translateY(calc(-50% + ${y}px))`:`translate3d(0,${y}px,0)`};
const entre=(a,b,c,d)=>Math.min(cl(p,a,b),1-cl(p,c,d));
const pinta=()=>{
 const ab=sv(cl(p,.04,.30)),en=sv(cl(p,.20,.44)),sa=sv(cl(p,.68,.84)),z=en*(1-sa);
 let k;if(p<.6)k=Math.round(ab*ABR);else if(p<.86)k=Math.round(ABR*(1-sv(cl(p,.70,.84))));else k=0;
 if(p>=.84)k=p<.875?Math.min(17,14+Math.floor(cl(p,.84,.875)*4)):17+Math.round(sv(cl(p,.875,.95))*8);
 let f=q[k];while(k>0&&!(f&&f.ok)){k=k>13?0:k-1;f=q[k]}
 const fimM=sv(cl(p,.84,.95)),lx=mi(cx,cel.matches?W*.5:W*.285,fimM),ly=mi(cy,cel.matches?H*.33:H*.5,fimM),us=u*mi(1,cel.matches?1.06:1.2,fimM);
 /* a câmera entra pela boca: o centro da abertura caminha para o meio da tela */
 const s=Math.exp(Math.log(Math.max(W/2/.36,H/2/.23)/us)*z),hy=.36,px=mi(lx,W/2,z),py=mi(ly+hy*us,H/2,z)-hy*us*s;
 g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
 const some=1-cl(z,.90,1);
 if(some>0&&par&&par.ok&&f&&f.ok){
  g.globalAlpha=1;const e=Math.max(W/par.naturalWidth,H/par.naturalHeight),pw=par.naturalWidth*e,ph=par.naturalHeight*e;
  const ox=lx,oy=ly;g.setTransform(D*s,0,0,D*s,D*(px-ox*s),D*(py-oy*s));g.globalAlpha=some;g.drawImage(par,(W-pw)/2,(H-ph)/2,pw,ph);
  if(k<=13&&!(p>.84)){const[c,b]=furo(k);const cam=()=>{g.beginPath();c.concat(b).forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](ox+x*us,oy-y*us));g.closePath()};
   g.globalAlpha=1;g.globalCompositeOperation='destination-out';cam();g.fill();g.globalCompositeOperation='source-over';
   const esc=1-cl(k,3,11);if(esc>0){g.globalAlpha=esc;g.fillStyle='#140a05';cam();g.fill()}}
  g.globalAlpha=some;if(som.ok){const sw=som.naturalWidth/6,sh=som.naturalHeight/5;g.drawImage(som,k%6*sw+.5,Math.floor(k/6)*sh+.5,sw-1,sh-1,ox-1.32*us,oy-.94*us,2.64*us,2.08*us)}
  g.drawImage(f,ox-1.32*us,oy-.94*us,2.64*us,2.08*us);
 }
 g.globalAlpha=1;
 salaI.style.transform=`scale(${mi(1.16,1,sv(cl(p,.24,.62))).toFixed(4)})`;
 veu.style.opacity=(cl(p,.40,.46)*(1-cl(p,.68,.72))).toFixed(3);
 const o0=1-cl(p,.05,.10);mostra(el.abre,o0,-40*(1-o0));
 const a=entre(.11,.15,.22,.26);mostra(el.f1,a,p<.18?30*(1-a):-30*(1-a));
 const b=entre(.42,.46,.53,.56);mostra(el.f2,b,p<.5?36*(1-b):-30*(1-b));
 const c=entre(.565,.605,.675,.705);mostra(el.f3,c,p<.63?36*(1-c):-30*(1-c));
 const d=cl(p,.91,.97);mostra(el.fim,d,24*(1-d));
 if(par&&par.ok&&q[0]&&q[0].ok&&som.ok)doc.classList.add('viva');
};
let t0=0;const passo=t=>{const dt=Math.min(50,t-t0||16);t0=t;p+=(alvo-p)*(1-Math.exp(-dt/85));if(Math.abs(alvo-p)<.0004)p=alvo;if(p!==ult||sub){sub=0;ult=p;pinta()}if(p!==alvo||sub)requestAnimationFrame(passo);else vivo=0};
function acorda(){sub=1;if(!vivo){vivo=1;t0=performance.now();requestAnimationFrame(passo)}}
addEventListener('scroll',()=>{cab();const a=alvo;lim();if(a!==alvo&&!vivo){vivo=1;t0=performance.now();requestAnimationFrame(passo)}},{passive:true});
let larg=0,alt=0;addEventListener('resize',()=>{if(innerWidth!==larg||Math.abs(innerHeight-alt)>120){larg=innerWidth;alt=innerHeight;mede();lim()}});
larg=innerWidth;alt=innerHeight;mede();lim();p=alvo;cab();
})();
