// Die letzte Bastion – Darstellung
'use strict';
const V={cv:null,ctx:null,cw:390,ch:600,dpr:1,k:1,s:1,cam:300,camZiel:300,lagen:{},lichter:[],dyn:[],sig:'',nacht:null,berg:0};

function lage(name){let c=V.lagen[name];const w=Math.round(390*V.k),h=Math.round((WY1-WY0)*V.k);if(!c){c=document.createElement('canvas');V.lagen[name]=c}if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.setTransform(V.k,0,0,V.k,0,-WY0*V.k);x.lineJoin=x.lineCap='round';return x}
function weltLicht(px,py,pr,i){V.lichter.push([px/V.k,py/V.k+WY0,pr/V.k,i])}

function groesse(){const f=document.getElementById('feld');V.cw=f.clientWidth;V.ch=f.clientHeight;V.dpr=Math.min(window.devicePixelRatio||1,2);V.s=V.cw/390;V.k=V.s*V.dpr;
 V.cv.width=Math.round(V.cw*V.dpr);V.cv.height=Math.round(V.ch*V.dpr);V.cv.style.width=V.cw+'px';V.cv.style.height=V.ch+'px';RT.dirty=true;kameraZiel();V.cam=V.camZiel}
function kameraZiel(){const offen=document.getElementById('blatt').classList.contains('offen');const bh=offen?document.getElementById('blatt').offsetHeight:0;
 let c=offen?702-(V.ch-bh-4)/V.s:Math.max(704-V.ch/V.s,Math.min(778-V.ch/V.s,60));c=Math.max(WY0,Math.min(WY1-V.ch/V.s,c));if(!offen)c=Math.max(WY0,c);V.camZiel=c}

function sektionsSig(){return S.lauf.abschnitte.map((a,i)=>matIndex(a.lvl)+(a.hp<secMax(i)*.25?'b':'')).join()+'|'+S.lauf.tuerme.map(r=>r.map(t=>t?t.typ:'-').join()).join()+'|'+NIGHT}

function lagenBauen(){
 V.lichter=[];glowSink=weltLicht;JIT=1;
 // ---- Hintergrund ----
 g=lage('bg');sd=7;const day=!NIGHT;
 let s=g.createLinearGradient(0,WY0,0,HOR);s.addColorStop(0,day?'#5f5a50':'#170e0c');s.addColorStop(.7,day?'#8f8570':'#3d1f15');s.addColorStop(1,day?'#b9a47c':'#7a3418');g.fillStyle=s;g.fillRect(0,WY0,390,HOR-WY0+4);
 for(let i=0;i<40;i++)E(rr(0,390),rr(WY0+20,160),rr(30,80),rr(6,14),day?'rgba(70,64,58,.16)':'rgba(30,14,10,.3)',0);
 if(!day){const q=g.createLinearGradient(0,80,0,192);q.addColorStop(0,'rgba(120,30,8,0)');q.addColorStop(1,'rgba(235,90,20,.7)');g.fillStyle=q;g.fillRect(0,80,390,114)}
 const z=[[-5,192]];for(let x=0;x<=400;x+=11)z.push([x,rr(150,172)+(x%22?0:-9)]);z.push([395,192]);P(z,day?'#6e6253':'#4a2416',.7,true,1);
 // Feuerberg (Grundform)
 P([[98,192],[128,168],[150,150],[168,128],[178,117],[186,121],[196,119],[206,122],[214,116],[226,131],[244,152],[268,170],[300,192]],day?'#4a3e34':'#2b1813',1.1,true,1);
 for(let i=0;i<10;i++)L(160+i*7,150-i*2+rr(-3,3),150+i*9,190,'rgba(0,0,0,.25)',.8);
 P([[-5,192],[-5,150],[18,134],[40,152],[62,143],[88,170],[112,186],[118,192]],day?'#3e342c':'#231613',1,true,1.5);P([[285,192],[302,176],[322,150],[340,160],[362,130],[380,146],[398,138],[398,192]],day?'#3e342c':'#231613',1,true,1.5);
 for(const[x,y]of[[18,136],[62,146],[322,153],[362,133]])for(let i=0;i<6;i++)L(x+i*3,y+i*5,x+i*3+5,y+i*5+9,'rgba(0,0,0,.5)',.7);
 s=g.createLinearGradient(0,185,0,640);s.addColorStop(0,day?'#97845a':'#8d7a52');s.addColorStop(.5,day?'#a8936a':'#a08a5c');s.addColorStop(1,day?'#957c52':'#8a7148');g.fillStyle=s;g.fillRect(0,186,390,WY1-186);L(0,186,390,186,INK,1);
 g.beginPath();g.moveTo(205,188);g.bezierCurveTo(150,270,262,380,166,592);g.lineTo(226,592);g.bezierCurveTo(300,380,180,270,216,188);g.fillStyle='rgba(205,180,125,.45)';g.fill();
 for(let i=0;i<150;i++){const y=rr(192,585),k=(y-100)/480;const x=rr(0,390);R()<.7?L(x,y,x+rr(4,12)*k,y-rr(0,2),'rgba(30,18,8,.4)',.8):E(x,y,3*k,1.8*k,'#7d7058',.7)}
 for(const[x,y,q]of[[22,232,.6],[60,206,.4],[372,250,.7],[340,212,.42],[12,400,1.1],[382,470,1.2]])tree(x,y,q);
 for(const[x,y]of[[120,470],[300,520],[70,540],[230,430]]){E(x,y,17,5.5,'#5e4a2c',1);hatch(x-12,y+2,22,3,7)}
 for(const[x,y]of[[100,505],[275,555],[320,470],[180,540],[40,470]]){L(x,y,x+6,y-13,'#6b4b2c',1.3);P([[x+5,y-12],[x+3,y-16],[x+8,y-17]],'#d8cba4',.4)}
 if(!day){g.save();g.globalAlpha=.8;for(const[x,y,q,w]of[[20,214,46,3],[322,205,52,3],[60,262,34,2.4],[352,286,30,2.4]]){g.beginPath();g.moveTo(x-q/2,y);for(let a=-q/2;a<=q/2;a+=6)g.lineTo(x+a,y+rr(-4,4));g.strokeStyle='#d9481a';g.lineWidth=w;g.stroke();g.strokeStyle='#ffb347';g.lineWidth=w*.4;g.stroke();gl0(x,y,q*1.1,.65)}g.restore();
  gl0(196,160,100,.8);for(let i=0;i<9;i++)gl0(i*49,186,62,.5);for(const x of[110,128,256,288,12,378,52,285,150])fire(x,193,rr(.3,.55),34)}
 else{for(const x of[40,128,288,360]){for(let i=0;i<6;i++)E(x+i*4,186-i*9,3+i*1.6,2+i*1.2,'rgba(80,72,64,.25)',0)}}
 // ---- Mauer & Hof ----
 g=lage('mauer');sd=11;
 s=g.createLinearGradient(0,640,0,800);s.addColorStop(0,'#6f5a3a');s.addColorStop(1,'#8a7048');g.fillStyle=s;g.fillRect(0,640,390,WY1-640);
 for(let i=0;i<70;i++)E(rr(0,390),rr(684,WY1),rr(5,10),rr(2.5,4),'rgba(150,130,95,.5)',.5);
 at(60,745,1.2,()=>{shadow(24,6);B(-18,-18,16,16,'#7a5734');L(-18,-18,-2,-2,INK,1);E(8,-9,8,10,'#7a5734',1);L(0,-12,16,-12,INK,1);L(1,-5,15,-5,INK,1)});
 at(330,742,1.25,()=>{shadow(22,6);P([[-18,0],[0,-26],[18,0]],'#8d7a55',1.2);P([[-4,0],[0,-14],[5,0]],'#3a2716',1)});
 at(195,745,1.25,()=>{L(-9,0,9,-5,INK,4);L(9,0,-9,-5,INK,4);gl0(0,-12,110)});
 const A=S.lauf.abschnitte;const br=i=>A[i].hp<secMax(i)*.25;
 const m=i=>MAT[matIndex(A[i].lvl)][2];
 wall(68,600,82,58,m(1),br(1));wall(240,600,82,58,m(3),br(3));gate(148,594,94,66,m(2),br(2));towerSec(-6,574,76,90,m(0),br(0));towerSec(320,574,76,90,m(4),br(4));
 for(const[x,y]of FACKELN){L(x,y+14,x,y,INK,3.4);L(x,y+14,x,y,'#6b4b2c',2);gl0(x,y-5,74)}
 S.lauf.tuerme.forEach((r,si)=>r.forEach((t,sl)=>{if(!t)return;const x=SEK[si].slots[sl],y=SEK[si].dy;if(t.typ=='kessel')gl0(x,y-14,70,.7);if(t.typ=='feuer')gl0(x,y-27,110)}));
 gl0(HELD_X,HELD_Y-40,50,.3);
 // ---- Licht-Ebene ----
 const o=lage('licht');o.fillStyle=NIGHT?'rgba(13,17,32,.6)':'rgba(38,30,22,.18)';o.fillRect(0,WY0,390,WY1-WY0);
 if(NIGHT){o.globalCompositeOperation='destination-out';for(const[x,y,r,i]of V.lichter){const q=r*1.25,a=o.createRadialGradient(x,y,0,x,y,q);a.addColorStop(0,`rgba(0,0,0,${.85*i})`);a.addColorStop(.45,`rgba(0,0,0,${.42*i})`);a.addColorStop(1,'rgba(0,0,0,0)');o.fillStyle=a;o.fillRect(x-q,y-q,2*q,2*q)}
  o.globalCompositeOperation='source-over';const a=o.createLinearGradient(0,420,0,640);a.addColorStop(0,'rgba(0,0,0,0)');a.addColorStop(1,'rgba(0,0,0,.3)');o.fillStyle=a;o.fillRect(0,420,390,220)}
 glowSink=null;JIT=0;RT.dirty=false;V.sig=sektionsSig()}
const FACKELN=[[160,622],[230,622],[82,636],[250,640],[30,604],[360,604]];

// ---------- Feuerberg ----------
function bergStufe(){const L=S.lauf.stufe,b=Math.max(1,Math.round(C('bossAlle')));if(L%b===0)return 1;if((L+1)%b===0)return .55;return NIGHT?.22:0}
function bergZeichnen(t){const st=bergStufe();V.berg+=(st-(V.berg||0))*.02;const I=V.berg;
 // Rauch
 for(let i=0;i<14;i++){const p=(t*.025+i/14)%1,x=196+p*120+Math.sin(t*.3+i)*6,y=112-p*80,r=5+p*28;const a=.32*(1-p);
  g.fillStyle=NIGHT?`rgba(${40+I*120|0},${26+I*20|0},${22},${a})`:`rgba(${105+I*80|0},${100-I*20|0},${94-I*30|0},${a})`;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 if(I>.03){g.save();g.globalAlpha=Math.min(1,I*1.3);P([[179,117],[186,121],[196,119],[206,122],[213,116],[206,113],[186,113]],'#ffb347',0);
  const la=(p,w)=>{g.beginPath();p.forEach((a,i)=>i?g.lineTo(...a):g.moveTo(...a));g.strokeStyle='#e2511a';g.lineWidth=w+1.6;g.stroke();g.strokeStyle='#ffc35a';g.lineWidth=w*.55;g.stroke()};
  la([[195,119],[192,132],[198,143],[190,156],[193,170],[184,186]],2.6*I);if(I>.4){la([[198,143],[208,154],[207,166],[218,180]],1.7);la([[184,120],[174,135],[170,150],[156,163]],1.3*I)}if(I>.8)la([[211,120],[220,136],[232,148]],1.1);
  g.fillStyle='#ffc35a';const n=Math.round(30*I);for(let i=0;i<n;i++){const p=((t*.6+i*.137)%1),x=196+Math.sin(i*12.9)*30*p,y=114-Math.sin(p*Math.PI)*(30+I*40)*(.5+((i*7)%5)/8);g.beginPath();g.arc(x,y,1.1,0,7);g.fill()}
  g.restore();gl0(196,122,90+80*I,.4+I*.6)}}

// ---------- Gegner ----------
function gegnerZeichnen(e,alpha=1){const d=GEGNER[e.typ];let k=tiefenK(e.y);if(e.typ=='boss')k*=BOSSE[e.bnr].k;if(e.typ=='champion')k*=1.2;
 const bob=e.an?0:-Math.abs(Math.sin(e.ph))*1.6*k,lx=e.an&&!d.fern?Math.sin(e.ph*2)*2*k:0;
 g.save();g.globalAlpha=alpha;g.translate(e.x+lx,e.y+bob);g.scale(e.fl?-k:k,k);
 switch(e.typ){case'ork':orc(e.v);break;case'warg':warg();break;case'schwarzork':dark(0);break;case'troll':troll();break;case'ramme':ram();break;case'katapult':kata(Math.max(0,1-e.cd)*0+(e.cd>5.5?1:0));break;case'champion':dark(1);break;case'boss':BOSSE[e.bnr].draw();break}
 g.restore();
 if(e.brand>0&&alpha==1){const st=e.brandSt||1,fs=.9*(1+.22*(st-1));at(e.x,e.y-d.hh*k*.45,k*.9,()=>flame(fs,RT.t*1.3+e.ph));if(st>2)at(e.x-6*k,e.y-d.hh*k*.3,k*.7,()=>flame(fs*.7,RT.t*1.7+e.ph));if(st>3)at(e.x+6*k,e.y-d.hh*k*.6,k*.7,()=>flame(fs*.7,RT.t*1.5+e.ph+2));gl0(e.x,e.y-d.hh*k*.45,30*k*(1+.15*(st-1)),.5)}}
function hoehe(e){let k=tiefenK(e.y);if(e.typ=='boss')k*=BOSSE[e.bnr].k;if(e.typ=='champion')k*=1.2;return(e.typ=='boss'?BOSSE[e.bnr].hh:GEGNER[e.typ].hh)*k}

// ---------- Bild ----------
let letztes=0;
function zeichnen(t){
 const sig=sektionsSig();if(RT.dirty||sig!==V.sig)lagenBauen();
 V.cam+=(V.camZiel-V.cam)*Math.min(1,.22);if(Math.abs(V.camZiel-V.cam)<.3)V.cam=V.camZiel;
 const c=V.ctx,k=V.k,oy=-(V.cam-WY0)*k;
 c.setTransform(1,0,0,1,0,0);c.drawImage(V.lagen.bg,0,oy);
 c.setTransform(k,0,0,k,0,-V.cam*k);c.lineJoin=c.lineCap='round';g=c;JIT=0;V.dyn=[];glowSink=(x,y,r,i)=>V.dyn.push([x,y,r,i]);
 bergZeichnen(t);
 // Gegner
 const liste=RT.gegner.filter(e=>!e.tot);for(const d of RT.tote)liste.push(d);liste.sort((a,b)=>(a.e||a).y-(b.e||b).y);
 for(const x of liste){if(x.e){gegnerZeichnen(x.e,Math.max(0,x.t/.45))}else gegnerZeichnen(x)}
 // Mauer
 c.setTransform(1,0,0,1,0,0);c.drawImage(V.lagen.mauer,0,oy);c.setTransform(k,0,0,k,0,-V.cam*k);
 // Rauch an Breschen
 S.lauf.abschnitte.forEach((a,i)=>{if(a.hp<secMax(i)*.25){const s=SEK[i];for(let j=0;j<5;j++){const p=(t*.25+j/5)%1;g.fillStyle=`rgba(40,32,26,${.4*(1-p)})`;g.beginPath();g.arc(s.x+s.w*.55+Math.sin(t+j)*6,s.top-p*50,4+p*12,0,7);g.fill()}}});
 // Verteidiger
 const rec={};for(const f of RT.fx)if(f.art=='rec')rec[f.si+'_'+f.sl]=f.t/.3;
 S.lauf.tuerme.forEach((r,si)=>{const n=slotsFrei(si);r.forEach((tu,sl)=>{const x=SEK[si].slots[sl],y=SEK[si].dy;if(tu){at(x,y,.92,()=>TURM_ZEICHNUNG[tu.typ](rec[si+'_'+sl]||0,t+si+sl))}else if(sl<n){g.globalAlpha=.55;E(x,y-1,7,2.4,'rgba(255,230,170,.25)',.6);g.globalAlpha=1}})});
 if(heldWeg()){L(HELD_X,HELD_Y,HELD_X,HELD_Y-34,INK,2);P([[HELD_X,HELD_Y-34],[HELD_X+16,HELD_Y-30],[HELD_X,HELD_Y-25]],'#3d4a2d',1)}
 // Fackeln
 FACKELN.forEach(([x,y],i)=>{at(x,y+1,1,()=>flame(.65,t*1.1+i*1.7))});at(195,742,1.25,()=>flame(1.3,t+3));
 for(const f of RT.fx){if(f.art=='falle'){const a=f.t/.6;g.strokeStyle=`rgba(60,40,20,${a})`;g.lineWidth=2;for(let i=0;i<8;i++){const w=i*.785;L(f.x+Math.cos(w)*10,f.y+Math.sin(w)*4,f.x+Math.cos(w)*(18+(1-a)*14),f.y+Math.sin(w)*(7+(1-a)*5)-6,`rgba(150,140,120,${a})`,2)}}}
 for(const f of RT.fx){if(f.art=='oel'){const a=f.t/.5;g.fillStyle=`rgba(240,138,42,${.55*a})`;for(let i=0;i<6;i++){g.beginPath();g.arc(f.x+(i-2.5)*9,f.y-4-Math.sin(i)*3,6*(1.5-a)+2,0,7);g.fill()}gl0(f.x,f.y,60,.5*a)}}
 // Funken
 if(NIGHT||V.berg>.5){g.fillStyle='rgba(255,170,80,.85)';for(let i=0;i<34;i++){const p=(t*.04+i*.0731)%1,x=(i*97.3+Math.sin(t*.5+i)*14)%390,y=620-p*480;g.beginPath();g.arc(x,y,.6+((i*13)%5)/6,0,7);g.fill()}}
 // Licht
 c.setTransform(1,0,0,1,0,0);c.drawImage(V.lagen.licht,0,oy);
 if(V.dyn.length){c.globalCompositeOperation='lighter';const f=NIGHT?.32:.16;for(const[x,y,r,i]of V.dyn.slice(0,40)){const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,`rgba(255,140,50,${f*i})`);a.addColorStop(.45,`rgba(200,80,20,${f*i*.35})`);a.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r)}c.globalCompositeOperation='source-over'}
 // Geschosse (über dem Dunkel)
 c.setTransform(k,0,0,k,0,-V.cam*k);glowSink=(x,y,r,i)=>V.dyn2.push([x,y,r,i]);V.dyn2=[];
 for(const p of RT.geschosse){if(p.e&&!p.e.tot){p.x1=p.e.x;p.y1=p.e.y-hoehe(p.e)*.5}geschossZeichnen(p)}
 for(const f of RT.fx)if(f.art=='treffer')trefferZeichnen(f);
 if(V.dyn2.length){c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='lighter';for(const[x,y,r,i]of V.dyn2.slice(0,30)){const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,`rgba(255,150,60,${.4*i})`);a.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r)}c.globalCompositeOperation='source-over'}
 // Balken
 c.setTransform(k,0,0,k,0,-V.cam*k);glowSink=null;
 if(RT.fokus&&!RT.fokus.tot){const e=RT.fokus,h=hoehe(e),w=Math.max(18,(e.typ=='boss'?60*BOSSE[e.bnr].k:GEGNER[e.typ].breit)*tiefenK(e.y)*.6),p=1+Math.sin(t*6)*.08;g.strokeStyle='#e0301a';g.lineWidth=2.2;g.beginPath();g.ellipse(e.x,e.y,w*p,w*.32*p,0,0,7);g.stroke();const y=e.y-h-(e.typ=='boss'?4:20);P([[e.x,y+9],[e.x-6,y],[e.x+6,y]],'#e0301a',1.2)}else RT.fokus=null;
 for(const e of RT.gegner){if(e.tot||e.typ=='boss')continue;const h=hoehe(e),w=e.typ=='champion'?40:Math.max(14,GEGNER[e.typ].breit*tiefenK(e.y)*.8);hpBar(e.x,e.y-h-6,w,e.hp/e.max,e.typ=='champion'?'#d08a1e':'#a52a17');if(e.typ=='champion')T('Champion',e.x,e.y-h-10,12,NIGHT?'#f0d9a0':'#2a1508','center')}
 if(!heldWeg()){g.save();at(HELD_X,HELD_Y,1,()=>heroFig(RT.heldRec>0?1:0,heldFarben()));g.restore()}
 bgZeichnen(t);
 S.lauf.abschnitte.forEach((a,i)=>{const s=SEK[i],x=Math.max(6,s.x+8),w=Math.min(384,s.x+s.w-8)-x,p=a.hp/secMax(i),y=680;g.fillStyle='rgba(16,9,4,.92)';g.fillRect(x-1.5,y-1.5,w+3,10);g.fillStyle='#463420';g.fillRect(x,y,w,7);g.fillStyle=p<.3?'#d0401a':'#b8953f';g.fillRect(x,y,w*p,7);if(a.bresche&&Math.sin(t*8)>-.3){const cx=x+w/2;P([[cx,y-22],[cx-10,y-5],[cx+10,y-5]],'#c0301a',1.4);T('!',cx,y-8,13,'#fff2d0','center')}});
}
function miniBild(cv,fn,s=1,dy=0){const x=cv.getContext('2d'),d=Math.min(window.devicePixelRatio||1,2);cv.width=cv.clientWidth*d||60*d;cv.height=cv.clientHeight*d||54*d;x.setTransform(d,0,0,d,0,0);x.lineJoin=x.lineCap='round';const og=g,ogs=glowSink,oj=JIT;g=x;glowSink=null;JIT=0;at(cv.width/d/2,cv.height/d-6+dy,s,fn);g=og;glowSink=ogs;JIT=oj}

function geschossZeichnen(p){const q=Math.min(1,p.t/p.d),dx=p.x1-p.x0,dy=p.y1-p.y0,dist=Math.hypot(dx,dy);
 const bogen=p.art=='stein'||p.art=='feuer'?dist*.28:p.art=='fels'?90:dist*.08;
 const pos=u=>[p.x0+dx*u,p.y0+dy*u-Math.sin(u*Math.PI)*bogen];
 const[x,y]=pos(q),[xa,ya]=pos(Math.max(0,q-.04)),a=Math.atan2(y-ya,x-xa);
 if(p.art=='pfeil'||p.art=='bolzen'){const l=p.art=='bolzen'?30:22,w=p.art=='bolzen'?3.6:2.6;
  // Spur
  g.beginPath();for(let i=0;i<=6;i++){const[u,v]=pos(Math.max(0,q-.05-i*.03));i?g.lineTo(u,v):g.moveTo(u,v)}g.strokeStyle='rgba(255,236,190,.35)';g.lineWidth=w*.8;g.stroke();
  g.save();g.translate(x,y);g.rotate(a);L(-l,0,0,0,INK,w+1.2);L(-l,0,-3,0,p.art=='bolzen'?'#8f8a82':'#c9a46a',w*.55);
  P([[2,0],[-5,-w*1.2],[-4,0],[-5,w*1.2]],'#e8e2d0',.8);P([[-l,0],[-l-5,-w*1.3],[-l+5,0]],'#a8301c',.6);P([[-l,0],[-l-5,w*1.3],[-l+5,0]],'#f0e6c8',.6);g.restore()}
 else if(p.art=='stein'||p.art=='fels'){for(let i=1;i<5;i++){const[u,v]=pos(Math.max(0,q-i*.035));E(u,v,4.5-i*.6,4-i*.6,`rgba(60,48,36,${.45-i*.08})`,0)}const r=p.art=='fels'?6:5;E(x,y,r,r*.9,'#9a9080',1.4);E(x-1.5,y-1.5,r*.35,r*.3,'#c9c0ae',0)}
 else if(p.art=='feuer'){for(let i=1;i<7;i++){const[u,v]=pos(Math.max(0,q-i*.03));g.fillStyle=`rgba(240,110,30,${.5-i*.06})`;g.beginPath();g.arc(u,v,5-i*.5,0,7);g.fill()}E(x,y,5,5,'#ffcf5a',1);E(x,y,2.4,2.4,'#fff4c0',0);gl0(x,y,60,.7)}
 else if(p.art=='licht')bgLicht(p,x,y)}
function trefferZeichnen(f){const q=1-f.t/.35;
 if(f.a=='stein'||f.a=='fels'){g.strokeStyle=`rgba(90,70,45,${.7*(1-q)})`;g.lineWidth=2;g.beginPath();g.ellipse(f.x,f.y,6+q*18,3+q*8,0,0,7);g.stroke();for(let i=0;i<5;i++){const w=i*1.26;E(f.x+Math.cos(w)*q*14,f.y-Math.sin(w)*q*10-q*6,2,2,`rgba(120,100,70,${1-q})`,0)}}
 else if(f.a=='feuer'){g.fillStyle=`rgba(255,140,40,${.8*(1-q)})`;g.beginPath();g.arc(f.x,f.y,4+q*16,0,7);g.fill();gl0(f.x,f.y,50,1-q)}
 else{g.strokeStyle=`rgba(255,240,200,${1-q})`;g.lineWidth=1.6;for(let i=0;i<4;i++){const w=i*1.57+.7,r0=2+q*3,r1=5+q*8;g.beginPath();g.moveTo(f.x+Math.cos(w)*r0,f.y+Math.sin(w)*r0);g.lineTo(f.x+Math.cos(w)*r1,f.y+Math.sin(w)*r1);g.stroke()}}}

function heldFarben(){const A=S.lauf.ausr||{},F={};const um=['#3d4a2d','#3f5a2a','#2f4560','#4a2f5a','#6a4520','#5a1f1a','#5a4a18'];if(A.umhang){F.umhang=um[A.umhang.sel];F.kapuze=um[A.umhang.sel]}if(A.bogen&&A.bogen.sel)F.bogen=SEL_FARBE[A.bogen.sel];if(A.koecher&&A.koecher.sel)F.koecher=SEL_FARBE[A.koecher.sel];return F}
