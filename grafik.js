// Die letzte Bastion – Grafik (alles per Code gezeichnet)
'use strict';
let g=null;            // aktueller Zeichenkontext
let JIT=0;             // Zitter-Linien (nur fuer feste Ebenen)
let NIGHT=false;
let glowSink=null;     // (px,py,pr,i) Lichtquellen in Pixelkoordinaten
let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+(b-a)*R();
const INK='#1a110a',FONT="Palatino,'Palatino Linotype','Book Antiqua',Georgia,serif";
const DK='rgba(8,5,4,.4)';
function P(pts,fill,lw=1,close=true,j=.5){j*=JIT;g.beginPath();for(let i=0;i<pts.length;i++){const p=pts[i],x=j?p[0]+rr(-j,j):p[0],y=j?p[1]+rr(-j,j):p[1];i?g.lineTo(x,y):g.moveTo(x,y)}if(close)g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(lw){g.strokeStyle=INK;g.lineWidth=lw;g.stroke()}}
function E(x,y,a,b,fill,lw=1,rot=0){g.beginPath();g.ellipse(x,y,Math.max(a,.01),Math.max(b,.01),rot,0,7);if(fill){g.fillStyle=fill;g.fill()}if(lw){g.strokeStyle=INK;g.lineWidth=lw;g.stroke()}}
function L(x1,y1,x2,y2,c=INK,w=1){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function B(x,y,w,h,f,lw=1,j=.4){P([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],f,lw,true,j)}
function at(x,y,s,fn,fl){g.save();g.translate(x,y);g.scale(fl?-s:s,s);fn();g.restore()}
function T(t,x,y,sz,c,al='left',w=700){g.font=`${w} ${sz}px ${FONT}`;g.textAlign=al;g.textBaseline='alphabetic';g.fillStyle=c;g.fillText(t,x,y)}
function hatch(x,y,w,h,n,c='rgba(20,12,6,.35)'){if(!JIT)return;for(let i=0;i<n;i++){const a=x+R()*w,b=y+R()*h;L(a,b,a+rr(3,8),b-rr(2,5),c,.6)}}
function gl0(x,y,r,i=.9){if(!glowSink)return;const m=g.getTransform();glowSink(m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f,r*Math.abs(m.d),i)}
function eyes(a,b,y,r=1){const c=NIGHT?'#ffb340':'#e8b23c';if(NIGHT){g.fillStyle='rgba(255,110,30,.35)';g.beginPath();g.arc(a,y,r*2.6,0,7);g.arc(b,y,r*2.6,0,7);g.fill()}E(a,y,r,r*.8,c,0);if(b!==a)E(b,y,r,r*.8,c,0)}
function shadow(a,b){E(0,0,a,b,'rgba(15,8,3,.4)',0)}

// ---------- Gegner (Fuss bei 0,0) ----------
function orc(v=0){shadow(12,3.6);const sk=['#50563a','#5a5138','#474d40'][v%3],lt='#3b2c20',me='#5d5852';
 P([[-7,-27],[-1,-27],[-2,-14],[-3,-1],[-9,0],[-8,-13]],lt,.9);P([[1,-27],[7,-27],[10,-14],[10,0],[4,-1],[3,-14]],lt,.9);
 P([[-9,-13],[-3,-14],[-3,-3],[-9,-3]],me,.7);P([[4,-14],[10,-13],[10,-3],[4,-3]],me,.7);P([[1,-27],[4,-27],[5,-2],[3,-2]],DK,0);
 P([[8,-46],[13,-43],[18,-34],[20,-28],[16,-26],[12,-32],[7,-38]],sk,.9);L(18,-22,20,-34,INK,2.6);
 if(v%3==0)P([[18,-33],[16,-52],[19,-64],[24,-55],[21,-50],[24,-46],[21,-33]],'#8b867d',.9);
 else if(v%3==1){L(18,-20,19,-66,INK,2.4);L(18,-20,19,-66,'#574029',1.2);P([[19,-66],[29,-70],[28,-60],[31,-52],[19,-55]],'#837d74',.9);P([[19,-64],[13,-61],[19,-57]],'#837d74',.7)}
 else{L(18,-8,18,-76,INK,2.3);L(18,-8,18,-76,'#574029',1.1);P([[15,-72],[18,-86],[21,-72],[18,-69]],'#8b867d',.8);L(18,-69,24,-64,'#6e1f15',1.6)}
 P([[-11,-47],[-4,-50],[5,-50],[11,-46],[8,-34],[8,-25],[-8,-25],[-8,-34]],'#42301f',1);P([[2,-50],[11,-46],[8,-34],[8,-25],[3,-25]],DK,0);
 for(let i=0;i<4;i++)L(-8,-43+i*4.4,8,-42+i*4.4,'rgba(10,6,3,.55)',.7);
 P([[-9,-28],[9,-28],[8,-23],[5,-15],[2,-21],[-1,-14],[-4,-21],[-8,-16]],'#2f2219',.8);E(0,-26,2,2,me,.6);
 P([[-14,-45],[-9,-51],[-3,-49],[-5,-42],[-13,-39]],me,.9);P([[-13,-46],[-17,-54],[-9,-50]],me,.7);P([[13,-44],[9,-50],[4,-49],[5,-42],[12,-39]],'#4c4742',.9);
 P([[-5,-57],[-11,-59],[-5,-53]],sk,.7);P([[5,-57],[11,-59],[5,-53]],sk,.7);
 P([[-5,-58],[-3,-62],[3,-62],[5,-58],[5,-52],[3,-46],[-3,-46],[-5,-52]],sk,.9);P([[1,-62],[5,-58],[5,-52],[3,-46],[1,-46]],DK,0);
 if(v%2==0)P([[-6,-55],[-6,-61],[-2,-65],[2,-65],[6,-61],[6,-55],[2,-57],[0,-52],[-2,-57]],me,.9);else{for(let i=-4;i<5;i+=2)L(i,-61,i*1.5,-67,INK,1.1)}
 P([[-5,-55.6],[-.6,-54],[-.6,-52.6],[-5,-54]],'#140c08',0);P([[5,-55.6],[.6,-54],[.6,-52.6],[5,-54]],'#140c08',0);eyes(-2.6,2.6,-53.7,.62);
 L(-3,-49,3,-49,INK,.9);L(-2.6,-48.6,-2.9,-51,'#c9bb95',.8);L(2.6,-48.6,2.9,-51,'#c9bb95',.8);
 P([[-18,-40],[-8,-42],[-4,-35],[-6,-21],[-12,-14],[-19,-21],[-21,-33]],'#4d3722',1.1);L(-13,-41,-12,-15,INK,.7);L(-17,-40,-17,-19,INK,.5);L(-20,-30,-5,-31,me,2.2);E(-12.5,-30,3,3.2,me,.8);P([[-10,-41],[-4,-35],[-6,-21],[-12,-14]],DK,0)}
function dark(ch,pal){shadow(13,4);let a=ch?'#4a211a':'#2e2b2b',m=ch?'#6b4c30':'#46423f',m2=ch?'#553a25':'#383432';if(pal=='asche'){a='#1c1a1c';m='#3a3438';m2='#262226'}
 if(ch){L(-11,-12,-11,-98,INK,2.6);P([[-11,-98],[-34,-94],[-28,-82],[-35,-68],[-11,-74]],pal=='asche'?'#2a2a2e':'#5e170f',1);}
 P([[-13,-60],[13,-60],[17,-8],[9,-12],[0,-7],[-9,-12],[-17,-8]],'#1d1818',.9);
 P([[-8,-33],[-1,-33],[-2,0],[-9,0]],m2,.9);P([[1,-33],[8,-33],[10,0],[3,0]],m2,.9);E(-5.5,-18,3.2,3.6,m,.7);E(6,-18,3.2,3.6,m,.7);
 L(18,0,18,-92,INK,2.6);L(18,0,18,-92,'#4d3826',1.3);P([[15.5,-86],[18,-104],[20.5,-86]],'#8f897f',.8);P([[19,-85],[28,-91],[26,-80],[20,-76]],'#8f897f',.8);
 P([[9,-58],[15,-54],[20,-45],[17,-41],[11,-46]],m2,.9);
 P([[-11,-59],[11,-59],[8,-42],[8,-30],[-8,-30],[-8,-42]],a,1);P([[2,-59],[11,-59],[8,-42],[8,-30],[2,-30]],DK,0);for(let i=0;i<5;i++){L(-8,-54+i*5,0,-52+i*5,'rgba(0,0,0,.6)',.8);L(8,-54+i*5,0,-52+i*5,'rgba(0,0,0,.6)',.8)}
 P([[-9,-34],[9,-34],[7,-18],[0,-13],[-7,-18]],m2,.9);
 P([[-16,-54],[-12,-62],[-4,-61],[-6,-53],[-15,-48]],m,.9);P([[-15,-57],[-21,-67],[-10,-61]],m,.7);P([[16,-54],[12,-62],[4,-61],[6,-53],[15,-48]],m2,.9);P([[15,-57],[21,-67],[10,-61]],m2,.7);
 P([[-5.5,-70],[-3,-76],[0,-79],[3,-76],[5.5,-70],[5,-62],[0,-57],[-5,-62]],m,1);P([[0,-79],[3,-76],[5.5,-70],[5,-62],[0,-57]],DK,0);P([[-1.2,-78],[0,-92],[1.6,-78]],ch?'#8d2416':'#211d1d',.7);if(ch){P([[-5,-72],[-13,-82],[-4,-76]],'#8f897f',.8);P([[5,-72],[13,-82],[4,-76]],'#8f897f',.8)}
 P([[-4.4,-69],[0,-67],[4.4,-69],[4,-66.4],[0,-64.6],[-4,-66.4]],'#070404',0);eyes(-2.2,2.2,-67,.66);L(0,-64,0,-58,INK,.9);
 P([[-20,-50],[-11,-54],[-3,-50],[-4,-27],[-11.5,-14],[-19,-27]],'#33302f',1.2);L(-15,-43,-9,-25,'#7e2418',1.4);L(-11.5,-44,-7,-31,'#7e2418',1.4);P([[-11,-54],[-3,-50],[-4,-27],[-11.5,-14]],DK,0)}
function warg(pale){shadow(25,4.5);const f=pale?'#6d645a':'#3f352c',d=pale?'#4e473f':'#2c251f';
 P([[-16,-22],[-9,-20],[-13,-11],[-10,0],[-15,0],[-19,-10]],d,.8);P([[8,-18],[14,-18],[17,-9],[21,0],[16,0],[11,-8]],d,.8);
 P([[-22,-26],[-30,-22],[-39,-12],[-34,-25],[-24,-31]],f,.8);
 P([[-24,-27],[-14,-31],[-2,-29],[8,-35],[17,-33],[19,-22],[12,-14],[2,-16],[-8,-18],[-16,-14],[-22,-18]],f,1);P([[-22,-18],[-8,-22],[2,-20],[19,-24],[12,-14],[2,-16],[-8,-18],[-16,-14]],DK,0);
 P([[-22,-20],[-14,-20],[-17,-10],[-22,0],[-27,0],[-23,-10]],f,.9);P([[4,-20],[11,-20],[9,-9],[6,0],[1,0],[4,-9]],f,.9);
 for(let i=0;i<15;i++){const x=-20+i*2.5,y=i<7?-30:-31-(i-7)*.6;L(x,y,x-5,y-(3+((i*7)%5)*.8),INK,1)}
 P([[9,-36],[14,-44],[16,-38],[20,-45],[21,-37],[27,-33],[37,-27],[36,-23],[28,-21],[20,-20],[12,-24]],f,1);P([[22,-24],[35,-23.5],[31,-17],[21,-18]],'#2a0c08',.8);for(let i=0;i<5;i++)P([[23+i*2.5,-24],[23.9+i*2.5,-20.8],[24.8+i*2.5,-24]],'#c9bb95',.2,true,0);P([[12,-30],[20,-28],[20,-20],[12,-24]],DK,0);
 L(21,-34,27,-31.5,INK,1.3);eyes(24,24,-31,.9)}
function troll(stein){shadow(27,6.5);const k=stein?'#6b6658':'#5b584c',d=stein?'#514d42':'#454238';
 P([[-17,-38],[-3,-36],[-5,-18],[-5,0],[-19,0],[-18,-18]],d,1.1);P([[17,-38],[3,-36],[5,-18],[6,0],[20,0],[18,-18]],d,1.1);for(const a of[-16,-12,-8,9,13,17])L(a,0,a,-3,INK,.8);
 P([[20,-86],[31,-76],[36,-56],[36,-36],[38,-26],[29,-25],[27,-42],[21,-60]],k,1.1);P([[28,-78],[36,-56],[36,-36],[38,-26],[33,-26],[31,-50]],DK,0);
 P([[-26,-84],[-14,-94],[14,-94],[26,-84],[25,-66],[18,-48],[17,-34],[-17,-34],[-18,-48],[-25,-66]],k,1.3);P([[4,-94],[14,-94],[26,-84],[25,-66],[18,-48],[17,-34],[5,-34]],DK,0);
 g.beginPath();g.moveTo(-18,-72);g.quadraticCurveTo(-8,-64,0,-72);g.quadraticCurveTo(8,-64,18,-72);g.moveTo(0,-72);g.lineTo(0,-42);g.moveTo(-9,-58);g.lineTo(9,-58);g.moveTo(-9,-50);g.lineTo(9,-50);g.strokeStyle='rgba(15,9,5,.6)';g.lineWidth=1;g.stroke();
 P([[-19,-40],[19,-40],[15,-20],[8,-27],[2,-14],[-5,-26],[-13,-18]],'#33251a',1);
 L(-23,-84,19,-42,INK,3.2);for(let i=0;i<9;i++)E(-21+i*4.9,-82+i*4.9,2.3,1.5,'#6b665f',.6,.8);
 P([[-7,-99],[-4,-105],[4,-105],[7,-99],[8,-91],[4,-83],[-4,-83],[-8,-91]],k,1.1);P([[1,-105],[7,-99],[8,-91],[4,-83],[1,-83]],DK,0);P([[-6.5,-98],[0,-95.5],[6.5,-98],[6,-94],[-6,-94]],'#17100b',0);eyes(-3,3,-95,.8);L(0,-94,0,-91,INK,1.6);L(-4.5,-87.5,4.5,-87.5,INK,1.1);P([[-4.6,-87],[-5,-92],[-2.8,-87]],'#b5a884',.5,true,0);P([[4.6,-87],[5,-92],[2.8,-87]],'#b5a884',.5,true,0);P([[-6,-101],[-13,-110],[-4,-105]],'#6f6753',.8);P([[6,-101],[13,-110],[4,-105]],'#6f6753',.8);
 P([[-22,-84],[-34,-80],[-41,-98],[-34,-103],[-29,-93],[-20,-92]],k,1.1);P([[-34,-96],[-41,-95],[-51,-138],[-43,-146],[-35,-141]],'#453120',1.2);B(-47,-128,11,3,'#57524c',.7);B(-45,-112,9,3,'#57524c',.7);for(const[a,b]of[[-50,-134],[-36,-135],[-47,-119],[-36,-120]])P([[a-1.5,b],[a+(a<-43?-7:7),b-3],[a+1.5,b+4]],'#8b867d',.7)}
function ram(){shadow(34,9);for(const a of[-27,27]){E(a,-8,5,10,'#4b3420',1.4);E(a,-8,2,3,'#8a8680',.8)}
 B(-24,-38,4,32,'#5d4128');B(20,-38,4,32,'#5d4128');P([[-32,-36],[0,-60],[32,-36],[27,-32],[0,-51],[-27,-32]],'#6b4b2e',1.4);P([[-32,-36],[0,-60],[0,-74],[-26,-52]],'#553a24',1.2);P([[32,-36],[0,-60],[0,-74],[26,-52]],'#634530',1.2);for(let i=1;i<5;i++){L(-32+i*6.4,-36-i*4.8,-26+i*5.2,-52-i*4.4,INK,.7);L(32-i*6.4,-36-i*4.8,26-i*5.2,-52-i*4.4,INK,.7)}
 L(-9,-46,-8,-28,'#2b241f',1.6);L(9,-46,8,-28,'#2b241f',1.6);
 E(0,-24,12,12,'#4b4643',1.6);P([[-9,-28],[-18,-38],[-5,-34]],'#8a8680',1);P([[9,-28],[18,-38],[5,-34]],'#8a8680',1);P([[-7,-22],[0,-30],[7,-22],[4,-13],[-4,-13]],'#6a6460',1);eyes(-3,3,-22,1.2)}
function kata(arm=0){shadow(26,6);E(-17,-7,7,8,'#4b3420',1.2);E(17,-7,7,8,'#4b3420',1.2);B(-20,-16,40,6,'#5d4128');P([[-12,-16],[-3,-38],[2,-38],[-5,-16]],'#5d4128');P([[12,-16],[3,-38],[-2,-38],[5,-16]],'#6b4b2e');
 const a=-1.2+arm*1.0,ex=-5+Math.cos(a)*52,ey=-10+Math.sin(a)*52;L(-5,-10,ex,ey,INK,5);L(-5,-10,ex,ey,'#6b4b2e',3);if(arm<.5){E(ex,ey-3,7,5,'#3a2a1b');E(ex,ey-7,5,5,'#ff9a3a',.8);gl0(ex,ey-7,46)}}
function hpBar(x,y,w,p,c='#a52a17'){g.fillStyle='#140c07';g.fillRect(x-w/2-1,y-1,w+2,5);g.fillStyle='#3a271a';g.fillRect(x-w/2,y,w,3);g.fillStyle=c;g.fillRect(x-w/2,y,w*Math.max(0,Math.min(1,p)),3)}
function flame(s=1,t=0){const f=1+Math.sin(t*13)*.08+Math.sin(t*7.3)*.06;g.save();g.scale(s,s*f);P([[-5,0],[-6,-7],[-2,-12],[-1+Math.sin(t*9),-20],[4,-12],[6,-6],[4,0]],'#e2661a',.6);P([[-3,0],[-3,-6],[0,-12],[3,-5],[2,0]],'#ffd56a',0);g.restore()}
function fire(x,y,s=1,r=60,t=0){at(x,y,1,()=>flame(s,t));gl0(x,y-8*s,r)}

// ---------- Bosse ----------
const BOSSE=[
 {name:'Krallmaul der Schlächter',draw:()=>dark(1),k:1.7,hh:100},
 {name:'Murgrak Steinfresser',draw:()=>troll(1),k:1.35,hh:118},
 {name:'Fangmutter',draw:()=>warg(1),k:1.9,hh:50},
 {name:'Der Aschenhauptmann',draw:()=>dark(1,'asche'),k:1.85,hh:100},
];

// ---------- Mauer ----------
const ST=['#8b8270','#7d7563','#968c78','#857b68'],WD=['#7a5734','#6c4b2c','#85613b','#735030'],IR=['#5a5856','#4d4b4a','#656260'];
function stones(x,y,w,h,rh,reg){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#4c4437';g.fillRect(x,y,w,h);for(let r=0,b=y;b<y+h;r++,b+=rh){let a=x-(r%2?rh*.9:0);while(a<x+w){const bw=reg?rh*1.9:rr(rh*.9,rh*2.1);B(a+.4,b+.4,bw-.8,rh-.8,ST[R()*4|0],.7,reg?.2:.8);if(R()<.3)hatch(a+2,b+rh*.5,bw*.5,rh*.4,2);a+=bw}}g.restore()}
function logs(x,y,w,h,pt,neat){const n=Math.max(1,Math.round(w/(neat?9:8))),q=w/n;for(let i=0;i<n;i++){const a=x+i*q,t=neat?0:rr(-3,3);P(pt?[[a,y+h],[a,y+t],[a+q/2,y-9+t],[a+q,y+t],[a+q,y+h]]:[[a,y],[a+q,y],[a+q,y+h],[a,y+h]],WD[R()*4|0],.9,true,.3);L(a+q*.35,y+6,a+q*.35,y+h-rr(3,h*.5),'rgba(20,10,4,.4)',.6)}}
function plates(x,y,w,h,kind){const n=Math.max(1,Math.round(w/24)),q=w/n;const pal=kind==1?['#33323a','#2b2a32','#3b3a43']:kind==2?['#2a1616','#341a18','#241212']:IR;
 for(let i=0;i<n;i++)for(let k=0;k<2;k++){const a=x+i*q,b=y+k*h/2;B(a,b,q,h/2,pal[R()*3|0],1,.2);L(a+2,b+2,a+q-3,b+2,kind==2?'rgba(255,120,60,.25)':'rgba(255,230,190,.22)',.8);for(const[c,d]of[[3,3.5],[q-3,3.5],[3,h/2-3.5],[q-3,h/2-3.5]])E(a+c,b+d,1.1,1.1,kind==1?'#c9973f':kind==2?'#8d2416':'#8c8780',.4);if(!kind&&R()<.5)L(a+rr(4,q-4),b+4,a+rr(4,q-4),b+h/2-4,'rgba(130,70,35,.5)',1.6)}
 if(kind==2){g.save();g.globalCompositeOperation='lighter';for(let i=1;i<n;i++){const a=x+i*q;L(a,y+2,a,y+h-2,'rgba(255,80,20,.55)',1.6)}L(x+2,y+h/2,x+w-2,y+h/2,'rgba(255,80,20,.55)',1.6);g.restore();gl0(x+w/2,y+h/2,w*.5,.35)}}
function scales(x,y,w,h){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#1d2a22';g.fillRect(x,y,w,h);const r=6.5;for(let row=0,b=y-2;b<y+h+r;row++,b+=r*.8){for(let a=x-(row%2?r:0);a<x+w+r;a+=r*2){g.beginPath();g.arc(a,b,r,0,Math.PI);g.closePath();g.fillStyle=['#2f4a3a','#28402f','#355343'][(row+a|0)%3];g.fill();g.strokeStyle=INK;g.lineWidth=.8;g.stroke();g.beginPath();g.arc(a,b+1,r*.55,.3,Math.PI-.3);g.strokeStyle='rgba(200,230,170,.25)';g.lineWidth=.8;g.stroke()}}g.restore();g.strokeStyle=INK;g.lineWidth=1;g.strokeRect(x,y,w,h)}
function band(x,y,w,c='#4b4846'){B(x,y,w,5,c,.9,.2);for(let a=x+5;a<x+w-2;a+=10)E(a,y+2.5,1.1,1.1,'#9a948a',.4)}
function zinne(m,i,zn){if(m<6)return ST[i%4];if(m<8)return ST[i%3];if(m<9)return IR[i%3];if(m==9)return '#33323a';if(m==10)return '#2a1616';return '#28402f'}
function wall(x,y,w,h,m,br){
 const zn=Math.max(2,Math.round(w/17)),q=w/zn;
 if(m<3)logs(x,y-17,w,20,true,m>0);else for(let i=0;i<zn;i++){if(br&&i>zn*.35&&i<zn*.75)continue;const a=x+i*q+q*.14;B(a,y-16,q*.72,18,zinne(m,i,zn),1);if(m>=5)B(a-1,y-18,q*.72+2,4,m<8?'#a09680':m<9?'#77736d':m==9?'#c9973f':m==10?'#d2541c':'#9fc28a',.8);if(m==6||m==7)B(a,y-9,q*.72,3.4,'#4b4846',.7);if(m>=9)P([[a+q*.2,y-18],[a+q*.36,y-27],[a+q*.52,y-18]],m==10?'#5a1a12':m==11?'#c8c0a0':'#33323a',.8)}
 B(x,y,w,13,m<4?'#8a6740':m<8?'#9c927d':m<10?'#6d6964':m==10?'#4a2a24':'#4a5a4c',1);for(let a=x+8;a<x+w;a+=m<4?9:15)L(a,y+1,a-2,y+12,'rgba(20,12,6,.45)',.7);
 const t=y+13;
 if(m==0){logs(x,t,w,h,false);L(x,t+h*.3,x+w,t+h*.34,'#b99a62',2)}
 else if(m==1){logs(x,t,w,h,false,1);B(x,t+6,w,6,'#5d4128');B(x,t+h-14,w,6,'#5d4128');for(let a=x;a+26<=x+w+1;a+=26)P([[a,t+h-10],[a+4,t+h-10],[a+26,t+10],[a+22,t+10]],'#664629',.9)}
 else if(m==2){logs(x,t,w,h,false,1);B(x,t+6,w,6,'#5d4128');stones(x,t+h*.62,w,h*.38,8)}
 else if(m==3){stones(x,t+h*.3,w,h*.7,9);logs(x,t,w,h*.3,false,1);for(let a=x+2;a<x+w;a+=24)B(a,t,5,h,'#5d4128',.9)}
 else if(m==4)stones(x,t,w,h,9);
 else if(m>=5&&m<8){stones(x,t,w,h,10.5,1);for(let a=x+w*.2;a<x+w-8;a+=w*.5)P([[a,t+4],[a+9,t+4],[a+12,t+h],[a-3,t+h]],'#8f8571',1);if(m>=6){band(x,t+5,w);band(x,t+h-13,w)}if(m==7)plates(x+w*.33,t+12,w*.34,h-27)}
 else if(m<11)plates(x,t,w,h,m==8?0:m==9?1:2);
 else scales(x,t,w,h);
 if(m==9){g.save();for(let a=x+w/2-24;a<=x+w/2+24;a+=16){g.beginPath();g.moveTo(a,t+h*.28);g.lineTo(a,t+h*.72);const z=Math.round((a-x-w/2+24)/16);if(z%2){g.moveTo(a-5,t+h*.4);g.lineTo(a+5,t+h*.6)}else{g.moveTo(a,t+h*.34);g.lineTo(a+6,t+h*(z?.24:.46));if(!z)g.lineTo(a,t+h*.56);else{g.moveTo(a,t+h*.5);g.lineTo(a+6,t+h*.4)}}g.strokeStyle='rgba(255,170,60,.5)';g.lineWidth=4;g.stroke();g.strokeStyle='#ffc968';g.lineWidth=1.8;g.stroke()}g.restore();gl0(x+w/2,t+h/2,40,.45)}
 if(br){const c=x+w*.55;P([[c-15,y-3],[c-9,y+7],[c-5,y+3],[c,y+13],[c+6,y+5],[c+12,y+9],[c+15,y-3]],'#3a2d1e',1);let a=c,b=y+13;for(let i=0;i<6;i++){const n=a+rr(-6,6),o=b+h/7;L(a,b,n,o,INK,2-i*.2);if(i%2)L(n,o,n+rr(-9,9),o+5,INK,.9);a=n;b=o}for(let i=0;i<7;i++)B(c+rr(-18,16),t+h+rr(-4,6),rr(4,8),rr(3,6),ST[i%4],.8)}
}
function towerSec(x,y,w,h,m,br){wall(x,y,w,h,m,br);B(x-3,y+12,w+6,5,m<4?'#5d4128':m<8?'#a09680':'#3a3836',1);const a=x+w/2-5,b=y+h*.5;P([[a,b+16],[a,b+4],[a+5,b-2],[a+10,b+4],[a+10,b+16]],NIGHT?'#f5a742':'#2a1c10',1);if(NIGHT)gl0(a+5,b+7,26,.6)}
function gate(x,y,w,h,m,br){wall(x,y,w,h,m,br);const c=x+w/2,b=y+13+h,r=w*.27;g.beginPath();g.moveTo(c-r-5,b);g.lineTo(c-r-5,b-h*.45);g.arc(c,b-h*.45,r+5,Math.PI,0);g.lineTo(c+r+5,b);g.closePath();g.fillStyle=m<4?'#9a8f7a':m<8?'#a39883':'#4a4744';g.fill();g.strokeStyle=INK;g.lineWidth=1.2;g.stroke();
 g.save();g.beginPath();g.moveTo(c-r,b);g.lineTo(c-r,b-h*.45);g.arc(c,b-h*.45,r,Math.PI,0);g.lineTo(c+r,b);g.closePath();g.clip();if(m<8){logs(c-r,b-h,r*2,h,false,1);B(c-r,b-h*.62,r*2,5,'#4b4846');B(c-r,b-h*.22,r*2,5,'#4b4846')}else if(m<11)plates(c-r,b-h,r*2,h,m==8?0:m==9?1:2);else scales(c-r,b-h,r*2,h);L(c,b-h,c,b,INK,1.6);g.restore();g.beginPath();g.moveTo(c-r,b);g.lineTo(c-r,b-h*.45);g.arc(c,b-h*.45,r,Math.PI,0);g.lineTo(c+r,b);g.strokeStyle=INK;g.lineWidth=1.4;g.stroke();
 B(c-r-4,b-h*.4,r*2+8,5.5,m<8?'#7a5734':'#3a3836',1)}

// ---------- Verteidiger (von hinten) ----------
function archer(c='#4f3c28',rec=0){shadow(7,2.2);P([[-4,-15],[-.5,-15],[-1,0],[-4.5,0]],'#2b2017',.8);P([[.5,-15],[4,-15],[4.5,0],[1,0]],'#2b2017',.8);P([[-5.5,-29],[5.5,-29],[4.5,-19],[6,-11],[-6,-11],[-4.5,-19]],c,.9);P([[1,-29],[5.5,-29],[4.5,-19],[6,-11],[1,-11]],DK,0);L(-4.5,-19,4.5,-19,INK,1.3);
 P([[-3.2,-33],[0,-37],[3.2,-33],[3.6,-29],[-3.6,-29]],'#716c65',.9);L(0,-37,0,-30,INK,.5);P([[-5,-28],[-2.5,-30],[3,-16],[0,-14.5]],'#3a2716',.8);for(const a of[-5,-3.4])L(a,-29,a-1,-34,'#c9bb95',.9);
 P([[4,-28],[12,-32],[13,-29.5],[5,-24]],c,.8);g.beginPath();g.moveTo(6,-47);g.quadraticCurveTo(18,-36,14,-16);g.strokeStyle=INK;g.lineWidth=2.3;g.stroke();g.strokeStyle='#7d5730';g.lineWidth=1.2;g.stroke();const sx=5+rec*3;g.beginPath();g.moveTo(6,-47);g.lineTo(sx,-30);g.lineTo(14,-16);g.strokeStyle='#d8cba4';g.lineWidth=.5;g.stroke();if(rec<.5)L(sx,-30,18,-35,'#d8cba4',.9)}
function heroFig(rec=0,F={}){const UM=F.umhang||'#3d4a2d',UM2=F.kapuze||'#475635',BO=F.bogen||'#96683a',KO=F.koecher||'#523620';shadow(13,4);P([[-5,-20],[-1,-20],[-2,1],[-6,1]],'#2b2017',.9);P([[1,-20],[5,-20],[6,1],[2,1]],'#2b2017',.9);
 P([[9,-49],[20,-56],[22,-52.5],[10,-42]],UM,.9);B(18,-57,4,5,'#4a3220',.7);
 P([[-8,-51],[-3,-54],[4,-54],[9,-50],[11,-32],[14,-10],[16,-3],[9,-7],[4,-2],[-1,-7],[-7,-2],[-15,-6],[-12,-28]],UM,1.2);P([[2,-54],[9,-50],[11,-32],[14,-10],[16,-3],[9,-7],[4,-2],[3,-30]],DK,0);for(const a of[-7,-3,2,6])L(a*.8,-44,a*1.5,-8,'rgba(8,12,5,.5)',.9);
 P([[-9,-50],[-16,-45],[-13,-38],[-7,-41]],UM,.9);
 P([[-5.5,-54],[-5,-61],[-1,-66],[3,-64],[5.5,-59],[6,-53],[3,-49],[-3,-49]],UM2,1.1);P([[1,-65],[3,-64],[5.5,-59],[6,-53],[3,-49],[1,-49]],DK,0);L(0,-65,0,-50,'rgba(8,12,5,.5)',.8);
 P([[-10,-49],[-5,-52],[5,-24],[0,-22]],KO,1);L(-8,-44,-3,-46.5,'#a98a3c',1.1);L(-3,-30,2,-32.5,'#a98a3c',1.1);for(const a of[-11,-9,-7,-5]){L(a+2,-50,a-1,-60,INK,.9);P([[a-2,-58],[a-1.6,-64],[a+.4,-59]],'#c9bb95',.4)}
 g.beginPath();g.moveTo(9,-83);g.quadraticCurveTo(16,-76,21,-56);g.quadraticCurveTo(27,-38,22,-22);g.strokeStyle=INK;g.lineWidth=3;g.stroke();g.strokeStyle=BO;g.lineWidth=1.6;g.stroke();const sx=8+rec*4;g.beginPath();g.moveTo(9,-83);g.lineTo(sx,-51);g.lineTo(22,-22);g.strokeStyle='#e6d9b4';g.lineWidth=.6;g.stroke();if(rec<.5){L(sx,-51,29,-60,'#f1e2b6',1.1);P([[28,-62],[33,-62],[29,-58]],'#b5afa4',.4,true,0)}}
function ballista(rec=0){shadow(13,4);P([[-8,0],[0,-10],[8,0]],'#5d4128');L(0,-4,0,-30,INK,5);L(0,-4,0,-30,'#7a5734',3.2);const bend=rec*5;g.beginPath();g.moveTo(-17,-16-bend*.3);g.quadraticCurveTo(0,-31,17,-16-bend*.3);g.strokeStyle=INK;g.lineWidth=4;g.stroke();g.strokeStyle='#8a8680';g.lineWidth=2;g.stroke();L(-17,-16,0,-9+bend,'#e6d9b4',.8);L(17,-16,0,-9+bend,'#e6d9b4',.8);if(rec<.5)P([[-3,-30],[0,-40],[3,-30]],'#b5afa4',.9)}
function kessel(t=0){shadow(11,3);L(-9,0,-7,-17,INK,2.4);L(9,0,7,-17,INK,2.4);P([[-9,-15],[9,-15],[7,-4],[-7,-4]],'#2f2b29',1.2);E(0,-15,9,3,'#f08a2a',1);g.fillStyle='rgba(120,110,100,.35)';for(let i=0;i<3;i++){const p=((t*.5+i/3)%1);E(Math.sin(t+i)*3,-18-p*18,2+p*4,2+p*3,null,0);g.beginPath();g.arc(Math.sin(t+i)*3,-18-p*18,2+p*4,0,7);g.fill()}gl0(0,-14,70,.7)}
function feuerTurm(t=0){shadow(9,3);P([[-3,0],[3,0],[2,-13],[-2,-13]],'#4b4846');P([[-9,-19],[9,-19],[5,-12],[-5,-12]],'#4b4846',1.1);at(0,-18,1.15,()=>flame(1.1,t));gl0(0,-27,110)}
function bannerTurm(t=0){L(0,0,0,-46,INK,3);L(0,0,0,-46,'#7a5734',1.6);const w=Math.sin(t*2.2)*2;P([[0,-45],[21,-42+w*.5],[17,-34+w],[22,-25+w*.5],[0,-27]],'#7c2417',1.2);P([[5,-32],[5,-38],[8,-38],[8,-36],[10,-36],[10,-38],[13,-38],[13,-32]],'#d9b25a',.6,true,0)}
function katapultTurm(rec=0){shadow(15,4);E(-11,-4,4,5,'#5d4128',1);E(11,-4,4,5,'#5d4128',1);B(-13,-10,26,4,'#7a5734');P([[-8,-10],[-2,-24],[2,-24],[-4,-10]],'#7a5734',.8);P([[8,-10],[2,-24],[-2,-24],[4,-10]],'#85613b',.8);const a=-1.25+rec*1.1,ex=Math.cos(a)*30,ey=-8+Math.sin(a)*30;L(-2,-8,ex,ey,INK,4);L(-2,-8,ex,ey,'#85613b',2.4);if(rec<.5)E(ex,ey-3,4,3.4,'#8d8573',.8)}
function tree(x,y,s){at(x,y,s,()=>{L(0,0,-1,-24,INK,3);L(-1,-14,-11,-27,INK,2);L(-1,-19,9,-33,INK,2);L(-1,-24,-4,-38,INK,1.6);L(-11,-27,-16,-29,INK,1);L(9,-33,15,-34,INK,1);L(9,-33,8,-42,INK,1)})}

const TURM_ZEICHNUNG={bogen:(r,t)=>archer('#4f3c28',r),balliste:(r)=>ballista(r),kessel:(r,t)=>kessel(t),katapult:(r)=>katapultTurm(r),feuer:(r,t)=>feuerTurm(t),banner:(r,t)=>bannerTurm(t)};
