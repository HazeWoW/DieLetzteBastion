// Die letzte Bastion – Siedlung und Bewohner
'use strict';

Object.assign(STANDARD,{
 bewAb:5,            // erster Bewohnerplatz ab Höchststufe
 bewAlle:5,          // danach alle … Stufen ein Platz
 bewKosten:500,      // Gold für den 2. Bewohner
 bewKostenFaktor:2.8,// jeder weitere teurer
 arbeitsTempo:1,     // Faktor für alle Bewohner
 schichtVon:7,schichtBis:21,schichtMin:10,schichtMax:14,
 nahrungBrot:5,      // % Tempo, wenn mit Brot satt
 nahrungMahlzeit:10, // % Tempo mit Mahlzeit
 steinBonusMax:50,   // % höchster Steinmetz-Bonus je Abschnitt
 auftragKosten:1,auftragDauer:1, // Faktoren Werkstatt
 maxAuftraege:5,
 trankWirkung:25,    // % Schaden bzw. Tempo
 kritTrank:10,       // %-Punkte Krit
 heilTrank:30,       // % Burg-LP
 trankDauer:60,      // Sekunden
 trankKosten:30,     // Gold je Trank (wächst mit der Stufe)
 traenkeStunde:2,    // Tränke pro Stunde je Kräuterfrau
});
VERWALTUNG.push(['Werkstatt und Tränke',[['auftragKosten','Kosten der Aufträge','Faktor',.05],['auftragDauer','Dauer der Aufträge','Faktor',.05],['maxAuftraege','Aufträge in der Warteschlange','',1],['trankWirkung','Schadens- und Tempotrank','%',1],['kritTrank','Krit-Trank','%-Punkte',1],['heilTrank','Heiltrank','% Burg-LP',1],['trankDauer','Wirkdauer der Tränke','Sekunden',5],['trankKosten','Gold je Trank','Grundwert',5],['traenkeStunde','Tränke pro Stunde','je Kräuterfrau',.5]]]);
VERWALTUNG.push(['Siedlung',[['bewAb','Erster Bewohner ab Stufe','',1],['bewAlle','Weitere Plätze alle','Stufen',1],['bewKosten','Kosten 2. Bewohner','Gold',50],['bewKostenFaktor','Kostenanstieg je Bewohner','Faktor',.1],['arbeitsTempo','Arbeitstempo','Faktor',.05],
 ['schichtVon','Arbeit frühestens ab','Uhr',1],['schichtBis','Arbeit spätestens bis','Uhr',1],['schichtMin','Schicht mindestens','Stunden',1],['schichtMax','Schicht höchstens','Stunden',1],
 ['nahrungBrot','Bonus mit Brot','% Tempo',1],['nahrungMahlzeit','Bonus mit Mahlzeit','% Tempo',1],['steinBonusMax','Steinmetz-Bonus höchstens','% je Abschnitt',5]]]);

// Berufe: Ertrag pro Stunde, Verbrauch je Stück
const BERUF={
 holzfaeller:{n:'Holzfäller',rate:30,aus:'holz',text:'Schlägt Holz'},
 steinmetz:{n:'Steinmetz',rate:15,aus:'stein',text:'Bricht Stein, macht Mauerausbauten billiger und verstärkt dauerhaft den am meisten angegriffenen Abschnitt'},
 spaeher:{n:'Späher',rate:12,aus:null,text:'Neue Quests kommen schneller, kleine Chance auf bessere Quests'},
 bauer:{n:'Bauer',rate:20,aus:'getreide',text:'Baut Getreide an'},
 mueller:{n:'Müller',rate:15,aus:'mehl',ein:{getreide:1},text:'Mahlt Getreide zu Mehl'},
 baecker:{n:'Bäcker',rate:10,aus:'brot',ein:{mehl:2},text:'Backt Brot aus Mehl – satte Bewohner arbeiten schneller'},
 fischer:{n:'Fischer',rate:12,aus:'fisch',text:'Fängt Fisch, findet selten Perlen'},
 koch:{n:'Koch',rate:8,aus:'mahlzeit',ein:{fisch:2},text:'Kocht Mahlzeiten aus Fisch – noch besser als Brot'},
 schmied:{n:'Schmied',werk:1,text:'Schmiedesteine, Rüstung und Schmuck auf Auftrag, Teile aufwerten'},
 bogenbauer:{n:'Bogenbauer',werk:1,text:'Waffenteile auf Auftrag'},
 bergmann:{n:'Bergmann',get rate(){return C('bergmannRate')},aus:'eisen',text:'Fördert Eisen'},
 kraeuterfrau:{n:'Kräuterfrau',rate:2,trank:1,text:'Braut Tränke für die Taschen des Waldläufers (kostet Gold)'},
};
const BERUF_REIHE=['holzfaeller','steinmetz','bergmann','bauer','mueller','baecker','fischer','koch','spaeher','schmied','bogenbauer','kraeuterfrau'];
const NAMEN=['Alrik','Berta','Corwin','Dagny','Edrik','Frida','Gerold','Hilde','Ivo','Jorun','Kunrad','Liesel','Magnus','Nella','Oswin','Petra','Rasmus','Sigrun','Tjark','Ulla','Volker','Wiebke','Yrsa','Arnulf','Brunhild','Eckart','Gisela','Hartwig','Irmgard','Leif'];
const NAHRUNG=['getreide','mehl','brot','fisch','mahlzeit','perlen'];
const NAHRUNG_N={getreide:'Getreide',mehl:'Mehl',brot:'Brot',fisch:'Fisch',mahlzeit:'Mahlzeit',perlen:'Perlen'};

function sied(){const L=S.lauf;if(L.sied&&!L.sied.auftraege){L.sied.auftraege={schmied:[],bogenbauer:[]};L.sied.traenke={dmg:0,tempo:0,krit:0,heil:0}}if(!L.sied)L.sied={auftraege:{schmied:[],bogenbauer:[]},traenke:{dmg:0,tempo:0,krit:0,heil:0},bew:[],lager:{getreide:0,mehl:0,brot:0,fisch:0,mahlzeit:0,perlen:0},steinBonus:[0,0,0,0,0],angriff:[0,0,0,0,0],essen:0,satt:'',naechsteId:1,angeworben:0};return L.sied}
function bewPlaetze(){const h=S.lauf.hoechste,a=C('bewAb'),b=Math.max(1,C('bewAlle'));return h<a?0:1+Math.floor((h-a)/b)}
function naechsterPlatzAb(){const a=C('bewAb'),b=Math.max(1,C('bewAlle')),n=bewPlaetze();return a+n*b}
function bewKosten(){const n=sied().bew.length;return n==0?0:Math.ceil(C('bewKosten')*Math.pow(C('bewKostenFaktor'),n-1))}
function bewBedarf(e){return 10*Math.pow(1.25,e)}
function inSchicht(b,ms){const d=new Date(ms),h=d.getHours()+d.getMinutes()/60;return h>=b.von&&h<b.bis}
function akt_anwerben(beruf){const Si=sied();if(Si.bew.length>=bewPlaetze())return false;const k=bewKosten();if(S.lauf.res.gold<k)return false;S.lauf.res.gold-=k;
 const a=C('schichtVon'),z=C('schichtBis'),mn=Math.max(1,C('schichtMin')),mx=Math.max(mn,C('schichtMax'));const len=Math.min(z-a,mn+Math.floor(Math.random()*(mx-mn+1)));const von=a+Math.floor(Math.random()*(z-a-len+1));
 const frei=NAMEN.filter(n=>!Si.bew.some(b=>b.name==n));const name=(frei.length?frei:NAMEN)[Math.random()*(frei.length||NAMEN.length)|0];
 Si.bew.push({id:Si.naechsteId++,beruf,name,erf:0,xp:0,fort:0,von,bis:von+len,status:''});logEintrag(`${name} zieht als ${BERUF[beruf].n} in die Bastion`);return true}
function akt_entlassen(id){const Si=sied(),b=Si.bew.find(x=>x.id==id);if(!b)return false;Si.bew=Si.bew.filter(x=>x.id!=id);logEintrag(`${b.name} (${BERUF[b.beruf].n}) hat die Bastion verlassen`);return true}
function nahrungsBonus(){const Si=sied(),v=2*fl('vorrat');return Si.satt=='mahlzeit'?(C('nahrungMahlzeit')+v)/100:Si.satt=='brot'?(C('nahrungBrot')+v)/100:0}
function bewTempo(b){return C('arbeitsTempo')*(1+.05*b.erf)*(1+nahrungsBonus())*(1+.05*fl('werkzeuge'))}
function steinmetzRabatt(){const sm=sied().bew.filter(b=>b.beruf=='steinmetz');if(!sm.length)return 0;return Math.min(.4,sm.length*.03+sm.reduce((a,b)=>a+b.erf,0)*.005)}

function siedSchritt(dt,now){const Si=sied(),L=S.lauf;
 for(let i=0;i<5;i++)Si.angriff[i]*=Math.pow(.5,dt/3600);
 // Essen: jede arbeitende Person isst eine Portion pro Stunde
 const arbeitend=Si.bew.filter(b=>inSchicht(b,now));Si.essen+=arbeitend.length*dt/3600;
 while(Si.essen>=1){Si.essen-=1;if(Si.lager.mahlzeit>=1){Si.lager.mahlzeit--;Si.satt='mahlzeit'}else if(Si.lager.brot>=1){Si.lager.brot--;Si.satt='brot'}else{Si.satt='';break}}
 if(!arbeitend.length)Si.essen=0;
 const werkIdx={schmied:0,bogenbauer:0};trankSchritt(now);
 for(const b of Si.bew){const B=BERUF[b.beruf];
  if(!inSchicht(b,now)){b.status=`frei bis ${String(Math.floor(b.von)).padStart(2,'0')} Uhr`;continue}
  if(B.werk){const Q=Si.auftraege[b.beruf],o=Q[werkIdx[b.beruf]++];if(!o){b.status='keine Aufträge';continue}const t=bewTempo(b)*(1+.04*fl('zunft'));o.fort+=dt/3600*t;b.status=`arbeitet: ${o.name}`;bewXP(b,10*dt/3600*t);if(o.fort>=o.dauer)auftragFertig(b.beruf,o,b);continue}
  if(B.trank){b.trank=b.trank||'dmg';const p=trankPreis();if(b.fort>=1&&S.lauf.res.gold<p){b.status='wartet auf Gold';continue}}
  if(B.ein){let ok=true;for(const k in B.ein)if(Si.lager[k]<B.ein[k])ok=false;if(!ok){b.status=`wartet auf ${Object.keys(B.ein).map(k=>NAHRUNG_N[k]).join(', ')}`;continue}}
  b.status='arbeitet';b.fort+=dt/3600*B.rate*bewTempo(b);
  while(b.fort>=1){if(B.ein){let ok=true;for(const k in B.ein)if(Si.lager[k]<B.ein[k])ok=false;if(!ok)break;for(const k in B.ein)Si.lager[k]-=B.ein[k]}
   b.fort-=1;arbeitsStueck(b,now);bewXP(b,1)}}}
function arbeitsStueck(b,now){const Si=sied(),L=S.lauf,B=BERUF[b.beruf];
 if(B.trank){const p=trankPreis();if(L.res.gold>=p){L.res.gold-=p;Si.traenke[b.trank]++}return}
 if(B.aus){if(L.res[B.aus]!==undefined)L.res[B.aus]++;else Si.lager[B.aus]=(Si.lager[B.aus]||0)+1}
 if(b.beruf=='fischer'&&Math.random()<.01)Si.lager.perlen++;
 if(b.beruf=='steinmetz'){let si=0;for(let i=1;i<5;i++)if(Si.angriff[i]>Si.angriff[si])si=i;if(Si.angriff[si]>0){const alt=secMax(si);Si.steinBonus[si]=Math.min(C('steinBonusMax'),Si.steinBonus[si]+.02*(1+.05*b.erf));L.abschnitte[si].hp+=secMax(si)-alt}}
 if(b.beruf=='spaeher'){const Q=L.quests;if(Q.naechste)Q.naechste-=60000;if(Math.random()<.03&&Q.angebote.length){const q=Q.angebote[Math.random()*Q.angebote.length|0];if(!q.besser){q.besser=1;q.ep=Math.ceil(q.ep*1.25);q.gold=Math.ceil(q.gold*1.25);q.bonus=(q.bonus||0)+.1;q.name='★ '+q.name}}}}

// ---------- Oberfläche ----------
function siedlungHtml(){UI.stab=UI.stab||'bew';let h=`<div class="tabs">${[['bew','Bewohner'],['werk','Werkstatt'],['lager','Lager']].map(([k,n])=>`<button data-a="stab" data-k="${k}" class="${UI.stab==k?'an':''}">${n}</button>`).join('')}</div>`;
 if(UI.stab=='lager')return h+lagerHtml();if(UI.stab=='werk')return h+werkHtml();
 const Si=sied(),pl=bewPlaetze();
 if(UI.anwerben)return h+anwerbenHtml();
 h+=`<div class="zeile"><span>Bewohner</span><b>${Si.bew.length} / ${pl}</b></div><p class="sub">Nächster Platz ab Höchststufe ${naechsterPlatzAb()}.${Si.satt?` Satt mit ${Si.satt=='mahlzeit'?'Mahlzeit':'Brot'}: +${Math.round(nahrungsBonus()*100)} % Tempo.`:' Ohne Brot oder Mahlzeit arbeiten alle normal.'}</p>`;
 if(Si.bew.length<pl)h+=`<button class="gross" data-a="anwerben">Bewohner anwerben<small>${bewKosten()?fmt(bewKosten())+' Gold':'kostenlos'}</small></button>`;
 else if(!pl)h+=`<p class="sub">Der erste Bewohner kommt ab Höchststufe ${C('bewAb')}.</p>`;
 for(const b of Si.bew){const B=BERUF[b.beruf],ar=b.status=='arbeitet';
  h+=`<div class="teil" style="border-color:${ar?'#3d7a2a':'rgba(43,25,11,.5)'}"><div class="zeile"><b>${b.name} · ${B.n}</b><span class="sub">${String(b.von).padStart(2,'0')}–${b.bis} Uhr</span></div>
  <small class="${ar?'gruen':''}">${b.status||'–'}${B.rate?` · ca. ${Math.round(B.rate*bewTempo(b))} pro Stunde`:''}</small>
  <div class="zeile"><span>Erfahrung ${b.erf} <span class="sub">(+${b.erf*5} % Tempo)</span></span><span class="sub">${Math.floor(b.xp)} / ${Math.ceil(bewBedarf(b.erf))}</span></div>${balken(b.xp/bewBedarf(b.erf),'duenn')}
  <button class="mini grau2" data-a="entlassen" data-k="${b.id}">${UI.aktion=='ent'+b.id?'Wirklich entlassen? Erfahrung geht verloren – nochmal tippen':'Entlassen'}</button></div>`}
 if(Si.bew.some(b=>b.beruf=='steinmetz')){h+=`<h3>Steinmetz</h3><p class="sub">Mauerausbauten −${Math.round(steinmetzRabatt()*100)} %. Verstärkt den Abschnitt, der am meisten angegriffen wird.</p>`;SEK.forEach((s,i)=>{if(Si.steinBonus[i]>0)h+=`<div class="zeile"><span>${s.name}</span><b>+${Si.steinBonus[i].toLocaleString('de-DE',{maximumFractionDigits:1})} %</b></div>`})}
 return h}
function anwerbenHtml(){let h=`<button class="zurueck" data-a="anwerbenzu">‹ Bewohner</button><h2>Bewohner anwerben</h2><p class="sub">${bewKosten()?'Kosten: '+fmt(bewKosten())+' Gold.':'Der erste Bewohner ist kostenlos.'} Schicht wird zufällig zwischen ${C('schichtVon')} und ${C('schichtBis')} Uhr festgelegt (${C('schichtMin')}–${C('schichtMax')} Stunden).</p>`;
 for(const k of BERUF_REIHE){const B=BERUF[k];h+=`<div class="eintrag"><div><b>${B.n}</b><small>${B.text}${B.ein?` · braucht ${Object.entries(B.ein).map(([a,n])=>n+' '+NAHRUNG_N[a]).join(', ')}`:''}${B.rate?` · ${B.rate} pro Stunde`:''}</small></div>${false?'':`<button class="${S.lauf.res.gold>=bewKosten()?'':'zu'}" data-a="werben" data-k="${k}">Anwerben</button>`}</div>`}
 return h}

// ---------- Werkstatt: Schmied und Bogenbauer ----------
const RUEST_TYPEN=['kopf','maske','schulter','umhang','brust','unterkleid','armschienen','handschuhe','guertel','hose','knie','stiefel'];
const SCHMUCK_TYPEN=['ring','amulett'];
const WAFFEN_TYPEN=['bogen','sehne','koecher','pfeile','dolch'];
function werkF(){return Math.pow(1.06,S.lauf.hoechste-1)*C('auftragKosten')}
function auftragDef(art,typ,id){const L=S.lauf,f=werkF(),g=goldMul(L.hoechste),d=C('auftragDauer'),c=x=>Math.max(1,Math.ceil(x));
 if(art=='stein')return{name:'Schmiedestein',dauer:1*d,kosten:{eisen:c(8*f),gold:c(40*g*C('auftragKosten'))}};
 if(art=='ruestung')return{name:TYP[typ].n,dauer:2*d,kosten:{eisen:c(20*f),splitter:c(10*C('auftragKosten')),gold:c(80*g*C('auftragKosten'))}};
 if(art=='schmuck')return{name:TYP[typ].n,dauer:3*d,kosten:{eisen:c(10*f),perlen:2,splitter:c(15*C('auftragKosten')),gold:c(120*g*C('auftragKosten'))}};
 if(art=='waffe')return{name:TYP[typ].n,dauer:2*d,kosten:{holz:c(30*f),eisen:c(10*f),splitter:c(10*C('auftragKosten')),gold:c(80*g*C('auftragKosten'))}};
 if(art=='begl')return{name:TYP[typ].n,dauer:2.5*d,kosten:{eisen:c(15*f),holz:c(15*f),splitter:c(12*C('auftragKosten')),gold:c(100*g*C('auftragKosten'))}};
 if(art=='aufwerten'){const fd=findeTeil(id);if(!fd)return null;const t=fd.t;return{name:`${teilName(t)} auf +${t.plus+1}`,dauer:(1+t.plus*.3)*d,kosten:{steine:1+Math.floor(t.plus/2),gold:c(50*goldMul(t.ilvl)*(t.plus+1)*C('auftragKosten')*(1-schmiedRabatt()))}}}}
function hatKosten(k){const L=S.lauf,Si=sied();for(const r in k){const v=r=='perlen'?Si.lager.perlen:(L.res[r]||0);if(v<k[r])return false}return true}
function zahleKosten(k,f=1){const L=S.lauf,Si=sied();for(const r in k){if(r=='perlen')Si.lager.perlen-=k[r]*f;else L.res[r]-=k[r]*f}}
function akt_auftrag(beruf,art,typ,id){const Si=sied(),Q=Si.auftraege[beruf];if(Q.length>=C('maxAuftraege'))return'Warteschlange voll';const d=auftragDef(art,typ,id);if(!d)return'Geht nicht';
 if(art=='aufwerten'){const fd=findeTeil(id);if(fd.t.plus+Q.filter(o=>o.id==id).length>=10)return'Schon +10';}
 if(!hatKosten(d.kosten))return'Nicht genug Material';zahleKosten(d.kosten);Q.push({art,typ,id,name:d.name,dauer:d.dauer,kosten:d.kosten,fort:0});return''}
function akt_auftragWeg(beruf,i){const Q=sied().auftraege[beruf],o=Q[i];if(!o)return;zahleKosten(o.kosten,-1);Q.splice(i,1)}
function auftragFertig(beruf,o,b){const Si=sied(),L=S.lauf;zaehle('werk');Si.auftraege[beruf]=Si.auftraege[beruf].filter(x=>x!==o);let txt='';
 const bonus=Math.min(.4,.05+.01*b.erf);
 if(o.art=='stein'){L.res.steine++;const zw=Math.random()<schmiedSteinChance(b);if(zw)L.res.steine++;txt=zw?`${b.name} hat sogar zwei Schmiedesteine fertig`:`${b.name} hat einen Schmiedestein fertig`}
 else if(o.art=='aufwerten'){const fd=findeTeil(o.id);if(fd&&fd.t.plus<10){fd.t.plus++;RT.aw=null;txt=`${b.name}: ${teilName(fd.t)} ist jetzt +${fd.t.plus}`}else txt=`${b.name}: Teil zum Aufwerten nicht mehr da`}
 else if(o.art=='begl'){txt=`${b.name} hat geschmiedet: `+beute(neuesBTeil(L.hoechste,{typ:o.typ,bonus}),BERUF[beruf].n)}
 else{txt=`${b.name} hat geschmiedet: `+beute(bbZus(neuesTeil(L.hoechste,{typ:o.typ,bonus}),beruf,b),BERUF[beruf].n)}
 logEintrag(txt,RT.simZeit);if(RT.live)toast(txt,1)}

// ---------- Tränke und Taschen ----------
const TRANK={dmg:{n:'Schadenstrank',k:'Schaden'},tempo:{n:'Tempotrank',k:'Tempo'},krit:{n:'Krit-Trank',k:'Krit'},heil:{n:'Heiltrank',k:'Heilung'}};
const REGEL={boss:'bei Boss',champion:'bei Champion',burg:'Burg unter …',immer:'immer wenn bereit'};
function trankPreis(){return Math.ceil(C('trankKosten')*goldMul(S.lauf.hoechste)*(1-kraeuterRabatt()))}
function kk(){return 1+.1*fl('kraeuter')}
function taschen(){const L=S.lauf;if(!L.taschen)L.taschen=[0,1,2,3].map(()=>({trank:null,regel:'boss',schwelle:50}));if(!L.buffs)L.buffs={};return L.taschen}
function trankBuff(k){const b=S.lauf.buffs;if(!b||!b[k]||b[k]<=(RT.simZeit||Date.now()))return 0;if(heldWeg())return 0;return (k=='krit'?C('kritTrank')/100*kk():C('trankWirkung')/100*kk())*kraeuterStaerke()}
function trankSchritt(now){const T=taschen(),L=S.lauf,Si=sied(),B=L.buffs;
 for(const t of T){if(!t.trank||Si.traenke[t.trank]<1)continue;const k=t.trank;if(B[k]&&B[k]>now)continue;if(k!='heil'&&heldWeg())continue;
  let los=false;if(t.regel=='immer')los=true;else if(t.regel=='boss')los=!!(RT.boss&&!RT.boss.tot);else if(t.regel=='champion')los=RT.gegner.some(e=>e.typ=='champion'&&!e.tot);else if(t.regel=='burg')los=L.burg/burgMax()<t.schwelle/100;
  if(k=='heil'&&t.regel!='burg'&&L.burg>=burgMax()*.98)los=false;
  if(!los)continue;Si.traenke[k]--;zaehle('trank');
  if(k=='heil'){L.burg=Math.min(burgMax(),L.burg+burgMax()*C('heilTrank')/100*kk());B.heil=now+20000;if(RT.live)toast('Heiltrank: Die Burg wird geheilt')}
  else{B[k]=now+C('trankDauer')*1000*kk();RT.aw=null;if(RT.live)toast(`${TRANK[k].n} wirkt`)}}}

// ---------- Oberfläche Werkstatt ----------
function werkHtml(){const Si=sied();let h='';
 if(UI.werkWahl)return werkWahlHtml();
 for(const beruf of['schmied','bogenbauer']){const n=Si.bew.filter(b=>b.beruf==beruf).length,Q=Si.auftraege[beruf];
  h+=`<h3>${BERUF[beruf].n} ${n?`<span class="sub">(${n})</span>`:''}</h3>`+handwerkerHtml(beruf);
  if(!n){h+=`<p class="sub">Noch kein ${BERUF[beruf].n} in der Siedlung.</p>`;if(!Q.length)continue}
  Q.forEach((o,i)=>{h+=`<div class="eintrag"><div class="voll"><div class="zeile"><b>${o.name}</b><span class="sub">${fz((o.dauer-o.fort)*3600/Math.max(.01,n?1:0.01))}</span></div>${balken(o.fort/o.dauer,'duenn')}</div><button class="zu" data-a="awegl" data-k="${beruf}" data-i="${i}">✕</button></div>`});
  if(Q.length<C('maxAuftraege'))h+=`<button class="gross" data-a="werkwahl" data-k="${beruf}">Auftrag geben<small>${Q.length} / ${C('maxAuftraege')} in der Warteschlange</small></button>`;
  else h+=`<p class="sub">Warteschlange voll.</p>`}
 h+=`<h3>Kräuterfrau</h3>`+handwerkerHtml('kraeuterfrau');const kf=Si.bew.filter(b=>b.beruf=='kraeuterfrau');
 if(!kf.length)h+=`<p class="sub">Noch keine Kräuterfrau in der Siedlung.</p>`;
 for(const b of kf)h+=`<div class="zeile"><span>${b.name} braut</span></div><div class="chips">${Object.keys(TRANK).map(k=>`<button data-a="braue" data-k="${b.id}" data-t="${k}" class="${b.trank==k?'an':''}">${TRANK[k].k}</button>`).join('')}</div>`;
 h+=`<p class="sub">${fmt(trankPreis())} Gold je Trank.</p><div class="werte">${Object.keys(TRANK).map(k=>`<div><small>${TRANK[k].k}</small><b>${Si.traenke[k]}</b></div>`).join('')}</div><p class="sub">Tränke legst du beim Waldläufer unter Ausrüstung → Taschen ein.</p>`;
 return h}
function werkWahlHtml(){const beruf=UI.werkWahl,Si=sied();let h=`<button class="zurueck" data-a="werkzu">‹ Werkstatt</button><h2>Auftrag: ${BERUF[beruf].n}</h2>`;
 const zeile=(art,typ,id,titel)=>{const d=auftragDef(art,typ,id);if(!d)return'';return`<div class="eintrag"><div><b>${titel||d.name}</b><small>${kostenHtml2(d.kosten)} · ${fz(d.dauer*3600)}</small></div><button class="${hatKosten(d.kosten)?'':'zu'}" data-a="bestellen" data-k="${art}" data-t="${typ||''}" data-i="${id||0}">Los</button></div>`};
 if(beruf=='schmied'){h+=zeile('stein',null,null,'Schmiedestein');h+='<h3>Rüstung</h3><p class="sub">Seltenheit wird beim Fertigstellen ausgewürfelt. Mit mehr Erfahrung wird sie besser.</p>';for(const t of RUEST_TYPEN)h+=zeile('ruestung',t);
  h+='<h3>Schmuck</h3>';for(const t of SCHMUCK_TYPEN)h+=zeile('schmuck',t);
  if(bgListe().length){h+='<h3>Begleiter</h3>';for(const[,t]of BPLATZ)h+=zeile('begl',t)}
  h+='<h3>Aufwerten</h3><p class="sub">+10 % auf alle Werte je Stufe, bis +10.</p>';const L=S.lauf,alle=[...Object.values(L.ausr).filter(Boolean),...bgAusrAlle(),...L.inv].filter(t=>t.plus<10).sort((a,b)=>b.sel-a.sel);
  for(const t of alle.slice(0,40))h+=zeile('aufwerten',null,t.id,`<span style="color:${SEL_FARBE[t.sel]}">${teilName(t)}${t.plus?' +'+t.plus:''}</span>`);if(!alle.length)h+='<p class="sub">Keine Teile.</p>'}
 else{h+='<p class="sub">Seltenheit wird beim Fertigstellen ausgewürfelt.</p>';for(const t of WAFFEN_TYPEN)h+=zeile('waffe',t)}
 return h}
function kostenHtml2(k){return Object.keys(k).map(r=>{const v=r=='perlen'?sied().lager.perlen:(S.lauf.res[r]||0);return`<span class="ko ${v<k[r]?'fehlt':''}">${ICO[r]||''}${fmt(k[r])}${r=='splitter'?' Splitter':r=='steine'?' Stein':r=='perlen'?' Perlen':''}</span>`}).join(' ')}
function tascheHtml(i){const t=taschen()[i],Si=sied();let h=`<button class="zurueck" data-a="taschezu">‹ Ausrüstung</button><h2>${i<2?'Gürteltasche':'Beintasche'} ${i%2+1}</h2><h3>Trank</h3><div class="chips">`;
 h+=`<button data-a="tset" data-i="${i}" data-k="trank" data-t="" class="${!t.trank?'an':''}">Leer</button>`+Object.keys(TRANK).map(k=>`<button data-a="tset" data-i="${i}" data-k="trank" data-t="${k}" class="${t.trank==k?'an':''}">${TRANK[k].k} (${Si.traenke[k]})</button>`).join('')+'</div>';
 h+=`<h3>Wann wirkt er?</h3><div class="chips">`+Object.keys(REGEL).map(k=>`<button data-a="tset" data-i="${i}" data-k="regel" data-t="${k}" class="${t.regel==k?'an':''}">${REGEL[k]}</button>`).join('')+'</div>';
 if(t.regel=='burg')h+=`<div class="zeile"><span>Burg unter</span><span><button class="mini" data-a="tschw" data-i="${i}" data-k="-10">−</button> <b>${t.schwelle} %</b> <button class="mini" data-a="tschw" data-i="${i}" data-k="10">+</button></span></div>`;
 h+=`<p class="sub">Schaden und Tempo +${Math.round(C('trankWirkung')*kk())} %, Krit +${Math.round(C('kritTrank')*kk())} Punkte, je ${Math.round(C('trankDauer')*kk())} s. Heiltrank: +${Math.round(C('heilTrank')*kk())} % Burg-LP.</p>`;return h}
