// Die letzte Bastion – Aufträge, Ehrenmarken und Händler (1.3 Teil 2)
'use strict';

// ---------- Standardwerte (auch in der Verwaltung änderbar) ----------
Object.assign(STANDARD,{
 markenTagMin:3,    // Ehrenmarken je Tagesauftrag ab …
 markenTagMax:5,    // … bis
 markenWoche:25,    // Ehrenmarken für den Wochenauftrag
 auftragZiel:1,     // Faktor für die Auftragsziele
 auftragReset:6,    // Uhrzeit, zu der neue Aufträge kommen
 hKiste:10,hGrKiste:30,hSet:80,hSteine:8,hPerlen:6,hTraenke:5,hQuest:4,hInv:20,hInvPlus:10,hUmwahl:40,
 invKauf:5          // Inventarplätze je Kauf
});
VERWALTUNG.push(['Aufträge',[['markenTagMin','Ehrenmarken je Tagesauftrag ab','',1],['markenTagMax','Ehrenmarken je Tagesauftrag bis','',1],['markenWoche','Ehrenmarken Wochenauftrag','',1],['auftragZiel','Auftragsziele','Faktor',.1],['auftragReset','Neue Aufträge um','Uhr',1]]]);
VERWALTUNG.push(['Ehrenmarken-Händler',[['hKiste','Kiste (mind. Selten)','Ehrenmarken',1],['hGrKiste','Große Kiste (mind. Episch)','Ehrenmarken',1],['hSet','Set-Teil nach Wahl','Ehrenmarken',1],['hSteine','3 Schmiedesteine','Ehrenmarken',1],['hPerlen','5 Perlen','Ehrenmarken',1],['hTraenke','3 Tränke','Ehrenmarken',1],['hQuest','Quest sofort beenden','Ehrenmarken',1],['hInv','Inventarplätze, erster Kauf','Ehrenmarken',1],['hInvPlus','Inventarplätze, je weiterem Kauf mehr','Ehrenmarken',1],['invKauf','Inventarplätze je Kauf','',1],['hUmwahl','Spezialisierung umwählen','Ehrenmarken',1]]]);

// ---------- Auftragsarten ----------
// z: Ziel für Tagesauftrag (h = Höchststufe), w: Faktor für den Wochenauftrag, ok: wann möglich
const AUFTR={
 kills:{t:n=>`Besiege ${fmt(n)} Gegner`,z:h=>1500+h*80,w:10,woche:1},
 ork:{t:n=>`Besiege ${fmt(n)} Orks`,z:h=>1000+h*40,w:10},
 warg:{t:n=>`Besiege ${fmt(n)} Warge`,z:h=>300+h*15,w:10,ok:h=>h>=4},
 schwarzork:{t:n=>`Besiege ${fmt(n)} Schwarzorks`,z:h=>200+h*12,w:10,ok:h=>h>=8},
 troll:{t:n=>`Besiege ${fmt(n)} Trolle`,z:h=>40+h*3,w:10,ok:h=>h>=11},
 champion:{t:n=>`Besiege ${n} Champions`,z:()=>4,w:8,ok:h=>h>=4,woche:1},
 boss:{t:n=>`Besiege ${n===1?'einen Boss':n+' Bosse'}`,z:()=>1,w:8,ok:h=>h>=6,woche:1},
 stufen:{t:n=>`Halte ${n} Stufen`,z:()=>8,w:8,woche:1},
 quest:{t:n=>`Schließe ${n} Quests ab`,z:()=>2,w:8,woche:1},
 mauer:{t:n=>`Baue die Mauer ${n}-mal aus`,z:()=>4,w:6},
 werk:{t:n=>`Lass ${n} Werkstatt-Aufträge fertigen`,z:()=>2,w:6,ok:()=>typeof sied=='function'&&sied().bew.some(b=>b.beruf=='schmied'||b.beruf=='bogenbauer')},
 trank:{t:n=>`Lass ${n} Tränke wirken`,z:()=>3,w:6,ok:()=>typeof taschen=='function'&&taschen().some(t=>t.trank)},
 gold:{t:n=>`Erbeute ${fmt(n)} Gold`,z:h=>Math.ceil(3000*goldMul(h)),w:10}};

function auftrTag(now){const d=new Date(now-C('auftragReset')*3600000);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function auftrWoche(now){const d=new Date(now-C('auftragReset')*3600000);d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return'W'+d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function auftrNaechster(now,woche){const d=new Date(now-C('auftragReset')*3600000);d.setHours(0,0,0,0);d.setDate(d.getDate()+(woche?7-((d.getDay()+6)%7):1));return d.getTime()+C('auftragReset')*3600000}

function auftrBelohnung(woche){const L=S.lauf,h=L.hoechste,a=Math.round(C('markenTagMin')),b=Math.max(a,Math.round(C('markenTagMax')));
 const r={marken:woche?Math.round(C('markenWoche')):a+Math.floor(Math.random()*(b-a+1))};
 const art=woche?'woche':['gold','mat','splitter','steine'][Math.random()*4|0];
 if(art=='gold')r.gold=Math.ceil(600*goldMul(h));
 if(art=='mat'){r.holz=Math.ceil(20+h*2);if(h>=8)r.stein=Math.ceil(10+h);if(h>=15)r.eisen=Math.ceil(5+h*.5)}
 if(art=='splitter')r.splitter=Math.ceil(10+h*.6);
 if(art=='steine')r.steine=1;
 if(woche){r.gold=Math.ceil(3000*goldMul(h));r.steine=3;r.splitter=Math.ceil(30+h*2)}
 return r}
function neuerAuftrag(art,woche){const h=S.lauf.hoechste,A=AUFTR[art];let z=A.z(h)*(woche?A.w:1)*C('auftragZiel');z=z>50?Math.round(z/10)*10:Math.max(1,Math.round(z));return{art,ziel:z,stand:0,fertig:false,bel:auftrBelohnung(woche)}}
function auftrSchritt(now){const L=S.lauf;if(!L.auftr)L.auftr={tag:'',liste:[],woche:'',w:null};const A=L.auftr,h=L.hoechste;
 const tk=auftrTag(now);if(A.tag!==tk){A.tag=tk;const moegl=Object.keys(AUFTR).filter(k=>!AUFTR[k].ok||AUFTR[k].ok(h));A.liste=[];
  for(let i=0;i<3&&moegl.length;i++)A.liste.push(neuerAuftrag(moegl.splice(Math.random()*moegl.length|0,1)[0],false));
  if(RT.live&&A.erstmals)toast('Neue Tagesaufträge',1);A.erstmals=1}
 const wk=auftrWoche(now);if(A.woche!==wk){A.woche=wk;const m=Object.keys(AUFTR).filter(k=>AUFTR[k].woche&&(!AUFTR[k].ok||AUFTR[k].ok(h)));A.w=neuerAuftrag(m[Math.random()*m.length|0],true)}}
function zaehle(art,n=1){const A=S.lauf.auftr;if(!A)return;for(const a of A.liste.concat(A.w?[A.w]:[]))if(!a.fertig&&a.art==art){a.stand=Math.min(a.ziel,a.stand+n);if(a.stand>=a.ziel)auftragErledigt(a,a===A.w)}}
const BEL_N={marken:'Ehrenmarken',gold:'Gold',holz:'Holz',stein:'Stein',eisen:'Eisen',splitter:'Splitter',steine:'Schmiedesteine'};
function belText(b){return Object.keys(b).map(k=>`+${fmt(b[k])} ${BEL_N[k]}`).join(' · ')}
function auftragErledigt(a,woche){const L=S.lauf;a.fertig=true;for(const k in a.bel)L.res[k]=(L.res[k]||0)+a.bel[k];if(a.bel.gold)S.ewig.stats.gold+=a.bel.gold;
 const txt=`${woche?'Wochenauftrag':'Auftrag'} erfüllt: ${AUFTR[a.art].t(a.ziel)} – ${belText(a.bel)}`;logEintrag(txt,RT.simZeit);if(RT.live)toast(txt,1)}

// ---------- Ehrenmarken-Händler ----------
function invPreis(){return Math.round(C('hInv')+C('hInvPlus')*(S.lauf.invKaeufe||0))}
const HAENDLER=[
 {k:'kiste',n:'Kiste',t:'Ein Ausrüstungsteil, mindestens Selten',p:()=>C('hKiste')},
 {k:'gkiste',n:'Große Kiste',t:'Ein Ausrüstungsteil, mindestens Episch',p:()=>C('hGrKiste')},
 {k:'set',n:'Set-Teil nach Wahl',t:'Set und Platz wählst du selbst, mindestens Episch',p:()=>C('hSet')},
 {k:'steine',n:'3 Schmiedesteine',t:'Zum Aufwerten beim Schmied',p:()=>C('hSteine')},
 {k:'perlen',n:'5 Perlen',t:'Für Schmuck beim Schmied',p:()=>C('hPerlen')},
 {k:'traenke',n:'3 Tränke',t:'Eine Sorte nach Wahl',p:()=>C('hTraenke')},
 {k:'quest',n:'Quest sofort beenden',t:'Die laufende Quest ist sofort fertig',p:()=>C('hQuest'),ok:()=>!!S.lauf.quests.aktiv},
 {k:'inv',n:`Inventarplätze`,t:'',p:invPreis}];
function akt_haendler(k,o){const L=S.lauf,H=HAENDLER.find(x=>x.k==k);if(!H)return'';const p=Math.round(H.p());if((L.res.marken||0)<p)return'Nicht genug Ehrenmarken';if(H.ok&&!H.ok())return'Gerade nicht möglich';
 let txt='';
 if(k=='kiste'||k=='gkiste')txt='Gekauft: '+beute(neuesTeil(L.hoechste,{min:k=='kiste'?2:3}),'Händler');
 else if(k=='set'){const s=SETS[o.set];if(!s||!s.typen.includes(o.typ))return'Bitte Set und Platz wählen';const t=neuesTeil(L.hoechste,{min:3,typ:o.typ});t.set=o.set;txt='Gekauft: '+beute(t,'Händler')}
 else if(k=='steine'){L.res.steine+=3;txt='+3 Schmiedesteine'}
 else if(k=='perlen'){sied().lager.perlen+=5;txt='+5 Perlen'}
 else if(k=='traenke'){if(!TRANK[o.trank])return'Bitte Sorte wählen';sied().traenke[o.trank]+=3;txt=`+3 ${TRANK[o.trank].n}`}
 else if(k=='quest'){L.res.marken-=p;questAbschluss(Date.now());return'ok'}
 else if(k=='inv'){L.invPlus=(L.invPlus||0)+Math.round(C('invKauf'));L.invKaeufe=(L.invKaeufe||0)+1;txt=`Inventar jetzt ${invMax()} Plätze`}
 L.res.marken-=p;logEintrag(`Händler: ${txt.replace('Gekauft: ','')} (−${p} Ehrenmarken)`);toast(txt,1);return'ok'}
function akt_umwaehlen(wo){const L=S.lauf,p=Math.round(C('hUmwahl'));if((L.res.marken||0)<p)return false;
 if(wo=='held'){if(!L.held.spez)return false;logEintrag(`Spezialisierung ${HSPEZ[L.held.spez].n} abgelegt (−${p} Ehrenmarken)`);L.held.spez=null;RT.aw=null}
 else{const t=L.tuerme[wo[0]][wo[1]];if(!t||!t.spez)return false;logEintrag(`${TURM[t.typ].name}: Spezialisierung abgelegt (−${p} Ehrenmarken)`);t.spez=null;RT.dirty=true}
 L.res.marken-=p;return true}

// ---------- Oberfläche ----------
const ICO_MARKEN='<svg viewBox="-9 -9 18 18"><path d="M-4-8L-1-2M4-8L1-2" stroke="#7c2417" stroke-width="2.4"/><circle cy="2.5" r="5.2" fill="#c9973f" stroke="#2b190b" stroke-width="1.5"/><path d="M0-.6L1 1.6 3.3 1.8 1.5 3.3 2.1 5.6 0 4.3-2.1 5.6-1.5 3.3-3.3 1.8-1 1.6Z" fill="#2b190b"/></svg>';
function zeitBis(ms){const m=Math.max(0,Math.round(ms/60000));return m>=1440?`${Math.floor(m/1440)} T ${Math.floor(m%1440/60)} Std`:m>=60?`${Math.floor(m/60)} Std ${m%60} Min`:`${m} Min`}
function auftragZeile(a){return`<div class="teil" style="border-color:rgba(43,25,11,${a.fertig?.25:.5})${a.fertig?';opacity:.65':''}"><div class="zeile"><b>${AUFTR[a.art].t(a.ziel)}</b><span class="sub">${a.fertig?'erfüllt ✓':fmt(a.stand)+' / '+fmt(a.ziel)}</span></div>${balken(a.stand/a.ziel,'duenn')}<small>${belText(a.bel)}</small></div>`}
function auftraegeHtml(){const L=S.lauf,A=L.auftr,now=Date.now(),m=L.res.marken||0;
 let h=`<button class="zurueck" data-a="aufzu">‹ Mehr</button><h2>Aufträge</h2><div class="zeile"><span class="sub">Ehrenmarken</span><b style="display:flex;align-items:center;gap:4px"><span style="width:18px;height:18px;display:inline-flex">${ICO_MARKEN}</span>${fmt(m)}</b></div>`;
 if(!A){auftrSchritt(now);return auftraegeHtml()}
 h+=`<h3>Tagesaufträge</h3><p class="sub">Neue in ${zeitBis(auftrNaechster(now,0)-now)} (täglich ${Math.round(C('auftragReset'))} Uhr). Zählen auch, während du weg bist.</p>`+A.liste.map(auftragZeile).join('');
 if(A.w)h+=`<h3>Wochenauftrag</h3><p class="sub">Neuer in ${zeitBis(auftrNaechster(now,1)-now)} (Montag ${Math.round(C('auftragReset'))} Uhr).</p>`+auftragZeile(A.w);
 h+=`<h3>Ehrenmarken-Händler</h3><p class="sub">Ehrenmarken gibt es nur für Aufträge.</p>`;
 for(const H of HAENDLER){const p=Math.round(H.p()),geht=m>=p&&(!H.ok||H.ok());const t=H.k=='inv'?`+${Math.round(C('invKauf'))} Plätze, jetzt ${invMax()}. Jeder Kauf wird ${Math.round(C('hInvPlus'))} teurer.`:H.t;
  const wahl=H.k=='set'||H.k=='traenke';
  h+=`<div class="eintrag"><div><b>${H.n}</b><small>${t}</small></div><button data-a="hkauf" data-k="${H.k}" ${geht?'':'disabled'}>${UI.aktion=='hk'+H.k&&!wahl?'Sicher?':ICO_MARKEN+' '+p}</button></div>`;
  if(wahl&&UI.aktion=='hk'+H.k)h+=haendlerWahl(H.k,p)}
 h+=`<p class="sub">Spezialisierung umwählen (${Math.round(C('hUmwahl'))} Ehrenmarken) geht beim Waldläufer unter Werte und im Turm-Menü.</p>`;return h}
function haendlerWahl(k,p){let h=`<div class="teil">`;
 if(k=='traenke')h+=`<small>Welche Sorte?</small><div class="chips" style="flex-wrap:wrap">`+Object.keys(TRANK).map(t=>`<button data-a="hwahl" data-k="traenke" data-t="${t}" class="${UI.hw==t?'an':''}">${TRANK[t].k}</button>`).join('')+`</div>`;
 else{h+=`<small>Welches Set?</small><div class="chips" style="flex-wrap:wrap">`+Object.keys(SETS).map(s=>`<button data-a="hwahl" data-k="set" data-t="${s}" class="${UI.hset==s?'an':''}">${SETS[s].n}</button>`).join('')+`</div>`;
  if(UI.hset)h+=`<small>Welcher Platz?</small><div class="chips" style="flex-wrap:wrap">`+SETS[UI.hset].typen.map(t=>`<button data-a="hwahl" data-k="settyp" data-t="${t}" class="${UI.hw==t?'an':''}">${TYP[t].n}</button>`).join('')+`</div>`}
 const fertig=k=='traenke'?!!UI.hw:!!(UI.hset&&UI.hw);
 return h+`<button class="gross" data-a="hfertig" data-k="${k}" ${fertig?'':'disabled'}>${UI.hok?'Sicher? Nochmal tippen':'Für '+p+' Ehrenmarken kaufen'}</button></div>`}
function umwahlKnopf(wo){const p=Math.round(C('hUmwahl')),m=S.lauf.res.marken||0;return`<button class="klein" data-a="umwahl" data-k="${wo}" ${m>=p?'':'disabled'}>${UI.aktion=='uw'+wo?'Wirklich umwählen? Nochmal tippen':`Umwählen (${p} Ehrenmarken, du hast ${fmt(m)})`}</button>`}
function klickAuftraege(a,b){
 switch(a){
  case'auf':UI.auf=true;$('inhalt').scrollTop=0;return true;
  case'aufzu':UI.auf=false;UI.aktion=null;return true;
  case'hkauf':{const k=b.dataset.k;if(k=='set'||k=='traenke'){UI.aktion=UI.aktion=='hk'+k?null:'hk'+k;UI.hset=null;UI.hw=null;UI.hok=false;return true}
   if(UI.aktion=='hk'+k){const r=akt_haendler(k,{});if(r&&r!='ok')toast(r);UI.aktion=null}else UI.aktion='hk'+k;return true}
  case'hwahl':{const k=b.dataset.k,t=b.dataset.t;UI.hok=false;if(k=='set'){UI.hset=t;UI.hw=null}else UI.hw=t;return true}
  case'hfertig':{const k=b.dataset.k;if(!UI.hok){UI.hok=true;return true}const r=akt_haendler(k,k=='set'?{set:UI.hset,typ:UI.hw}:{trank:UI.hw});if(r&&r!='ok')toast(r);UI.aktion=null;UI.hok=false;UI.hset=null;UI.hw=null;return true}
  case'umwahl':{const k=b.dataset.k;if(UI.aktion=='uw'+k){const wo=k=='held'?'held':UI.turm;if(akt_umwaehlen(wo))toast('Spezialisierung abgelegt – du kannst neu wählen',1);UI.aktion=null}else UI.aktion='uw'+k;return true}}
 return false}
