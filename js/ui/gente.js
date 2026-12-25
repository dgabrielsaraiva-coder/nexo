// O que dá vida ao campus: alunos, horta, bancos e lixeiras.
(function (NEXO) {
'use strict';
const {p,poe,cx}=NEXO.planta;
// Movimento leve, em css/campus.css: quem anda vai e volta, quem acena mexe o braço, os outros respiram.
// Alunos: pose 'pe','anda','chuta','senta','corre','acena'; v = lado para onde olha (1 direita, -1 esquerda)
const PELE=['#8d5a3b','#c98d63','#e9b992','#6b4128','#d9a47c'],CAB=['#231a17','#3a2618','#1b1b22','#6a4326','#2b2020'],CAM=['#e4573d','#f2b632','#2348e0','#ffffff','#7b4fc0','#1f9d8a','#ef7fa4'];
let semente=3;
const semear=(n)=>{semente=n;};
function aluno(x,y,pose='pe',v=1,cam,z=0){const k=semente++,[a,b0]=p(x,y,z),P=PELE[k%5],H=CAB[(k*3)%5],C=cam||CAM[k%7],c='#34435f',e=1.12;const o=[],b=pose==='senta'?b0+3:b0;
 const l=(d,s,w=2.3)=>o.push(`<path d="${d}" stroke="${s}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
 o.push(`<ellipse cx="0" cy="0" rx="6" ry="2.6" fill="#000" opacity=".18"/>`);
 if(pose==='senta'){l('M-1 -7L5 -6L5.5 -1',c,2.8);}
 else if(pose==='anda'||pose==='corre'){const q=pose==='corre'?5:3.2;if(pose==='anda')o.push('<g class="passo">');l(`M0 -9L${q} -4.5L${q-.6} 0`,c,2.7);l(`M0 -9L-${q-1} -4.5L-${q+.8} -${pose==='corre'?3:.4}`,c,2.7);
  if(pose==='anda'){o.push('</g><g class="passo junto">');l('M0 -9L1 -4.5L.6 0',c,2.7);l('M0 -9L-.4 -4.5L-1.6 -.6',c,2.7);o.push('</g>');}}
 else if(pose==='chuta'){l('M0 -9L-1.6 -4.5L-2 0',c,2.7);l('M0 -9L4 -6.5L7.4 -4',c,2.7);}
 else if(pose==='planta'){l('M-1 -7L4 -5.5L2.6 0',c,2.8);l('M-1 -7L-3 -1.4L-6 -.4',c,2.8);}
 else{l('M-1.3 -9V0',c,2.6);l('M1.5 -9V0',c,2.6);}
 o.push(`<path d="M-3.1 -16.4Q0 -18 3.1 -16.4L2.7 -8H-2.7z" fill="${C}" stroke="rgba(20,30,60,.35)" stroke-width=".5"/>`);
 if(pose==='acena'){o.push('<g class="braco">');l('M2.6 -15L6 -17.5L6.4 -22',P,1.9);o.push('</g>');l('M-2.6 -15L-4.2 -9.5',P,1.9);}
 else if(pose==='planta'){l('M2.4 -15L6 -11L9 -7.5',P,1.9);l('M-1 -14.5L3 -9.5L7.4 -6.4',P,1.9);}
 else if(pose==='rega'){l('M2.4 -15L5 -11.6L8 -12',P,1.9);l('M-2.6 -15L-3.9 -9.5',P,1.9);o.push('<path d="M7 -13.6h6v5.4h-6zM13 -10.4L17 -13.4" fill="#3f9fd0" stroke="#1f5f86" stroke-width=".9"/><path d="M17 -13L19.4 -8M17.6 -13.4L21.4 -9.4M16.6 -12.6L17.4 -7" stroke="#7fd0f0" stroke-width=".9"/>');}
 else if(pose==='senta'||pose==='fala'){l('M2.4 -15L4.4 -11.5L7.6 -12.4',P,1.9);l('M-2.4 -15L-3.4 -10',P,1.9);}
 else if(pose==='corre'||pose==='chuta'){l('M2.4 -15L5.6 -13L7 -16',P,1.9);l('M-2.4 -15L-5.6 -12.6L-7.4 -9.8',P,1.9);}
 else{l('M2.6 -15L3.9 -9.5',P,1.9);l('M-2.6 -15L-3.9 -9.5',P,1.9);}
 o.push(`<circle cx=".3" cy="-20.4" r="3.4" fill="${P}"/><path d="M-3.1 -20A3.5 3.5 0 0 1 3.4 -21.8Q.6 -21.2 -1.2 -21.4L-1.8 -18.${k%2?'2':'8'}z" fill="${H}"/>`);
 if(k%3===0)o.push(`<path d="M-3 -20.5Q-6 -18 -4.4 -14.6" stroke="${H}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
 poe(`<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${v*e} ${e})">${pose==='anda'?'':o[0]}<g class="move ${pose}" style="animation-delay:-${(k*.7%4).toFixed(1)}s">${o.slice(pose==='anda'?0:1).join('')}</g></g>`);}
const bola=(x,y,z=0)=>{const[a,b]=p(x,y,z);poe(`<circle cx="${a}" cy="${b-2.6}" r="2.9" fill="#fff" stroke="#14203a" stroke-width=".9"/><circle cx="${a}" cy="${b-2.6}" r="1" fill="#14203a"/>`);};
function mesa(x,y){aluno(x-.55,y-.35,'senta',1);aluno(x+.35,y-.6,'senta',-1);const[a,b]=p(x,y);poe(`<path d="M${a} ${b}v-9" stroke="#6b5340" stroke-width="3.4"/><ellipse cx="${a}" cy="${b-10}" rx="15" ry="8.4" fill="#b98a5e" stroke="#5f4632" stroke-width=".9"/>`);
 for(const[i,j,g,s]of[[-8,-10,-20,1],[-2,-14,12,0],[4,-9,30,1],[8,-12,-8,0],[-2,-8,5,1]])poe(`<g transform="translate(${a+i} ${b+j}) rotate(${g})"><rect x="-2.1" y="-1.5" width="4.2" height="3" rx=".5" fill="#fff" stroke="#14203a" stroke-width=".45"/><circle r=".7" fill="${s?'#c7362b':'#14203a'}"/></g>`);
 aluno(x-.4,y+.72,'senta',1);aluno(x+.75,y+.4,'senta',-1);}
// Horta nos pneus: canteiros, frutas e alunos cuidando
const PNEU=['#2b2f38','#e0b030','#2b2f38','#3f7fc4','#2b2f38','#cf4a3c','#f1f1ec'];
function pneu(x,y,i){const[a,b]=p(x,y),c=PNEU[i%7],t=i%4,g=[];
 g.push(`<ellipse cx="0" cy="1.5" rx="13.6" ry="7.6" fill="#000" opacity=".16"/><path d="M-12.5 -5V0A12.5 7.2 0 0 0 12.5 0V-5z" fill="${c}" stroke="#1b1f29" stroke-width=".7"/><ellipse cx="0" cy="-5" rx="12.5" ry="7.2" fill="${c}" stroke="#1b1f29" stroke-width=".7"/><ellipse cx="0" cy="-5" rx="8.6" ry="4.8" fill="#5c3f2a"/>`);
 const f=(u,v,r,k)=>g.push(`<circle cx="${u}" cy="${v}" r="${r}" fill="${k}"/>`);
 if(t===0)for(const[u,v]of[[-4,-6],[3.6,-6.4],[0,-4]]){f(u,v-1.4,3.7,'#5fae45');f(u,v-2,2.1,'#a4d66f');}
 if(t===1){g.push('<path d="M0 -5V-23M-5 -5V-17" stroke="#8a6a45" stroke-width="1.1"/>');for(const[u,v,r]of[[-3,-10,4.6],[3,-11,4.6],[0,-17,4.4]])f(u,v,r,'#3f8a42');for(const[u,v]of[[-4,-9],[3.4,-12],[0,-16.5],[1.5,-8.4]])f(u,v,1.6,'#d8392e');}
 if(t===2){for(const r of[-62,-32,0,32,62])g.push(`<path d="M0 -5Q-3 -12 0 -18Q3 -12 0 -5" fill="${r%60?'#4d9a4a':'#3a8044'}" transform="rotate(${r} 0 -5)"/>`);}
 if(t===3){for(const[u,v,r]of[[-4,-7,3.6],[4,-7,3.6],[0,-8.6,3.8]])f(u,v,r,'#4a9b45');for(const[u,v]of[[-5,-5.6],[-1,-6.4],[3,-5],[5.4,-7]])f(u,v,1.45,'#e23b46');}
 poe(`<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)})" class="luz">${g.join('')}</g>`);}
function mamao(x,y){const[a,b]=p(x,y);let g='<path d="M0 0Q1.5 -18 0 -36" stroke="#8b7355" stroke-width="3.4" fill="none"/>';for(const r of[-100,-68,-34,0,34,68,100])g+=`<path d="M0 -36Q-5 -46 0 -55Q5 -46 0 -36" fill="${r%68?'#3f8a42':'#56a84f'}" transform="rotate(${r} 0 -36)"/>`;for(const[u,v]of[[-3,-31],[3,-31.5],[0,-28]])g+=`<ellipse cx="${u}" cy="${v}" rx="2.3" ry="3.3" fill="#f0a030"/>`;
 poe(`<g transform="translate(${a} ${b})" class="luz">${g}</g>`);}
const HORTA={r:[24.45,16.9,1.95,8.3],d(){const[x,y,w,e]=HORTA.r,q=[p(x,y),p(x+w,y),p(x+w,y+e),p(x,y+e)];poe(`<path d="M${q.map(a=>a.join(' ')).join('L')}z" style="fill:var(--terra);stroke:var(--cerca)" stroke-width=".8"/>`);
 const o=[],pula={'0,1':1,'1,3':1,'0,5':1,'1,6':1};let i=0;for(let l=0;l<8;l++)for(let k=0;k<2;k++){const u=x+.5+k*.95,v=y+.75+l*.98,n=i++;if(!pula[k+','+l])o.push([u+v,()=>pneu(u,v,n+(l>>1))]);}
 for(const[u,v,q2,s]of[[x+.45,y+1.75,'planta',1],[x+1.45,y+3.75,'rega',-1],[x+.4,y+5.7,'planta',1],[x+1.4,y+6.7,'acena',-1]])o.push([u+v,()=>aluno(u,v,q2,s)]);
 o.push([x+w+y,()=>mamao(x+w-.15,y+.1)]);
 o.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());}};
// eixo 'x': banco comprido no sentido do x, encosto atrás; eixo 'y': encosto à esquerda
function banco(x,y,eixo){const w=eixo==='x'?1.25:.36,d=eixo==='x'?.36:1.25,o=.1;
 if(eixo==='x'){cx(x,y,w,.07,.62,0,'madeira');cx(x+.08,y+.12,.1,.2,.24,0,'ferro');cx(x+w-.18,y+.12,.1,.2,.24,0,'ferro');}
 else{cx(x,y,.07,d,.62,0,'madeira');cx(x+.12,y+.08,.2,.1,.24,0,'ferro');cx(x+.12,y+d-.18,.2,.1,.24,0,'ferro');}
 cx(x,y,w,d,.08,.24,'madeira');if(eixo==='x')cx(x,y,w,.07,.32,.32,'madeira');else cx(x,y,.07,d,.32,.32,'madeira');}
function lixeiras(x,y,eixo,n=4){for(let i=0;i<n;i++){const a=eixo==='x'?x+i*.36:x,b=eixo==='x'?y:y+i*.36;cx(a,b,.28,.28,.5,0,'l'+i);cx(a-.02,b-.02,.32,.32,.07,.5,'l'+i);}}
const MOB=[['b',.85,9.3,'x'],['b',13.5,20.8,'x'],['b',12.9,21.3,'y'],['b',21.3,16.3,'x'],
 ['l',13.0,13.5,'x'],['l',11.35,21.2,'y'],['l',5.7,3.6,'y'],['l',19.35,9.6,'x'],['l',5.2,6.0,'x'],['l',17.1,20.6,'y']];
// Cada grupo aparece quando o módulo m é dominado. s: número que fixa a aparência; r: área ocupada; extra: some no celular.
const GENTE=[
 {s:9,m:1,r:[6.4,2.5,1.7,1.5],d(){mesa(7.2,3.2);}},
 {s:3,m:6,r:[9,1,3.4,.9],d(){aluno(9.3,1.7,'chuta',1);bola(10.4,1.75);aluno(11.9,1.5,'corre',-1);}},
 {s:42,m:8,r:HORTA.r,d(){HORTA.d();}},
 {s:5,extra:1,m:3,r:[.2,7.6,1.1,.7],d(){aluno(.5,8.1,'senta',1);aluno(1.15,7.9,'senta',-1);}},
 {s:15,extra:1,m:4,r:[4.4,8.7,1.1,.8],d(){aluno(4.7,9.3,'fala',1);aluno(5.3,9.1,'acena',-1);}},
 {s:28,extra:1,m:7,r:[25,4.6,1.2,1],d(){aluno(25.2,5.3,'fala',1);aluno(25.8,5.1,'pe',-1);}},
 {s:31,extra:1,m:11,r:[10.6,24.9,.8,.6],d(){aluno(10.9,25.3,'anda',-1);}},
 {s:32,m:10,r:[17.6,15.2,1.2,.9],d(){aluno(17.8,15.8,'fala',1);aluno(18.4,15.6,'pe',-1);}},
 {s:17,m:5,r:[14.6,12.0,.9,.8],d(){aluno(14.8,12.3,'fala',1);aluno(15.3,12.1,'pe',-1);aluno(15.2,12.7,'fala',-1);}},
 {s:20,extra:1,m:4,r:[8,15.4,.9,.7],d(){aluno(8.2,15.8,'pe',1);aluno(8.75,15.6,'fala',-1);}},
 {s:22,m:4,r:[9.6,14.2,.3,.3],d(){aluno(9.7,14.35,'anda',1);}},
 {s:7,m:3,r:[2.95,6.9,.35,1],d(){aluno(3.1,7.1,'anda',-1);aluno(3.15,7.7,'anda',-1);}},
 {s:13,m:2,r:[7.5,5,.9,.8],d(){aluno(7.7,5.4,'fala',1);aluno(8.3,5.2,'acena',-1);}},
 {s:30,extra:1,m:9,r:[17.1,13.4,.4,.4],d(){aluno(17.3,13.6,'corre',1);}},
 {s:23,m:11,r:[10.6,19.4,.5,.4],d(){aluno(10.85,19.6,'anda',-1);}},
 {s:24,extra:1,m:11,r:[10.6,22.3,.6,.9],d(){aluno(10.75,22.6,'fala',1);aluno(11.15,22.9,'pe',-1);}},
 {s:26,extra:1,m:12,r:[17.2,8.2,.9,.6],d(){aluno(17.4,8.5,'pe',1);aluno(17.95,8.4,'fala',-1);}}];
const ARV=[[4.2,8],[1.6,8.6],[11.4,11.2],[12,14.6],[15.4,13.4],[13.6,16.8],[13.4,17.6],[14.4,21.4],[12.8,24.6],[10,16.8],[19.3,9.2],[8,.8],[5.8,1],[2.8,1],[22.4,1.2],[25.3,3.4],[25.6,8],[11.7,21.4],[.4,17.6],[8.6,14.4],[.6,1.8]];
NEXO.planta.usarGente({semear,aluno,bola});
NEXO.gente={GENTE,MOB,ARV,semear,banco,lixeiras};
})(globalThis.NEXO);
