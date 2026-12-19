// Die letzte Bastion – Siedlung und Bewohner
'use strict';

Object.assign(STANDARD,{
 bewAb:5,            // erster Bewohnerplatz ab Höchststufe
 bewAlle:10,         // danach alle … Stufen ein Platz
 bewKosten:500,      // Gold für den 2. Bewohner
 bewKostenFaktor:2.8,// jeder weitere teurer
 arbeitsTempo:1,     // Faktor für alle Bewohner
 schichtVon:7,schichtBis:21,schichtMin:10,schichtMax:14,
 nahrungBrot:5,      // % Tempo, wenn mit Brot satt
 nahrungMahlzeit:10, // % Tempo mit Mahlzeit
 steinBonusMax:50,   // % höchster Steinmetz-Bonus je Abschnitt
});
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
 schmied:{n:'Schmied',bald:1,text:'Schmiedesteine, Rüstung und Schmuck auf Auftrag, Teile aufwerten'},
 bogenbauer:{n:'Bogenbauer',bald:1,text:'Waffenteile auf Auftrag'},
 kraeuterfrau:{n:'Kräuterfrau',bald:1,text:'Tränke für die Taschen des Waldläufers'},
};
const BERUF_REIHE=['holzfaeller','steinmetz','bauer','mueller','baecker','fischer','koch','spaeher','schmied','bogenbauer','kraeuterfrau'];
const NAMEN=['Alrik','Berta','Corwin','Dagny','Edrik','Frida','Gerold','Hilde','Ivo','Jorun','Kunrad','Liesel','Magnus','Nella','Oswin','Petra','Rasmus','Sigrun','Tjark','Ulla','Volker','Wiebke','Yrsa','Arnulf','Brunhild','Eckart','Gisela','Hartwig','Irmgard','Leif'];
const NAHRUNG=['getreide','mehl','brot','fisch','mahlzeit','perlen'];
const NAHRUNG_N={getreide:'Getreide',mehl:'Mehl',brot:'Brot',fisch:'Fisch',mahlzeit:'Mahlzeit',perlen:'Perlen'};

function sied(){const L=S.lauf;if(!L.sied)L.sied={bew:[],lager:{getreide:0,mehl:0,brot:0,fisch:0,mahlzeit:0,perlen:0},steinBonus:[0,0,0,0,0],angriff:[0,0,0,0,0],essen:0,satt:'',naechsteId:1,angeworben:0};return L.sied}
function bewPlaetze(){const h=S.lauf.hoechste,a=C('bewAb'),b=Math.max(1,C('bewAlle'));return h<a?0:1+Math.floor((h-a)/b)}
function naechsterPlatzAb(){const a=C('bewAb'),b=Math.max(1,C('bewAlle')),n=bewPlaetze();return a+n*b}
function bewKosten(){const n=sied().bew.length;return n==0?0:Math.ceil(C('bewKosten')*Math.pow(C('bewKostenFaktor'),n-1))}
function bewBedarf(e){return 10*Math.pow(1.25,e)}
function inSchicht(b,ms){const d=new Date(ms),h=d.getHours()+d.getMinutes()/60;return h>=b.von&&h<b.bis}
function akt_anwerben(beruf){const Si=sied();if(Si.bew.length>=bewPlaetze()||BERUF[beruf].bald)return false;const k=bewKosten();if(S.lauf.res.gold<k)return false;S.lauf.res.gold-=k;
 const a=C('schichtVon'),z=C('schichtBis'),mn=Math.max(1,C('schichtMin')),mx=Math.max(mn,C('schichtMax'));const len=Math.min(z-a,mn+Math.floor(Math.random()*(mx-mn+1)));const von=a+Math.floor(Math.random()*(z-a-len+1));
 const frei=NAMEN.filter(n=>!Si.bew.some(b=>b.name==n));const name=(frei.length?frei:NAMEN)[Math.random()*(frei.length||NAMEN.length)|0];
 Si.bew.push({id:Si.naechsteId++,beruf,name,erf:0,xp:0,fort:0,von,bis:von+len,status:''});logEintrag(`${name} zieht als ${BERUF[beruf].n} in die Bastion`);return true}
function akt_entlassen(id){const Si=sied(),b=Si.bew.find(x=>x.id==id);if(!b)return false;Si.bew=Si.bew.filter(x=>x.id!=id);logEintrag(`${b.name} (${BERUF[b.beruf].n}) hat die Bastion verlassen`);return true}
function nahrungsBonus(){const Si=sied();return Si.satt=='mahlzeit'?C('nahrungMahlzeit')/100:Si.satt=='brot'?C('nahrungBrot')/100:0}
function bewTempo(b){return C('arbeitsTempo')*(1+.05*b.erf)*(1+nahrungsBonus())}
function steinmetzRabatt(){const sm=sied().bew.filter(b=>b.beruf=='steinmetz');if(!sm.length)return 0;return Math.min(.4,sm.length*.03+sm.reduce((a,b)=>a+b.erf,0)*.005)}

function siedSchritt(dt,now){const Si=sied(),L=S.lauf;
 for(let i=0;i<5;i++)Si.angriff[i]*=Math.pow(.5,dt/3600);
 // Essen: jede arbeitende Person isst eine Portion pro Stunde
 const arbeitend=Si.bew.filter(b=>inSchicht(b,now));Si.essen+=arbeitend.length*dt/3600;
 while(Si.essen>=1){Si.essen-=1;if(Si.lager.mahlzeit>=1){Si.lager.mahlzeit--;Si.satt='mahlzeit'}else if(Si.lager.brot>=1){Si.lager.brot--;Si.satt='brot'}else{Si.satt='';break}}
 if(!arbeitend.length)Si.essen=0;
 for(const b of Si.bew){const B=BERUF[b.beruf];if(B.bald){b.status='wartet auf Version 1.2 Teil 2';continue}
  if(!inSchicht(b,now)){b.status=`frei bis ${String(Math.floor(b.von)).padStart(2,'0')} Uhr`;continue}
  if(B.ein){let ok=true;for(const k in B.ein)if(Si.lager[k]<B.ein[k])ok=false;if(!ok){b.status=`wartet auf ${Object.keys(B.ein).map(k=>NAHRUNG_N[k]).join(', ')}`;continue}}
  b.status='arbeitet';b.fort+=dt/3600*B.rate*bewTempo(b);
  while(b.fort>=1){if(B.ein){let ok=true;for(const k in B.ein)if(Si.lager[k]<B.ein[k])ok=false;if(!ok)break;for(const k in B.ein)Si.lager[k]-=B.ein[k]}
   b.fort-=1;arbeitsStueck(b,now);b.xp++;while(b.xp>=bewBedarf(b.erf)){b.xp-=bewBedarf(b.erf);b.erf++;if(RT.live&&b.erf%5==0)toast(`${b.name} (${BERUF[b.beruf].n}) erreicht Erfahrung ${b.erf}`)}}}}
function arbeitsStueck(b,now){const Si=sied(),L=S.lauf,B=BERUF[b.beruf];
 if(B.aus){if(L.res[B.aus]!==undefined)L.res[B.aus]++;else Si.lager[B.aus]=(Si.lager[B.aus]||0)+1}
 if(b.beruf=='fischer'&&Math.random()<.01)Si.lager.perlen++;
 if(b.beruf=='steinmetz'){let si=0;for(let i=1;i<5;i++)if(Si.angriff[i]>Si.angriff[si])si=i;if(Si.angriff[si]>0){const alt=secMax(si);Si.steinBonus[si]=Math.min(C('steinBonusMax'),Si.steinBonus[si]+.02*(1+.05*b.erf));L.abschnitte[si].hp+=secMax(si)-alt}}
 if(b.beruf=='spaeher'){const Q=L.quests;if(Q.naechste)Q.naechste-=60000;if(Math.random()<.03&&Q.angebote.length){const q=Q.angebote[Math.random()*Q.angebote.length|0];if(!q.besser){q.besser=1;q.ep=Math.ceil(q.ep*1.25);q.gold=Math.ceil(q.gold*1.25);q.bonus=(q.bonus||0)+.1;q.name='★ '+q.name}}}}

// ---------- Oberfläche ----------
function siedlungHtml(){UI.stab=UI.stab||'bew';let h=`<div class="tabs">${[['bew','Bewohner'],['lager','Lager']].map(([k,n])=>`<button data-a="stab" data-k="${k}" class="${UI.stab==k?'an':''}">${n}</button>`).join('')}</div>`;
 if(UI.stab=='lager')return h+lagerHtml();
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
 for(const k of BERUF_REIHE){const B=BERUF[k];h+=`<div class="eintrag ${B.bald?'grau':''}"><div><b>${B.n}</b><small>${B.text}${B.ein?` · braucht ${Object.entries(B.ein).map(([a,n])=>n+' '+NAHRUNG_N[a]).join(', ')}`:''}${B.rate?` · ${B.rate} pro Stunde`:''}</small>${B.bald?'<small>kommt mit 1.2 Teil 2</small>':''}</div>${B.bald?'':`<button class="${S.lauf.res.gold>=bewKosten()?'':'zu'}" data-a="werben" data-k="${k}">Anwerben</button>`}</div>`}
 return h}
