// Die letzte Bastion – Spiellogik
'use strict';
const VERSION='1.4';

// ================= HIER ANPASSEN (Standardwerte) =================
// Alle Werte lassen sich im Spiel unter Mehr → Verwaltung ändern.
const STANDARD={
 stufenDauer:300,      // Sekunden pro Stufe
 bossAlle:5,           // Boss alle X Stufen
 bossAnteil:10,        // % der Boss-LP, die sich an deiner Stärke ausrichten
 gegnerLP:1,           // Faktor Gegner-Lebenspunkte
 gegnerAnzahl:1,       // Faktor Gegneranzahl
 gegnerSchaden:1,      // Faktor Schaden an Mauer und Burg
 champ0:40,champ1:40,champ2:20, // % Chance auf 0/1/2 Champions pro Stufe (nur tagsüber)
 maxGegner:60,         // Höchstzahl gleichzeitiger Gegner
 heldReichweite:300,   // Reichweite des Waldläufers
 heldStufe:3,heldKraft:1,heldGeschick:1,heldAuge:.2,heldSchuss:1.5, // % je Heldenstufe / Attributpunkt / Stufe Bogenschießen
 ausrAttr:50,          // % Wirkung der Attribute auf Ausrüstung
 maxKrit:50,maxSchuesse:3,
 spezAb:35,            // Heldenstufe für Spezialisierung
 turmSpezAb:10,        // Turm-Erfahrung für Spezialisierung
 monsterBonus:2,       // % Schaden je Monsterbuch-Stufe
 brandMax:5,           // höchste Brandstufe
 brandStapel:100,      // % mehr Brandschaden je weiterer Stufe
 truhe:1,              // Faktor Stufentruhe
 turmEP:1,             // Faktor Turm-Erfahrung
 turmErfBonus:8,       // % Schaden je Erfahrungsstufe der Türme
 flugZeit:1,           // Faktor Flugzeit der Geschosse (größer = langsamer)
 goldFaktor:1,
 epFaktor:1,
 heldFremdEP:25,       // % EP für den Helden aus Kills der Türme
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
 ['Gegner',[['gegnerLP','Lebenspunkte','Faktor',.05],['gegnerAnzahl','Anzahl','Faktor',.05],['gegnerSchaden','Schaden an Mauer/Burg','Faktor',.05],['champ0','Keine Champions','% Chance je Stufe',1],['champ1','Ein Champion','% Chance je Stufe',1],['champ2','Zwei Champions','% Chance je Stufe',1],['maxGegner','Höchstens gleichzeitig','',5]]],
 ['Held',[['heldReichweite','Reichweite Waldläufer','',10],['heldStufe','Schaden je Heldenstufe','%',.5],['heldKraft','Kraft je Punkt','% Schaden',.1],['heldGeschick','Geschick je Punkt','% Tempo',.1],['heldAuge','Adlerblick je Punkt','% Krit',.05],['heldSchuss','Bogenschießen je Stufe','% Schaden',.1],['ausrAttr','Attribute auf Ausrüstung','% Wirkung',5],['maxKrit','Höchste Krit-Chance','%',1],['maxSchuesse','Höchstens Schüsse','pro Sekunde',.5]]],
 ['Belohnung',[['truhe','Stufentruhe','Faktor',.05],['goldFaktor','Gold','Faktor',.05],['epFaktor','EP','Faktor',.05],['heldFremdEP','Held-EP aus Turm-Kills','%',1]]],
 ['Turm-Erfahrung',[['turmEP','Erfahrung der Türme','Faktor',.05],['turmErfBonus','Schaden je Erfahrungsstufe','%',.5]]],
 ['Spezialisierung und Monsterbuch',[['spezAb','Waldläufer-Spezialisierung ab','Heldenstufe',1],['turmSpezAb','Turm-Spezialisierung ab','Erfahrung',1],['monsterBonus','Monsterbuch je Stufe','% Schaden',.5]]],
 ['Brand',[['brandMax','Höchste Brandstufe','',1],['brandStapel','Mehr Brandschaden je Stufe','%',10]]],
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
 champion:{name:'Champion',hp:420,spd:13,dps:8,armor:.15,gold:40,ep:25,drop:{wissen:[.5,1,1],eisen:[1,2,3],holz:[1,2,4]},hh:100,breit:40},
 boss:{name:'Boss',hp:1500,spd:7,dps:20,armor:.1,gold:100,ep:120,gross:1,hh:100,breit:60},
};
function gewichte(L){const w=[['ork',10]];if(L>=3)w.push(['warg',Math.min(5,3+L*.05)]);if(L>=6)w.push(['schwarzork',Math.min(5,2+L*.06)]);if(L>=9)w.push(['troll',Math.min(1.6,.8+L*.02)]);if(L>=12)w.push(['ramme',.6]);if(L>=15)w.push(['katapult',.5]);return w}

const TURM={
 bogen:{name:'Bogenschützen',dmg:4.5,iv:1.0,rw:280,ab:1,bau:{gold:40},up:{gold:30,holz:6},text:'Schnelle Pfeile auf einzelne Gegner'},
 balliste:{name:'Balliste',dmg:30,iv:6,festTempo:1,rw:300,pierce:2,gross:2,ab:3,bau:{gold:120,holz:25},up:{gold:70,holz:12},text:'Langsam, durchschlägt Gegner, doppelter Schaden gegen Große'},
 kessel:{name:'Ölkessel',dmg:14,iv:2.4,rw:0,ab:6,bau:{gold:160,holz:10,stein:15},up:{gold:90,stein:10},text:'Gießt Öl auf alle Gegner direkt an diesem Abschnitt'},
 katapult:{name:'Katapult',dmg:24,iv:3.8,rw:310,splash:32,ab:10,bau:{gold:260,holz:45},up:{gold:140,holz:20},text:'Flächenschaden auf große Entfernung'},
 feuer:{name:'Feuerturm',dmg:4,brand:6,iv:2.2,rw:260,splash:26,ab:15,bau:{gold:350,stein:40},up:{gold:180,stein:20,eisen:5},text:'Setzt Gegner in Brand'},
 banner:{name:'Bannerturm',dmg:0,iv:1,buff:10,rw:0,ab:20,bau:{gold:500,holz:30,wissen:2},up:{gold:250,wissen:1},text:'Stärkt alle Türme auf diesem und den Nachbarabschnitten'},
};
const TURM_REIHE=['bogen','balliste','kessel','katapult','feuer','banner'];
// Turmwerte in die Verwaltung
{const L=[];for(const typ of TURM_REIHE){const d=TURM[typ];
 if(d.dmg){STANDARD[`t_${typ}_dmg`]=d.dmg;L.push([`t_${typ}_dmg`,`${d.name}: Schaden`,'Grundwert Stufe 1',.5]);STANDARD[`t_${typ}_iv`]=d.iv;L.push([`t_${typ}_iv`,`${d.name}: Schussabstand`,'Sekunden',.1])}
 if(d.pierce){STANDARD[`t_${typ}_pierce`]=d.pierce;L.push([`t_${typ}_pierce`,`${d.name}: Durchschlag`,'Gegner',1])}
 if(d.brand){STANDARD[`t_${typ}_brand`]=d.brand;L.push([`t_${typ}_brand`,`${d.name}: Brandschaden`,'pro Sekunde',.5])}
 if(d.rw){STANDARD[`t_${typ}_rw`]=d.rw;L.push([`t_${typ}_rw`,`${d.name}: Reichweite`,'Grundwert',10])}
 if(d.buff){STANDARD[`t_${typ}_buff`]=d.buff;L.push([`t_${typ}_buff`,`${d.name}: Stärkung`,'% Grundwert',1])}}
 VERWALTUNG.splice(4,0,['Türme',L])}
function tw(typ,k){return C(`t_${typ}_${k}`)}

const SKILLS={
 schuss:{name:'Bogenschießen',ab:1,text:l=>`+${((l-1)*C('heldSchuss')).toLocaleString('de-DE',{maximumFractionDigits:1})} % Schaden`,wie:'steigt mit jedem Schuss'},
 praez:{name:'Präzision',ab:1,text:l=>`+${(l*.2).toFixed(1)} % Krit, +${l*4} % Krit-Schaden`,wie:'steigt mit jedem kritischen Treffer'},
 multi:{name:'Mehrfachschuss',ab:3,cd:8,text:l=>`${2+Math.floor(l/3)+(S&&S.lauf?AW().multiPlus:0)} Ziele, je ${60+l} % Schaden`,wie:'steigt mit jedem getroffenen Ziel'},
 brand:{name:'Brandpfeil',ab:8,cd:12,text:l=>`${120+l*8} % Schaden in der Fläche, Brand`,wie:'steigt mit jedem getroffenen Ziel'},
 kopf:{name:'Kopfschuss',ab:15,cd:20,text:l=>`${600+l*30} % Schaden auf den stärksten Gegner`,wie:'steigt mit jedem Kopfschuss'},
};
const SKILL_REIHE=['schuss','praez','multi','brand','kopf'];

const FORSCHUNG=[
 {key:'f_bogen',name:'Gehärtete Spitzen',kat:'Türme',max:30,g0:80,f:1.6,w0:0,w1:1,d0:150,text:'+5 % Schaden aller Bogenschützen'},
 {key:'f_balliste',name:'Schwerere Bolzen',kat:'Türme',max:30,g0:150,f:1.6,w0:0,w1:1,d0:200,text:'+5 % Schaden aller Ballisten'},
 {key:'f_kessel',name:'Siedendes Öl',kat:'Türme',max:30,g0:180,f:1.6,w0:0,w1:1,d0:200,text:'+5 % Schaden aller Ölkessel'},
 {key:'f_katapult',name:'Härtere Geschosse',kat:'Türme',max:30,g0:260,f:1.6,w0:0,w1:1,d0:240,text:'+5 % Schaden aller Katapulte'},
 {key:'f_feuer',name:'Pechfeuer',kat:'Türme',max:30,g0:350,f:1.6,w0:1,w1:1,d0:240,text:'+5 % Schaden aller Feuertürme'},
 {key:'f_banner',name:'Kriegsbanner',kat:'Türme',max:30,g0:400,f:1.6,w0:1,w1:1,d0:300,text:'+5 % Wirkung aller Bannertürme'},
 {key:'plaetze',name:'Turmplätze',kat:'Verteidigung',max:2,g0:250,f:6,w0:2,w1:6,d0:600,text:'+1 Turmplatz je Abschnitt'},
 {key:'reichweite',name:'Weitsicht',kat:'Verteidigung',max:10,g0:150,f:1.9,w0:0,w1:1,d0:240,text:'+3 % Reichweite der Türme'},
 {key:'ausbildung',name:'Turmausbildung',kat:'Verteidigung',max:15,g0:200,f:1.9,w0:1,w1:1,d0:300,text:'+10 % Erfahrung für alle Türme'},
 {key:'maurer',name:'Maurerkunst',kat:'Verteidigung',max:15,g0:120,f:1.8,w0:0,w1:1,d0:180,text:'+30 % Selbstreparatur der Mauer'},
 {key:'burg',name:'Burgfeste',kat:'Verteidigung',max:15,g0:150,f:1.8,w0:0,w1:1,d0:240,text:'+20 % Burg-Lebenspunkte'},
 {key:'schaerfe',name:'Scharfe Spitzen',kat:'Held',max:30,g0:100,f:1.7,w0:0,w1:1,d0:150,text:'+6 % Heldenschaden'},
 {key:'falke',name:'Falkenblick',kat:'Held',max:10,g0:150,f:1.8,w0:0,w1:1,d0:240,text:'+3 % Reichweite des Waldläufers'},
 {key:'adler',name:'Adlerauge',kat:'Held',max:15,g0:180,f:1.8,w0:0,w1:1,d0:240,text:'+1 % kritische Trefferchance'},
 {key:'lange',name:'Lange Belagerung',kat:'Kriegskunst',max:20,g0:300,f:1.7,w0:1,w1:1,d0:600,text:'+30 s Dauer pro Stufe'},
 {key:'gelehrt',name:'Gelehrtenglück',kat:'Kriegskunst',max:25,g0:250,f:1.75,w0:1,w1:1,d0:400,text:'+2 % Chance auf zusätzliches Wissen von Champions und Bossen; ab Höchststufe 40 auch 0,1 % Chance von normalen Gegnern'},
 {key:'beute',name:'Kriegsbeute',kat:'Kriegskunst',max:25,g0:150,f:1.8,w0:0,w1:1,d0:240,text:'+6 % Gold von Gegnern'},
 {key:'vorrat',name:'Vorratskammer',kat:'Siedlung',max:10,g0:300,f:1.8,w0:1,w1:1,d0:600,text:'+2 % Bonus durch Brot und Mahlzeit'},
 {key:'werkzeuge',name:'Werkzeuge',kat:'Siedlung',max:20,g0:250,f:1.7,w0:0,w1:1,d0:480,text:'+5 % Arbeitstempo aller Bewohner'},
 {key:'kraeuter',name:'Kräuterkunde',kat:'Siedlung',max:15,g0:300,f:1.8,w0:1,w1:1,d0:600,text:'+10 % Wirkung und Dauer der Tränke'},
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
const RT={aw:null,wirk:[],gegner:[],acc:0,boss:null,fx:[],tote:[],live:true,t:0,toasts:[],turmCd:{},heldCd:0,skillCd:{multi:3,brand:5,kopf:8},geschosse:[],dirty:true,lastNight:null,berg:-1,verluste:{}};

function neuerStand(){
 return {v:1,zeit:Date.now(),
  lauf:{stufe:1,hoechste:1,auto:true,timer:0,res:{gold:120,holz:20,stein:0,eisen:0,wissen:0,splitter:0,steine:0,marken:0},burg:1,inv:[],ausr:{},autoZer:-1,quests:{angebote:[],aktiv:null,naechste:null,bq:{}},begl:{hat:{},einsatz:[null,null,null]},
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
 if(!st||!st.lauf){st=neuerStand();const L=st.lauf;L.tuerme[1][0]=neuerTurm('bogen');L.tuerme[3][0]=neuerTurm('bogen');S=st;logEintrag('Die Bastion steht. Die Belagerung beginnt.');}
 else{S=st;const n=neuerStand();for(const k in n.lauf)if(S.lauf[k]===undefined)S.lauf[k]=n.lauf[k];for(const k in n.lauf.held)if(S.lauf.held[k]===undefined)S.lauf.held[k]=n.lauf.held[k];for(const k of SKILL_REIHE)if(!S.lauf.held.skills[k])S.lauf.held.skills[k]={l:1,xp:0};S.cfg=S.cfg||{};S.log=S.log||[];S.ewig=S.ewig||n.ewig}
 // HP-Anteile in absolute Werte
 S.lauf.abschnitte.forEach((a,i)=>{if(a.hp<=1)a.hp=a.hp*secMax(i)});if(S.lauf.burg<=1)S.lauf.burg=S.lauf.burg*burgMax();
 if(S.lauf.truheRekord===undefined)S.lauf.truheRekord=S.lauf.hoechste-1;if(S.lauf.bossRekord===undefined)S.lauf.bossRekord=S.lauf.hoechste-S.lauf.hoechste%Math.max(1,Math.round(C('bossAlle')))-(istBossStufe(S.lauf.hoechste)?C('bossAlle'):0);
 // 1.1: Türme ohne Ausbau
 S.lauf.tuerme.forEach(r=>r.forEach(t=>{if(t&&t.erf===undefined){t.erf=Math.round(Math.max(0,(t.lvl||1)-1)*2.58);t.xp=0;t.xpGes=0;t.zw=false;delete t.lvl;delete t.lern}}));
 if(!S.lauf.ziel)S.lauf.ziel={liste:ZIEL_STANDARD.slice(),an:{}};if(S.lauf.held.zw===undefined)S.lauf.held.zw=true;
 for(const k of['splitter','steine','marken'])if(S.lauf.res[k]===undefined)S.lauf.res[k]=0;if(!S.lauf.quests.angebote.length&&!S.lauf.quests.aktiv&&!S.lauf.questStart){S.lauf.questStart=1;S.lauf.quests.angebote.push(neueQuest(),neueQuest())}
 stufeStart();if(istBossStufe(S.lauf.stufe))spawnBoss();
}
function neuerTurm(typ){return{typ,erf:0,xp:0,xpGes:0,kills:0,dmg:0,zw:false}}
const ZIEL_STANDARD=['boss','katapult','ramme','champion','troll','schwarzork','warg','ork'];
function speichern(){if(RT.neuladen)return;try{localStorage.setItem('bastion_spielstand',JSON.stringify(S))}catch(e){}}
function logEintrag(t,zeit){S.log.unshift({t:zeit||Date.now(),x:t});if(S.log.length>40)S.log.length=40}

// ---------------- Werte ----------------
const hpMul=L=>1.6*Math.pow(1.17,L-1)*C('gegnerLP');
const dmgMul=L=>Math.pow(1.10,L-1)*C('gegnerSchaden');
const goldMul=L=>.42*Math.pow(1.09,L-1)*C('goldFaktor')*(1+.06*fl('beute'))*(1+AW().gold/100);
const epMul=L=>.5*Math.pow(1.10,L-1)*C('epFaktor');
function istBossStufe(L){return L%Math.max(1,Math.round(C('bossAlle')))===0}
function stufenDauer(){return C('stufenDauer')+30*fl('lange')}
function istNacht(ms){const h=new Date(ms).getHours()+new Date(ms).getMinutes()/60,a=C('nachtVon'),b=C('nachtBis');return a>b?(h>=a||h<b):(h>=a&&h<b)}
function secMax(i){const a=S.lauf.abschnitte[i];return 250*Math.pow(1.12,a.lvl-1)*MATB[MAT[matIndex(a.lvl)][2]]*(i==2?1.2:SEK[i].art=='turm'?1.1:1)*(1+AW().mauer/100)*(1+wachBanner(i))*(1+(S.lauf.sied?S.lauf.sied.steinBonus[i]:0)/100)}
function burgMax(){return 500*Math.pow(1.1,S.lauf.stufe-1)*(1+.2*fl('burg'))}
function slotsFrei(i){return Math.min(SEK[i].slots.length,1+fl('plaetze'))}
function bannerMul(si){let b=0;const T=S.lauf.tuerme;for(let j=Math.max(0,si-1);j<=Math.min(4,si+1);j++)for(const t of T[j])if(t&&t.typ=='banner'){if(t.spez=='b')continue;if(t.spez=='a'){if(j==si)b+=2*bannerBuff(t)}else b+=bannerBuff(t)}return 1+b}
function wachBanner(si){let b=0;const T=S.lauf.tuerme;for(let j=Math.max(0,si-1);j<=Math.min(4,si+1);j++)for(const t of T[j]||[])if(t&&t.typ=='banner'&&t.spez=='b')b+=.25;return b}
function erfMul(t){return Math.pow(1+C('turmErfBonus')/100,t.erf)}
function artMul(typ){return 1+.05*fl('f_'+typ)}
function bannerBuff(t){return tw('banner','buff')/100*erfMul(t)*artMul('banner')}
function turmDmg(t,si){return tw(t.typ,'dmg')*erfMul(t)*artMul(t.typ)*bannerMul(si)*(1+AW().turm/100)*spezDmg(t)}
function spezDmg(t){return t.spez=='b'?({bogen:1.5,balliste:1.3,kessel:1.8}[t.typ]||1):1}
function turmIv(t){return tw(t.typ,'iv')*(t.spez=='b'?({bogen:1.25,kessel:1.3}[t.typ]||1):1)}
function turmBedarf(n){return 50*Math.pow(1.3,n)}
function erfahrung(t){const b=turmBedarf(t.erf);return{stufe:t.erf,anteil:t.xp/b,rest:t.dmg>0&&t.xpGes>0?Math.ceil((b-t.xp)/(t.xpGes/t.dmg)):null}}
function turmXP(t,x){x*=C('turmEP')*(1+.1*fl('ausbildung'));t.xp+=x;t.xpGes+=x;while(t.xp>=turmBedarf(t.erf)){t.xp-=turmBedarf(t.erf);t.erf++;if(RT.live&&t.erf%5==0)toast(`${TURM[t.typ].name} erreicht Erfahrung ${t.erf}`)}}
function turmRw(t){return tw(t.typ,'rw')*(1+.03*fl('reichweite'))*(t.typ=='bogen'&&t.spez=='b'?1.2:1)}
function turmRwMax(t){return tw(t.typ,'rw')*1.3}
function kosten(base,lvl,f=1.38){const o={};for(const k in base)o[k]=Math.ceil(base[k]*Math.pow(f,lvl-1)*C('kostenFaktor'));return o}
function turmBauKosten(typ){const o={};for(const k in TURM[typ].bau)o[k]=Math.ceil(TURM[typ].bau[k]*C('kostenFaktor'));return o}
function mauerKosten(i){const l=S.lauf.abschnitte[i].lvl,b=14*Math.pow(1.11,l-1)*C('kostenFaktor')*(i==2?1.15:1)*(1-steinmetzRabatt()),c=x=>Math.max(1,Math.ceil(x));
 if(l<12)return{holz:c(b),gold:c(b*.8)};if(l<20)return{holz:c(b*.6),stein:c(b*.6),gold:c(b*.6)};if(l<36)return{stein:c(b),gold:c(b*.7)};if(l<55)return{stein:c(b*.6),eisen:c(b*.4),gold:c(b*.6)};if(l<75)return{eisen:c(b*.7),gold:c(b*.8)};
 return{eisen:c(b*.7),gold:c(b),wissen:Math.ceil(l/(l<95?30:l<120?25:20))}}
function ausbauName(l){const h=hauptIndex(l),n=AUSBAU_NAMEN[Math.min(6,h)];return n[(l-HAUPT[h][0])%n.length]}
function leisten(c){for(const k in c)if((S.lauf.res[k]||0)<c[k])return false;return true}
function zahlen(c){for(const k in c)S.lauf.res[k]-=c[k]}
function forschKosten(f){const l=fl(f.key);return{gold:Math.ceil(f.g0*Math.pow(f.f,l)),wissen:l==0?f.w0:f.w0+f.w1*l}}
function forschDauer(f){return f.d0*Math.pow(1.5,fl(f.key))}

// Held
function heldEPBedarf(l){return 60*Math.pow(1.25,l-1)}
function skillBedarf(l){return 15*Math.pow(1.18,l-1)}
function heldDmg(){const H=S.lauf.held,A=AW();return 7*Math.pow(1+C('heldStufe')/100,H.lvl-1)*(1+C('heldKraft')/100*(H.attr.kraft+A.kraft))*(1+A.dmg/100)*(1+C('heldSchuss')/100*(H.skills.schuss.l-1))*(1+.06*fl('schaerfe'))*(1+trankBuff('dmg'))}
function heldRw(){return C('heldReichweite')*(1+.03*fl('falke'))*(1+Math.min(10,AW().rw)/100)}
function heldRwMax(){return C('heldReichweite')*1.3*1.1}
function heldIv(){const A=AW();return Math.max(1/Math.max(.1,C('maxSchuesse')),.9/(1+C('heldGeschick')/100*(S.lauf.held.attr.geschick+A.geschick))/(1+A.tempo/100)/(1+trankBuff('tempo')))}
function heldKrit(){const H=S.lauf.held;return Math.min(C('maxKrit')/100+trankBuff('krit')+(heldSpez()=='scharf'?.1*spezG():0),trankBuff('krit')+.05+C('heldAuge')/100*(H.attr.auge+AW().auge)+AW().krit/100+.002*(H.skills.praez.l-1)+.01*fl('adler'))}
function heldSpez(){const H=S.lauf.held;return H.lvl>=C('spezAb')?H.spez:null}
function spezG(){return 1+Math.max(0,S.lauf.held.lvl-C('spezAb'))*.01}
function heldKritMul(){return 1.8+.04*(S.lauf.held.skills.praez.l-1)+AW().kritdmg/100}
function spielerDps(){let d=heldWeg()?0:heldDmg()/heldIv()*(1+heldKrit()*(heldKritMul()-1));for(const k of BG().einsatz)if(k&&bgAktiv(k))d+=bgDmg(k)*bgTempo(k)/C('bg_'+k+'_cd')*(k=='zauberer'?5:k=='zwerg'?2:1);S.lauf.tuerme.forEach((r,si)=>r.forEach(t=>{if(t&&TURM[t.typ].dmg)d+=turmDmg(t,si)/turmIv(t)*(t.typ=='feuer'?3:1)}));return d}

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
 if(e.tot||amt<=0)return 0;amt*=(1-e.armor)*(1+C('monsterBonus')/100*mbStufe(e.typ))*(e.mark>0?1+e.markF:1);const echt=Math.min(e.hp,amt);e.hp-=echt;e.hit=.12;
 const anteil=echt/e.max;
 if(quelle&&quelle.t){turmXP(quelle.t,e.ep*anteil);quelle.t.dmg+=echt;
  const bm=bannerMul(quelle.si);if(bm>1){const T=S.lauf.tuerme;for(let j=Math.max(0,quelle.si-1);j<=Math.min(4,quelle.si+1);j++)for(const b of T[j])if(b&&b.typ=='banner')turmXP(b,e.ep*anteil*(bannerBuff(b)/bm))}
  if(!heldWeg())heldEP(e.ep*anteil*C('heldFremdEP')/100)}
 else if(quelle&&quelle.held)heldEP(e.ep*anteil);
 else if(quelle&&quelle.b){bgEP(quelle.b,e.ep*anteil);if(!heldWeg())heldEP(e.ep*anteil*C('heldFremdEP')/100)}
 if(quelle)bgFremdEP(e.ep*anteil,quelle.b);
 if(e.hp<=1e-9)toeten(e,quelle);return echt}
function toeten(e,q){if(e.tot)return;e.tot=true;const L=S.lauf,st=S.ewig.stats,gg=e.gold*bgGoldMul();L.res.gold+=gg;st.gold+=gg;if(gg>e.gold)bgSkill('falke','b',.25);
 const d=GEGNER[e.typ];if(d.drop)for(const k in d.drop){const[p,a,b]=d.drop[k];if(Math.random()<p)L.res[k]=(L.res[k]||0)+a+Math.floor(Math.random()*(b-a+1))}
 const gl=.02*fl('gelehrt');if(e.typ=='champion'&&Math.random()<gl)L.res.wissen++;
 if(e.typ!='champion'&&e.typ!='boss'&&S.lauf.hoechste>=40&&Math.random()<.001*fl('gelehrt'))L.res.wissen++;
 st.kills[e.typ]=(st.kills[e.typ]||0)+1;zaehle('kills');zaehle(e.typ);zaehle('gold',e.gold);{const n=st.kills[e.typ];if(MB_SCHWELLEN.includes(n)||(n>30000&&n%10000==0)){RT.mb=null;if(RT.live)toast(`Monsterbuch: ${e.typ=='boss'?'Bosse':GEGNER[e.typ].name} Stufe ${mbStufeVon(n)}`,1);logEintrag(`Monsterbuch: ${e.typ=='boss'?'Bosse':GEGNER[e.typ].name} Stufe ${mbStufeVon(n)}`,RT.simZeit)}}if(q&&q.t)q.t.kills++;
 if(e.typ=='champion'){st.champions++;meldung('Champion besiegt!',e)}
 kampfBeute(e);
 if(e.typ=='boss'){st.bosse++;let w=1+Math.floor(S.lauf.stufe/10);for(let i=0,n=w;i<n;i++)if(Math.random()<gl)w++;if(S.lauf.stufe>(L.bossRekord||0)){L.bossRekord=S.lauf.stufe;w+=1+Math.floor(S.lauf.stufe/10)}L.res.wissen+=w;L.res.eisen+=5+Math.floor(S.lauf.stufe/2);L.res.stein+=10+S.lauf.stufe;meldung(`${e.name} ist gefallen! +${w} Wissen`,e,1)}
 if(RT.live)RT.tote.push({e,t:.45})}
function heldEP(x){const H=S.lauf.held;H.ep+=x*(1+AW().ep/100);while(H.ep>=heldEPBedarf(H.lvl)){H.ep-=heldEPBedarf(H.lvl);H.lvl++;RT.aw=null;H.punkte+=2;if(RT.live)toast(`Waldläufer erreicht Stufe ${H.lvl}`);if(H.auto)autoVerteilen()}}
function autoVerteilen(){const H=S.lauf.held,z=['kraft','geschick','kraft','auge'];while(H.punkte>0){H.attr[z[H.verteilt%4]]++;H.verteilt++;H.punkte--}}
function skillXP(k,x){const s=S.lauf.held.skills[k];s.xp+=x;while(s.xp>=skillBedarf(s.l)){s.xp-=skillBedarf(s.l);s.l++}}

function meldung(t,e,gross){logEintrag(t,RT.simZeit);if(RT.live)toast(t,gross)}

// ---------------- Schritt ----------------
function nahsteZiele(x,y,rw,n=1,filter){const r=[];for(const e of RT.gegner){if(e.tot||(e.pend>0&&e.pend>=e.hp))continue;const dx=e.x-x,dy=e.y-y;if(rw&&dx*dx+dy*dy>rw*rw)continue;if(filter&&!filter(e))continue;r.push(e)}r.sort((a,b)=>b.y-a.y);return r.slice(0,n)}
function zielWahl(x,y,rw,folgt,filter){if(RT.fokus&&!RT.fokus.tot){const e=RT.fokus;if((e.x-x)**2+(e.y-y)**2<=rw*rw&&!(e.pend>0&&e.pend>=e.hp))return e}
 const k=nahsteZiele(x,y,rw,99,filter);if(!k.length)return null;
 if(folgt){const Z=S.lauf.ziel;for(const typ of Z.liste){if(!Z.an[typ])continue;const t=k.find(e=>e.typ==typ);if(t)return t}}
 return k[0]}
function brandMul(e){return 1+Math.max(0,(e.brandSt||1)-1)*C('brandStapel')/100}
function anzuenden(e,dps,dauer,q,stufen=1,maxPlus=0){if(e.tot)return;e.brandMaxPlus=Math.max(e.brand>0?(e.brandMaxPlus||0):0,maxPlus);const mx=Math.max(1,Math.round(C('brandMax')))+e.brandMaxPlus;e.brandSt=e.brand>0?Math.min(mx,(e.brandSt||1)+stufen):Math.min(mx,stufen);if(dps>=e.brandDps||e.brand<=0){e.brandDps=dps;e.brandQ=q}else e.brandDps=Math.max(e.brandDps,dps);e.brand=Math.max(e.brand,dauer)}
const MB_SCHWELLEN=[100,1000,5000,10000,20000,30000];
function mbStufeVon(n){let s=0;for(const x of MB_SCHWELLEN)if(n>=x)s++;if(n>=30000)s+=Math.floor((n-30000)/10000);return s}
function mbNaechste(n){for(const x of MB_SCHWELLEN)if(n<x)return x;return 30000+(Math.floor((n-30000)/10000)+1)*10000}
function mbStufe(typ){RT.mb=RT.mb||{};if(RT.mb[typ]===undefined)RT.mb[typ]=mbStufeVon(S.ewig.stats.kills[typ]||0);return RT.mb[typ]}
function inRadius(x,y,r){return RT.gegner.filter(e=>!e.tot&&(e.x-x)**2+((e.y-y)*1.4)**2<=r*r)}

function schritt(dt,now){
 const L=S.lauf;RT.simZeit=now;const nacht=istNacht(now);RT.nacht=nacht;
 if(RT.wirk.length){for(const w of RT.wirk)w.t-=dt;const f=RT.wirk.filter(w=>w.t<=0);RT.wirk=RT.wirk.filter(w=>w.t>0);for(const w of f)w.fn()}
 S.ewig.stats.spielzeit+=dt;
 // Spawnen
 const iv=Math.max(.35,1.6*Math.pow(.98,L.stufe-1));RT.acc+=dt/iv*C('gegnerAnzahl')*(nacht?C('nachtGegner')/100:1);
 while(RT.acc>=1){RT.acc-=1;if(RT.gegner.length>=C('maxGegner'))continue;
  {const w=gewichte(L.stufe);let s=0;for(const a of w)s+=a[1];let r=Math.random()*s;let typ='ork';for(const a of w){r-=a[1];if(r<=0){typ=a[0];break}}spawn(typ)}}
 if(RT.champPlan&&RT.champPlan.length&&L.timer>=RT.champPlan[0]){RT.champPlan.shift();if(!nacht&&L.stufe>=3){spawn('champion');if(RT.live)toast('Ein Champion erscheint!')}}
 // Bewegen & Angreifen
 const fallenFeld=heldSpez()=='falle'&&!heldWeg()?Math.min(.6,.25*spezG()):0;
 for(const e of RT.gegner){if(e.tot)continue;
  if(e.brand>0){e.brand-=dt;schaden(e,e.brandDps*brandMul(e)*dt,e.brandQ);if(e.brand<=0)e.brandSt=0}
  if(e.tot)continue;
  if(e.hit>0)e.hit-=dt;
  if(e.stun>0){e.stun-=dt;continue}let vm=1;if(e.langsam>0){e.langsam-=dt;vm*=1-e.langsamF}if(fallenFeld&&e.y>460)vm*=1-fallenFeld;
  if(!e.an){const dx=e.tx-e.x,dy=e.ty-e.y,d=Math.hypot(dx,dy),tiefe=(e.y-HOR)/(600-HOR),v=e.spd*(.55+.45*tiefe)*dt*vm;
   if(d<=v){e.x=e.tx;e.y=e.ty;e.an=true}else{e.x+=dx/d*v;e.y+=dy/d*v}e.ph+=dt*e.spd*.25}
  else{const d=GEGNER[e.typ];
   if(d.fern){e.cd-=dt;if(e.cd<=0){e.cd=6;const fd=RT.live?1.4*C('flugZeit'):0,si=e.si,dm=18*dmgMul(L.stufe);if(RT.live)RT.geschosse.push({art:'fels',x0:e.x,y0:e.y-40,x1:SEK[si].x+SEK[si].w/2,y1:SEK[si].top,t:0,d:fd});wirk(fd,()=>mauerTreffer(si,dm))}}
   else{mauerTreffer(e.si,e.dps*dt);e.ph+=dt*3}}}
 // Türme
 L.tuerme.forEach((reihe,si)=>reihe.forEach((t,sl)=>{if(!t)return;const def=TURM[t.typ];if(!def.dmg)return;const id=si+'_'+sl;let cd=(RT.turmCd[id]??Math.random())-dt;
  while(cd<=0){if(!turmFeuer(t,si,sl,def)){cd=Math.max(cd,0)+.25;break}cd+=turmIv(t)}RT.turmCd[id]=cd}));
 // Held
 if(!heldWeg())heldSchritt(dt);else RT.heldCd=0;
 bgSchritt(dt);
 questSchritt(now);bgQuestSchritt(now);siedSchritt(dt,now);auftrSchritt(now);
 // Reparatur
 const rep=C('reparatur')/100/60*(1+.3*fl('maurer'));L.abschnitte.forEach((a,i)=>{const m=secMax(i);a.hp=Math.min(m,a.hp+m*rep*(1+wachBanner(i))*dt);if(a.bresche&&a.hp>=m*.1)a.bresche=false});
 const bm=burgMax();if(!RT.burgAngriff)L.burg=Math.min(bm,L.burg+bm*C('burgErholung')/100/60*dt);RT.burgAngriff=false;
 if(L.burg<=0){niederlage('Die Burg ist gefallen');return}
 // Aufräumen
 if(RT.gegner.length>20&&RT.gegner.some(e=>e.tot))RT.gegner=RT.gegner.filter(e=>!e.tot);
 // Timer
 L.timer+=dt;if(L.timer>=stufenDauer())stufeEnde();
 // Forschung
 const fa=L.forschung.aktiv;if(fa&&now>=fa.ende){L.forschung.lv[fa.key]=(L.forschung.lv[fa.key]||0)+1;L.forschung.aktiv=null;const f=FORSCHUNG.find(x=>x.key==fa.key);meldung(`Forschung fertig: ${f.name} ${L.forschung.lv[fa.key]}`);RT.dirty=true}
}
function mauerTreffer(si,dmg){const a=S.lauf.abschnitte[si];sied().angriff[si]+=dmg;if(!a.bresche){a.hp-=dmg;if(a.hp<=0){S.lauf.burg+=a.hp;a.hp=0;a.bresche=true;RT.burgAngriff=true;RT.burgZeit=RT.simZeit;if(RT.live)toast(`Bresche: ${SEK[si].name}!`,1)}}else{S.lauf.burg-=dmg;RT.burgAngriff=true;RT.burgZeit=RT.simZeit}}

function turmFeuer(t,si,sl,def){
 const sx=SEK[si].slots[sl],sy=SEK[si].dy-20,d=turmDmg(t,si),q={t,si};
 if(t.typ=='kessel'){const z=RT.gegner.filter(e=>!e.tot&&e.an&&e.si==si);if(!z.length)return false;const sym=AW().feuerSym;for(const e of z){schaden(e,d*(sym&&e.brand>0?1.3:1),q);if(t.spez=='a'){e.langsam=3;e.langsamF=.3}if(sym)anzuenden(e,d*.25*(1+AW().brand/100),3,q)}if(RT.live)fx('oel',SEK[si].x+SEK[si].w/2,SEK[si].front,si);anim(si,sl);return true}
 const e=t.typ=='feuer'?(zielWahl(sx,sy,turmRw(t),t.zw,o=>!(o.brand>0))||zielWahl(sx,sy,turmRw(t),t.zw)):zielWahl(sx,sy,turmRw(t),t.zw);if(!e)return false;
 if(t.typ=='bogen'){if(t.spez=='a'){const z=[e,...nahsteZiele(sx,sy,turmRw(t),4).filter(o=>o!==e)].slice(0,3);for(const o of z)wirk(schuss('pfeil',sx,sy,o),()=>schaden(o,d*.6,q))}else{const pd=d*(1-e.armor);e.pend=(e.pend||0)+pd;wirk(schuss('pfeil',sx,sy,e),()=>{e.pend-=pd;schaden(e,d,q)})}}
 else if(t.typ=='balliste'){const n=t.spez=='a'?4:t.spez=='b'?1:Math.max(1,Math.round(tw('balliste','pierce')));const gm=t.spez=='b'?3:def.gross;wirk(schuss('bolzen',sx,sy,e),()=>{const reihe=RT.gegner.filter(o=>!o.tot&&Math.abs(o.x-e.x)<26&&o.y<=e.y+2).sort((a,b)=>b.y-a.y).slice(0,n);for(const o of reihe)schaden(o,d*(GEGNER[o.typ].gross?gm:1),q)})}
 else if(t.typ=='katapult'){const r=def.splash*(t.spez=='a'?1.6:1);wirk(schuss('stein',sx,sy,e),()=>{for(const o of inRadius(e.x,e.y,r)){schaden(o,d,q);if(t.spez=='b')anzuenden(o,d*.15*(1+AW().brand/100),4,q)}})}
 else if(t.typ=='feuer'){wirk(schuss('feuer',sx,sy,e),()=>{const bd=tw('feuer','brand')*erfMul(t)*artMul('feuer')*bannerMul(si)*(1+AW().brand/100),sym=AW().feuerSym;const r=def.splash*(t.spez=='a'?1.5:1);for(const o of inRadius(e.x,e.y,r)){schaden(o,d*(sym&&o.brand>0?1.3:1),q);anzuenden(o,bd,4,q,t.spez=='b'?2:1,t.spez=='b'?3:0)}if(t.spez=='a'){const n=nahsteZiele(e.x,e.y,60,6,o=>!(o.brand>0))[0];if(n)anzuenden(n,bd*.6,4,q)}})}
 anim(si,sl);return true}
function wirk(d,fn){if(RT.live&&d>0)RT.wirk.push({t:d,fn});else fn()}
function anim(si,sl){if(RT.live)RT.fx.push({art:'rec',si,sl,t:.3})}
function schuss(art,x,y,e){if(!RT.live)return 0;const x1=e.x,y1=e.y-GEGNER[e.typ].hh*tiefenK(e.y)*.5,dist=Math.hypot(x1-x,y1-y),b={pfeil:.5,bolzen:.45,stein:1,feuer:.8,licht:.6}[art];const d=b*Math.max(.6,Math.min(1.3,dist/280))*C('flugZeit');RT.geschosse.push({art,x0:x,y0:y,x1,y1,e,t:0,d});return d}
function fx(art,x,y,si){RT.fx.push({art,x,y,si,t:.5})}

function heldSchritt(dt){const H=S.lauf.held;RT.heldCd-=dt;const dmg=heldDmg(),q={held:1};
 const sp=heldSpez();const treff0=(e,mul)=>{let d=dmg*mul;const k=Math.random()<heldKrit();if(k){d*=heldKritMul();skillXP('praez',1)}schaden(e,d,q);if(sp=='feuer'&&Math.random()<Math.min(.8,.3*spezG()))anzuenden(e,dmg*.3*(1+AW().brand/100),4,q);return k};const treff=(e,mul,art='pfeil')=>{const pd=dmg*mul*(1-e.armor);e.pend=(e.pend||0)+pd;wirk(schuss(art,HELD_X+8,HELD_Y-55,e),()=>{e.pend-=pd;treff0(e,mul)})};
 let n=0;while(RT.heldCd<=0&&n<5){n++;const ze=zielWahl(HELD_X,HELD_Y,heldRw(),H.zw);if(!ze){RT.heldCd=.2;break}treff(ze,1);skillXP('schuss',1);RT.heldRec=.25;RT.heldCd+=heldIv()}
 for(const k of['multi','brand','kopf']){const sk=SKILLS[k];if(H.lvl<sk.ab)continue;RT.skillCd[k]-=dt;if(RT.skillCd[k]>0)continue;const l=H.skills[k].l;
  if(k=='multi'){const z=nahsteZiele(HELD_X,HELD_Y,heldRw(),2+Math.floor(l/3)+AW().multiPlus);if(!z.length)continue;for(const e of z){treff(e,.6+.01*l);if(sp=='falle'){e.langsam=3;e.langsamF=.3}}skillXP('multi',z.length)}
  if(k=='brand'){const ziel=zielWahl(HELD_X,HELD_Y,heldRw(),H.zw);if(!ziel)continue;wirk(schuss('feuer',HELD_X+8,HELD_Y-55,ziel),()=>{const ts=inRadius(ziel.x,ziel.y,sp=='feuer'?45:30);for(const e of ts){treff0(e,1.2+.08*l);anzuenden(e,dmg*.4*(1+.08*l)*(1+AW().brand/100),4,q)}skillXP('brand',ts.length)})}
  if(k=='kopf'){const rw=heldRw();const z=RT.fokus&&!RT.fokus.tot&&(RT.fokus.x-HELD_X)**2+(RT.fokus.y-HELD_Y)**2<=rw*rw?[RT.fokus]:RT.gegner.filter(e=>!e.tot&&(e.x-HELD_X)**2+(e.y-HELD_Y)**2<=rw*rw).sort((a,b)=>b.hp-a.hp);if(!z.length)continue;treff(z[0],6+.3*l,'bolzen');skillXP('kopf',1)}
  RT.skillCd[k]=sk.cd*(k=='brand'?AW().brandCd:1)*(k=='kopf'&&sp=='scharf'?.6:1)}
 if(sp=='falle'){RT.falleCd=(RT.falleCd??5)-dt;if(RT.falleCd<=0){const z=nahsteZiele(HELD_X,HELD_Y,heldRw(),1)[0];if(z){const ts=inRadius(z.x,z.y,35);for(const e of ts){schaden(e,dmg*3*spezG(),q);e.stun=2}if(RT.live)RT.fx.push({art:'falle',x:z.x,y:z.y,t:.6});RT.falleCd=15}else RT.falleCd=1}}
 if(RT.heldRec>0)RT.heldRec-=dt}

function stufeEnde(){const L=S.lauf;L.timer=0;
 if(istBossStufe(L.stufe)&&RT.boss&&!RT.boss.tot){niederlage(`${RT.boss.name} wurde nicht besiegt`);return}
 RT.boss=null;zaehle('stufen');
 if(L.auto){truhe();neueStufe(L.stufe+1)}else{stufeStart();if(istBossStufe(L.stufe))spawnBoss()}}
function truhe(){const L=S.lauf,St=L.stufe,erst=St>(L.truheRekord||0);
 let z=0;L.abschnitte.forEach((a,i)=>z+=Math.min(1,a.hp/secMax(i)));z=.5+.5*z/5;const f=z*C('truhe')*(erst?2:1)*(stufenDauer()/300);
 const b={gold:Math.ceil(50*goldMul(St)*f),holz:Math.ceil((6+St*.8)*f)};if(St>=8)b.stein=Math.ceil((4+St*.5)*f);if(St>=15)b.eisen=Math.ceil((2+St*.3)*f);
 for(const k in b)L.res[k]+=b[k];S.ewig.stats.gold+=b.gold;zaehle('gold',b.gold);if(erst)L.truheRekord=St;
 if(RT.live)toast(`Stufe ${St} gehalten${erst?' – erstmals!':'!'} `+Object.keys(b).map(k=>`+${fmt(b[k])} ${({gold:'Gold',holz:'Holz',stein:'Stein',eisen:'Eisen'})[k]}`).join(' · '),1)}
function stufeStart(){const a=Math.max(0,C('champ0')),b=Math.max(0,C('champ1')),c=Math.max(0,C('champ2')),r=Math.random()*(a+b+c||1),n=r<a?0:r<a+b?1:2,d=stufenDauer();RT.champPlan=[];for(let i=0;i<n;i++)RT.champPlan.push(d*(.1+Math.random()*.75));RT.champPlan.sort((x,y)=>x-y)}
function neueStufe(n){const L=S.lauf,alt=burgMax(),q=L.burg/alt;L.stufe=Math.max(1,n);L.burg=q*burgMax();L.timer=0;stufeStart();
 if(L.stufe>L.hoechste){L.hoechste=L.stufe;if(L.stufe%10==0)logEintrag(`Neue Höchststufe: ${L.stufe}`,RT.simZeit)}
 if(RT.boss&&!RT.boss.tot){RT.boss.tot=true}RT.boss=null;
 if(istBossStufe(L.stufe)){spawnBoss();if(RT.live)toast(`Stufe ${L.stufe}: ${RT.boss.name} naht!`,1)}}
function niederlage(grund){const L=S.lauf;RT.fokus=null;if(L.quests.aktiv)L.quests.aktiv.faelle++;for(const k in(L.quests.bq||{}))L.quests.bq[k].faelle++;S.ewig.stats.niederlagen++;RT.gegner=[];RT.wirk=[];RT.boss=null;RT.acc=0;
 const ziel=Math.max(1,L.stufe-1);logEintrag(`${grund}. Zurück auf Stufe ${ziel}, Vorrücken angehalten.`,RT.simZeit);
 L.auto=false;neueStufe(ziel);L.burg=burgMax();L.abschnitte.forEach((a,i)=>{a.hp=Math.max(a.hp,secMax(i)*.5);a.bresche=false});
 if(RT.live)toast(`${grund}! Zurück auf Stufe ${ziel}. Vorrücken angehalten.`,1);RT.verluste.n=(RT.verluste.n||0)+1}

// ---------------- Aktionen ----------------
function akt_mauer(i){const c=mauerKosten(i);if(!leisten(c))return false;zahlen(c);const a=S.lauf.abschnitte[i],alt=secMax(i),mi=matIndex(a.lvl);a.lvl++;a.hp+=secMax(i)-alt;zaehle('mauer');if(matIndex(a.lvl)!=mi){RT.dirty=true;logEintrag(`${SEK[i].name}: ${MAT[matIndex(a.lvl)][1]}`)}return true}
function akt_bauen(si,sl,typ){const c=turmBauKosten(typ);if(!leisten(c))return false;zahlen(c);S.lauf.tuerme[si][sl]=neuerTurm(typ);RT.dirty=true;return true}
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
