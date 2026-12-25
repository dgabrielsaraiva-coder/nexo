// Desenho do campus: projeção, blocos e os doze lugares. As medidas vêm do modelo aprovado em docs/campus.
// As cores ficam em css/campus.css, para o mesmo desenho servir de dia e de noite.
(function (NEXO) {
'use strict';
const K=Math.cos(Math.PI/6),U=30;
const p=(x,y,z=0)=>[(x-y)*K*U,(x+y)*.5*U-z*U*1.05];
// cor: 'cheio' (dominado), 'atual' (em estudo ou em destaque) ou 'traco'. saida: pedaços de SVG, na ordem de pintura.
let cor='traco',saida=[],semear=()=>{},aluno=()=>{},bola=()=>{};
const caminho=(pts)=>'M'+pts.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L');
function face(pts,m,s,extra=''){const f=cor==='cheio'?`--${m}-${s}`:m==='vidro'?'--vidro-traco':cor==='atual'&&s===0?'--destaque':'--papel';
 saida.push(`<path class="${cor}" d="${caminho(pts)}z" style="fill:var(${f})" ${extra}/>`);}
function linha(pts,c,w=1){saida.push(`<path d="${caminho(pts)}" fill="none" style="stroke:${c}" stroke-width="${w}"/>`);}
function cx(x,y,w,e,a,z=0,m='parede'){face([p(x,y+e,z+a),p(x+w,y+e,z+a),p(x+w,y+e,z),p(x,y+e,z)],m,1);face([p(x+w,y,z+a),p(x+w,y+e,z+a),p(x+w,y+e,z),p(x+w,y,z)],m,2);face([p(x,y,z+a),p(x+w,y,z+a),p(x+w,y+e,z+a),p(x,y+e,z+a)],m,0);}
function jan(x,y,w,e,z,a,nx,ny,f=.62){for(let i=0;i<nx;i++){const u=x+w*(i+(1-f)/2)/nx,v=x+w*(i+(1+f)/2)/nx;face([p(u,y+e,z+a),p(v,y+e,z+a),p(v,y+e,z),p(u,y+e,z)],'vidro',1);}
 for(let i=0;i<ny;i++){const u=y+e*(i+(1-f)/2)/ny,v=y+e*(i+(1+f)/2)/ny;face([p(x+w,u,z+a),p(x+w,v,z+a),p(x+w,v,z),p(x+w,u,z)],'vidro',2);}}
// parede branca com barrado verde
function casa(x,y,w,e,a,nx,ny){cx(x,y,w,e,a*.42,0,'verde');cx(x,y,w,e,a*.58,a*.42);jan(x,y,w,e,a*.5,a*.3,nx,ny);}
function telhado(x,y,w,e,z,s,o=.22){x-=o;y-=o;w+=2*o;e+=2*o;const r=Math.min(w,e)/2,h=r*s,A=p(x,y,z),B=p(x+w,y,z),C=p(x+w,y+e,z),D=p(x,y+e,z);
 const P=w>=e?p(x+r,y+r,z+h):p(x+r,y+r,z+h),Q=w>=e?p(x+w-r,y+r,z+h):p(x+r,y+e-r,z+h);
 if(w>=e){face([A,B,Q,P],'telha',0);face([A,D,P],'telha',0);face([B,C,Q],'telha',2);face([D,C,Q,P],'telha',1);}
 else{face([A,B,P],'telha',0);face([A,D,Q,P],'telha',0);face([B,C,Q,P],'telha',2);face([D,C,Q],'telha',1);}}
const S=.52;
const LUGARES={
 12:{r:[13,.6,7.4,1.7],d(){const[x,y,w,e]=this.r;cx(x,y,w,e,2.5);for(let i=0;i<3;i++)jan(x+1.2,y,w-1.2,e,.22+i*.8,.42,6,0,.86);for(let i=0;i<3;i++)jan(x,y,w,e,.3+i*.8,.3,0,2,.6);cx(x-.1,y-.1,w+.2,e+.2,.14,2.5,'laje');cx(x+.3,y+e,.7,.06,1.1,.9,'verde');}},
 3:{r:[1.6,3.4,3.4,2],d(){const r=this.r;casa(...r,.8,4,2);telhado(...r,.8,S);}},
 2:{r:[9.2,4.6,5.2,1.6],d(){const r=this.r;casa(...r,.75,7,2);telhado(...r,.75,S);}},
 1:{r:[16,3.9,3,2.5],d(){const r=this.r;casa(...r,.8,4,3);telhado(...r,.8,S);}},
 6:{r:[6,7.8,10.4,5.2],d(){const y=7.8,e=1.9,z=.8;casa(6,y,10.4,e,z,14,2);
   telhado(6,y,10.4,e,z,S);
   for(const[a,c]of[[7.6,3.2],[13,1]]){const o=.22,h=(e/2+o)*S,yf=y+e,l=a-o,g=a+e+o,m=a+e/2,yq=yf+c+o;casa(a,yf,e,c,z,a<10?3:2,a<10?3:0);
    face([p(l,yf+o,z),p(l,yq,z),p(m,yq-e/2-o,z+h),p(m,y+e/2,z+h)],'telha',0);face([p(g,yf+o,z),p(g,yq,z),p(m,yq-e/2-o,z+h),p(m,y+e/2,z+h)],'telha',2);face([p(l,yq,z),p(g,yq,z),p(m,yq-e/2-o,z+h)],'telha',1);}}},
 7:{r:[20.6,3.4,3.8,5.6],d(){const[x,y,w,e]=this.r,z=1.5,a=.75,n=12,arco=t=>[x+w*t,z+a*4*t*(1-t)];cx(x-.75,y+2.4,.5,.5,2.7,0,'parede');face([p(x,y),p(x+w,y),p(x+w,y+e),p(x,y+e)],'azul',0);linha([p(x+.3,y+e/2),p(x+w-.3,y+e/2)],cor==='cheio'?'#fff':'var(--traco)',1);
   for(let i=0;i<=5;i++){cx(x,y+(e-.1)*i/5,.1,.1,z,0,'ferro');}
   for(let i=0;i<5;i++){linha([p(x+.05,y+e*i/5,.1),p(x+.05,y+e*(i+1)/5,z)],cor==='cheio'?'var(--ferro-1)':'var(--traco)',1);}
   for(let i=0;i<=5;i++){cx(x+w-.1,y+(e-.1)*i/5,.1,.1,z,0,'ferro');}
   for(let i=0;i<n;i++){const[u,b]=arco(i/n),[v,c]=arco((i+1)/n);face([p(u,y-.2,b),p(v,y-.2,c),p(v,y+e+.2,c),p(u,y+e+.2,b)],'cober',i<n*.6?0:1,cor==='cheio'?'stroke-opacity=".25"':'stroke-opacity=".5"');}
   const top=[];for(let i=0;i<=n;i++){const[u,b]=arco(i/n);top.push(p(u,y+e+.2,b));}const bx=[];for(let i=n;i>=0;i--){const[u,b]=arco(i/n);bx.push(p(u,y+e+.2,z-.15+(b-z)*.55));}face(top.concat(bx),'cober',2);}},
 9:{r:[17.8,10.2,2.4,2.4],d(){const[x,y]=this.r,cxx=x+1.2,cy=y+1.2,oct=(r,z)=>[...Array(8)].map((_,i)=>{const t=Math.PI/8+i*Math.PI/4;return[cxx+r*Math.cos(t),cy+r*Math.sin(t),z]});
   const anel=(r1,z1,r2,z2,m)=>{const A=oct(r1,z1),B=oct(r2,z2);[5,4,6,3,7,2,0,1].sort((i,j)=>{const g=k=>Math.cos((k+1)*Math.PI/4)+Math.sin((k+1)*Math.PI/4);return g(i)-g(j)}).forEach(i=>{const j=(i+1)%8,t=(i+1)*Math.PI/4,c=Math.cos(t),s=Math.sin(t);face([p(...A[i]),p(...A[j]),p(...B[j]),p(...B[i])],m,c+s<-.2?0:(s>c?1:(c>.9?2:(s>.5?1:2))));});};
   anel(1.05,0,1.05,.3,'verde');anel(1.05,.3,1.05,.8,'vidro');anel(1.4,.75,.7,1.12,'telha');anel(.6,1.12,.6,1.24,'parede');anel(.8,1.22,.02,1.6,'telha');}},
 5:{r:[21,10.2,4.6,1.3],d(){const r=this.r;casa(...r,.85,6,2);cx(r[0]-.08,r[1]-.08,r[2]+.16,r[3]+.16,.1,.85,'laje');}},
 10:{r:[20.6,12.7,5.4,3.3],d(){const[x,y,w,e]=this.r;cx(x,y,w,e,.32,0,'piso');face([p(x,y+e,.3),p(x+w,y+e,.3),p(x+w,y+e,0),p(x,y+e,0)],'verde',1);face([p(x+w,y,.3),p(x+w,y+e,.3),p(x+w,y+e,0),p(x+w,y,0)],'verde',2);
   face([p(x+1,y+.7,.32),p(x+w-.4,y+.7,.32),p(x+w-.4,y+e-.4,.32),p(x+1,y+e-.4,.32)],'agua',0);for(let i=1;i<4;i++){const v=y+.7+(e-1.1)*i/4;linha([p(x+1.2,v,.32),p(x+w-.6,v,.32)],cor==='cheio'?'#2f7fae':'var(--traco)',1.3);}
   if(cor==='cheio')for(const[a,b,k]of[[4.3,1.3,'#c98d63'],[3.3,2.5,'#8d5a3b']]){const[u,v]=p(x+a,y+b,.32);saida.push(`<g class="move nada"><ellipse cx="${u}" cy="${v}" rx="8" ry="3.4" fill="#fff" opacity=".45"/><path d="M${u} ${v}L${u+6} ${v-5}" stroke="${k}" stroke-width="2" stroke-linecap="round"/><circle cx="${u}" cy="${v-2.5}" r="3.4" fill="${k}"/><path d="M${u-3.4} ${v-3}a3.4 3.4 0 0 1 6.8 0z" fill="#e4573d"/></g>`);}}},
 4:{r:[1.8,13.2,5.6,4],d(){const y=13.2;cx(1.8,y+.6,1.6,2.8,1.45);jan(1.8,y+.6,1.6,2.8,.9,.32,2,0);cx(1.7,y+.5,1.7,3,.1,1.45,'laje');
   cx(3.4,y,4,4,1.7);for(const z of[.25,1])jan(3.4,y,4,4,z,.38,6,6,.55);cx(3.4,y,4,3,.55,1.7);cx(3.3,y-.1,4.2,3.2,.08,2.25,'laje');cx(1.2,y+3.4,2.2,1,.12,.75,'laje');cx(1.35,y+4.2,.1,.1,.75);cx(2.6,y+4.2,.1,.1,.75);}},
 11:{r:[1,19.2,9.2,5.8],d(){const[x,y,w,e]=this.r,g=2.7;const gal=a=>{casa(a,y,g,e,1,4,9);cx(a-.12,y-.12,g+.24,e+.24,.14,1,'cober');cx(a+g/2-.2,y+1.2,.45,.45,.3,1.14,'azul');};
   gal(x);const a=x+g,m=w-2*g;face([p(a,y),p(a+m,y),p(a+m,y+e),p(a,y+e)],'grama',0);face([p(a+m/2-.4,y),p(a+m/2+.4,y),p(a+m/2+.4,y+e),p(a+m/2-.4,y+e)],'piso',0);casa(a+.3,y,m-.6,.9,.9,4,0);cx(a+.2,y-.1,m-.4,1.1,.1,.9,'laje');
   for(const f of[.38,.62,.84]){for(const q of[.2,m-.35])cx(a+q,y+e*f,.13,.13,1,0,'cober');cx(a,y+e*f-.1,m,.32,.12,1,'cober');}
   gal(x+w-g);
   for(let i=0;i<4;i++)cx(a+.1+(m-.33)*i/3,y+e+.35,.13,.13,1,0,'cober');cx(a-.25,y+e-.05,m+.5,.7,.24,1,'cober');}},
 8:{r:[18.7,16.9,5.4,8.3],d(){const[x,y,w,e]=this.r,ch=cor==='cheio',c=ch?'var(--cal)':cor==='atual'?'var(--ink)':'var(--traco)';for(let i=0;i<6;i++)face([p(x,y+e*i/6),p(x+w,y+e*i/6),p(x+w,y+e*(i+1)/6),p(x,y+e*(i+1)/6)],'grama',i%2,'stroke="none"');
   const R=(a,b,f,g)=>linha([p(a,b),p(f,b),p(f,g),p(a,g),p(a,b)],c,1.4);R(x+.3,y+.3,x+w-.3,y+e-.3);linha([p(x+.3,y+e/2),p(x+w-.3,y+e/2)],c,1.4);R(x+1.5,y+.3,x+w-1.5,y+1.6);R(x+1.5,y+e-1.6,x+w-1.5,y+e-.3);const k=[];for(let i=0;i<=24;i++)k.push(p(x+w/2+.9*Math.cos(i*Math.PI/12),y+e/2+.9*Math.sin(i*Math.PI/12)));linha(k,c,1.4);
   const gol=(b,s)=>{const n=ch?'rgba(255,255,255,.55)':'var(--traco)';for(let i=0;i<=5;i++){const u=x+w/2-.7+1.4*i/5;linha([p(u,b,.7),p(u,b+s*.45,0)],n,.6);}for(const z of[.23,.46])linha([p(x+w/2-.7,b+s*.45*(1-z/.7),z),p(x+w/2+.7,b+s*.45*(1-z/.7),z)],n,.6);linha([p(x+w/2-.7,b),p(x+w/2-.7,b,.7),p(x+w/2+.7,b,.7),p(x+w/2+.7,b)],ch?'var(--trave)':'var(--traco)',2);};
   gol(y+.3,-1);
   if(ch){semear(34);const V='#e4573d',Z='#2348e0';for(const[a,b,q,l,t]of[[2.7,.75,'pe',-1,V],[1.3,2.3,'corre',-1,V],[4.2,2.7,'corre',-1,Z],[.9,4.6,'corre',-1,Z],[3.6,4.6,'chuta',-1,V],[1.9,5.9,'corre',1,Z],[4.4,6.2,'corre',-1,Z],[2.7,7.55,'acena',1,Z]])aluno(x+a,y+b,q,l,t);bola(x+3.1,y+5.2);}
   gol(y+e-.3,1);
   const f=ch?'var(--cerca)':'var(--traco)';for(const[A,B]of[[[x,y+e],[x+w,y+e]],[[x+w,y],[x+w,y+e]]]){for(let i=0;i<=9;i++){const t=i/9,q=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];linha([p(...q),p(...q,.55)],f,.9);}linha([p(...A,.55),p(...B,.55)],f,.9);linha([p(...A,.28),p(...B,.28)],f,.5);}}}
};
NEXO.planta={K,U,p,caminho,face,linha,cx,LUGARES,
 poe:(t)=>saida.push(t),comeca(){saida=[];return saida;},pintar(c){cor=c;},
 usarGente(g){({semear,aluno,bola}=g);}};
})(globalThis.NEXO);
