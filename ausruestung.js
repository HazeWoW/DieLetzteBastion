// Die letzte Bastion – Ausrüstung, Schmied und Quests
'use strict';

// ---------- Standardwerte (auch in der Verwaltung änderbar) ----------
Object.assign(STANDARD,{
 mythAb:35,uraltAb:50, // Seltenheit Mythisch/Uralt erst ab dieser Stufe
 fundChampion:35,   // % Chance auf Ausrüstung von Champions
 bossZweit:30,      // % Chance auf ein zweites Teil vom Boss
 setChance:25,      // % Chance auf Set-Teil ab Episch
 seltenGlueck:1,    // Faktor für bessere Seltenheiten
 schmiedKosten:1,   // Faktor Kosten beim Verbessern
 inventar:40,       // Inventarplätze
 questTakt:30,      // Minuten bis zur nächsten Quest
 questPlaetze:4,
 questBeute:1,      // Faktor Quest-Belohnungen
});
VERWALTUNG.push(['Ausrüstung',[['fundChampion','Fundchance bei Champions','%',1],['bossZweit','Zweites Teil vom Boss','%',1],['setChance','Set-Chance ab Episch','%',1],['mythAb','Mythisch erst ab Stufe','',1],['uraltAb','Uralt erst ab Stufe','',1],['seltenGlueck','Glück auf Seltenheit','Faktor',.1],['schmiedKosten','Kosten beim Verbessern','Faktor',.05],['inventar','Inventarplätze','',5]]]);
VERWALTUNG.push(['Quests',[['questTakt','Neue Quest alle','Minuten',5],['questPlaetze','Quest-Plätze','',1],['questBeute','Quest-Belohnung','Faktor',.05]]]);

const SEL=['Gewöhnlich','Ungewöhnlich','Selten','Episch','Legendär','Mythisch','Uralt'];
const SEL_FARBE=['#6b6258','#3d7a2a','#2a5a9a','#7a3a9a','#c06a10','#b0201a','#a8820b'];
const SEL_MUL=[1,1.25,1.55,1.9,2.3,2.8,3.4];
const SEL_GEW=[50,28,13,6,2.5,.4,.1];

// Platztypen
const TYP={
 kopf:{n:'Helm',g:'r'},maske:{n:'Maske',g:'r'},schulter:{n:'Schulterstücke',g:'r'},umhang:{n:'Umhang',g:'r'},brust:{n:'Brustpanzer',g:'r'},unterkleid:{n:'Unterkleid',g:'r'},
 armschienen:{n:'Armschienen',g:'r'},handschuhe:{n:'Handschuhe',g:'r'},guertel:{n:'Gürtel',g:'r'},hose:{n:'Hose',g:'r'},knie:{n:'Knieschützer',g:'r'},stiefel:{n:'Stiefel',g:'r'},
 bogen:{n:'Bogen',g:'w',h:'dmg'},sehne:{n:'Sehne',g:'w',h:'tempo'},koecher:{n:'Köcher',g:'w',h:'krit'},pfeile:{n:'Pfeile',g:'w',h:'kritdmg'},dolch:{n:'Dolch',g:'w',h:'rw'},
 amulett:{n:'Amulett',g:'s'},ring:{n:'Ring',g:'s'},tasche:{n:'Tasche',g:'t'}};
const FUND_TYPEN=Object.keys(TYP).filter(k=>k!='tasche');
// Plätze: [Schlüssel, Typ, frei ab Heldenstufe]
const PLAETZE=[['kopf','kopf',1],['maske','maske',1],['schulter','schulter',1],['umhang','umhang',1],['brust','brust',1],['unterkleid','unterkleid',1],['armschienen','armschienen',1],['handschuhe','handschuhe',1],['guertel','guertel',1],['hose','hose',1],['knie','knie',1],['stiefel','stiefel',1],
 ['bogen','bogen',1],['sehne','sehne',1],['koecher','koecher',1],['pfeile','pfeile',1],['dolch','dolch',1],
 ['amulett1','amulett',1],['amulett2','amulett',20],['amulett3','amulett',40],['ring1','ring',1],['ring2','ring',10],['ring3','ring',25],['ring4','ring',45],['ring5','ring',70],
 ['gtasche1','tasche',999],['gtasche2','tasche',999],['btasche1','tasche',999],['btasche2','tasche',999]];
const PLATZ_NAME={amulett1:'Amulett 1',amulett2:'Amulett 2',amulett3:'Amulett 3',ring1:'Ring 1',ring2:'Ring 2',ring3:'Ring 3',ring4:'Ring 4',ring5:'Ring 5',gtasche1:'Gürteltasche',gtasche2:'Gürteltasche',btasche1:'Beintasche',btasche2:'Beintasche'};

// Werte: Name, Einheit, Grundwert, pro Gegenstandsstufe
const WERT={
 dmg:['Schaden','%',3,.4],tempo:['Schusstempo','%',2,.15],krit:['Krit','%',.5,.03],kritdmg:['Krit-Schaden','%',5,.4],rw:['Reichweite','%',1.5,.08],
 turm:['Turmschaden','%',2,.3],brand:['Brandschaden','%',4,.4],mauer:['Mauer-Haltbarkeit','%',2,.25],gold:['Gold','%',2,.15],ep:['Held-EP','%',2,.15],
 kraft:['Kraft','',1,.3],geschick:['Geschick','',1,.3],auge:['Adlerblick','',1,.3]};
const HAUPT_W={dmg:[5,1.2],tempo:[3,.3],krit:[1,.05],kritdmg:[8,.8],rw:[2,.15]};

const SETS={
 wald:{n:'Waldläufer',typen:['bogen','sehne','koecher','umhang','stiefel','handschuhe'],b:['+10 % Reichweite','+15 % Schusstempo','+20 % Reichweite, Mehrfachschuss +2 Ziele']},
 waech:{n:'Wächter',typen:['brust','schulter','kopf','pfeile','guertel','armschienen'],b:['+10 % Schaden','+15 % Turmschaden','+25 % Turmschaden']},
 feuer:{n:'Feuerjäger',typen:['dolch','maske','hose','unterkleid','knie','amulett'],b:['+20 % Brandschaden','Brandpfeil 40 % schneller bereit','Ölkessel entzündet Gegner, Brennende nehmen +30 % Schaden von Ölkessel und Feuerturm']}};

// ---------- Erzeugen ----------
function wurfSel(bonus=0){const g=SEL_GEW.map((w,i)=>w*Math.pow(C('seltenGlueck')*(1+bonus),i));let s=g.reduce((a,b)=>a+b),r=Math.random()*s;for(let i=0;i<g.length;i++){r-=g[i];if(r<=0)return i}return 0}
function neuesTeil(ilvl,opt={}){const L=S.lauf;const typ=opt.typ||FUND_TYPEN[Math.random()*FUND_TYPEN.length|0];let sel=Math.max(opt.min||0,wurfSel(opt.bonus||0));sel=Math.min(6,sel);if(sel>=6&&ilvl<C('uraltAb'))sel=5;if(sel>=5&&ilvl<C('mythAb'))sel=4;
 const T=TYP[typ],m=SEL_MUL[sel],rnd=()=>.8+Math.random()*.4;
 let haupt;if(T.g=='w'){const k=T.h,[a,b]=HAUPT_W[k];haupt={k,v:(a+b*ilvl)*m*rnd()}}else{const k=['kraft','geschick','auge'][Math.random()*3|0];haupt={k,v:(2+ilvl*.6)*m*(T.g=='s'?1.3:1)*rnd()}}
 const pool=Object.keys(WERT).filter(k=>k!=haupt.k&&!k.startsWith('bg'));const zus=[];for(let i=0;i<sel&&pool.length;i++){const k=pool.splice(Math.random()*pool.length|0,1)[0],w=WERT[k];zus.push({k,v:(w[2]+w[3]*ilvl)*m*rnd()})}
 let set=null;if(sel>=3&&Math.random()<C('setChance')/100){const moegl=Object.keys(SETS).filter(s=>SETS[s].typen.includes(typ));if(moegl.length)set=moegl[Math.random()*moegl.length|0]}
 L.itemId=(L.itemId||0)+1;return{id:L.itemId,typ,sel,ilvl,haupt,zus,set,plus:0}}
function invMax(){return C('inventar')+(S.lauf.invPlus||0)}
function teilName(t){return(t.set?SETS[t.set].n+'-':'')+TYP[t.typ].n}
function beute(t,quelle){const L=S.lauf;
 if(L.autoZer>=t.sel&&!t.set){const s=zerlegWert(t);L.res.splitter+=s;return`${SEL[t.sel]}: ${teilName(t)} (zerlegt, +${s} Splitter)`}
 if(L.inv.length>=invMax()){const s=zerlegWert(t);L.res.splitter+=s;return`Inventar voll – ${teilName(t)} zerlegt`}
 L.inv.push(t);if(t.sel>=4)logEintrag(`${SEL[t.sel]}: ${teilName(t)}${quelle?' ('+quelle+')':''}`,RT.simZeit);return`${SEL[t.sel]}: ${teilName(t)}`}

// ---------- Werte der angelegten Ausrüstung ----------
function platzFrei(p){return S.lauf.held.lvl>=p[2]}
function AW(){if(RT.aw)return RT.aw;const w={kraft:0,geschick:0,auge:0,dmg:0,tempo:0,krit:0,kritdmg:0,rw:0,turm:0,brand:0,mauer:0,gold:0,ep:0,multiPlus:0,brandCd:1,feuerSym:false,sets:{}};
 const A=S.lauf.ausr||{};for(const p of PLAETZE){const t=A[p[0]];if(!t||!platzFrei(p))continue;const f=1+.1*t.plus;w[t.haupt.k]+=t.haupt.v*f;for(const z of t.zus)w[z.k]+=z.v*f;if(t.set)w.sets[t.set]=(w.sets[t.set]||0)+1}
 const n=k=>w.sets[k]||0;
 if(n('wald')>=2)w.rw+=10;if(n('wald')>=4)w.tempo+=15;if(n('wald')>=6){w.rw+=20;w.multiPlus=2}
 if(n('waech')>=2)w.dmg+=10;if(n('waech')>=4)w.turm+=15;if(n('waech')>=6)w.turm+=25;
 if(n('feuer')>=2)w.brand+=20;if(n('feuer')>=4)w.brandCd=.6;if(n('feuer')>=6)w.feuerSym=true;
 for(const k of['kraft','geschick','auge'])w[k]=Math.round(w[k]*C('ausrAttr')/100);const sp=heldSpez(),g=spezG();if(sp=='scharf'){w.krit+=10*g;w.kritdmg+=50*g}if(sp=='feuer')w.brand+=30*g;RT.aw=w;return w}
function wertText(k,v){const w=WERT[k];return w[1]=='%'?`+${(v).toLocaleString('de-DE',{maximumFractionDigits:1})} % ${w[0]}`:`+${Math.round(v)} ${w[0]}`}

// ---------- Schmied ----------
function zerlegWert(t){return Math.max(1,Math.round((1+t.sel*1.5)*(1+t.ilvl/10)+t.plus*2))}
function verkaufWert(t){return Math.ceil(4*goldMul(t.ilvl)*Math.pow(1+t.sel,1.5)*(1+.2*t.plus))}
function verbKosten(t){const p=t.plus,f=C('schmiedKosten');return{gold:Math.ceil(30*goldMul(t.ilvl)*Math.pow(p+1,1.5)*(1+t.sel*.5)*f),splitter:Math.ceil((2+p*2)*(1+t.sel*.3)*f),...(p>=3?{steine:Math.ceil((p-2)/2)}:{})}}
function findeTeil(id){const L=S.lauf;let t=L.inv.find(x=>x.id==id);if(t)return{t,wo:'inv'};for(const k in L.ausr)if(L.ausr[k]&&L.ausr[k].id==id)return{t:L.ausr[k],wo:k};return typeof bgFinde=='function'?bgFinde(id):null}
function akt_anlegen(id,platz){const L=S.lauf,f=findeTeil(id);if(!f||f.wo!='inv')return false;const t=f.t;
 if(!platz){const frei=PLAETZE.filter(p=>p[1]==t.typ&&platzFrei(p));if(!frei.length)return false;const leer=frei.find(p=>!L.ausr[p[0]]);platz=(leer||frei.reduce((a,b)=>(L.ausr[a[0]].sel<=L.ausr[b[0]].sel?a:b)))[0]}
 const p=PLAETZE.find(x=>x[0]==platz);if(!p||p[1]!=t.typ||!platzFrei(p))return false;
 L.inv=L.inv.filter(x=>x.id!=id);if(L.ausr[platz])L.inv.push(L.ausr[platz]);L.ausr[platz]=t;RT.aw=null;return true}
function akt_ablegen(platz){const L=S.lauf;if(!L.ausr[platz])return false;if(L.inv.length>=invMax())return false;L.inv.push(L.ausr[platz]);delete L.ausr[platz];RT.aw=null;return true}
function akt_zerlegen(id){const L=S.lauf,f=findeTeil(id);if(!f||f.wo!='inv')return false;L.res.splitter+=zerlegWert(f.t);L.inv=L.inv.filter(x=>x.id!=id);return true}
function akt_verkaufen(id){const L=S.lauf,f=findeTeil(id);if(!f||f.wo!='inv')return false;L.res.gold+=verkaufWert(f.t);L.inv=L.inv.filter(x=>x.id!=id);return true}
function akt_verbessern(id){const f=findeTeil(id);if(!f||f.t.plus>=10)return false;const c=verbKosten(f.t);if(!leisten(c))return false;zahlen(c);f.t.plus++;RT.aw=null;return true}
function akt_alleZerlegen(maxSel){const L=S.lauf;let n=0,s=0;L.inv=L.inv.filter(t=>{if(t.sel<=maxSel&&!t.set){s+=zerlegWert(t);n++;return false}return true});L.res.splitter+=s;return[n,s]}

// ---------- Funde im Kampf ----------
function kampfBeute(e){const L=S.lauf;
 if(e.typ=='champion'&&Math.random()<C('fundChampion')/100*(bgAktiv('falke')?1.25:1)){const m=beute(neuesTeil(L.stufe,{bonus:.05}),'Champion');if(RT.live)toast('Beute: '+m,1)}
 if(e.typ=='boss'){const n=1+(Math.random()<C('bossZweit')/100?1:0);for(let i=0;i<n;i++){const m=beute(neuesTeil(L.stufe,{min:1,bonus:.3}),e.name);if(RT.live)toast('Beute: '+m,1)}if(Math.random()<.5){L.res.steine+=1+(Math.random()<.3?1:0)}}}

// ---------- Quests ----------
const QUEST_DAUER=[[300,'kurz'],[900,'kurz'],[1800,'mittel'],[3600,'mittel'],[7200,'lang'],[14400,'lang'],[28800,'sehr lang']];
const QUEST_GEW=[22,22,18,14,10,8,6];
const QUEST_NAMEN={kurz:['Späher am Waldrand','Pfeile einsammeln','Wasser vom Bach holen','Verwundete bergen','Fallen prüfen'],mittel:['Orkspuren verfolgen','Vorposten auskundschaften','Wargrudel vertreiben','Verlorene Wagen suchen'],
 lang:['Schmuggelpfad aufspüren','Belagerungslager sabotieren','Alte Wachtürme durchsuchen','Grenzdorf verteidigen'],'sehr lang':['Ins Aschental vordringen','Den Feuerberg umrunden','Vergessene Zwergenhallen erkunden','Kriegsherrn auf der Spur']};
function neueQuest(){const L=S.lauf,H=L.held;let s=QUEST_GEW.reduce((a,b)=>a+b),r=Math.random()*s,i=0;for(;i<QUEST_GEW.length;i++){r-=QUEST_GEW[i];if(r<=0)break}i=Math.min(i,6);
 const[d,art]=QUEST_DAUER[i],min=d/60,f=C('questBeute'),nm=QUEST_NAMEN[art];
 const epF=[.15,.3,.5,.8,1.3,2,3.2][i];
 return{id:(L.itemId=(L.itemId||0)+1),name:nm[Math.random()*nm.length|0],dauer:d,ep:Math.ceil(heldEPBedarf(H.lvl)*epF*f),gold:Math.ceil(20*goldMul(L.hoechste)*Math.pow(min,.8)*f),
  teile:[0,0,1,1,2,2,3][i],bonus:[0,0,.1,.15,.25,.35,.4][i],steine:[0,0,0,0,0,1,2][i],wissen:[0,0,0,0,.1,.25,.5][i]}}
function questSchritt(now){const L=S.lauf,Q=L.quests;
 if(Q.aktiv&&now>=Q.aktiv.ende){questAbschluss(now)}
 const max=Math.round(C('questPlaetze'));
 if(Q.angebote.length>=max){Q.naechste=null}else{if(!Q.naechste)Q.naechste=now+C('questTakt')*60000;if(now>=Q.naechste){Q.angebote.push(neueQuest());Q.naechste=Q.angebote.length<max?now+C('questTakt')*60000:null;if(RT.live)toast('Neue Quest verfügbar')}}}
function heldWeg(){return!!(S.lauf.quests&&S.lauf.quests.aktiv)}
function akt_questStart(id){const Q=S.lauf.quests;if(Q.aktiv)return false;const q=Q.angebote.find(x=>x.id==id);if(!q)return false;Q.angebote=Q.angebote.filter(x=>x.id!=id);const now=Date.now();Q.aktiv={...q,start:now,ende:now+q.dauer*1000,faelle:0};if(Q.angebote.length<C('questPlaetze')&&!Q.naechste)Q.naechste=now+C('questTakt')*60000;RT.fokus=RT.fokus;return true}
function akt_questAbbruch(){const Q=S.lauf.quests;if(!Q.aktiv)return false;logEintrag(`Quest abgebrochen: ${Q.aktiv.name}`);Q.aktiv=null;return true}
function questAbschluss(now){const L=S.lauf,Q=L.quests,q=Q.aktiv;Q.aktiv=null;const v=(1-Math.min(.5,.25*q.faelle))*(1+.03*fl('kundsch'));
 L.held.ep+=0;heldEP(q.ep);const gold=Math.ceil(q.gold*v);L.res.gold+=gold;const teile=[];
 for(let i=0;i<q.teile;i++)if(Math.random()<v||v==1)teile.push(beute(neuesTeil(L.hoechste,{bonus:q.bonus}),'Quest'));
 {const bf=bgQuestFund(q);if(bf)teile.push(bf)}let st=0;for(let i=0;i<q.steine;i++)if(Math.random()<v)st++;L.res.steine+=st;let w=0;if(Math.random()<q.wissen*v){w=1;L.res.wissen++}
 const txt=`Quest „${q.name}“ beendet: +${fmt(q.ep)} EP, +${fmt(gold)} Gold${st?`, +${st} Schmiedestein`:''}${w?', +1 Wissen':''}${teile.length?', '+teile.length+' Teile':''}${q.faelle?` (−${Math.min(50,q.faelle*25)} % Beute)`:''}`;
 zaehle('quest');logEintrag(txt,now);if(RT.live)toast(txt,1);RT.questErgebnis={txt,teile};if(q.sonder)bgBeitritt(q.sonder)}
function questPrognose(){const now=Date.now();if(RT.prog&&now-RT.prog.t<20000&&RT.prog.st==S.lauf.stufe)return RT.prog.v;
 // Probelauf: eine Stufenlänge ohne den Waldläufer, auf einer Kopie des Spielstands
 const S0=S,rt={g:RT.gegner,b:RT.boss,acc:RT.acc,cp:RT.champPlan,w:RT.wirk,cd:RT.turmCd,hc:RT.heldCd,sk:RT.skillCd,f:RT.fokus,aw:RT.aw,live:RT.live,sz:RT.simZeit,ba:RT.burgAngriff,bz:RT.burgZeit,n:RT.nacht,ql:RT.questErgebnis};
 let erg;try{S=JSON.parse(JSON.stringify(S0));const L=S.lauf;L.auto=false;L.quests.aktiv={name:'',ende:Infinity,faelle:0};L.forschung.laeufe=[];
  const idx=rt.g.indexOf(rt.b);RT.gegner=JSON.parse(JSON.stringify(rt.g.filter(e=>!e.tot),(k,v)=>k=='brandQ'?undefined:v));RT.boss=idx>=0?RT.gegner[rt.g.filter(e=>!e.tot).indexOf(rt.b)]:null;
  RT.wirk=[];RT.turmCd={...rt.cd};RT.skillCd={...rt.sk};RT.fokus=null;RT.aw=null;RT.live=false;RT.champPlan=(rt.cp||[]).slice();
  const n0=S.ewig.stats.niederlagen;let minB=1,bresche=false;const dauer=stufenDauer();
  for(let t=0;t<dauer;t++){schritt(1,now+t*1000);if(S.ewig.stats.niederlagen>n0)break;minB=Math.min(minB,L.burg/burgMax());if(L.abschnitte.some(a=>a.bresche))bresche=true}
  erg=S.ewig.stats.niederlagen>n0?['wird wohl fallen','rot']:(minB<.7||bresche)?['wird knapp','gelb']:['hält voraussichtlich','gruen']}
 catch(e){erg=['unklar','gelb']}
 finally{S=S0;RT.gegner=rt.g;RT.boss=rt.b;RT.acc=rt.acc;RT.champPlan=rt.cp;RT.wirk=rt.w;RT.turmCd=rt.cd;RT.heldCd=rt.hc;RT.skillCd=rt.sk;RT.fokus=rt.f;RT.aw=null;RT.live=rt.live;RT.simZeit=rt.sz;RT.burgAngriff=rt.ba;RT.burgZeit=rt.bz;RT.nacht=rt.n;RT.questErgebnis=rt.ql}
 RT.prog={t:now,st:S.lauf.stufe,v:erg};return erg}

// ---------- Upgrade-Bewertung ----------
function kampfWert(){const A=AW();let d=heldDmg()/heldIv()*(1+heldKrit()*(heldKritMul()-1));let t=0;S.lauf.tuerme.forEach((r,si)=>r.forEach(x=>{if(x&&TURM[x.typ].dmg)t+=turmDmg(x,si)/turmIv(x)}));return(d+t)*(1+A.mauer/100*.3)}
function wertMit(platz,teil){const A=S.lauf.ausr,alt=A[platz];if(teil)A[platz]=teil;else delete A[platz];RT.aw=null;const w=kampfWert();if(alt)A[platz]=alt;else delete A[platz];RT.aw=null;return w}
function vergleich(teil,platz){const basis=kampfWert();if(platz)return wertMit(platz,teil)/basis-1;let best=-1e9;for(const p of PLAETZE)if(p[1]==teil.typ&&platzFrei(p)){const v=wertMit(p[0],teil)/basis-1;if(v>best)best=v}return best}
function upgradeInfo(){const L=S.lauf,basis=kampfWert(),plaetze={};let n=0;
 for(const t of L.inv){let gut=false;for(const p of PLAETZE)if(p[1]==t.typ&&platzFrei(p)){const v=wertMit(p[0],t)/basis-1;if(v>.005){plaetze[p[0]]=true;gut=true}}if(gut)n++}
 return{n,plaetze}}
