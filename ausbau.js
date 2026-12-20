// Die letzte Bastion – 1.5: Forschungsplätze, Schatzkammer, Bergmann, Handwerker, Turm-Erfahrung
'use strict';

// ---------- Standardwerte (auch in der Verwaltung änderbar) ----------
Object.assign(STANDARD,{
 turmAufholen:2,     // Erfahrungsfaktor für Türme unter dem Durchschnitt
 beschlGold:100,     // Gold je Minute Restzeit beim Beschleunigen (wächst mit der Höchststufe)
 platz3Ab:30,platz4Ab:50, // Forschungsplatz 3 und 4 ab Höchststufe
 erzJeStufe:3,       // Eisen pro Stunde je Stufe Erzhandel
 steinJeStufe:10,    // Stein pro Stunde je Stufe Steinbruchpacht
 bergmannRate:4,     // Eisen pro Stunde je Bergmann
 handwerkLernen:1,   // Lern-Tempo der Handwerker (Schmied, Bogenbauer, Kräuterfrau)
 bewLernen:1,        // Lern-Tempo aller übrigen Bewohner
 schmiedSteinChance:1,schmiedRabatt:1, // % je Erfahrungsstufe
 bogenZusChance:1,   // % je Erfahrungsstufe
 kraeuterRabatt:1,kraeuterWirkung:.5 // % je Erfahrungsstufe
});
VERWALTUNG.push(['Forschung und Schatzkammer',[['platz3Ab','Forschungsplatz 3 ab','Höchststufe',1],['platz4Ab','Forschungsplatz 4 ab','Höchststufe',1],['beschlGold','Beschleunigen: Gold je Minute','× Stufenfaktor',1],
 ['erzJeStufe','Erzhandel: Eisen je Stufe','pro Stunde',1],['steinJeStufe','Steinbruchpacht: Stein je Stufe','pro Stunde',1]]]);
VERWALTUNG.push(['Erfahrung von Türmen und Handwerkern',[['turmAufholen','Türme unter dem Durchschnitt','Faktor',.1],['handwerkLernen','Lern-Tempo Handwerker','Faktor',.1],['bewLernen','Lern-Tempo übrige Bewohner','Faktor',.1],['bergmannRate','Bergmann: Eisen','pro Stunde',1],
 ['schmiedSteinChance','Schmied: Chance 2. Stein','% je Stufe',.5],['schmiedRabatt','Schmied: Aufwerten günstiger','% je Stufe',.5],['bogenZusChance','Bogenbauer: Chance Zusatzwert','% je Stufe',.5],['kraeuterRabatt','Kräuterfrau: Tränke günstiger','% je Stufe',.5],['kraeuterWirkung','Kräuterfrau: Tränke stärker','% je Stufe',.1]]]);

// ---------- Neue Forschungen ----------
FORSCHUNG.push(
 {key:'studier',name:'Studierzimmer',kat:'Gelehrte',max:3,g0:20000,f:8,w0:15,w1:25,d0:3600,df:2,text:'+1 Forschungsplatz',req:l=>[0,C('platz3Ab'),C('platz4Ab')][l]||0},
 {key:'sold',name:'Söldnersold',kat:'Schatzkammer',max:30,g0:5000,f:1.3,w0:0,w1:0,d0:300,df:1.12,text:'+2 % Schaden aller Türme'},
 {key:'mauerfonds',name:'Mauerfonds',kat:'Schatzkammer',max:30,g0:5000,f:1.3,w0:0,w1:0,d0:300,df:1.12,text:'+3 % Lebenspunkte aller Abschnitte'},
 {key:'erz',name:'Erzhandel',kat:'Schatzkammer',max:25,g0:8000,f:1.35,w0:0,w1:0,d0:400,df:1.12,text:()=>`+${fmt(C('erzJeStufe'))} Eisen pro Stunde`},
 {key:'steinpacht',name:'Steinbruchpacht',kat:'Schatzkammer',max:25,g0:6000,f:1.35,w0:0,w1:0,d0:400,df:1.12,text:()=>`+${fmt(C('steinJeStufe'))} Stein pro Stunde`},
 {key:'zunft',name:'Handwerkszunft',kat:'Schatzkammer',max:25,g0:6000,f:1.3,w0:0,w1:0,d0:300,df:1.12,text:'+4 % Tempo in der Werkstatt'},
 {key:'kundsch',name:'Kundschaftersold',kat:'Schatzkammer',max:25,g0:6000,f:1.3,w0:0,w1:0,d0:300,df:1.12,text:'+3 % Questbeute'},
 {key:'lager',name:'Ausbildungslager',kat:'Schatzkammer',max:30,g0:5000,f:1.3,w0:0,w1:0,d0:300,df:1.12,text:'+3 % Erfahrung für den Waldläufer'},
 {key:'drill',name:'Begleiter-Drill',kat:'Schatzkammer',max:30,g0:5000,f:1.3,w0:0,w1:0,d0:300,df:1.12,text:'+3 % Erfahrung für alle Begleiter'},
 {key:'kasse',name:'Kriegskasse',kat:'Schatzkammer',max:30,g0:5000,f:1.3,w0:0,w1:0,d0:300,df:1.12,text:'+5 % Beute aus Truhen'});
function fText(f){return typeof f.text=='function'?f.text():f.text}

// ---------- Forschungsplätze ----------
function forschLaeufe(){const F=S.lauf.forschung;if(!F.laeufe){F.laeufe=F.aktiv?[F.aktiv]:[];delete F.aktiv}return F.laeufe}
function forschPlaetze(){return 1+fl('studier')}
function forschLaeuft(key){return forschLaeufe().some(a=>a.key==key)}
function forschReqOk(f){return!f.req||S.lauf.hoechste>=f.req(fl(f.key))}
function akt_forschen(key){const L=S.lauf,La=forschLaeufe();if(La.length>=forschPlaetze()||forschLaeuft(key))return false;const f=FORSCHUNG.find(x=>x.key==key);if(!f||fl(key)>=f.max||!forschReqOk(f))return false;
 const c=forschKosten(f);if(!leisten(c))return false;zahlen(c);const d=forschDauer(f);La.push({key,ende:Date.now()+d*1000,dauer:d});return true}
function forschFertig(a){const L=S.lauf,alt=a.key=='mauerfonds'?L.abschnitte.map((x,i)=>secMax(i)):null;L.forschung.lv[a.key]=(L.forschung.lv[a.key]||0)+1;
 if(alt)L.abschnitte.forEach((x,i)=>{if(!x.bresche)x.hp+=secMax(i)-alt[i]});const f=FORSCHUNG.find(x=>x.key==a.key);meldung(`Forschung fertig: ${f.name} ${L.forschung.lv[a.key]}`);RT.dirty=true}
function forschSchritt(dt,now){const La=forschLaeufe();for(const a of La.slice())if(now>=a.ende){La.splice(La.indexOf(a),1);forschFertig(a)}
 // Einnahmen aus der Schatzkammer
 const L=S.lauf;L.zufluss=L.zufluss||{eisen:0,stein:0};L.zufluss.eisen+=dt/3600*C('erzJeStufe')*fl('erz');L.zufluss.stein+=dt/3600*C('steinJeStufe')*fl('steinpacht');
 for(const k of['eisen','stein'])if(L.zufluss[k]>=1){const n=Math.floor(L.zufluss[k]);L.res[k]+=n;L.zufluss[k]-=n}}
function beschlPreis(a){const min=Math.max(1,(a.ende-Date.now())/60000);return Math.ceil(min*C('beschlGold')*goldMul(S.lauf.hoechste)/Math.max(.01,(1+.06*fl('beute'))*(1+AW().gold/100)))}
function akt_beschleunigen(key){const a=forschLaeufe().find(x=>x.key==key);if(!a)return false;const p=beschlPreis(a);if(S.lauf.res.gold<p)return false;S.lauf.res.gold-=p;a.ende=Date.now();logEintrag(`Forschung beschleunigt (−${fmt(p)} Gold)`);return true}

// ---------- Turm-Erfahrung: gleichmäßig für alle ----------
function turmXPVerteilen(ep){const ts=S.lauf.tuerme.flat().filter(Boolean);if(!ts.length||ep<=0)return;const anteil=ep/ts.length;
 const st=t=>t.erf+t.xp/turmBedarf(t.erf),avg=ts.reduce((s,t)=>s+st(t),0)/ts.length;
 for(const t of ts)turmXP(t,anteil*(st(t)<avg-.05?C('turmAufholen'):1))}

// ---------- Handwerker ----------
function besteErf(beruf){const bs=sied().bew.filter(b=>b.beruf==beruf);return bs.length?Math.max(...bs.map(b=>b.erf)):0}
function schmiedSteinChance(b){return Math.min(.5,C('schmiedSteinChance')/100*b.erf)}
function schmiedRabatt(){return Math.min(.5,C('schmiedRabatt')/100*besteErf('schmied'))}
function bogenZusChance(b){return Math.min(.5,C('bogenZusChance')/100*b.erf)}
function kraeuterRabatt(){return Math.min(.6,C('kraeuterRabatt')/100*besteErf('kraeuterfrau'))}
function kraeuterStaerke(){return 1+C('kraeuterWirkung')/100*besteErf('kraeuterfrau')}
function extraZus(t){const pool=Object.keys(WERT).filter(k=>!k.startsWith('bg')&&k!=t.haupt.k&&!t.zus.some(z=>z.k==k));if(!pool.length)return false;const k=pool[Math.random()*pool.length|0],w=WERT[k];
 t.zus.push({k,v:(w[2]+w[3]*t.ilvl)*SEL_MUL[t.sel]*(.8+Math.random()*.4)});return true}
function handwerkVorteil(b){const e=b.erf;if(b.beruf=='schmied')return`${pz(schmiedSteinChance(b),0)} Chance auf 2. Stein · Aufwerten ${pz(Math.min(.5,C('schmiedRabatt')/100*e),0)} günstiger · Seltenheit +${Math.min(40,5+e)} %`;
 if(b.beruf=='bogenbauer')return`${pz(bogenZusChance(b),0)} Chance auf zusätzlichen Zusatzwert · Seltenheit +${Math.min(40,5+e)} %`;
 if(b.beruf=='kraeuterfrau')return`Tränke ${pz(Math.min(.6,C('kraeuterRabatt')/100*e),0)} günstiger und ${pz(C('kraeuterWirkung')/100*e,0)} stärker`;return''}
function handwerkerHtml(beruf){return sied().bew.filter(b=>b.beruf==beruf).map(b=>`<div class="teil" style="border-color:rgba(43,25,11,.4)"><div class="zeile"><b>${b.name}</b><span class="sub">Erfahrung ${b.erf} · +${b.erf*5} % Tempo</span></div>${balken(b.xp/bewBedarf(b.erf),'duenn')}<small>${handwerkVorteil(b)}</small><small class="sub">${b.status||''}</small></div>`).join('')}
function bewXP(b,x){const B=BERUF[b.beruf];b.xp+=x*(B.werk||B.trank?C('handwerkLernen'):C('bewLernen'));while(b.xp>=bewBedarf(b.erf)){b.xp-=bewBedarf(b.erf);b.erf++;if(RT.live&&(B.werk||B.trank||b.erf%5==0))toast(`${b.name} (${B.n}) erreicht Erfahrung ${b.erf}`)}}
function bbZus(t,beruf,b){if(beruf=='bogenbauer'&&Math.random()<bogenZusChance(b)&&extraZus(t))t.bbExtra=1;return t}
