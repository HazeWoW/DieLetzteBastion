// Die letzte Bastion – Oberfläche
'use strict';
const UI={htab:'werte',platz:null,item:null,itemPlatz:null,inv:false,qabbr:0,aktion:null,zw:false,log:false,tab:null,sek:2,turm:null,bau:null,abriss:null,verw:false,reset:0,letzt:0};
const $=id=>document.getElementById(id);

// ---------- Hilfen ----------
function fmt(n){n=Math.floor(n);if(n<10000)return n.toLocaleString('de-DE');const e=[[1e15,'Brd'],[1e12,'Bio'],[1e9,'Mrd'],[1e6,'Mio'],[1e3,'Tsd']];for(const[v,s]of e)if(n>=v)return (n/v).toLocaleString('de-DE',{maximumFractionDigits:n/v<100?1:0})+' '+s;return n}
function fz(s){s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h} Std ${m} Min`:m?`${m} Min ${x?x+' s':''}`:`${x} s`}
function nf(x){return x<1000?x.toLocaleString('de-DE',{maximumFractionDigits:1}):fmt(x)}
function pz(x,d=1){return (x*100).toLocaleString('de-DE',{maximumFractionDigits:d,minimumFractionDigits:d})+' %'}
const ICO={
 gold:'<svg viewBox="-9 -9 18 18"><circle r="6" fill="#c9973f" stroke="#2b190b" stroke-width="1.6"/><circle r="3" fill="none" stroke="#2b190b" stroke-width="1.4"/></svg>',
 holz:'<svg viewBox="-9 -9 18 18"><path d="M-7-1L4-5 7-1-4 4Z" fill="#8a6238" stroke="#2b190b" stroke-width="1.5"/><circle cx="-5.4" cy="1.4" r="2.6" fill="#c79c62" stroke="#2b190b" stroke-width="1.4"/></svg>',
 stein:'<svg viewBox="-9 -9 18 18"><path d="M-7 4L-5-3 0-6 6-3 7 4Z" fill="#8d8573" stroke="#2b190b" stroke-width="1.6"/></svg>',
 eisen:'<svg viewBox="-9 -9 18 18"><path d="M-7 3L-4-3H4L7 3Z" fill="#5a5856" stroke="#2b190b" stroke-width="1.6"/><path d="M-3-1H3" stroke="#a9a49c" stroke-width="1.2"/></svg>',
 wissen:'<svg viewBox="-9 -9 18 18"><path d="M-7-4L0-2 7-4V4L0 6-7 4Z" fill="#e9d9ac" stroke="#2b190b" stroke-width="1.5"/><path d="M0-2V6" stroke="#2b190b" stroke-width="1.4"/></svg>',
 burg:'<svg viewBox="-9 -9 18 18"><path d="M-7 7V-4H-4V-1H-1V-4H1V-1H4V-4H7V7Z" fill="#a09680" stroke="#2b190b" stroke-width="1.4"/><path d="M-2 7V3A2 2 0 0 1 2 3V7" fill="#2b190b"/></svg>',
 sonne:'<svg viewBox="-10 -10 20 20"><circle r="4" fill="#c9973f" stroke="#2b190b" stroke-width="1.5"/><g stroke="#2b190b" stroke-width="1.5">'+[...Array(8)].map((_,i)=>{const a=i*.785;return`<path d="M${6*Math.cos(a)} ${6*Math.sin(a)}L${8.6*Math.cos(a)} ${8.6*Math.sin(a)}"/>`}).join('')+'</g></svg>',
 mond:'<svg viewBox="-10 -10 20 20"><path d="M5.4 3.7A6.5 6.5 0 1 1 1.8-6.3 5 5 0 0 0 5.4 3.7Z" fill="#e9d9ac" stroke="#2b190b" stroke-width="1.5"/></svg>',
 mauer:'<svg viewBox="-11 -11 22 22" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M-9 8V-7H-5V-3H-2V-7H2V-3H5V-7H9V8Z"/><path d="M-9 2H9"/></svg>',
 held:'<svg viewBox="-11 -11 22 22" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M-7.2-9.5A10 10 0 0 1-7.2 9.5"/><path d="M-1-9.5V9.5M-9 0H9M6-3L9 0 6 3"/></svg>',
 forsch:'<svg viewBox="-11 -11 22 22" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M-9-6L0-3 9-6V6L0 9-9 6Z"/><path d="M0-3V9"/></svg>',
 siedlung:'<svg viewBox="-11 -11 22 22" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M-9 9V-1L-3-7 3-1V9Z"/><path d="M3 2L7-2 10 1V9H3"/><path d="M-5 9V4H-1V9"/></svg>',
 lager:'<svg viewBox="-11 -11 22 22" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M-9-2V8H9V-2Z"/><path d="M-9-2L-6-8H6L9-2"/><path d="M-2-2V2H2V-2"/></svg>',
 mehr:'<svg viewBox="-11 -11 22 22" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M-8-6H8M-8 0H8M-8 6H8"/></svg>',
};
const RESN={gold:'Gold',holz:'Holz',stein:'Stein',eisen:'Eisen',wissen:'Wissen'};
function kostenHtml(c){return Object.keys(c).map(k=>`<span class="ko ${(S.lauf.res[k]||0)<c[k]?'fehlt':''}">${ICO[k]||''}${fmt(c[k])}${k=='splitter'?' Splitter':k=='steine'?' Stein':''}</span>`).join(' ')}
function balken(p,c=''){return`<div class="bal ${c}"><i style="width:${Math.max(0,Math.min(100,p*100))}%"></i></div>`}
function zackig(el,oben,unten){const p=[];const n=40;if(oben){for(let i=0;i<=n;i++)p.push(`${i/n*100}% ${(Math.random()*3).toFixed(1)}px`)}else p.push('0 0','100% 0');if(unten){for(let i=n;i>=0;i--)p.push(`${i/n*100}% calc(100% - ${(Math.random()*3).toFixed(1)}px)`)}else p.push('100% 100%','0 100%');el.style.clipPath=`polygon(${p.join(',')})`}

// ---------- Kopfleiste ----------
function kopfAktualisieren(){const L=S.lauf,b=Math.max(1,Math.round(C('bossAlle'))),bis=b-((L.stufe-1)%b)-1;
 $('k-stufe').textContent=L.stufe;
 $('k-boss').textContent=istBossStufe(L.stufe)?(RT.boss&&!RT.boss.tot?'Bossstufe!':'Boss besiegt'):bis==0?'Boss in der nächsten Stufe':`Boss in ${bis+1} Stufen`;
 $('k-boss').classList.toggle('rot',istBossStufe(L.stufe)||bis==0);
 const n=RT.nacht;$('k-zeit').innerHTML=(n?`Ruhe bis ${C('nachtBis')} Uhr`:`Tag bis ${C('nachtVon')} Uhr`)+(n?ICO.mond:ICO.sonne);
 $('k-timer').style.width=Math.min(100,L.timer/stufenDauer()*100)+'%';
 $('k-vor').textContent=L.auto?'▶ Vorrücken':'⏸ Halten';$('k-vor').classList.toggle('aus',!L.auto);
 $('k-zur').disabled=L.stufe<=1;
 const r=L.res;$('k-res').innerHTML=['gold','holz','stein','eisen','wissen'].map(k=>`<span>${ICO[k]}${fmt(r[k])}</span>`).join(''); burgAnzeige();infoSchilder();
 const bb=$('bossbar');if(RT.boss&&!RT.boss.tot){bb.style.display='block';bb.innerHTML=`<b>${RT.boss.name}</b>${balken(RT.boss.hp/RT.boss.max,'boss')}`}else bb.style.display='none'}

function infoSchilder(){const L=S.lauf,q=L.quests.aktiv,now=Date.now();let h='';
 for(const a of forschLaeufe()){const f=FORSCHUNG.find(x=>x.key==a.key),rest=(a.ende-now)/1000;h+=`<button class="schild" data-t="forschung">${ICO.forsch}<span><b>${f.name} ${fl(a.key)+1}</b><small>noch ${fz(rest)}</small>${balken(1-rest/a.dauer,'duenn')}</span></button>`}
 if(q){const rest=(q.ende-now)/1000;h+=`<button class="schild" data-t="held">${ICO.held}<span><b>${q.name}</b><small>noch ${fz(rest)}</small>${balken(1-rest/q.dauer,'duenn')}</span></button>`}
 const B=S.lauf.buffs||{};for(const k of['dmg','tempo','krit'])if(B[k]&&B[k]>now)h+=`<div class="schild"><span><b>${TRANK[k].n}</b><small>noch ${fz((B[k]-now)/1000)}</small></span></div>`;
 const el=$('schilder');if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}el.style.top=(RT.boss&&!RT.boss.tot?54:8)+'px'}
function burgAnzeige(){const L=S.lauf,bm=burgMax(),now=Date.now();RT.bv=RT.bv||[];RT.bv.push([now,L.burg]);while(RT.bv.length&&now-RT.bv[0][0]>6000)RT.bv.shift();
 let sw=0,sp=2;L.abschnitte.forEach((a,i)=>{const p=a.hp/secMax(i);if(p<sp){sp=p;sw=i}});
 const bresche=L.abschnitte.some(a=>a.bresche),angriff=bresche||(RT.burgZeit&&now-RT.burgZeit<2500);
 let txt=`${fmt(L.burg)} / ${fmt(bm)}`;
 if(angriff){const a0=RT.bv[0],dt=(now-a0[0])/1000,rate=dt>1?(a0[1]-L.burg)/dt:0;txt=rate>0?`fällt in ca. ${fz(L.burg/rate)}`:'wird angegriffen!'}
 const el=$('k-burg');el.classList.toggle('alarm',!!angriff);
 el.innerHTML=`${ICO.burg}<span class="bl">Burg</span><div class="bb"><i style="width:${Math.max(0,L.burg/bm*100)}%"></i><em>${txt}</em></div><span class="sw ${sp<.3?'rot':''}">${bresche?'Bresche: '+SEK[L.abschnitte.findIndex(a=>a.bresche)].kurz:'Schwächste: '+SEK[sw].kurz+' '+Math.round(sp*100)+' %'}</span>`}

// ---------- Blatt ----------
function tabOeffnen(t,sek){if(UI.tab===t&&sek===undefined){blattZu();return}UI.tab=t;UI.turm=null;UI.bau=null;UI.verw=false;UI.zw=false;UI.log=false;UI.mb=false;UI.auf=false;UI.bg=null;UI.bgItem=null;UI.bgPlatz=null;UI.qwahl=null;UI.platz=null;UI.item=null;UI.inv=false;UI.anwerben=false;UI.werkWahl=null;UI.tasche=null;UI.abriss=null;if(sek!==undefined)UI.sek=sek;
 document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('an',b.dataset.t===t));$('blatt').classList.add('offen');$('inhalt').scrollTop=0;blattRender(true);setTimeout(kameraZiel,30);setTimeout(kameraZiel,320)}
function blattZu(){UI.tab=null;$('blatt').classList.remove('offen');document.querySelectorAll('#nav button').forEach(b=>b.classList.remove('an'));setTimeout(kameraZiel,10)}
function blattRender(force){if(!UI.tab)return;if(!force&&(UI.verw||(UI.tab=='mehr'&&!UI.auf)))return;const el=$('inhalt'),st=el.scrollTop;
 el.innerHTML=({mauer:mauerHtml,held:heldHtml,forschung:forschHtml,lager:lagerHtml,siedlung:siedlungHtml,mehr:mehrHtml})[UI.tab]();el.scrollTop=st;
 const hb=$('heldbild');if(hb)miniBild(hb,()=>heroFig(0,heldFarben()),.62);
 el.querySelectorAll('canvas[data-mb]').forEach(c=>{const k=c.dataset.mb,f={ork:()=>orc(0),warg:()=>warg(),schwarzork:()=>dark(0),troll:()=>troll(),ramme:()=>ram(),katapult:()=>kata(0),champion:()=>dark(1),boss:()=>dark(1,'asche')}[k];miniBild(c,f,{troll:.42,ramme:.62,katapult:.62,warg:.85,boss:.48,champion:.5,schwarzork:.52}[k]||.72)});
 bgBilder(el);el.querySelectorAll('canvas[data-turm]').forEach(c=>{const typ=c.dataset.turm;miniBild(c,()=>TURM_ZEICHNUNG[typ](0,RT.t),typ=='banner'?.85:1.05)})}

function mauerHtml(){const L=S.lauf;if(UI.zw)return zielHtml();
 if(UI.bau)return bauHtml();if(UI.turm)return turmHtml();
 const i=UI.sek,a=L.abschnitte[i],s=SEK[i],mx=secMax(i),mi=matIndex(a.lvl),hi=hauptIndex(a.lvl);
 let h=`<button class="klein zwk" data-a="zw">🎯 Zielwahl · ${S.lauf.ziel.liste.filter(t=>S.lauf.ziel.an[t]).length} aktiv</button><div class="chips">${SEK.map((x,j)=>`<button data-a="sek" data-i="${j}" class="${j==i?'an':''}">${x.kurz}${balken(L.abschnitte[j].hp/secMax(j),'mini')}</button>`).join('')}</div>`;
 h+=`<h2>${s.name}</h2><p class="sub">${MAT[mi][1]} · Ausbau ${a.lvl}</p>`;
 h+=`<div class="zeile"><span>Haltbarkeit</span><b class="${a.hp<mx*.3?'rot':''}">${fmt(a.hp)} von ${fmt(mx)}</b></div>${balken(a.hp/mx,'dick')}`;
 h+=`<p class="sub">Repariert sich: ${fmt(mx*C('reparatur')/100*(1+.3*fl('maurer')))} pro Minute</p><hr>`;
 if(hi<HAUPT.length-1){const von=HAUPT[hi][0],bis=HAUPT[hi+1][0],n=bis-von,f=a.lvl-von;h+=`<div class="zeile"><span>Bis zur Stufe ${HAUPT[hi+1][1]}</span><span class="sub">noch ${bis-a.lvl} Ausbauten</span></div><div class="segs">${[...Array(n)].map((_,j)=>`<i class="${j<f?'v':''}"></i>`).join('')}</div>`}
 else h+=`<p class="sub">Höchste Mauerart erreicht. Jeder Ausbau macht sie noch stärker.</p>`;
 const c=mauerKosten(i),nl=a.lvl+1;a.lvl++;const neu=secMax(i);a.lvl--;
 h+=`<button class="gross ${leisten(c)?'':'zu'}" data-a="mauerUp" data-i="${i}">Ausbau ${nl}: ${matIndex(nl)!=mi?MAT[matIndex(nl)][1]:ausbauName(nl)}<small>+${fmt(neu-mx)} Haltbarkeit · ${kostenHtml(c)}</small></button>`;
 h+=`<h3>Türme auf diesem Abschnitt</h3><div class="karten">`;
 const frei=slotsFrei(i);
 L.tuerme[i].forEach((t,sl)=>{if(t){const er=erfahrung(t);h+=`<button class="karte" data-a="turm" data-i="${i}" data-s="${sl}"><canvas data-turm="${t.typ}"></canvas><b>${TURM[t.typ].name}</b><small>Erfahrung ${er.stufe}${t.zw?' · 🎯':''}${t.spez?' · ◆':t.erf>=C('turmSpezAb')&&TSPEZ[t.typ]?' · <b class="gruen">▲</b>':''}</small>${balken(er.anteil,'duenn voll')}</button>`}
  else if(sl<frei)h+=`<button class="karte leer" data-a="bauen" data-i="${i}" data-s="${sl}"><span class="plus">+</span><b>Frei</b><small>Turm bauen</small></button>`;
  else h+=`<div class="karte gesperrt"><span class="plus">🔒</span><b>Gesperrt</b><small>Forschung: Turmplätze</small></div>`});
 return h+'</div>'}
function bauHtml(){const[i,sl]=UI.bau;let h=`<button class="zurueck" data-a="zurueck">‹ ${SEK[i].name}</button><h2>Turm bauen</h2>`;
 for(const typ of TURM_REIHE){const d=TURM[typ],c=turmBauKosten(typ),frei=S.lauf.hoechste>=d.ab;
  h+=`<div class="eintrag ${frei?'':'grau'}"><canvas data-turm="${typ}" class="ic"></canvas><div><b>${d.name}</b><small>${d.text}</small>${frei?`<small>${kostenHtml(c)}</small>`:`<small>Freigeschaltet ab Stufe ${d.ab}</small>`}</div>${frei?`<button class="${leisten(c)?'':'zu'}" data-a="bau" data-typ="${typ}">Bauen</button>`:''}</div>`}
 return h}
function turmHtml(){const[i,sl]=UI.turm,t=S.lauf.tuerme[i][sl];if(!t){UI.turm=null;return mauerHtml()}const d=TURM[t.typ],er=erfahrung(t);
 let h=`<button class="zurueck" data-a="zurueck">‹ ${SEK[i].name}</button><div class="kopfzeile"><canvas data-turm="${t.typ}" class="ic gr"></canvas><div><h2>${d.name}</h2><p class="sub">Erfahrung ${er.stufe} · ${d.text}</p></div></div>`;
 h+=`<div class="zeile"><span>Erfahrung ${er.stufe}</span><span class="sub">${fmt(t.xp)} / ${fmt(turmBedarf(t.erf))}</span></div>${balken(er.anteil)}<p class="sub">${er.rest!=null?`noch ca. ${fmt(er.rest)} Schaden bis Erfahrung ${er.stufe+1}`:'Sammelt Erfahrung im Kampf'} · je Stufe +${C('turmErfBonus').toLocaleString('de-DE')} %</p>`;
 if(t.typ=='banner')h+=`<div class="zeile"><span>Stärkt Türme hier und nebenan</span><b>+${pz(bannerBuff(t))}</b></div>`;
 else{h+=`<div class="zeile"><span>Schaden</span><b>${nf(turmDmg(t,i))}</b></div><div class="zeile"><span>Schüsse pro Sekunde</span><b>${(1/turmIv(t)).toLocaleString('de-DE',{maximumFractionDigits:2})}</b></div>`;
  if(d.rw)h+=`<div class="zeile"><span>Reichweite</span><b>${Math.round(turmRw(t))} / ${Math.round(turmRwMax(t))}</b></div>`;if(bannerMul(i)>1)h+=`<div class="zeile"><span>Banner-Bonus</span><b>+${pz(bannerMul(i)-1)}</b></div>`;if(fl('f_'+t.typ))h+=`<div class="zeile"><span>Forschung</span><b>+${fl('f_'+t.typ)*5} %</b></div>`}
 h+=`<div class="zeile"><span>Schaden gesamt</span><b>${fmt(t.dmg)}</b></div><div class="zeile"><span>Besiegte Gegner</span><b>${fmt(t.kills)}</b></div>`;
 h+=`<p class="sub">${t.typ=='banner'?'Lernt aus dem Schaden, den die gestärkten Türme austeilen.':'Wird nur im Kampf stärker – je größer sein Anteil am Kill, desto mehr Erfahrung.'}</p>`;
 h+=turmSpezHtml(t);
 if(d.dmg&&t.typ!='kessel')h+=`<label class="schalter"><input type="checkbox" data-a="turmzw" ${t.zw?'checked':''}> Folgt der Zielwahl</label>`;
 h+=`<button class="klein" data-a="abriss">${UI.abriss?'Wirklich abreißen? Erfahrung geht verloren – nochmal tippen':'Abreißen (50 % der Baukosten zurück)'}</button>`;return h}
function zielHtml(){const Z=S.lauf.ziel;let h=`<button class="zurueck" data-a="zwzu">‹ Mauer</button><h2>Zielwahl</h2><p class="sub">Türme mit „Folgt der Zielwahl“ und der Waldläufer schießen zuerst auf die oberste aktive Gegnerart in Reichweite. Sonst auf den Gegner, der der Mauer am nächsten ist.</p><p class="sub">Tipp: Einen Gegner im Bild antippen setzt den Fokus für alle Schützen.</p>`;
 Z.liste.forEach((typ,n)=>{h+=`<div class="eintrag"><label class="schalter voll"><input type="checkbox" data-a="zwan" data-k="${typ}" ${Z.an[typ]?'checked':''}> <b>${n+1}. ${typ=='boss'?'Bosse':GEGNER[typ].name}</b></label><button data-a="zwhoch" data-i="${n}" class="${n?'':'zu'}">▲</button><button data-a="zwrunter" data-i="${n}" class="${n<Z.liste.length-1?'':'zu'}">▼</button></div>`});
 const n=S.lauf.tuerme.flat().filter(t=>t&&t.zw).length;h+=`<p class="sub">${n} Türme folgen der Zielwahl${S.lauf.held.zw?', der Waldläufer auch':''}.</p>`;return h}
function heldHtml(){const H=S.lauf.held,Q=S.lauf.quests;let h=`<div class="tabs">${[['werte','Werte'],['ausr','Ausrüstung'],['quests','Quests'+(Q.angebote.length?' ('+Q.angebote.length+')':'')],['begl','Begleiter']].map(([k,n])=>`<button data-a="htab" data-k="${k}" class="${UI.htab==k?'an':''}">${n}</button>`).join('')}</div>`;
 if(UI.htab=='ausr')return h+ausrHtml();if(UI.htab=='begl')return h+beglHtml();if(UI.htab=='quests')return h+questHtml();
 h+=`<div class="kopfzeile"><canvas id="heldbild" class="ic gr"></canvas><div><h2>Waldläufer</h2><p class="sub">Stufe ${H.lvl}${heldWeg()?' · <span class="rot">auf Quest</span>':''}</p></div></div>`;
 h+=`<div class="zeile"><span>Erfahrung</span><span class="sub">${fmt(H.ep)} / ${fmt(heldEPBedarf(H.lvl))}</span></div>${balken(H.ep/heldEPBedarf(H.lvl))}`;
 h+=`<div class="werte"><div><small>Schaden</small><b>${nf(heldDmg())}</b></div><div><small>Schüsse/s</small><b>${(1/heldIv()).toLocaleString('de-DE',{maximumFractionDigits:2})}</b></div><div><small>Krit</small><b>${pz(heldKrit())}</b></div><div><small>Krit-Schaden</small><b>${Math.round(heldKritMul()*100)} %</b></div></div><div class="zeile"><span>Reichweite</span><b>${Math.round(heldRw())} / ${Math.round(heldRwMax())}</b></div>`;
 h+=`<h3>Attribute ${H.punkte?`<span class="rot">· ${H.punkte} Punkte frei</span>`:''}</h3>`;
 const AWx=AW();for(const[k,n,t]of[['kraft','Kraft',`+${nf(C('heldKraft'))} % Schaden`],['geschick','Geschick',`+${nf(C('heldGeschick'))} % Schusstempo`],['auge','Adlerblick',`+${nf(C('heldAuge'))} % Krit`]])h+=`<div class="eintrag"><div><b>${n} ${H.attr[k]+AWx[k]}</b>${AWx[k]?` <span class="sub">(${H.attr[k]} + ${AWx[k]} Ausrüstung)</span>`:''}<small>${t} je Punkt</small></div>${H.punkte?`<button data-a="attr" data-k="${k}">+</button>`:''}</div>`;
 h+=heldSpezHtml();
 h+=`<label class="schalter"><input type="checkbox" data-a="heldzw" ${H.zw?'checked':''}> Folgt der Zielwahl</label>`;
 h+=`<label class="schalter"><input type="checkbox" data-a="autoattr" ${H.auto?'checked':''}> Punkte automatisch verteilen</label>`;
 h+=`<h3>Fertigkeiten</h3><p class="sub">Steigen durch Benutzen. Aktive Fertigkeiten wirkt der Held selbst.</p>`;
 for(const k of SKILL_REIHE){const s=SKILLS[k],x=H.skills[k],frei=H.lvl>=s.ab;h+=`<div class="eintrag ${frei?'':'grau'}"><div class="voll"><div class="zeile"><b>${s.name} ${frei?x.l:''}</b><span class="sub">${frei?(s.cd?`alle ${s.cd} s`:'dauerhaft'):`ab Heldenstufe ${s.ab}`}</span></div><small>${s.text(x.l)} · ${s.wie}</small>${frei?balken(x.xp/skillBedarf(x.l),'duenn'):''}</div></div>`}
 return h}
// ---------- Ausrüstung ----------
function selTag(s){return`<span class="seltag" style="color:${SEL_FARBE[s]}">${SEL[s]}</span>`}
function teilHtml(t,mitAktion,platz){const w=t.plus?` <b class="plus">+${t.plus}</b>`:'';let h=`<div class="teil" style="border-color:${SEL_FARBE[t.sel]}"><div class="zeile"><b style="color:${SEL_FARBE[t.sel]}">${teilName(t)}${w}</b>${selTag(t.sel)}</div><small>Gegenstandsstufe ${t.ilvl}${t.set?' · Set '+SETS[t.set].n:''}</small>`;
 const f=1+.1*t.plus;h+=`<div class="hw">${wertText(t.haupt.k,t.haupt.v*f)}</div>`;for(const z of t.zus)h+=`<div class="zw">${wertText(z.k,z.v*f)}</div>`;
 if(mitAktion)h+=`<button class="mini" data-a="item" data-k="${t.id}" ${platz?`data-p="${platz}"`:''}>Auswählen</button>`;return h+'</div>'}
function ausrHtml(){const L=S.lauf,A=L.ausr;
 if(UI.tasche!=null)return tascheHtml(UI.tasche);if(UI.item)return itemHtml();if(UI.platz)return platzHtml();if(UI.inv)return invHtml();
 const w=AW(),UPI=upgradeInfo();let h=`${UPI.n?`<p class="gruen"><b>▲ ${UPI.n} ${UPI.n==1?'Upgrade':'Upgrades'} im Inventar</b></p>`:''}<div class="zeile"><span>Splitter <b>${fmt(L.res.splitter)}</b></span><span>Schmiedesteine <b>${fmt(L.res.steine)}</b></span></div>`;
 const st=Object.keys(w.sets);if(st.length)h+=`<div class="aktiv">${st.map(s=>`<b>${SETS[s].n} ${w.sets[s]}/6</b><small> ${SETS[s].b.map((b,i)=>`<span class="${w.sets[s]>=(i+1)*2?'':'grau'}">${(i+1)*2}: ${b}</span>`).join(' · ')}</small>`).join('<br>')}</div>`;
 const grp=[['Rüstung',PLAETZE.slice(0,12)],['Waffen',PLAETZE.slice(12,17)],['Schmuck',PLAETZE.slice(17,25)]];
 for(const[n,ps]of grp){h+=`<h3>${n}</h3><div class="slots">`;for(const p of ps){const t=A[p[0]],frei=platzFrei(p),nm=PLATZ_NAME[p[0]]||TYP[p[1]].n;
  if(!frei)h+=`<div class="slot zu"><small>${nm}</small><span>${p[1]=='tasche'?'ab 1.2':'ab Stufe '+p[2]}</span></div>`;
  else h+=`<button class="slot" data-a="platz" data-k="${p[0]}" style="${t?'border-color:'+SEL_FARBE[t.sel]:''}"><small>${UPI.plaetze[p[0]]?'<b class="gruen">▲ </b>':''}${nm}</small><span style="color:${t?SEL_FARBE[t.sel]:'#8a7a60'}">${t?(t.set?'◆ ':'')+SEL[t.sel]+(t.plus?' +'+t.plus:''):'leer'}</span></button>`}
  h+='</div>'}
 h+=`<h3>Taschen</h3><div class="slots">`+taschen().map((t,i)=>`<button class="slot" data-a="tasche" data-i="${i}"><small>${i<2?'Gürteltasche':'Beintasche'}</small><span>${t.trank?TRANK[t.trank].k+' ('+sied().traenke[t.trank]+')':'leer'}</span><small>${t.trank?REGEL[t.regel].replace('…',t.schwelle+' %'):''}</small></button>`).join('')+`</div>`;
 h+=`<button class="gross" data-a="inv">Inventar ${L.inv.length} / ${invMax()}<small>Alle gefundenen Teile ansehen</small></button>`;
 h+=`<div class="zeile"><span>Neue Funde automatisch zerlegen</span></div><div class="chips">${[-1,0,1,2,3].map(v=>`<button data-a="autozer" data-i="${v}" class="${L.autoZer==v?'an':''}">${v<0?'Aus':'bis '+SEL[v]}</button>`).join('')}</div><p class="sub">Set-Teile werden nie automatisch zerlegt.</p>`;
 return h}
function platzHtml(){const L=S.lauf,p=PLAETZE.find(x=>x[0]==UI.platz),t=L.ausr[p[0]],nm=PLATZ_NAME[p[0]]||TYP[p[1]].n;
 let h=`<button class="zurueck" data-a="platzzu">‹ Ausrüstung</button><h2>${nm}</h2>`;
 h+=t?teilHtml(t,true,p[0]):'<p class="sub">Nichts angelegt.</p>';
 const pass=L.inv.filter(x=>x.typ==p[1]).sort((a,b)=>b.sel-a.sel||b.ilvl-a.ilvl);h+=`<h3>Passende Teile im Inventar (${pass.length})</h3>`;
 for(const x of pass){const v=vergleich(x,p[0]);h+=`<div class="vgl ${v>.005?'gruen':v<-.005?'rot':''}">${v>=0?'+':'−'}${Math.abs(v*100).toLocaleString('de-DE',{maximumFractionDigits:1})} % Kampfwert</div>`+teilHtml(x,true,p[0])}if(!pass.length)h+='<p class="sub">Keine. Ausrüstung gibt es von Champions, Bossen und Quests.</p>';return h}
function invHtml(){const L=S.lauf;let h=`<button class="zurueck" data-a="invzu">‹ Ausrüstung</button><h2>Inventar ${L.inv.length} / ${invMax()}</h2>`;
 h+=`<div class="chips">${[0,1,2].map(v=>`<button data-a="allezer" data-i="${v}">Alle bis ${SEL[v]} zerlegen</button>`).join('')}</div>`;
 h+=`<div class="chips">${[['alle','Alle'],['held','Waldläufer'],['begl','Begleiter']].map(([k,n])=>`<button data-a="invf" data-k="${k}" class="${(UI.invF||'alle')==k?'an':''}">${n}</button>`).join('')}</div>`;for(const x of L.inv.filter(x=>!UI.invF||UI.invF=='alle'||(UI.invF=='begl')==istBTeil(x)).sort((a,b)=>b.sel-a.sel||b.ilvl-a.ilvl)){if(istBTeil(x)){h+=`<div class="vgl">Begleiter-Teil</div>`+teilHtml(x,true);continue}const v=vergleich(x);h+=`<div class="vgl ${v>.005?'gruen':v<-.005?'rot':''}">${v>=0?'+':'−'}${Math.abs(v*100).toLocaleString('de-DE',{maximumFractionDigits:1})} % Kampfwert (bester Platz)</div>`+teilHtml(x,true)}if(!L.inv.length)h+='<p class="sub">Leer.</p>';return h}
function itemHtml(){const L=S.lauf,f=findeTeil(UI.item);if(!f){UI.item=null;return ausrHtml()}const t=f.t,an=f.wo!='inv';if(istBTeil(t))return bgItemHtml(f);
 let h=`<button class="zurueck" data-a="itemzu">‹ Zurück</button>`+teilHtml(t,false);
 if(an)h+=`<p class="sub">Angelegt: ${PLATZ_NAME[f.wo]||TYP[t.typ].n}</p>`;
 if(!an){const ziel=UI.itemPlatz||(PLAETZE.find(p=>p[1]==t.typ&&platzFrei(p)&&!L.ausr[p[0]])||PLAETZE.find(p=>p[1]==t.typ&&platzFrei(p))||[])[0];const alt=ziel&&L.ausr[ziel];
  if(alt){h+=`<p class="sub">Zum Vergleich angelegt (${PLATZ_NAME[ziel]||TYP[t.typ].n}):</p>`+teilHtml(alt,false)}
  h+=ziel?`<button class="gross" data-a="anlegen" data-k="${t.id}" data-p="${ziel}">Anlegen${alt?' (tauschen)':''}</button>`:`<p class="sub rot">Kein freier Platz für diesen Typ.</p>`}
 else h+=`<button class="klein" data-a="ablegen" data-p="${f.wo}">Ablegen</button>`;
 h+='<p class="sub">Aufwerten übernimmt bald der Schmied in der Siedlung.</p>';
 if(!an){h+=`<button class="klein" data-a="zer" data-k="${t.id}">${UI.aktion=='zer'+t.id?'Wirklich zerlegen? Nochmal tippen':`Zerlegen (+${zerlegWert(t)} Splitter)`}</button>`;
  h+=`<button class="klein" data-a="verk" data-k="${t.id}">${UI.aktion=='verk'+t.id?'Wirklich verkaufen? Nochmal tippen':`Verkaufen (+${fmt(verkaufWert(t))} Gold)`}</button>`}
 return h}
// ---------- Quests ----------
function questHtml(){const Q=S.lauf.quests;let h=bgQuestHtml();
 if(Q.aktiv){const q=Q.aktiv,rest=(q.ende-Date.now())/1000;h+=`<div class="aktiv"><div class="zeile"><b>${q.name}</b><span class="sub">noch ${fz(rest)}</span></div>${balken(1-rest/q.dauer)}<small>Der Waldläufer ist unterwegs und fehlt an der Mauer.${q.faelle?` <span class="rot">Bastion ${q.faelle}× gefallen: −${Math.min(50,q.faelle*25)} % Beute</span>`:''}</small><button class="klein" data-a="qabbr">${UI.qabbr?'Wirklich abbrechen? Keine Beute – nochmal tippen':'Quest abbrechen'}</button></div>`}
 else h+='<p class="sub">Der Waldläufer ist an der Mauer.</p>';
 const pr=questPrognose();h+=`<p class="sub">Ohne den Waldläufer: Mauer <b class="${pr[1]}">${pr[0]}</b> (auf Stufe ${S.lauf.stufe}).</p>`;
 h+=`<h3>Angebote ${Q.angebote.length} / ${C('questPlaetze')}</h3>`;
 for(const q of Q.angebote){h+=`<div class="eintrag"><div><b>${q.name}</b><small>${fz(q.dauer)} · +${fmt(q.ep)} EP · +${fmt(q.gold)} Gold${q.teile?` · ${q.teile} Ausrüstung`:''}${q.steine?` · ${q.steine} Schmiedestein`:''}${q.wissen?` · Chance auf Wissen`:''}</small></div><button class="${Q.aktiv&&!bgListe().some(k=>!bgUnterwegs(k))?'zu':''}" data-a="qstart" data-k="${q.id}">Start</button></div>`;if(UI.qwahl==q.id)h+=`<p class="sub">Wer geht?</p>`+bgWerHtml(q)}
 if(!Q.angebote.length)h+='<p class="sub">Keine Angebote.</p>';
 h+=`<p class="sub">${Q.naechste?`Nächste Quest in ${fz((Q.naechste-Date.now())/1000)}`:'Alle Plätze belegt – neue Quests kommen erst, wenn ein Platz frei wird.'}</p>`;
 h+=`<p class="sub">Fällt die Bastion während einer Quest, gehen 25 % der Beute verloren (höchstens 50 %). Die EP bleiben.</p>`;return h}


function forschHtml(){const L=S.lauf,La=forschLaeufe(),frei=La.length<forschPlaetze();let h='<h2>Forschung</h2>';S.katOffen=S.katOffen||{};
 h+=`<p class="sub">Forschungsplätze: ${La.length} / ${forschPlaetze()} belegt${forschPlaetze()<4?' · weitere über „Studierzimmer“':''}</p>`;
 for(const a of La){const f=FORSCHUNG.find(x=>x.key==a.key),rest=(a.ende-Date.now())/1000,p=beschlPreis(a);h+=`<div class="aktiv"><div class="zeile"><b>${f.name} ${fl(a.key)+1}</b><span class="sub">noch ${fz(rest)}</span></div>${balken(1-rest/a.dauer)}<button class="klein" data-a="beschl" data-k="${a.key}" ${L.res.gold>=p?'':'disabled'}>${UI.aktion=='bs'+a.key?'Wirklich? Nochmal tippen':`Sofort fertig für ${fmt(p)} Gold`}</button></div>`}
 const kats=[...new Set(FORSCHUNG.map(f=>f.kat))];for(const kat of kats){const fs=FORSCHUNG.filter(f=>f.kat==kat).sort((x,y)=>(fl(x.key)>=x.max)-(fl(y.key)>=y.max)||forschDauer(x)-forschDauer(y));const auf=!!S.katOffen[kat],bereit=fs.filter(f=>fl(f.key)<f.max&&leisten(forschKosten(f))).length;
  h+=`<button class="kat" data-a="kat" data-k="${kat}"><span>${auf?'▾':'▸'} ${kat}</span><small>${bereit?bereit+' leistbar · ':''}${fs.filter(f=>fl(f.key)<f.max).length} offen</small></button>`;if(!auf)continue;
  for(const f of fs){const l=fl(f.key),voll=l>=f.max,c=forschKosten(f);if(!c.wissen)delete c.wissen;
  const rq=forschReqOk(f),lf=forschLaeuft(f.key);h+=`<div class="eintrag ${voll?'grau':''}"><div><b>${f.name} <span class="sub">${l}/${f.max}</span></b><small>${fText(f)}</small>${voll?'<small>Fertig erforscht</small>':`<small>${kostenHtml(c)} · ${fz(forschDauer(f))}${rq?'':` · <span class="rot">ab Höchststufe ${f.req(l)}</span>`}</small>`}</div>${voll?'':`<button class="${frei&&!lf&&rq&&leisten(c)?'':'zu'}" data-a="forschen" data-k="${f.key}">${lf?'läuft':'Start'}</button>`}</div>`}}
 return h}

function lagerHtml(){const L=S.lauf,st=S.ewig.stats;let h='<h2>Lager</h2><div class="werte res">'+['gold','holz','stein','eisen','wissen'].map(k=>`<div>${ICO[k]}<small>${RESN[k]}</small><b>${fmt(L.res[k])}</b></div>`).join('')+'</div>'+`<div class="zeile"><span>Splitter</span><b>${fmt(L.res.splitter)}</b></div><div class="zeile"><span>Schmiedesteine</span><b>${fmt(L.res.steine)}</b></div>`+`<h3>Vorräte der Siedlung</h3>`+NAHRUNG.map(k=>`<div class="zeile"><span>${NAHRUNG_N[k]}</span><b>${fmt(sied().lager[k]||0)}</b></div>`).join('');
 h+=`<h3>Händler</h3><p class="sub">Kauft Baustoffe gegen Gold.</p>`;
 for(const k of['holz','stein','eisen']){const p=preis(k);h+=`<div class="eintrag"><div>${ICO[k]}<b>${RESN[k]}</b><small>${p.toLocaleString('de-DE',{maximumFractionDigits:1})} Gold pro Stück</small></div><button class="${L.res.gold>=Math.ceil(p*10)?'':'zu'}" data-a="kauf" data-k="${k}" data-n="10">+10</button><button class="${L.res.gold>=Math.ceil(p*100)?'':'zu'}" data-a="kauf" data-k="${k}" data-n="100">+100</button></div>`}
 h+=`<h3>Statistik</h3>`;const z=(a,b)=>`<div class="zeile"><span>${a}</span><b>${b}</b></div>`;
 h+=z('Höchste Stufe',L.hoechste)+z('Gegner besiegt',fmt(sumKills()))+z('Champions besiegt',fmt(st.champions))+z('Bosse besiegt',fmt(st.bosse))+z('Niederlagen',fmt(st.niederlagen))+z('Gold erbeutet',fmt(st.gold))+z('Spielzeit',fz(st.spielzeit));
 for(const k in GEGNER)if(st.kills[k])h+=z('· '+GEGNER[k].name,fmt(st.kills[k]));return h}

function mehrHtml(){if(UI.verw)return verwHtml();if(UI.auf)return auftraegeHtml();if(UI.mb)return monsterHtml();if(UI.log)return `<button class="zurueck" data-a="logzu">‹ Mehr</button><h2>Protokoll</h2><div class="log">`+S.log.map(l=>`<div><small>${new Date(l.t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small> ${l.x}</div>`).join('')+'</div>';let h=`<h2>Mehr</h2><button class="gross" data-a="auf">Aufträge und Händler<small>${(S.lauf.auftr?S.lauf.auftr.liste.concat(S.lauf.auftr.w||[]).filter(a=>!a.fertig).length:3)} offen · ${fmt(S.lauf.res.marken||0)} Ehrenmarken</small></button><button class="gross" data-a="mb">Monsterbuch<small>Gegnerarten, Kills und Schadensboni</small></button><button class="gross" data-a="log">Protokoll<small>${S.log.length} Einträge · zuletzt: ${S.log[0]?S.log[0].x.slice(0,40):'–'}</small></button>`;
 h+=`<h3>Spielstand</h3><button class="gross" data-a="export">Spielstand sichern<small>Code kopieren und aufbewahren</small></button><button class="gross" data-a="import">Spielstand laden<small>Gesicherten Code einfügen</small></button>`;
 h+=`<button class="gross" data-a="verw">Verwaltung<small>Alle Spielwerte einstellen</small></button>`;
 h+=`<button class="klein" data-a="reset">${['Neu beginnen','Wirklich alles löschen? Nochmal tippen','Letzte Warnung – nochmal tippen'][UI.reset]}</button>`;
 h+=`<p class="sub hinweis">Die letzte Bastion · Version ${VERSION}</p>`;return h}
function verwHtml(){let h=`<button class="zurueck" data-a="zurueckMehr">‹ Mehr</button><h2>Verwaltung</h2><p class="sub">Änderungen gelten sofort. Leer lassen = Standardwert.</p>`;
 for(const[gr,list]of VERWALTUNG){h+=`<h3>${gr}</h3>`;for(const[k,n,e,stp]of list)h+=`<label class="feld"><span>${n}<small>${e}${e?' · ':''}Standard ${STANDARD[k].toLocaleString('de-DE')}</small></span><input type="number" inputmode="decimal" step="${stp}" data-cfg="${k}" value="${S.cfg[k]??''}" placeholder="${STANDARD[k]}"></label>`}
 h+=`<h3>Werkzeuge</h3><label class="feld"><span>Stufe direkt setzen<small>Aktuell ${S.lauf.stufe}</small></span><input type="number" id="setzStufe" min="1" placeholder="${S.lauf.stufe}"></label><button class="gross" data-a="setzStufe">Stufe übernehmen</button>`;
 h+=`<button class="klein" data-a="cfgReset">Alle Werte auf Standard</button>`;return h}

// ---------- Klicks ----------
function klick(e){const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=+b.dataset.i,sl=+b.dataset.s;let neu=true;if((typeof klickAuftraege=='function'&&klickAuftraege(a,b))||(typeof klickBegl=='function'&&klickBegl(a,b))){blattRender(true);return}
 switch(a){
 case'sek':UI.sek=i;break;
 case'mauerUp':if(!akt_mauer(i))toast('Nicht genug Rohstoffe');break;
 case'turm':UI.turm=[i,sl];UI.abriss=null;break;
 case'bauen':UI.bau=[i,sl];break;
 case'bau':if(akt_bauen(UI.bau[0],UI.bau[1],b.dataset.typ)){UI.turm=UI.bau;UI.bau=null}else toast('Nicht genug Rohstoffe');break;
 case'zurueck':UI.turm=null;UI.bau=null;break;
 case'zw':UI.zw=true;$('inhalt').scrollTop=0;break;
 case'zwzu':UI.zw=false;break;
 case'zwan':S.lauf.ziel.an[b.dataset.k]=b.checked;break;
 case'zwhoch':case'zwrunter':{const L=S.lauf.ziel.liste,j=a=='zwhoch'?i-1:i+1;if(j>=0&&j<L.length){[L[i],L[j]]=[L[j],L[i]]}}break;
 case'turmzw':{const t=S.lauf.tuerme[UI.turm[0]][UI.turm[1]];if(t)t.zw=b.checked}break;
 case'heldzw':S.lauf.held.zw=b.checked;break;
 case'htab':UI.htab=b.dataset.k;UI.tasche=null;UI.platz=null;UI.item=null;UI.inv=false;UI.anwerben=false;UI.werkWahl=null;UI.tasche=null;$('inhalt').scrollTop=0;break;
 case'platz':UI.platz=b.dataset.k;$('inhalt').scrollTop=0;break;
 case'platzzu':UI.platz=null;break;
 case'inv':UI.inv=true;$('inhalt').scrollTop=0;break;
 case'invzu':UI.inv=false;break;
 case'item':UI.item=+b.dataset.k;UI.itemPlatz=b.dataset.p||null;UI.aktion=null;$('inhalt').scrollTop=0;break;
 case'itemzu':UI.item=null;break;
 case'anlegen':if(akt_anlegen(+b.dataset.k,b.dataset.p)){toast('Angelegt');UI.item=null}else toast('Geht nicht');break;
 case'ablegen':if(akt_ablegen(b.dataset.p)){toast('Abgelegt');UI.item=null}else toast('Inventar voll');break;
 case'verb':if(akt_verbessern(+b.dataset.k))toast('Verbessert!');else toast('Nicht genug Material');break;
 case'zer':if(UI.aktion=='zer'+b.dataset.k){const f=findeTeil(+b.dataset.k);const s=f?zerlegWert(f.t):0;if(akt_zerlegen(+b.dataset.k)){toast(`+${s} Splitter`);UI.item=null}UI.aktion=null}else UI.aktion='zer'+b.dataset.k;break;
 case'verk':if(UI.aktion=='verk'+b.dataset.k){const f=findeTeil(+b.dataset.k);const g=f?verkaufWert(f.t):0;if(akt_verkaufen(+b.dataset.k)){toast(`+${fmt(g)} Gold`);UI.item=null}UI.aktion=null}else UI.aktion='verk'+b.dataset.k;break;
 case'autozer':S.lauf.autoZer=i;break;
 case'allezer':{const[n,s]=akt_alleZerlegen(i);toast(`${n} Teile zerlegt, +${s} Splitter`)}break;
 case'qstart':{const id=+b.dataset.k;if(bgListe().some(k=>!bgUnterwegs(k))){UI.qwahl=UI.qwahl==id?null:id}else if(akt_questStart(id))toast('Der Waldläufer bricht auf');else toast('Es läuft schon eine Quest')}break;
 case'qabbr':if(UI.qabbr){akt_questAbbruch();UI.qabbr=0}else UI.qabbr=1;break;
 case'kat':S.katOffen=S.katOffen||{};S.katOffen[b.dataset.k]=!S.katOffen[b.dataset.k];break;
 case'stab':UI.stab=b.dataset.k;UI.anwerben=false;UI.werkWahl=null;break;
 case'anwerben':UI.anwerben=true;$('inhalt').scrollTop=0;break;
 case'anwerbenzu':UI.anwerben=false;break;
 case'werben':if(akt_anwerben(b.dataset.k)){UI.anwerben=false;toast('Willkommen in der Bastion!')}else toast('Nicht genug Gold oder kein Platz');break;
 case'entlassen':if(UI.aktion=='ent'+b.dataset.k){akt_entlassen(+b.dataset.k);UI.aktion=null}else UI.aktion='ent'+b.dataset.k;break;
 case'werkwahl':UI.werkWahl=b.dataset.k;$('inhalt').scrollTop=0;break;
 case'werkzu':UI.werkWahl=null;break;
 case'bestellen':{const r=akt_auftrag(UI.werkWahl,b.dataset.k,b.dataset.t||null,+b.dataset.i||null);if(r)toast(r);else{toast('Auftrag erteilt');UI.werkWahl=null}}break;
 case'awegl':akt_auftragWeg(b.dataset.k,i);toast('Auftrag zurückgezogen, Material erstattet');break;
 case'braue':{const x=sied().bew.find(q=>q.id==+b.dataset.k);if(x)x.trank=b.dataset.t}break;
 case'tasche':UI.tasche=i;$('inhalt').scrollTop=0;break;
 case'taschezu':UI.tasche=null;break;
 case'tset':{const t=taschen()[i];t[b.dataset.k]=b.dataset.t||null}break;
 case'tschw':{const t=taschen()[i];t.schwelle=Math.max(10,Math.min(90,t.schwelle+(+b.dataset.k)))}break;
 case'mb':UI.mb=true;$('inhalt').scrollTop=0;break;
 case'mbzu':UI.mb=false;break;
 case'invf':UI.invF=b.dataset.k;break;
 case'bgitan':if(akt_bgAnlegen(+b.dataset.k,b.dataset.t)){toast('Angelegt');UI.item=null}else toast('Geht nicht');break;
 case'bgitab':{const[,k,p]=b.dataset.k.split(':');if(akt_bgAblegen(k,p))toast('Abgelegt');else toast('Inventar voll')}break;
 case'hspez':if(UI.aktion=='hs'+b.dataset.k){S.lauf.held.spez=b.dataset.k;RT.aw=null;UI.aktion=null;logEintrag(`Der Waldläufer wird ${HSPEZ[b.dataset.k].n}`);toast(`Spezialisierung: ${HSPEZ[b.dataset.k].n}`,1)}else UI.aktion='hs'+b.dataset.k;break;
 case'tspez':{const t=S.lauf.tuerme[UI.turm[0]][UI.turm[1]],k=b.dataset.k,ix=k=='a'?0:1;if(UI.aktion=='ts'+ix){t.spez=k;UI.aktion=null;RT.dirty=true;toast(`Spezialisierung: ${TSPEZ[t.typ][ix][0]}`,1)}else UI.aktion='ts'+ix}break;
 case'log':UI.log=true;$('inhalt').scrollTop=0;break;
 case'logzu':UI.log=false;break;
 case'abriss':if(UI.abriss){akt_abreissen(...UI.turm);UI.turm=null;UI.abriss=null}else UI.abriss=1;break;
 case'attr':{const H=S.lauf.held;if(H.punkte>0){H.attr[b.dataset.k]++;H.punkte--}}break;
 case'autoattr':S.lauf.held.auto=b.checked;if(b.checked)autoVerteilen();break;
 case'forschen':{const k=b.dataset.k,f=FORSCHUNG.find(x=>x.key==k);if(!akt_forschen(k))toast(forschLaeuft(k)?'Läuft schon':forschLaeufe().length>=forschPlaetze()?'Alle Forschungsplätze belegt':!forschReqOk(f)?'Höchststufe noch zu niedrig':'Nicht genug Rohstoffe')}break;
 case'beschl':{const k=b.dataset.k;if(UI.aktion=='bs'+k){if(!akt_beschleunigen(k))toast('Nicht genug Gold');UI.aktion=null}else UI.aktion='bs'+k}break;
 case'kauf':if(!akt_kaufen(b.dataset.k,+b.dataset.n))toast('Nicht genug Gold');break;
 case'export':exportieren();break;
 case'import':importieren();break;
 case'verw':UI.verw=true;$('inhalt').scrollTop=0;break;
 case'zurueckMehr':UI.verw=false;break;
 case'reset':UI.reset++;if(UI.reset>=3){RT.neuladen=true;localStorage.removeItem('bastion_spielstand');location.reload();return}break;
 case'cfgReset':S.cfg={};toast('Alle Werte auf Standard');break;
 case'setzStufe':{const v=parseInt($('setzStufe').value);if(v>=1){RT.gegner=[];RT.boss=null;neueStufe(v);toast('Stufe '+v+' gesetzt')}}break;
 default:neu=false}
 if(a!=='reset')UI.reset=0;if(a!=='qabbr')UI.qabbr=0;speichern();if(neu)blattRender(true);kopfAktualisieren()}
function cfgAenderung(e){const el=e.target;if(!el.dataset||!el.dataset.cfg)return;const v=el.value.trim().replace(',','.');if(v==='')delete S.cfg[el.dataset.cfg];else if(!isNaN(+v))S.cfg[el.dataset.cfg]=+v;speichern();RT.dirty=true}

// ---------- Fenster ----------
function modal(html){$('modal').innerHTML=`<div class="karte-m">${html}</div>`;$('modal').classList.add('an')}
function modalZu(){$('modal').classList.remove('an')}
function exportieren(){speichern();const code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));modal(`<h2>Spielstand sichern</h2><p class="sub">Diesen Code kopieren und sicher aufheben.</p><textarea readonly id="code">${code}</textarea><button class="gross" onclick="navigator.clipboard&&navigator.clipboard.writeText(document.getElementById('code').value).then(()=>toast('Kopiert'));document.getElementById('code').select()">Kopieren</button><button class="klein" onclick="modalZu()">Schließen</button>`)}
function importieren(){modal(`<h2>Spielstand laden</h2><p class="sub">Code einfügen. Der aktuelle Stand wird ersetzt.</p><textarea id="code"></textarea><button class="gross" onclick="ladeCode()">Laden</button><button class="klein" onclick="modalZu()">Abbrechen</button>`)}
function ladeCode(){try{const st=JSON.parse(decodeURIComponent(escape(atob($('code').value.replace(/\s+/g,'')))));if(!st.lauf)throw 0;RT.neuladen=true;localStorage.setItem('bastion_spielstand',JSON.stringify(st));toast('Spielstand geladen');setTimeout(()=>location.reload(),300)}catch(e){toast('Code ungültig')}}
function zeigeRechnen(p){const el=$('rechnen');if(p<0){el.classList.remove('an');return}el.classList.add('an');el.querySelector('i').style.width=(p*100)+'%'}
function zeigeAbwesenheit(n){if(!n||n.dauer<60000)return;const z=(a,b)=>`<div class="zeile"><span>${a}</span><b>${b}</b></div>`;
 let h=`<h2>Während du weg warst</h2><p class="sub">${fz(n.dauer/1000)} nachgerechnet${n.gekappt?' (Höchstgrenze erreicht)':''}</p>`;
 h+=z('Stufe',n.stufe0==n.stufe1?n.stufe1:`${n.stufe0} → ${n.stufe1}`)+z('Gegner besiegt',fmt(n.kills));if(n.bosse)h+=z('Bosse besiegt',n.bosse);if(n.nied)h+=z('Niederlagen',`<span class="rot">${n.nied}</span>`);if(n.hl1>n.hl0)h+=z('Waldläufer',`Stufe ${n.hl0} → ${n.hl1}`);
 for(const k of['gold','holz','stein','eisen','wissen'])if(n[k]>0)h+=z(ICO[k]+' '+RESN[k],'+'+fmt(n[k]));
 if(n.nied)h+=`<p class="sub">Vorrücken ist angehalten. Tippe oben auf „Halten“, um wieder vorzurücken.</p>`;
 modal(h+`<button class="gross" onclick="modalZu()">Weiter</button>`)}
function toast(t,gross){const d=document.createElement('div');d.className='toast'+(gross?' gross':'');d.textContent=t;$('toasts').appendChild(d);setTimeout(()=>d.classList.add('weg'),gross?3200:2000);setTimeout(()=>d.remove(),gross?3800:2600);while($('toasts').children.length>3)$('toasts').firstChild.remove()}

// ---------- Spezialisierungen & Monsterbuch ----------
const HSPEZ={scharf:{n:'Scharfschütze',t:'+10 % Krit, +50 % Krit-Schaden, Kopfschuss 40 % schneller bereit'},falle:{n:'Fallensteller',t:'Fallenfeld vor der Mauer bremst Gegner um 25 %. Alle 15 s eine Falle auf eine Gruppe (3-facher Schaden, 2 s gelähmt). Mehrfachschuss bremst.'},feuer:{n:'Feuerschütze',t:'30 % Chance pro Pfeil auf eine Brandstufe, Brandpfeil-Fläche +50 %, +30 % Brandschaden'}};
const TSPEZ={bogen:[['Salve','3 Ziele je 60 % Schaden'],['Scharfschützen','+50 % Schaden, +20 % Reichweite, −20 % Tempo']],balliste:[['Durchschlag','trifft bis zu 4 Gegner'],['Riesenbolzen','dreifach gegen Große, +30 % Schaden, kein Durchschlag']],
 katapult:[['Streufeuer','Radius +60 %'],['Brandgeschosse','jeder Treffer gibt eine Brandstufe']],kessel:[['Pechfass','Öl bremst Gegner um 30 %'],['Siedeöl','+80 % Schaden, 30 % langsamer']],
 feuer:[['Flächenbrand','Radius +50 %, Brand springt auf einen Nachbarn über'],['Glutkern','höchste Brandstufe +3, zwei Stufen pro Treffer']],banner:[['Kriegsbanner','doppelte Stärkung, nur eigener Abschnitt'],['Wachbanner','Haltbarkeit und Reparatur der Nachbarn +25 %, keine Schadensstärkung']]};
function heldSpezHtml(){const H=S.lauf.held;let h=`<h3>Spezialisierung</h3>`;
 if(H.lvl<C('spezAb'))return h+`<p class="sub">Ab Heldenstufe ${C('spezAb')}.</p>`;
 if(H.spez)return h+`<div class="aktiv"><b>${HSPEZ[H.spez].n}</b><small>${HSPEZ[H.spez].t} · Stärke ${Math.round(spezG()*100)} % (wächst mit jeder Heldenstufe)</small></div>`+umwahlKnopf('held');
 h+=`<p class="sub">Wähle eine Richtung. Sie wird mit jeder Heldenstufe über ${C('spezAb')} um 1 % stärker.</p>`;
 for(const k in HSPEZ)h+=`<div class="eintrag"><div><b>${HSPEZ[k].n}</b><small>${HSPEZ[k].t}</small></div><button data-a="hspez" data-k="${k}">${UI.aktion=='hs'+k?'Sicher?':'Wählen'}</button></div>`;return h}
function turmSpezHtml(t){if(!TSPEZ[t.typ])return'';const ab=C('turmSpezAb');let h=`<h3>Spezialisierung</h3>`;
 if(t.spez){const s=TSPEZ[t.typ][t.spez=='a'?0:1];return h+`<div class="aktiv"><b>${s[0]}</b><small>${s[1]}</small></div>`+umwahlKnopf('turm')}
 if(t.erf<ab)return h+`<p class="sub">Ab Erfahrung ${ab}: ${TSPEZ[t.typ].map(s=>s[0]).join(' oder ')}.</p>`;
 return h+TSPEZ[t.typ].map((s,i)=>`<div class="eintrag"><div><b>${s[0]}</b><small>${s[1]}</small></div><button data-a="tspez" data-k="${i?'b':'a'}">${UI.aktion=='ts'+i?'Sicher?':'Wählen'}</button></div>`).join('')}
const MB_TEXT={ork:'Das Rückgrat der Belagerung. Zahlreich, zäh und mit Schild.',warg:'Schnelle Wölfe, die vor allen anderen an der Mauer sind.',schwarzork:'Gepanzerte Elitekrieger mit langen Spießen. Bringen oft Eisen mit.',troll:'Riesig, langsam und mit einer Keule, die Mauern zerschlägt. Tragen Stein.',
 ramme:'Belagerungswagen mit Eisenkopf. Fährt nur aufs Tor.',katapult:'Bleibt auf Abstand und schleudert Felsen auf die Mauer.',champion:'Anführer mit Banner. Stark, aber mit guter Beute.',boss:'Kriegsherren und Ungeheuer, die alle fünf Stufen kommen.'};
const MB_REIHE=['ork','warg','schwarzork','troll','ramme','katapult','champion','boss'];
function monsterHtml(){const st=S.ewig.stats.kills;let h=`<button class="zurueck" data-a="mbzu">‹ Mehr</button><h2>Monsterbuch</h2><p class="sub">Je Stufe +${nf(C('monsterBonus'))} % Schaden gegen diese Art. Stufen bei 100, 1.000, 5.000, 10.000, 20.000, 30.000 Kills, dann alle 10.000.</p>`;
 for(const k of MB_REIHE){const n=st[k]||0,s=mbStufeVon(n),nx=mbNaechste(n),vor=s?(s<=MB_SCHWELLEN.length?([0,...MB_SCHWELLEN][s-1+1-1]||0):0):0;
  h+=`<div class="teil" style="border-color:rgba(43,25,11,.5)"><div class="kopfzeile"><canvas data-mb="${k}" class="ic gr"></canvas><div class="voll"><div class="zeile"><b>${k=='boss'?'Bosse':GEGNER[k].name}</b><span class="sub">Stufe ${s}</span></div><small>${MB_TEXT[k]}</small><div class="zeile"><span class="sub">${fmt(n)} / ${fmt(nx)} Kills</span><b>+${nf(s*C('monsterBonus'))} %</b></div>${balken(n/nx,'duenn')}</div></div></div>`}
 return h}

function bgItemHtml(f){const t=f.t,an=f.wo!='inv',L=S.lauf;let h=`<button class="zurueck" data-a="itemzu">‹ Zurück</button>`+teilHtml(t,false);const p=BPLATZ.find(x=>x[1]==t.typ)[0];
 if(an){h+=`<p class="sub">Angelegt bei ${BEGL[f.k].n} (${bPlatzName(f.k,f.p)})</p><button class="klein" data-a="bgitab" data-k="${f.wo}">Ablegen</button>`;return h}
 const liste=bgListe();if(!liste.length)h+='<p class="sub">Noch kein Begleiter, der es tragen kann.</p>';
 for(const k of liste){const alt=BG().hat[k].ausr[p];h+=`<div class="eintrag"><div><b>${BEGL[k].n}</b><small>${bPlatzName(k,p)}: ${alt?`<span style="color:${SEL_FARBE[alt.sel]}">${SEL[alt.sel]}${alt.plus?' +'+alt.plus:''}</span> · ${wertText(alt.haupt.k,alt.haupt.v*(1+.1*alt.plus))}`:'leer'}</small></div><button data-a="bgitan" data-k="${t.id}" data-t="${k}">${alt?'Tauschen':'Anlegen'}</button></div>`}
 h+=`<button class="klein" data-a="zer" data-k="${t.id}">${UI.aktion=='zer'+t.id?'Wirklich zerlegen? Nochmal tippen':`Zerlegen (+${zerlegWert(t)} Splitter)`}</button>`;
 h+=`<button class="klein" data-a="verk" data-k="${t.id}">${UI.aktion=='verk'+t.id?'Wirklich verkaufen? Nochmal tippen':`Verkaufen (+${fmt(verkaufWert(t))} Gold)`}</button>`;return h}
