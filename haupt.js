// Die letzte Bastion – Start und Spielschleife
'use strict';
let letzteZeit=performance.now(),letzteFrame=0,letztesSpeichern=0,rechnet=false,letzteKopf=0;
function start(){
 V.cv=$('cv');V.ctx=V.cv.getContext('2d');
 laden();NIGHT=istNacht(Date.now());RT.nacht=NIGHT;
 zackig($('kopf-in'),false,true);zackig($('nav-in'),true,false);zackig($('blatt'),true,false);
 appHoehe();groesse();window.addEventListener('resize',()=>{appHoehe();groesse();kameraZiel()});
 window.addEventListener('orientationchange',()=>setTimeout(()=>{appHoehe();groesse()},300));window.addEventListener('pageshow',()=>{appHoehe();groesse()});
 if(window.ResizeObserver)new ResizeObserver(()=>{if($('feld').clientHeight!==V.ch||$('feld').clientWidth!==V.cw){groesse();kameraZiel()}}).observe($('feld'));
 setInterval(()=>{appHoehe();if($('feld').clientHeight!==V.ch||$('feld').clientWidth!==V.cw){groesse();kameraZiel()}},1000);
 document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>tabOeffnen(b.dataset.t));
 $('zu').onclick=blattZu;$('faehig').addEventListener('click',()=>{UI.htab='werte';tabOeffnen('held')});
 $('schilder').addEventListener('click',e=>{const b=e.target.closest('.schild');if(b){if(b.dataset.t=='held')UI.htab='quests';tabOeffnen(b.dataset.t)}});$('inhalt').addEventListener('click',klick);$('inhalt').addEventListener('change',e=>{if(e.target.dataset.cfg)cfgAenderung(e);else klick(e)});
 $('k-vor').onclick=()=>{S.lauf.auto=!S.lauf.auto;toast(S.lauf.auto?'Vorrücken: Nach jeder Stufe geht es weiter':'Halten: Die Stufe wird wiederholt');speichern();kopfAktualisieren()};
 $('k-zur').onclick=()=>{if(S.lauf.stufe>1){S.lauf.auto=false;RT.gegner=RT.gegner.filter(e=>e.typ!='boss');RT.boss=null;neueStufe(S.lauf.stufe-1);toast('Eine Stufe zurück, Vorrücken angehalten');speichern();kopfAktualisieren()}};
 V.cv.addEventListener('click',tippFeld);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){S.zeit=Date.now();speichern()}else aufholen()});
 window.addEventListener('pagehide',()=>{S.zeit=Date.now();speichern()});
 aufholen();requestAnimationFrame(schleife);
 if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
function appHoehe(){return;const st=navigator.standalone||matchMedia('(display-mode: standalone)').matches;const hoch=window.innerHeight>window.innerWidth;let h=window.innerHeight;if(st&&hoch&&screen.height>h)h=screen.height;const alt=document.documentElement.style.getPropertyValue('--apph');if(alt!==h+'px')document.documentElement.style.setProperty('--apph',h+'px')}
function aufholen(){appHoehe();if(rechnet)return;const weg=Date.now()-(S.zeit||Date.now());S.zeit=Date.now();if(weg<3000){letzteZeit=performance.now();return}
 rechnet=true;nachrechnen(weg,n=>{rechnet=false;S.zeit=Date.now();letzteZeit=performance.now();NIGHT=istNacht(Date.now());RT.dirty=true;speichern();kopfAktualisieren();zeigeAbwesenheit(n)})}
function schleife(ts){requestAnimationFrame(schleife);if(rechnet)return;
 let dt=(ts-letzteZeit)/1000;letzteZeit=ts;if(dt>3){S.zeit=Date.now()-dt*1000;aufholen();return}dt=Math.min(dt,.1);
 const now=Date.now();schritt(dt,now);S.zeit=now;RT.t+=dt;
 // Effekte altern
 for(const p of RT.geschosse){p.t+=dt;if(p.t>=p.d&&!p.fertig){p.fertig=1;RT.fx.push({art:'treffer',a:p.art,x:p.x1,y:p.y1,t:.35})}}RT.geschosse=RT.geschosse.filter(p=>p.t<p.d);
 for(const f of RT.fx)f.t-=dt;RT.fx=RT.fx.filter(f=>f.t>0);for(const d of RT.tote)d.t-=dt;RT.tote=RT.tote.filter(d=>d.t>0);
 if(RT.nacht!==NIGHT){NIGHT=RT.nacht;RT.dirty=true;toast(NIGHT?'Die Nacht bricht an – es wird ruhiger':'Der Tag beginnt – die Belagerung zieht an',1)}
 if(ts-letzteFrame>=1000/C('bildrate')-4){letzteFrame=ts;zeichnen(RT.t)}
 if(ts-(RT.fkZeit||0)>100){RT.fkZeit=ts;faehigAnzeige()}
 if(ts-letzteKopf>250){letzteKopf=ts;kopfAktualisieren();if(ts-UI.letzt>700){UI.letzt=ts;blattRender(false)}}
 if(ts-letztesSpeichern>5000){letztesSpeichern=ts;speichern()}}
function tippFeld(ev){const r=V.cv.getBoundingClientRect(),x=(ev.clientX-r.left)/V.s,y=(ev.clientY-r.top)/V.s+V.cam;
 {let best=null,bd=1e9;for(const e of RT.gegner){if(e.tot)continue;const hh=hoehe(e),w=Math.max(14,(e.typ=='boss'?60*BOSSE[e.bnr].k:GEGNER[e.typ].breit)*tiefenK(e.y)*.55);const cy=e.y-hh/2;const dx=x-e.x,dy=y-cy;
  if(Math.abs(dx)<=w+10&&Math.abs(dy)<=hh/2+12){const d=dx*dx+dy*dy;if(d<bd){bd=d;best=e}}}
  if(best){RT.fokus=RT.fokus===best?null:best;toast(RT.fokus?`Fokus: ${best.typ=='boss'?best.name:GEGNER[best.typ].name}`:'Fokus aufgehoben');return}}
 for(const k of BG().einsatz){if(!k||!bgAktiv(k)||k=='falke')continue;const P=BEGL[k];if(Math.abs(x-P.x)<14&&y>P.y-50&&y<P.y+6){tabOeffnen('held');UI.htab='begl';UI.bg=k;blattRender(true);return}}
 if(Math.abs(x-HELD_X)<20&&y>HELD_Y-75&&y<HELD_Y+6){tabOeffnen('held');return}
 if(y>548&&y<700){let si=SEK.findIndex(s=>x>=s.x&&x<s.x+s.w);if(si<0)si=x<195?0:4;
  // Turm angetippt?
  let sl=-1;SEK[si].slots.forEach((sx,j)=>{if(Math.abs(sx-x)<11&&y<SEK[si].dy+4&&y>SEK[si].dy-50)sl=j});
  tabOeffnen('mauer',si);if(sl>=0){const t=S.lauf.tuerme[si][sl];if(t)UI.turm=[si,sl];else if(sl<slotsFrei(si))UI.bau=[si,sl];blattRender(true)}}}
window.addEventListener('load',start);

const FK_ICO={multi:'<svg viewBox="-12 -12 24 24" fill="none" stroke="#2b190b" stroke-width="1.8"><path d="M-9 6L7-8M-9 0L4-11M-6 9L9-4"/><path d="M7-8L3-8M7-8L7-4M4-11L0-11M4-11L4-7M9-4L5-4M9-4L9 0"/></svg>',
 brand:'<svg viewBox="-12 -12 24 24"><path d="M0 10C-6 10-8 5-6 1-5-2-2-3-2-7 1-5 1-2 2 0 3-2 3-4 3-5 7-1 7 3 6 6 5 9 3 10 0 10Z" fill="#e2661a" stroke="#2b190b" stroke-width="1.5"/><path d="M0 8C-2 8-3 6-2 4L0 1 2 4C3 6 2 8 0 8Z" fill="#ffd56a"/></svg>',
 kopf:'<svg viewBox="-12 -12 24 24" fill="none" stroke="#2b190b" stroke-width="1.8"><circle r="8"/><circle r="3.5"/><path d="M0-11V-6M0 6V11M-11 0H-6M6 0H11"/></svg>'};
function faehigAnzeige(){const el=$('faehig'),H=S.lauf.held,weg=heldWeg();const ks=['multi','brand','kopf'].filter(k=>H.lvl>=SKILLS[k].ab);
 if(el.dataset.k!==ks.join()){el.dataset.k=ks.join();el.innerHTML=ks.map(k=>`<button class="fk" data-k="${k}" title="${SKILLS[k].name}">${FK_ICO[k]}<span class="uhr"></span><b></b></button>`).join('')}
 el.style.top=(RT.boss&&!RT.boss.tot?54:8)+'px';
 for(const b of el.children){const k=b.dataset.k,voll=SKILLS[k].cd*(k=='brand'?AW().brandCd:1),rest=Math.max(0,RT.skillCd[k]||0),p=Math.min(1,rest/voll);
  b.classList.toggle('aus',weg);b.querySelector('.uhr').style.background=rest>0?`conic-gradient(rgba(20,10,4,.72) ${p*360}deg, transparent 0)`:'none';
  b.querySelector('b').textContent=rest>0?Math.ceil(rest):'';const bereit=rest<=0&&!weg;if(bereit&&!b._bereit){b.classList.remove('bereit');void b.offsetWidth;b.classList.add('bereit')}b._bereit=bereit}}
