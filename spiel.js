// Die letzte Bastion – Spiellogik
'use strict';
const VERSION='1.0.2';

// ================= HIER ANPASSEN (Standardwerte) =================
// Alle Werte lassen sich im Spiel unter Mehr → Verwaltung ändern.
const STANDARD={
 stufenDauer:300,      // Sekunden pro Stufe
 bossAlle:5,           // Boss alle X Stufen
 bossAnteil:10,        // % der Boss-LP, die sich an deiner Stärke ausrichten
 gegnerLP:1,           // Faktor Gegner-Lebenspunkte
 gegnerAnzahl:1,       // Faktor Gegneranzahl
 gegnerSchaden:1,      // Faktor Schaden an Mauer und Burg
 championChance:2,     // % Chance pro Gegner (nur tagsüber)
 maxGegner:60,         // Höchstzahl gleichzeitiger Gegner
 heldReichweite:300,   // Reichweite des Waldläufers
 truhe:1,              // Faktor Stufentruhe
 lernStufe:1,          // % Lernbonus je Erfahrungsstufe der Türme
 flugZeit:1,           // Faktor Flugzeit der Geschosse (größer = langsamer)
 goldFaktor:1,
 epFaktor:1,
 heldFremdEP:25,       // % EP für den Helden aus Kills der Türme
 lernProKill:0.001,    // % Lernzuwachs pro Kill (nach Schadensanteil)
 nachtVon:22,          // Uhr
 nachtBis:6,           // Uhr
 nachtGegner:50,       // % Gegner in der Nacht
 reparatur:2,          // % Haltbarkeit pro Minute
 burgErholung:6,       // % Burg-LP pro Minute (wenn nichts angreift)
 kostenFaktor:1,
 preisHolz:4,preisStein:6,preisEisen:15,
 offlineMax:24,        // Stunden, die beim Öffnen höchstens nachgerechnet werden
 bildrate:30,
};
// =================================================================

const VERWALTUNG=[
 ['Stufen',[['stufenDauer','Stufendauer','Sekunden',10],['bossAlle','Boss alle … Stufen','',1],['bossAnteil','Boss: Anteil nach deiner Stärke','%',1]]],
 ['Gegner',[['gegnerLP','Lebenspunkte','Faktor',.05],['gegnerAnzahl','Anzahl','Faktor',.05],['gegnerSchaden','Schaden an Mauer/Burg','Faktor',.05],['championChance','Champion-Chance','% pro Gegner',.1],['maxGegner','Höchstens gleichzeitig','',5]]],
 ['Held',[['heldReichweite','Reichweite Waldläufer','',10]]],
 ['Belohnung',[['truhe','Stufentruhe','Faktor',.05],['goldFaktor','Gold','Faktor',.05],['epFaktor','EP','Faktor',.05],['heldFremdEP','Held-EP aus Turm-Kills','%',1]]],
 ['Lernen',[['lernProKill','Lernen pro Kill','%',.0005],['lernStufe','Erfahrungsstufe der Türme alle','% Lernbonus',.1]]],
 ['Nacht',[['nachtVon','Ruhe ab','Uhr',1],['nachtBis','Ruhe bis','Uhr',1],['nachtGegner','Gegner in der Nacht','%',5]]],
 ['Mauer und Burg',[['reparatur','Selbstreparatur','% pro Minute',.1],['burgErholung','Burg-Erholung','% pro Minute',.5]]],
 ['Kosten',[['kostenFaktor','Kosten Ausbau/Türme','Faktor',.05],['preisHolz','Händler: Holz','Gold',1],['preisStein','Händler: Stein','Gold',1],['preisEisen','Händler: Eisen','Gold',1]]],
 ['Allgemein',[['offlineMax','Nachrechnen höchstens','Stunden',1],['bildrate','Bildrate','Bilder/s',30],['flugZeit','Flugzeit der Geschosse','Faktor, größer = langsamer',.1]]],
];

// ---------------- Welt ----------------
const WY0=-260,WY1=1150,HOR=192;
const SEK=[
 {name:'Eckturm links',kurz:'Eckturm L',x:-6,w:76,top:574,h:90,front:570,dy:584,slots:[14,38,62],art:'turm'},
 {name:'Mauer links',kurz:'Mauer L',x:68,w:82,top:600,h:58,front:596,dy:609,slots:[86,109,132],art:'mauer'},
 {name:'Tor',kurz:'Tor',x:148,w:94,top:594,h:66,front:590,dy:606,slots:[166,224],art:'tor'},
 {name:'Mauer rechts',kurz:'Mauer R',x:240,w:82,top:600,h:58,front:596,dy:609,slots:[258,281,304],art:'mauer'},
 {name:'Eckturm rechts',kurz:'Eckturm R',x:320,w:76,top:574,h:90,front:570,dy:584,slots:[332,355,378],art:'turm'},
];
const HELD_X=195,HELD_Y=607;

const GEGNER={
 ork:{name:'Ork',hp:30,spd:20,dps:2,gold:2,ep:2,drop:{holz:[.25,1,1]},hh:74,breit:24},
 warg:{name:'Warg',hp:18,spd:40,dps:2.5,gold:2,ep:2,hh:53,breit:40},
 schwarzork:{name:'Schwarzork',hp:75,spd:15,dps:4,armor:.25,gold:5,ep:5,drop:{eisen:[.35,1,2]},hh:98,breit:28},
 troll:{name:'Troll',hp:320,spd:10,dps:12,gold:18,ep:18,drop:{stein:[1,2,4]},gross:1,hh:116,breit:50},
 ramme:{name:'Ramme',hp:260,spd:8,dps:25,armor:.3,gold:15,ep:12,drop:{holz:[1,3,6]},gross:1,hh:80,breit:56,ziel:2},
 katapult:{name:'Katapult',hp:130,spd:11,dps:0,gold:14,ep:10,drop:{holz:[1,2,4]},gross:1,hh:78,breit:46,fern:1},
 champion:{name:'Champion',hp:420,spd:13,dps:8,armor:.15,gold:40,ep:25,drop:{wissen:[1,1,1],eisen:[1,2,3],holz:[1,2,4]},hh:100,breit:40},
 boss:{name:'Boss',hp:1500,spd:7,dps:20,armor:.1,gold:100,ep:120,gross:1,hh:100,breit:60},
};
function gewichte(L){const w=[['ork',10]];if(L>=3)w.push(['warg',Math.min(5,3+L*.05)]);if(L>=6)w.push(['schwarzork',Math.min(5,2+L*.06)]);if(L>=9)w.push(['troll',Math.min(1.6,.8+L*.02)]);if(L>=12)w.push(['ramme',.6]);if(L>=15)w.push(['katapult',.5]);return w}

const TURM={
 bogen:{name:'Bogenschützen',dmg:4.5,iv:1.0,rw:330,ab:1,bau:{gold:40},up:{gold:30,holz:6},text:'Schnelle Pfeile auf einzelne Gegner'},
 balliste:{name:'Balliste',dmg:30,iv:6,festTempo:1,rw:380,pierce:2,gross:2,ab:3,bau:{gold:120,holz:25},up:{gold:70,holz:12},text:'Langsam, durchschlägt Gegner, doppelter Schaden gegen Große'},
 kessel:{name:'Ölkessel',dmg:14,iv:2.4,rw:0,ab:6,bau:{gold:160,holz:10,stein:15},up:{gold:90,stein:10},text:'Gießt Öl auf alle Gegner direkt an diesem Abschnitt'},
 katapult:{name:'Katapult',dmg:24,iv:3.8,rw:420,splash:32,ab:10,bau:{gold:260,holz:45},up:{gold:140,holz:20},text:'Flächenschaden auf große Entfernung'},
 feuer:{name:'Feuerturm',dmg:4,brand:6,iv:2.2,rw:300,splash:26,ab:15,bau:{gold:350,stein:40},up:{gold:180,stein:20,eisen:5},text:'Setzt Gegner in Brand'},
 banner:{name:'Bannerturm',dmg:0,iv:1,buff:10,rw:0,ab:20,bau:{gold:500,holz:30,wissen:2},up:{gold:250,wissen:1},text:'Stärkt alle Türme auf diesem und den Nachbarabschnitten'},
};
const TURM_REIHE=['bogen','balliste','kessel','katapult','feuer','banner'];
// Turmwerte in die Verwaltung
{const L=[];for(const typ of TURM_REIHE){const d=TURM[typ];
 if(d.dmg){STANDARD[`t_${typ}_dmg`]=d.dmg;L.push([`t_${typ}_dmg`,`${d.name}: Schaden`,'Grundwert Stufe 1',.5]);STANDARD[`t_${typ}_iv`]=d.iv;L.push([`t_${typ}_iv`,`${d.name}: Schussabstand`,'Sekunden',.1])}
 if(d.pierce){STANDARD[`t_${typ}_pierce`]=d.pierce;L.push([`t_${typ}_pierce`,`${d.name}: Durchschlag`,'Gegner',1])}
 if(d.brand){STANDARD[`t_${typ}_brand`]=d.brand;L.push([`t_${typ}_brand`,`${d.name}: Brandschaden`,'pro Sekunde',.5])}
 if(d.buff){STANDARD[`t_${typ}_buff`]=d.buff;L.push([`t_${typ}_buff`,`${d.name}: Stärkung`,'% Grundwert',1])}}
 VERWALTUNG.splice(4,0,['Türme',L])}
function tw(typ,k){return C(`t_${typ}_${k}`)}

const SKILLS={
 schuss:{name:'Bogenschießen',ab:1,text:l=>`+${l*3} % Schaden`,wie:'steigt mit jedem Schuss'},
 praez:{name:'Präzision',ab:1,text:l=>`+${(l*.2).toFixed(1)} % Krit, +${l*4} % Krit-Schaden`,wie:'steigt mit jedem kritischen Treffer'},
 multi:{name:'Mehrfachschuss',ab:3,cd:8,text:l=>`${2+Math.floor(l/3)} Ziele, je ${80+l*5} % Schaden`,wie:'steigt mit jedem getroffenen Ziel'},
 brand:{name:'Brandpfeil',ab:8,cd:12,text:l=>`${120+l*8} % Schaden in der Fläche, Brand`,wie:'steigt mit jedem getroffenen Ziel'},
 kopf:{name:'Kopfschuss',ab:15,cd:20,text:l=>`${600+l*30} % Schaden auf den stärksten Gegner`,wie:'steigt mit jedem Kopfschuss'},
};
const SKILL_REIHE=['schuss','praez','multi','brand','kopf'];

const FORSCHUNG=[
 {key:'plaetze',name:'Turmplätze',kat:'Verteidigung',max:2,g0:250,f:6,w0:2,w1:6,d0:600,text:'+1 Turmplatz je Abschnitt'},
 {key:'reichweite',name:'Weitsicht',kat:'Verteidigung',max:10,g0:150,f:1.9,w0:0,w1:1,d0:240,text:'+6 % Reichweite der Türme'},
 {key:'ausbildung',name:'Turmausbildung',kat:'Verteidigung',max:15,g0:200,f:1.9,w0:1,w1:1,d0:300,text:'+10 % Lerntempo der Türme'},
 {key:'maurer',name:'Maurerkunst',kat:'Verteidigung',max:15,g0:120,f:1.8,w0:0,w1:1,d0:180,text:'+30 % Selbstreparatur der Mauer'},
 {key:'burg',name:'Burgfeste',kat:'Verteidigung',max:15,g0:150,f:1.8,w0:0,w1:1,d0:240,text:'+20 % Burg-Lebenspunkte'},
 {key:'schaerfe',name:'Scharfe Spitzen',kat:'Held',max:30,g0:100,f:1.7,w0:0,w1:1,d0:150,text:'+6 % Heldenschaden'},
 {key:'falke',name:'Falkenblick',kat:'Held',max:10,g0:150,f:1.8,w0:0,w1:1,d0:240,text:'+5 % Reichweite des Waldläufers'},
 {key:'adler',name:'Adlerauge',kat:'Held',max:15,g0:180,f:1.8,w0:0,w1:1,d0:240,text:'+1 % kritische Trefferchance'},
 {key:'lange',name:'Lange Belagerung',kat:'Kriegskunst',max:20,g0:300,f:1.7,w0:1,w1:1,d0:600,text:'+30 s Dauer pro Stufe'},
 {key:'gelehrt',name:'Gelehrtenglück',kat:'Kriegskunst',max:25,g0:250,f:1.75,w0:1,w1:1,d0:400,text:'+2 % Chance auf zusätzliches Wissen von Champions und Bossen; ab Höchststufe 40 auch 0,1 % Chance von normalen Gegnern'},
 {key:'beute',name:'Kriegsbeute',kat:'Kriegskunst',max:25,g0:150,f:1.8,w0:0,w1:1,d0:240,text:'+6 % Gold von Gegnern'},
 {key:'handel',name:'Handelswege',kat:'Siedlung',max:8,g0:100,f:1.7,w0:0,w1:1,d0:180,text:'−6 % Preise beim Händler'},
];

// Mauerstufen
const MAT=[ // ab Ausbau, Name, Bildstufe
 [1,'Rohe Palisade',0],[6,'Querbalken',1],[12,'Steinsockel',2],[16,'Halb gemauert',3],[20,'Bruchstein',4],[30,'Saubere Quader',5],[36,'Eisenbänder',6],[46,'Eisenplatten',7],[55,'Eisenwall',8],[75,'Schwarzstahl',9],[95,'Feuerstahl',10],[120,'Drachenschuppen',11]];
const MATB=[1,1.05,1.12,1.2,1.35,1.45,1.6,1.75,2,2.3,2.7,3.2];
const HAUPT=[[1,'Holz'],[20,'Steinmauer'],[36,'Stein und Eisen'],[55,'Eisenwall'],[75,'Schwarzstahl'],[95,'Feuerstahl'],[120,'Drachenschuppen']];
const AUSBAU_NAMEN={
 0:['Pfahlspitzen','Eckbalken','Lehmfugen','Querstreben','Doppelpfähle','Eisennägel','Stützbalken','Wehrgangbretter','Pechanstrich','Seilbünde'],
 1:['Feldsteine','Mörtelfugen','Grundmauer','Sockelsteine','Steinlagen','Stützpfeiler','Schießscharten','Zinnenkranz'],
 2:['Eisenbänder','Nietreihen','Plattenschilde','Eisenanker','Stahlklammern','Wehrplatten'],
 3:['Eisengüsse','Plattenlagen','Nietbänder','Schmiedekanten'],
 4:['Schwarzguss','Runenbänder','Dunkle Platten','Schattenstahl'],
 5:['Glutnähte','Feuerplatten','Essenstahl','Flammenkanten'],
 6:['Schuppenlagen','Drachenhorn','Hornplatten','Uralte Schuppen'],
};
function matIndex(l){let i=0;for(let k=0;k<MAT.length;k++)if(l>=MAT[k][0])i=k;return i}
function hauptIndex(l){let i=0;for(let k=0;k<HAUPT.length;k++)if(l>=HAUPT[k][0])i=k;return i}

// ---------------- Zustand ----------------
let S=null; // Spielstand
const RT={wirk:[],gegner:[],acc:0,boss:null,fx:[],tote:[],live:true,t:0,toasts:[],turmCd:{},heldCd:0,skillCd:{multi:3,brand:5,kopf:8},geschosse:[],dirty:true,lastNight:null,berg:-1,verluste:{}};

function neuerStand(){
 return {v:1,zeit:Date.now(),
  lauf:{stufe:1,hoechste:1,auto:true,timer:0,res:{gold:120,holz:20,stein:0,eisen:0,wissen:0},burg:1,
   abschnitte:SEK.map(()=>({lvl:1,hp:1})),
   tuerme:SEK.map((s,i)=>s.slots.map(()=>null)),
   held:{lvl:1,ep:0,punkte:0,attr:{kraft:0,geschick:0,auge:0},auto:true,verteilt:0,skills:Object.fromEntries(SKILL_REIHE.map(k=>[k,{l:1,xp:0}]))},
   forschung:{lv:{},aktiv:null}},
  ewig:{stats:{kills:{},bosse:0,champions:0,niederlagen:0,gold:0,spielzeit:0},ruhm:0,prestige:0},
  cfg:{},log:[]};
}
function C(k){const v=S.cfg[k];return v===undefined||v===null||v===''||isNaN(v)?STANDARD[k]:+v}
function fl(k){return S.lauf.forschung.lv[k]||0}

function laden(){
 let st=null;try{st=JSON.parse(localStorage.getItem('bastion_spielstand'))}catch(e){}
 if(!st||!st.lauf){st=neuerStand();const L=st.lauf;L.tuerme[1][0]={typ:'bogen',lvl:1,lern:0,kills:0,dmg:0};L.tuerme[3][0]={typ:'bogen',lvl:1,lern:0,kills:0,dmg:0};S=st;logEintrag('Die Bastion steht. Die Belagerung beginnt.');}
 else{S=st;const n=neuerStand();for(const k in n.lauf)if(S.lauf[k]===undefined)S.lauf[k]=n.lauf[k];for(const k in n.lauf.held)if(S.lauf.held[k]===undefined)S.lauf.held[k]=n.lauf.held[k];for(const k of SKILL_REIHE)if(!S.lauf.held.skills[k])S.lauf.held.skills[k]={l:1,xp:0};S.cfg=S.cfg||{};S.log=S.log||[];S.ewig=S.ewig||n.ewig}
 // HP-Anteile in absolute Werte
 S.lauf.abschnitte.forEach((a,i)=>{if(a.hp<=1)a.hp=a.hp*secMax(i)});if(S.lauf.burg<=1)S.lauf.burg=S.lauf.burg*burgMax();
 if(S.lauf.truheRekord===undefined)S.lauf.truheRekord=S.lauf.hoechste-1;if(S.lauf.bossRekord===undefined)S.lauf.bossRekord=S.lauf.hoechste-S.lauf.hoechste%Math.max(1,Math.round(C('bossAlle')))-(istBossStufe(S.lauf.hoechste)?C('bossAlle'):0);
 if(istBossStufe(S.lauf.stufe))spawnBoss();
}
function speichern(){try{localStorage.setItem('bastion_spielstand',JSON.stringify(S))}catch(e){}}
function logEintrag(t,zeit){S.log.unshift({t:zeit||Date.now(),x:t});if(S.log.length>40)S.log.length=40}

// ---------------- Werte ----------------
const hpMul=L=>1.3*Math.pow(1.15,L-1)*C('gegnerLP');
const dmgMul=L=>Math.pow(1.10,L-1)*C('gegnerSchaden');
const goldMul=L=>Math.pow(1.09,L-1)*C('goldFaktor')*(1+.06*fl('beute'));
const epMul=L=>Math.pow(1.10,L-1)*C('epFaktor');
function istBossStufe(L){return L%Math.max(1,Math.round(C('bossAlle')))===0}
function stufenDauer(){return C('stufenDauer')+30*fl('lange')}
function istNacht(ms){const h=new Date(ms).getHours()+new Date(ms).getMinutes()/60,a=C('nachtVon'),b=C('nachtBis');return a>b?(h>=a||h<b):(h>=a&&h<b)}
function secMax(i){const a=S.lauf.abschnitte[i];return 250*Math.pow(1.12,a.lvl-1)*MATB[MAT[matIndex(a.lvl)][2]]*(i==2?1.2:SEK[i].art=='turm'?1.1:1)}
function burgMax(){return 500*Math.pow(1.1,S.lauf.stufe-1)*(1+.2*fl('burg'))}
function slotsFrei(i){return Math.min(SEK[i].slots.length,1+fl('plaetze'))}
function bannerMul(si){let b=0;const T=S.lauf.tuerme;for(let j=Math.max(0,si-1);j<=Math.min(4,si+1);j++)for(const t of T[j])if(t&&t.typ=='banner')b+=bannerBuff(t);return 1+b}
function bannerBuff(t){return (tw('banner','buff')/100+.025*(t.lvl-1))*(1+t.lern)}
function turmDmg(t,si){return tw(t.typ,'dmg')*Math.pow(1.22,t.lvl-1)*(1+t.lern)*bannerMul(si)}
function turmIv(t){return tw(t.typ,'iv')/(TURM[t.typ].festTempo?1:1+.02*(t.lvl-1))}
function erfahrung(t){const st=Math.max(.01,C('lernStufe'))/100,x=t.lern/st;return{stufe:Math.floor(x),anteil:x-Math.floor(x),rest:t.kills>0?Math.ceil((Math.floor(x)+1-x)*st/(t.lern/t.kills)):null}}
function turmRw(t){return TURM[t.typ].rw*(1+.06*fl('reichweite'))}
function kosten(base,lvl,f=1.38){const o={};for(const k in base)o[k]=Math.ceil(base[k]*Math.pow(f,lvl-1)*C('kostenFaktor'));return o}
function turmUpKosten(t){return kosten(TURM[t.typ].up,t.lvl)}
function turmBauKosten(typ){const o={};for(const k in TURM[typ].bau)o[k]=Math.ceil(TURM[typ].bau[k]*C('kostenFaktor'));return o}
function mauerKosten(i){const l=S.lauf.abschnitte[i].lvl,b=14*Math.pow(1.11,l-1)*C('kostenFaktor')*(i==2?1.15:1),c=x=>Math.max(1,Math.ceil(x));
 if(l<12)return{holz:c(b),gold:c(b*.8)};if(l<20)return{holz:c(b*.6),stein:c(b*.6),gold:c(b*.6)};if(l<36)return{stein:c(b),gold:c(b*.7)};if(l<55)return{stein:c(b*.6),eisen:c(b*.4),gold:c(b*.6)};if(l<75)return{eisen:c(b*.7),gold:c(b*.8)};
 return{eisen:c(b*.7),gold:c(b),wissen:Math.ceil(l/(l<95?30:l<120?25:20))}}
function ausbauName(l){const h=hauptIndex(l),n=AUSBAU_NAMEN[Math.min(6,h)];return n[(l-HAUPT[h][0])%n.length]}
function leisten(c){for(const k in c)if((S.lauf.res[k]||0)<c[k])return false;return true}
function zahlen(c){for(const k in c)S.lauf.res[k]-=c[k]}
function forschKosten(f){const l=fl(f.key);return{gold:Math.ceil(f.g0*Math.pow(f.f,l)),wissen:l==0?f.w0:f.w0+f.w1*l}}
function forschDauer(f){return f.d0*Math.pow(1.5,fl(f.key))}

// Held
function heldEPBedarf(l){return 40*Math.pow(1.2,l-1)}
function skillBedarf(l){return 15*Math.pow(1.18,l-1)}
function heldDmg(){const H=S.lauf.held;return 7*Math.pow(1.08,H.lvl-1)*(1+.03*H.attr.kraft)*(1+.03*(H.skills.schuss.l-1))*(1+.06*fl('schaerfe'))}
function heldRw(){return C('heldReichweite')*(1+.05*fl('falke'))}
function heldIv(){return .9/(1+.02*S.lauf.held.attr.geschick)}
function heldKrit(){const H=S.lauf.held;return Math.min(.75,.05+.005*H.attr.auge+.002*(H.skills.praez.l-1)+.01*fl('adler'))}
function heldKritMul(){return 1.8+.04*(S.lauf.held.skills.praez.l-1)}
function spielerDps(){let d=heldDmg()/heldIv()*(1+heldKrit()*(heldKritMul()-1));S.lauf.tuerme.forEach((r,si)=>r.forEach(t=>{if(t&&TURM[t.typ].dmg)d+=turmDmg(t,si)/turmIv(t)*(t.typ=='feuer'?3:1)}));return d}

// ---------------- Gegner ----------------
function spawn(typ,opts={}){
 const L=S.lauf.stufe,d=GEGNER[typ];let si;
 if(d.ziel!==undefined)si=d.ziel;else{const r=Math.random();si=r<.1?0:r<.35?1:r<.65?2:r<.9?3:4}
 const s=SEK[si];const hp=(opts.hp||d.hp*hpMul(L));
 const e={typ,si,x:130+Math.random()*150,y:HOR+2+Math.random()*6,tx:s.x+s.w*.5+(Math.random()-.5)*s.w*.62,ty:s.front+Math.random()*4-2,hp,max:hp,spd:d.spd*(.9+Math.random()*.2),dps:d.dps*dmgMul(L),armor:d.armor||0,
  gold:d.gold*goldMul(L),ep:d.ep*epMul(L),v:(Math.random()*6)|0,fl:Math.random()<.5,an:false,brand:0,brandDps:0,ph:Math.random()*6,hit:0,cd:2+Math.random()*3,...opts};
 if(d.fern)e.ty=300+Math.random()*40;
 RT.gegner.push(e);return e}
function spawnBoss(){if(RT.boss&&!RT.boss.tot)return;const L=S.lauf.stufe,a=C('bossAnteil')/100;const nr=Math.floor(L/Math.max(1,C('bossAlle'))-1)%BOSSE.length;
 const hp=GEGNER.boss.hp*hpMul(L)*(1-a)+a*spielerDps()*90;RT.boss=spawn('boss',{hp,si:2,tx:195,ty:590,bnr:(nr+BOSSE.length)%BOSSE.length,x:195,gold:GEGNER.boss.gold*goldMul(L)});RT.boss.name=BOSSE[RT.boss.bnr].name;RT.boss.max=hp;RT.boss.hp=hp}

function schaden(e,amt,quelle){
 if(e.tot||amt<=0)return 0;amt*=1-e.armor;const echt=Math.min(e.hp,amt);e.hp-=echt;e.hit=.12;
 const anteil=echt/e.max;
 if(quelle&&quelle.t){quelle.t.lern+=C('lernProKill')/100*anteil*(1+.1*fl('ausbildung'));quelle.t.dmg+=echt;
  // Banner lernen vom Bonus-Anteil
  const bm=bannerMul(quelle.si);if(bm>1){const T=S.lauf.tuerme;for(let j=Math.max(0,quelle.si-1);j<=Math.min(4,quelle.si+1);j++)for(const b of T[j])if(b&&b.typ=='banner')b.lern+=C('lernProKill')/100*anteil*(bannerBuff(b)/bm)*(1+.1*fl('ausbildung'))}
  heldEP(e.ep*anteil*C('heldFremdEP')/100)}
 else if(quelle&&quelle.held)heldEP(e.ep*anteil);
 if(e.hp<=1e-9)toeten(e,quelle);return echt}
function toeten(e,q){if(e.tot)return;e.tot=true;const L=S.lauf,st=S.ewig.stats;L.res.gold+=e.gold;st.gold+=e.gold;
 const d=GEGNER[e.typ];if(d.drop)for(const k in d.drop){const[p,a,b]=d.drop[k];if(Math.random()<p)L.res[k]=(L.res[k]||0)+a+Math.floor(Math.random()*(b-a+1))}
 const gl=.02*fl('gelehrt');if(e.typ=='champion'&&Math.random()<gl)L.res.wissen++;
 if(e.typ!='champion'&&e.typ!='boss'&&S.lauf.hoechste>=40&&Math.random()<.001*fl('gelehrt'))L.res.wissen++;
 st.kills[e.typ]=(st.kills[e.typ]||0)+1;if(q&&q.t)q.t.kills++;
 if(e.typ=='champion'){st.champions++;meldung('Champion besiegt! Wissen erbeutet.',e)}
 if(e.typ=='boss'){st.bosse++;let w=2+Math.floor(S.lauf.stufe/5);for(let i=0,n=w;i<n;i++)if(Math.random()<gl)w++;if(S.lauf.stufe>(L.bossRekord||0)){L.bossRekord=S.lauf.stufe;w+=2+Math.floor(S.lauf.stufe/5)}L.res.wissen+=w;L.res.eisen+=5+Math.floor(S.lauf.stufe/2);L.res.stein+=10+S.lauf.stufe;meldung(`${e.name} ist gefallen! +${w} Wissen`,e,1)}
 if(RT.live)RT.tote.push({e,t:.45})}
function heldEP(x){const H=S.lauf.held;H.ep+=x;while(H.ep>=heldEPBedarf(H.lvl)){H.ep-=heldEPBedarf(H.lvl);H.lvl++;H.punkte+=2;if(RT.live)toast(`Waldläufer erreicht Stufe ${H.lvl}`);if(H.auto)autoVerteilen()}}
function autoVerteilen(){const H=S.lauf.held,z=['kraft','geschick','kraft','auge'];while(H.punkte>0){H.attr[z[H.verteilt%4]]++;H.verteilt++;H.punkte--}}
function skillXP(k,x){const s=S.lauf.held.skills[k];s.xp+=x;while(s.xp>=skillBedarf(s.l)){s.xp-=skillBedarf(s.l);s.l++}}

function meldung(t,e,gross){logEintrag(t,RT.simZeit);if(RT.live)toast(t,gross)}

// ---------------- Schritt ----------------
function nahsteZiele(x,y,rw,n=1,filter){const r=[];for(const e of RT.gegner){if(e.tot||(e.pend>0&&e.pend>=e.hp))continue;const dx=e.x-x,dy=e.y-y;if(rw&&dx*dx+dy*dy>rw*rw)continue;if(filter&&!filter(e))continue;r.push(e)}r.sort((a,b)=>b.y-a.y);return r.slice(0,n)}
function inRadius(x,y,r){return RT.gegner.filter(e=>!e.tot&&(e.x-x)**2+((e.y-y)*1.4)**2<=r*r)}

function schritt(dt,now){
 const L=S.lauf;RT.simZeit=now;const nacht=istNacht(now);RT.nacht=nacht;
 if(RT.wirk.length){for(const w of RT.wirk)w.t-=dt;const f=RT.wirk.filter(w=>w.t<=0);RT.wirk=RT.wirk.filter(w=>w.t>0);for(const w of f)w.fn()}
 S.ewig.stats.spielzeit+=dt;
 // Spawnen
 const iv=Math.max(.35,1.6*Math.pow(.98,L.stufe-1));RT.acc+=dt/iv*C('gegnerAnzahl')*(nacht?C('nachtGegner')/100:1);
 while(RT.acc>=1){RT.acc-=1;if(RT.gegner.length>=C('maxGegner'))continue;
  const hatChamp=RT.gegner.some(e=>e.typ=='champion'&&!e.tot);
  if(!nacht&&!hatChamp&&L.stufe>=3&&Math.random()<C('championChance')/100){spawn('champion');if(RT.live)toast('Ein Champion erscheint!')}
  else{const w=gewichte(L.stufe);let s=0;for(const a of w)s+=a[1];let r=Math.random()*s;let typ='ork';for(const a of w){r-=a[1];if(r<=0){typ=a[0];break}}spawn(typ)}}
 // Bewegen & Angreifen
 for(const e of RT.gegner){if(e.tot)continue;
  if(e.brand>0){e.brand-=dt;schaden(e,e.brandDps*dt,e.brandQ)}
  if(e.tot)continue;
  if(e.hit>0)e.hit-=dt;
  if(!e.an){const dx=e.tx-e.x,dy=e.ty-e.y,d=Math.hypot(dx,dy),tiefe=(e.y-HOR)/(600-HOR),v=e.spd*(.55+.45*tiefe)*dt;
   if(d<=v){e.x=e.tx;e.y=e.ty;e.an=true}else{e.x+=dx/d*v;e.y+=dy/d*v}e.ph+=dt*e.spd*.25}
  else{const d=GEGNER[e.typ];
   if(d.fern){e.cd-=dt;if(e.cd<=0){e.cd=6;const fd=RT.live?1.4*C('flugZeit'):0,si=e.si,dm=18*dmgMul(L.stufe);if(RT.live)RT.geschosse.push({art:'fels',x0:e.x,y0:e.y-40,x1:SEK[si].x+SEK[si].w/2,y1:SEK[si].top,t:0,d:fd});wirk(fd,()=>mauerTreffer(si,dm))}}
   else{mauerTreffer(e.si,e.dps*dt);e.ph+=dt*3}}}
 // Türme
 L.tuerme.forEach((reihe,si)=>reihe.forEach((t,sl)=>{if(!t)return;const def=TURM[t.typ];if(!def.dmg)return;const id=si+'_'+sl;let cd=(RT.turmCd[id]??Math.random())-dt;
  while(cd<=0){if(!turmFeuer(t,si,sl,def)){cd=Math.max(cd,0)+.25;break}cd+=turmIv(t)}RT.turmCd[id]=cd}));
 // Held
 heldSchritt(dt);
 // Reparatur
 const rep=C('reparatur')/100/60*(1+.3*fl('maurer'));L.abschnitte.forEach((a,i)=>{const m=secMax(i);a.hp=Math.min(m,a.hp+m*rep*dt);if(a.bresche&&a.hp>=m*.1)a.bresche=false});
 const bm=burgMax();if(!RT.burgAngriff)L.burg=Math.min(bm,L.burg+bm*C('burgErholung')/100/60*dt);RT.burgAngriff=false;
 if(L.burg<=0){niederlage('Die Burg ist gefallen');return}
 // Aufräumen
 if(RT.gegner.length>20&&RT.gegner.some(e=>e.tot))RT.gegner=RT.gegner.filter(e=>!e.tot);
 // Timer
 L.timer+=dt;if(L.timer>=stufenDauer())stufeEnde();
 // Forschung
 const fa=L.forschung.aktiv;if(fa&&now>=fa.ende){L.forschung.lv[fa.key]=(L.forschung.lv[fa.key]||0)+1;L.forschung.aktiv=null;const f=FORSCHUNG.find(x=>x.key==fa.key);meldung(`Forschung fertig: ${f.name} ${L.forschung.lv[fa.key]}`);RT.dirty=true}
}
function mauerTreffer(si,dmg){const a=S.lauf.abschnitte[si];if(!a.bresche){a.hp-=dmg;if(a.hp<=0){S.lauf.burg+=a.hp;a.hp=0;a.bresche=true;RT.burgAngriff=true;RT.burgZeit=RT.simZeit;if(RT.live)toast(`Bresche: ${SEK[si].name}!`,1)}}else{S.lauf.burg-=dmg;RT.burgAngriff=true;RT.burgZeit=RT.simZeit}}

function turmFeuer(t,si,sl,def){
 const sx=SEK[si].slots[sl],sy=SEK[si].dy-20,d=turmDmg(t,si),q={t,si};
 if(t.typ=='kessel'){const z=RT.gegner.filter(e=>!e.tot&&e.an&&e.si==si);if(!z.length)return false;for(const e of z)schaden(e,d,q);if(RT.live)fx('oel',SEK[si].x+SEK[si].w/2,SEK[si].front,si);anim(si,sl);return true}
 const z=nahsteZiele(sx,sy,turmRw(t),1);if(!z.length)return false;const e=z[0];
 if(t.typ=='bogen'){const pd=d*(1-e.armor);e.pend=(e.pend||0)+pd;wirk(schuss('pfeil',sx,sy,e),()=>{e.pend-=pd;schaden(e,d,q)})}
 else if(t.typ=='balliste'){const n=Math.max(1,Math.round(tw('balliste','pierce')));wirk(schuss('bolzen',sx,sy,e),()=>{const reihe=RT.gegner.filter(o=>!o.tot&&Math.abs(o.x-e.x)<26&&o.y<=e.y+2).sort((a,b)=>b.y-a.y).slice(0,n);for(const o of reihe)schaden(o,d*(GEGNER[o.typ].gross?def.gross:1),q)})}
 else if(t.typ=='katapult'){wirk(schuss('stein',sx,sy,e),()=>{for(const o of inRadius(e.x,e.y,def.splash))schaden(o,d,q)})}
 else if(t.typ=='feuer'){wirk(schuss('feuer',sx,sy,e),()=>{const bd=tw('feuer','brand')*Math.pow(1.22,t.lvl-1)*(1+t.lern)*bannerMul(si);for(const o of inRadius(e.x,e.y,def.splash)){schaden(o,d,q);if(o.tot)continue;if(bd>=o.brandDps||o.brand<=0){o.brandDps=bd;o.brandQ=q}o.brand=4}})}
 anim(si,sl);return true}
function wirk(d,fn){if(RT.live&&d>0)RT.wirk.push({t:d,fn});else fn()}
function anim(si,sl){if(RT.live)RT.fx.push({art:'rec',si,sl,t:.3})}
function schuss(art,x,y,e){if(!RT.live)return 0;const x1=e.x,y1=e.y-GEGNER[e.typ].hh*tiefenK(e.y)*.5,dist=Math.hypot(x1-x,y1-y),b={pfeil:.5,bolzen:.45,stein:1,feuer:.8}[art];const d=b*Math.max(.6,Math.min(1.3,dist/280))*C('flugZeit');RT.geschosse.push({art,x0:x,y0:y,x1,y1,e,t:0,d});return d}
function fx(art,x,y,si){RT.fx.push({art,x,y,si,t:.5})}

function heldSchritt(dt){const H=S.lauf.held;RT.heldCd-=dt;const dmg=heldDmg(),q={held:1};
 const treff0=(e,mul)=>{let d=dmg*mul;const k=Math.random()<heldKrit();if(k){d*=heldKritMul();skillXP('praez',1)}schaden(e,d,q);return k};const treff=(e,mul,art='pfeil')=>{const pd=dmg*mul*(1-e.armor);e.pend=(e.pend||0)+pd;wirk(schuss(art,HELD_X+8,HELD_Y-55,e),()=>{e.pend-=pd;treff0(e,mul)})};
 let n=0;while(RT.heldCd<=0&&n<5){n++;const z=nahsteZiele(HELD_X,HELD_Y,heldRw(),1);if(!z.length){RT.heldCd=.2;break}treff(z[0],1);skillXP('schuss',1);RT.heldRec=.25;RT.heldCd+=heldIv()}
 for(const k of['multi','brand','kopf']){const sk=SKILLS[k];if(H.lvl<sk.ab)continue;RT.skillCd[k]-=dt;if(RT.skillCd[k]>0)continue;const l=H.skills[k].l;
  if(k=='multi'){const z=nahsteZiele(HELD_X,HELD_Y,heldRw(),2+Math.floor(l/3));if(!z.length)continue;for(const e of z)treff(e,.8+.05*l);skillXP('multi',z.length)}
  if(k=='brand'){const z=nahsteZiele(HELD_X,HELD_Y,heldRw(),1);if(!z.length)continue;const ziel=z[0];wirk(schuss('feuer',HELD_X+8,HELD_Y-55,ziel),()=>{const ts=inRadius(ziel.x,ziel.y,30);for(const e of ts){treff0(e,1.2+.08*l);if(e.tot)continue;e.brand=4;e.brandDps=Math.max(e.brandDps,dmg*.4*(1+.08*l));e.brandQ=q}skillXP('brand',ts.length)})}
  if(k=='kopf'){const rw=heldRw();const z=RT.gegner.filter(e=>!e.tot&&(e.x-HELD_X)**2+(e.y-HELD_Y)**2<=rw*rw).sort((a,b)=>b.hp-a.hp);if(!z.length)continue;treff(z[0],6+.3*l,'bolzen');skillXP('kopf',1)}
  RT.skillCd[k]=sk.cd}
 if(RT.heldRec>0)RT.heldRec-=dt}

function stufeEnde(){const L=S.lauf;L.timer=0;
 if(istBossStufe(L.stufe)&&RT.boss&&!RT.boss.tot){niederlage(`${RT.boss.name} wurde nicht besiegt`);return}
 RT.boss=null;
 if(L.auto){truhe();neueStufe(L.stufe+1)}else if(istBossStufe(L.stufe))spawnBoss()}
function truhe(){const L=S.lauf,St=L.stufe,erst=St>(L.truheRekord||0);
 let z=0;L.abschnitte.forEach((a,i)=>z+=Math.min(1,a.hp/secMax(i)));z=.5+.5*z/5;const f=z*C('truhe')*(erst?2:1)*(stufenDauer()/300);
 const b={gold:Math.ceil(100*goldMul(St)*f),holz:Math.ceil((6+St*.8)*f)};if(St>=8)b.stein=Math.ceil((4+St*.5)*f);if(St>=15)b.eisen=Math.ceil((2+St*.3)*f);
 for(const k in b)L.res[k]+=b[k];S.ewig.stats.gold+=b.gold;if(erst)L.truheRekord=St;
 if(RT.live)toast(`Stufe ${St} gehalten${erst?' – erstmals!':'!'} `+Object.keys(b).map(k=>`+${fmt(b[k])} ${({gold:'Gold',holz:'Holz',stein:'Stein',eisen:'Eisen'})[k]}`).join(' · '),1)}
function neueStufe(n){const L=S.lauf,alt=burgMax(),q=L.burg/alt;L.stufe=Math.max(1,n);L.burg=q*burgMax();L.timer=0;
 if(L.stufe>L.hoechste){L.hoechste=L.stufe;if(L.stufe%10==0)logEintrag(`Neue Höchststufe: ${L.stufe}`,RT.simZeit)}
 if(RT.boss&&!RT.boss.tot){RT.boss.tot=true}RT.boss=null;
 if(istBossStufe(L.stufe)){spawnBoss();if(RT.live)toast(`Stufe ${L.stufe}: ${RT.boss.name} naht!`,1)}}
function niederlage(grund){const L=S.lauf;S.ewig.stats.niederlagen++;RT.gegner=[];RT.wirk=[];RT.boss=null;RT.acc=0;
 const ziel=Math.max(1,L.stufe-1);logEintrag(`${grund}. Zurück auf Stufe ${ziel}, Vorrücken angehalten.`,RT.simZeit);
 L.auto=false;neueStufe(ziel);L.burg=burgMax();L.abschnitte.forEach((a,i)=>{a.hp=Math.max(a.hp,secMax(i)*.5);a.bresche=false});
 if(RT.live)toast(`${grund}! Zurück auf Stufe ${ziel}. Vorrücken angehalten.`,1);RT.verluste.n=(RT.verluste.n||0)+1}

// ---------------- Aktionen ----------------
function akt_mauer(i){const c=mauerKosten(i);if(!leisten(c))return false;zahlen(c);const a=S.lauf.abschnitte[i],alt=secMax(i),mi=matIndex(a.lvl);a.lvl++;a.hp+=secMax(i)-alt;if(matIndex(a.lvl)!=mi){RT.dirty=true;logEintrag(`${SEK[i].name}: ${MAT[matIndex(a.lvl)][1]}`)}return true}
function akt_bauen(si,sl,typ){const c=turmBauKosten(typ);if(!leisten(c))return false;zahlen(c);S.lauf.tuerme[si][sl]={typ,lvl:1,lern:0,kills:0,dmg:0};RT.dirty=true;return true}
function akt_turmUp(si,sl){const t=S.lauf.tuerme[si][sl],c=turmUpKosten(t);if(!leisten(c))return false;zahlen(c);t.lvl++;return true}
function akt_abreissen(si,sl){const t=S.lauf.tuerme[si][sl];if(!t)return;const c=turmBauKosten(t.typ);for(const k in c)S.lauf.res[k]+=Math.floor(c[k]/2);S.lauf.tuerme[si][sl]=null;RT.dirty=true}
function akt_forschen(key){const L=S.lauf;if(L.forschung.aktiv)return false;const f=FORSCHUNG.find(x=>x.key==key);if(fl(key)>=f.max)return false;const c=forschKosten(f);if(!leisten(c))return false;zahlen(c);const d=forschDauer(f);L.forschung.aktiv={key,ende:Date.now()+d*1000,dauer:d};return true}
function akt_kaufen(k,n){const p=Math.ceil(preis(k)*n);if(S.lauf.res.gold<p)return false;S.lauf.res.gold-=p;S.lauf.res[k]+=n;return true}
function preis(k){return C('preis'+k[0].toUpperCase()+k.slice(1))*Math.pow(1.07,S.lauf.hoechste-1)*(1-.06*fl('handel'))}

// ---------------- Nachrechnen ----------------
function nachrechnen(ms,fertig){
 const max=C('offlineMax')*3600e3;const gesamt=Math.min(ms,max);if(gesamt<1000){fertig&&fertig(null);return}
 const L=S.lauf,vor={stufe:L.stufe,gold:L.res.gold,holz:L.res.holz,stein:L.res.stein,eisen:L.res.eisen,wissen:L.res.wissen,kills:sumKills(),nied:S.ewig.stats.niederlagen,bosse:S.ewig.stats.bosse,hl:L.held.lvl};
 const alt=RT.wirk;RT.wirk=[];RT.live=false;for(const w of alt)w.fn();RT.geschosse=[];RT.fx=[];RT.tote=[];
 let t0=Date.now()-gesamt,done=0;const schrittweite=1000;
 const chunk=()=>{const ende=performance.now()+40;while(done<gesamt&&performance.now()<ende){const d=Math.min(schrittweite,gesamt-done);schritt(d/1000,t0+done);done+=d}
  zeigeRechnen(done/gesamt);
  if(done<gesamt){setTimeout(chunk,0);return}
  RT.live=true;RT.gegner=RT.gegner.filter(e=>!e.tot);RT.dirty=true;
  const n={dauer:gesamt,gekappt:ms>max,stufe0:vor.stufe,stufe1:L.stufe,gold:L.res.gold-vor.gold,holz:L.res.holz-vor.holz,stein:L.res.stein-vor.stein,eisen:L.res.eisen-vor.eisen,wissen:L.res.wissen-vor.wissen,kills:sumKills()-vor.kills,nied:S.ewig.stats.niederlagen-vor.nied,bosse:S.ewig.stats.bosse-vor.bosse,hl0:vor.hl,hl1:L.held.lvl};
  zeigeRechnen(-1);fertig&&fertig(n)};
 chunk()}
function sumKills(){let s=0;for(const k in S.ewig.stats.kills)s+=S.ewig.stats.kills[k];return s}

// Tiefe → Zeichengröße
function tiefenK(y){const t=Math.max(0,Math.min(1,(y-HOR)/(596-HOR)));return .34+.62*t}
