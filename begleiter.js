// Die letzte Bastion – Begleiter (1.4)
'use strict';

// ---------- Standardwerte (auch in der Verwaltung änderbar) ----------
Object.assign(STANDARD,{
 bq_falke:15,bq_wolf:25,bq_zwerg:35,bq_elbin:45,bq_zauberer:55, // Begleiter-Quest ab Stufe
 beglQuestDauer:3,  // Stunden
 beglBeute0:50,beglBeuteMax:80,beglBeuteJe:.6, // Beuteanteil allein: Start, Höchstwert, je Begleiterstufe
 beglStufe:5,       // % Schaden je Begleiterstufe
 beglFremdEP:30,    // % der übrigen Kampf-EP, die eingesetzte Begleiter mitbekommen
 beglEPKurve:1,     // Faktor EP-Bedarf
 beglFund:25,       // % Chance auf Begleiter-Ausrüstung je Quest (Waldläufer)
 beglFundAllein:40, // % Chance je Quest, die ein Begleiter allein geht
 bg_falke_dmg:3,bg_falke_cd:4,bg_wolf_dmg:6,bg_wolf_cd:1.4,bg_zwerg_dmg:8,bg_zwerg_cd:2.5,bg_elbin_dmg:6,bg_elbin_cd:1.1,bg_zauberer_dmg:7,bg_zauberer_cd:6
});
VERWALTUNG.push(['Begleiter',[['bq_falke','Falke: Quest ab','Stufe',1],['bq_wolf','Wolf: Quest ab','Stufe',1],['bq_zwerg','Zwergenkrieger: Quest ab','Stufe',1],['bq_elbin','Elbenbogenschützin: Quest ab','Stufe',1],['bq_zauberer','Zauberer: Quest ab','Stufe',1],
 ['beglQuestDauer','Dauer der Begleiter-Quest','Stunden',.5],['beglBeute0','Beute allein, Start','%',1],['beglBeuteMax','Beute allein, höchstens','%',1],['beglBeuteJe','Beute allein je Begleiterstufe','%',.1],
 ['beglStufe','Schaden je Begleiterstufe','%',.5],['beglFremdEP','Anteil an fremden Kampf-EP','%',1],['beglEPKurve','EP-Bedarf','Faktor',.1],['beglFund','Begleiter-Ausrüstung je Quest','%',1],['beglFundAllein','… je Quest allein','%',1],
 ['bg_falke_dmg','Falke Schaden','',.5],['bg_falke_cd','Falke Markieren alle','s',.5],['bg_wolf_dmg','Wolf Schaden','',.5],['bg_wolf_cd','Wolf Angriff alle','s',.1],['bg_zwerg_dmg','Zwerg Schaden','',.5],['bg_zwerg_cd','Zwerg Axthieb alle','s',.1],
 ['bg_elbin_dmg','Elbin Schaden','',.5],['bg_elbin_cd','Elbin Schuss alle','s',.1],['bg_zauberer_dmg','Zauberer Schaden','',.5],['bg_zauberer_cd','Zauberer Lichtstoß alle','s',.5]]]);

// ---------- Begleiter ----------
const BEGL={
 falke:{n:'Falke',x:195,y:470,quest:'Der Falke vom Nebelhorn',text:'Kreist über dem Feld, markiert starke Gegner und findet Beute.',waffe:'Krallen',ruest:'Halsband',
  a:{n:'Markieren',t:l=>`markiert den stärksten Gegner: +${nf(15+.5*(l-1))} % Schaden auf ihn`},b:{n:'Beuteauge',t:l=>`+${nf(5+.3*(l-1))} % Gold, öfter Funde bei Champions`}},
 wolf:{n:'Wolf',x:244,y:604,quest:'Das Rudel im Grauwald',text:'Läuft auf dem Mauergang und springt Gegner an, die an der Mauer stehen.',waffe:'Krallen',ruest:'Halsband',
  a:{n:'Anspringen',t:l=>`${nf(100+3*(l-1))} % Schaden auf Gegner an der Mauer`},b:{n:'Reißen',t:l=>`alle 6 s: Gegner blutet ${nf(50+5*(l-1))} % Schaden pro Sekunde, 4 s`}},
 zwerg:{n:'Zwergenkrieger',kurz:'Zwerg',x:152,y:586,quest:'Der letzte Wächter von Khazad-Bor',text:'Steht vor dem Tor und hält Rammen und Trolle auf.',waffe:'Axt',ruest:'Rüstung',
  a:{n:'Axthieb',t:l=>`${nf(120+4*(l-1))} % Schaden an alle Gegner am Tor`},b:{n:'Torwacht',t:l=>`alle 10 s: Rammen und Trolle am Tor ${nf(2+.05*(l-1))} s gelähmt`}},
 elbin:{n:'Elbenbogenschützin',kurz:'Elbin',x:73,y:592,quest:'Die Wanderin aus dem Goldwald',text:'Schießt vom linken Eckturm mit großer Reichweite.',waffe:'Bogen',ruest:'Rüstung',
  a:{n:'Pfeilschuss',t:l=>`${nf(100+3*(l-1))} % Schaden, Reichweite 360`},b:{n:'Salve',t:l=>`alle 10 s: ${3+Math.floor((l-1)/4)} Ziele je 80 % Schaden`}},
 zauberer:{n:'Zauberer',x:318,y:592,quest:'Der graue Wanderer',text:'Steht auf dem rechten Eckturm. Sein Lichtstoß trifft Bosse doppelt.',waffe:'Stab',ruest:'Robe',
  a:{n:'Lichtstoß',t:l=>`${nf(500+15*(l-1))} % Schaden auf ein Ziel, doppelt gegen Bosse`},b:{n:'Blendung',t:l=>`alle 12 s: Gegner in einer Gruppe ${nf(40+.5*(l-1))} % langsamer, 3 s`}}};
const BEGL_REIHE=['falke','wolf','zwerg','elbin','zauberer'];
const BPLATZ=[['waffe','bgwaffe'],['ruest','bgruest'],['talisman','bgtalisman']];

// Begleiter-Ausrüstung
Object.assign(TYP,{bgwaffe:{n:'Begleiter-Waffe',g:'b',h:'bgDmg'},bgruest:{n:'Begleiter-Rüstung',g:'b',h:'bgTempo'},bgtalisman:{n:'Talisman',g:'b',h:'bgKrit'}});
Object.assign(WERT,{bgDmg:['Begleiter-Schaden','%',4,.6],bgTempo:['Begleiter-Tempo','%',2,.12],bgKrit:['Begleiter-Krit','%',1,.04],bgEp:['Begleiter-EP','%',3,.2],bgBeute:['Beute allein','%',1,.05]});
function istBTeil(t){return!!(t&&TYP[t.typ]&&TYP[t.typ].g=='b')}
function neuesBTeil(ilvl,opt={}){const L=S.lauf,typ=opt.typ||BPLATZ[Math.random()*3|0][1];let sel=Math.min(6,Math.max(opt.min||0,wurfSel(opt.bonus||0)));if(sel>=6&&ilvl<C('uraltAb'))sel=5;if(sel>=5&&ilvl<C('mythAb'))sel=4;
 const m=SEL_MUL[sel],rnd=()=>.8+Math.random()*.4,hk=TYP[typ].h,w=WERT[hk];const haupt={k:hk,v:(w[2]+w[3]*ilvl)*1.5*m*rnd()};
 const pool=['bgDmg','bgTempo','bgKrit','bgEp','bgBeute'].filter(k=>k!=hk),zus=[];for(let i=0;i<[0,1,1,2,2,2,2][sel];i++){const k=pool.splice(Math.random()*pool.length|0,1)[0],v=WERT[k];zus.push({k,v:(v[2]+v[3]*ilvl)*m*rnd()})}
 L.itemId=(L.itemId||0)+1;return{id:L.itemId,typ,sel,ilvl,haupt,zus,set:null,plus:0}}
function bPlatzName(k,p){return p=='waffe'?BEGL[k].waffe:p=='ruest'?BEGL[k].ruest:'Talisman'}

// ---------- Zustand ----------
function BG(){const L=S.lauf;if(!L.begl)L.begl={hat:{},einsatz:[null,null,null]};if(!L.quests.bq)L.quests.bq={};return L.begl}
function bgDa(k){return!!BG().hat[k]}
function bgUnterwegs(k){return!!S.lauf.quests.bq&&!!S.lauf.quests.bq[k]}
function bgImEinsatz(k){return BG().einsatz.includes(k)}
function bgAktiv(k){return bgDa(k)&&bgImEinsatz(k)&&!bgUnterwegs(k)}
function bgListe(){return BEGL_REIHE.filter(bgDa)}
function bgNeu(k){return{lvl:1,ep:0,a:{l:1,xp:0},b:{l:1,xp:0},ausr:{}}}
function bgEPBedarf(l){return heldEPBedarf(l)*C('beglEPKurve')}
function bgAW(k){const w={bgDmg:0,bgTempo:0,bgKrit:0,bgEp:0,bgBeute:0},A=BG().hat[k].ausr;for(const p in A){const t=A[p];if(!t)continue;const f=1+.1*t.plus;w[t.haupt.k]+=t.haupt.v*f;for(const z of t.zus)w[z.k]+=z.v*f}return w}
function bgDmg(k){const b=BG().hat[k],w=bgAW(k);return C('bg_'+k+'_dmg')*Math.pow(1+C('beglStufe')/100,b.lvl-1)*(1+w.bgDmg/100)*(1+.02*(b.a.l-1))*(1+trankBuff('dmg')*.5)}
function bgTempo(k){return 1+Math.min(50,bgAW(k).bgTempo)/100}
function bgKrit(k){return Math.min(.4,.05+bgAW(k).bgKrit/100)}
function bgBeute(k){const b=BG().hat[k];return Math.min(C('beglBeuteMax'),C('beglBeute0')+C('beglBeuteJe')*(b.lvl-1))/100+Math.min(.2,bgAW(k).bgBeute/100)}
function bgEP(k,x){const b=BG().hat[k];if(!b)return;b.ep+=x*(1+bgAW(k).bgEp/100)*(1+.03*fl('drill'));while(b.ep>=bgEPBedarf(b.lvl)){b.ep-=bgEPBedarf(b.lvl);b.lvl++;if(RT.live)toast(`${BEGL[k].n} erreicht Stufe ${b.lvl}`)}}
function bgSkill(k,s,x){const o=BG().hat[k][s];o.xp+=x;while(o.xp>=skillBedarf(o.l)){o.xp-=skillBedarf(o.l);o.l++}}
// Von schaden() aufgerufen: fremde EP für eingesetzte Begleiter
function bgFremdEP(x,ausser){for(const k of BG().einsatz)if(k&&k!==ausser&&bgAktiv(k))bgEP(k,x*C('beglFremdEP')/100)}
function bgMarkMul(e){return e.mark>0?1+e.markF:1}
function bgGoldMul(){return bgAktiv('falke')?1+(5+.3*(BG().hat.falke.b.l-1))/100:1}

// ---------- Kampf ----------
function bgSchritt(dt){const E=BG().einsatz;RT.bcd=RT.bcd||{};
 for(const e of RT.gegner){if(e.tot)continue;if(e.mark>0)e.mark-=dt;if(e.blut>0){e.blut-=dt;schaden(e,e.blutDps*dt,e.blutQ)}}
 for(const k of E){if(!k||!bgAktiv(k))continue;const b=BG().hat[k],P=BEGL[k],q={b:k},tp=bgTempo(k),d=bgDmg(k);
  const cd=(s,v)=>{RT.bcd[k+s]=(RT.bcd[k+s]??Math.random()*v)-dt*tp;return RT.bcd[k+s]<=0};const setz=(s,v)=>RT.bcd[k+s]=v;
  const treff=(e,mul)=>{let x=d*mul;if(Math.random()<bgKrit(k))x*=2;schaden(e,x,q)};
  if(k=='falke'){if(cd('a',C('bg_falke_cd'))){const z=RT.gegner.filter(e=>!e.tot&&e.y>300).sort((a,c)=>c.hp-a.hp)[0];if(z){z.mark=6;z.markF=(15+.5*(b.a.l-1))/100;treff(z,1);bgSkill(k,'a',1);if(RT.live)RT.fx.push({art:'falke',x:z.x,y:z.y-hoehe(z),t:.6});setz('a',C('bg_falke_cd'))}else setz('a',.5)}}
  if(k=='wolf'){if(cd('a',C('bg_wolf_cd'))){const z=nahsteZiele(P.x,P.y,170,1,e=>e.an||e.y>540)[0];if(z){treff(z,1+.03*(b.a.l-1));bgSkill(k,'a',1);RT.wolfSprung={x:z.x,y:z.y,t:.35};setz('a',C('bg_wolf_cd'))}else setz('a',.3)}
   if(cd('b',6)){const z=nahsteZiele(P.x,P.y,170,1,e=>(e.an||e.y>540)&&!(e.blut>0))[0];if(z){z.blut=4;z.blutDps=d*(.5+.05*(b.b.l-1));z.blutQ=q;bgSkill(k,'b',1);setz('b',6)}else setz('b',.5)}}
  if(k=='zwerg'){const amTor=()=>RT.gegner.filter(e=>!e.tot&&(e.an||e.y>545)&&e.si>=1&&e.si<=3&&Math.abs(e.x-195)<110);
   if(cd('a',C('bg_zwerg_cd'))){const z=amTor();if(z.length){for(const e of z)treff(e,1.2+.04*(b.a.l-1));bgSkill(k,'a',z.length);RT.zwergHieb=.3;setz('a',C('bg_zwerg_cd'))}else setz('a',.3)}
   if(cd('b',10)){const z=amTor().filter(e=>GEGNER[e.typ]&&GEGNER[e.typ].gross&&e.typ!='boss');if(z.length){for(const e of z)e.stun=Math.max(e.stun||0,2+.05*(b.b.l-1));bgSkill(k,'b',z.length);setz('b',10)}else setz('b',.5)}}
  if(k=='elbin'){let n=0;while(cd('a',C('bg_elbin_cd'))&&n<4){n++;const z=zielWahl(P.x,P.y-40,360,true);if(!z){setz('a',.25);break}const m=1+.03*(b.a.l-1);wirk(schuss('pfeil',P.x+6,P.y-40,z),()=>treff(z,m));bgSkill(k,'a',1);RT.bcd[k+'a']+=C('bg_elbin_cd');RT.elbinRec=.25}
   if(cd('b',10)){const z=nahsteZiele(P.x,P.y-40,360,3+Math.floor((b.b.l-1)/4));if(z.length){for(const e of z)wirk(schuss('pfeil',P.x+6,P.y-40,e),()=>treff(e,.8));bgSkill(k,'b',z.length);setz('b',10)}else setz('b',.5)}}
  if(k=='zauberer'){if(cd('a',C('bg_zauberer_cd'))){const rw=400,z=RT.boss&&!RT.boss.tot?RT.boss:RT.gegner.filter(e=>!e.tot&&(e.x-P.x)**2+(e.y-P.y)**2<rw*rw).sort((a,c)=>c.hp-a.hp)[0];
    if(z){const m=(5+.15*(b.a.l-1))*(z.typ=='boss'?2:1);wirk(schuss('licht',P.x-4,P.y-52,z),()=>treff(z,m));bgSkill(k,'a',1);RT.zauberGlanz=.5;setz('a',C('bg_zauberer_cd'))}else setz('a',.5)}
   if(cd('b',12)){const z=nahsteZiele(P.x,P.y,380,1)[0];if(z){const ts=inRadius(z.x,z.y,60);for(const e of ts){e.langsam=3;e.langsamF=Math.min(.7,.4+.005*(b.b.l-1))}bgSkill(k,'b',ts.length);if(RT.live)RT.fx.push({art:'blend',x:z.x,y:z.y,t:.6});setz('b',12)}else setz('b',.5)}}}
 if(RT.wolfSprung){RT.wolfSprung.t-=dt;if(RT.wolfSprung.t<=0)RT.wolfSprung=null}for(const v of['zwergHieb','elbinRec','zauberGlanz'])if(RT[v]>0)RT[v]-=dt}

// ---------- Quests ----------
function bgQuestNaechste(){return BEGL_REIHE.find(k=>!bgDa(k)&&S.lauf.hoechste>=C('bq_'+k))}
function akt_bgQuest(k){const Q=S.lauf.quests;if(Q.aktiv||bgDa(k))return false;const now=Date.now(),d=C('beglQuestDauer')*3600,H=S.lauf.held;
 Q.aktiv={id:-1,name:BEGL[k].quest,dauer:d,start:now,ende:now+d*1000,faelle:0,sonder:k,ep:Math.ceil(heldEPBedarf(H.lvl)*1.5),gold:Math.ceil(30*goldMul(S.lauf.hoechste)*Math.pow(d/60,.8)),teile:0,bonus:0,steine:1,wissen:0};return true}
function bgBeitritt(k){const G=BG();G.hat[k]=bgNeu(k);const i=G.einsatz.indexOf(null);if(i>=0)G.einsatz[i]=k;const t=`${BEGL[k].n} schließt sich der Bastion an!${i>=0?' Er kämpft ab sofort an der Mauer.':''}`;logEintrag(t,RT.simZeit);if(RT.live)toast(t,1)}
function akt_bgQuestStart(id,k){const Q=S.lauf.quests;BG();if(!bgDa(k)||bgUnterwegs(k))return false;const q=Q.angebote.find(x=>x.id==id);if(!q)return false;Q.angebote=Q.angebote.filter(x=>x.id!=id);const now=Date.now();
 Q.bq[k]={...q,start:now,ende:now+q.dauer*1000,faelle:0,anteil:bgBeute(k)};if(Q.angebote.length<C('questPlaetze')&&!Q.naechste)Q.naechste=now+C('questTakt')*60000;return true}
function akt_bgQuestAbbruch(k){const Q=S.lauf.quests;if(!Q.bq||!Q.bq[k])return;logEintrag(`${BEGL[k].n}: Quest abgebrochen`);delete Q.bq[k]}
function bgQuestSchritt(now){const Q=S.lauf.quests;if(!Q.bq)return;for(const k in Q.bq){const q=Q.bq[k];if(now>=q.ende)bgQuestAbschluss(k,now)}}
function bgQuestAbschluss(k,now){const L=S.lauf,Q=L.quests,q=Q.bq[k];delete Q.bq[k];const b=BG().hat[k];if(!b)return;const f=q.anteil*(1-Math.min(.5,.25*q.faelle));
 const ep=bgEPBedarf(b.lvl)*Math.min(3,q.dauer/3600*.5+.15)*f;bgEP(k,ep);const gold=Math.ceil(q.gold*f);L.res.gold+=gold;S.ewig.stats.gold+=gold;zaehle('gold',gold);const teile=[];
 for(let i=0;i<q.teile;i++)if(Math.random()<f)teile.push(beute(neuesTeil(L.hoechste,{bonus:q.bonus}),BEGL[k].n));
 if(Math.random()<C('beglFundAllein')/100)teile.push(beute(neuesBTeil(L.hoechste,{bonus:q.bonus}),BEGL[k].n));
 let st=0;for(let i=0;i<q.steine;i++)if(Math.random()<f)st++;L.res.steine+=st;
 const txt=`${BEGL[k].n} zurück von „${q.name}“: +${fmt(gold)} Gold${st?`, +${st} Schmiedestein`:''}${teile.length?', '+teile.length+' Teile':''} (${Math.round(f*100)} % Beute)`;zaehle('quest');logEintrag(txt,now);if(RT.live)toast(txt,1)}
// Waldläufer-Quests: Chance auf Begleiter-Ausrüstung
function bgQuestFund(q){if(!bgListe().length||q.sonder)return null;if(Math.random()<C('beglFund')/100*Math.min(2,q.dauer/3600+.3))return beute(neuesBTeil(S.lauf.hoechste,{bonus:q.bonus||0}),'Quest');return null}

// ---------- Ausrüstung ----------
function bgFinde(id){for(const k in BG().hat){const A=BG().hat[k].ausr;for(const p in A)if(A[p]&&A[p].id==id)return{t:A[p],wo:'bg:'+k+':'+p,k,p}}return null}
function bgAusrAlle(){const r=[];for(const k in BG().hat){const A=BG().hat[k].ausr;for(const p in A)if(A[p])r.push(A[p])}return r}
function akt_bgAnlegen(id,k){const L=S.lauf,b=BG().hat[k];if(!b)return false;const t=L.inv.find(x=>x.id==id);if(!istBTeil(t))return false;const p=BPLATZ.find(x=>x[1]==t.typ)[0];
 L.inv=L.inv.filter(x=>x.id!=id);if(b.ausr[p])L.inv.push(b.ausr[p]);b.ausr[p]=t;return true}
function akt_bgAblegen(k,p){const L=S.lauf,b=BG().hat[k];if(!b||!b.ausr[p]||L.inv.length>=invMax())return false;L.inv.push(b.ausr[p]);delete b.ausr[p];return true}
function akt_bgEinsatz(i,k){const E=BG().einsatz;if(k&&!bgDa(k))return false;const alt=E.indexOf(k);if(k&&alt>=0)E[alt]=E[i];E[i]=k||null;return true}

// ---------- Zeichnungen ----------
function falkeFig(t){const f=Math.sin(t*9);g.save();
 P([[-2,-2],[2,-2],[4,6],[0,9],[-4,6]],'#5a4330',1);
 P([[-2,-1],[-8,-5-f*5],[-17,-3-f*8],[-24,1-f*9],[-14,3],[-6,3]],'#6b513a',1);P([[2,-1],[8,-5-f*5],[17,-3-f*8],[24,1-f*9],[14,3],[6,3]],'#6b513a',1);
 for(const s of[-1,1])for(let i=1;i<4;i++)L(s*(4+i*4),-1-f*i*1.5,s*(6+i*5),3-f*i*2,'rgba(30,20,10,.5)',.7);
 E(0,-4,3,3,'#7d6346',1);P([[0,-7],[1.6,-5],[0,-4]],'#c9a54a',.5);g.restore()}
function zwergFig(rec=0){shadow(11,3.5);P([[-7,-14],[-1,-14],[-2,0],[-8,0]],'#3a2a1c',1);P([[1,-14],[7,-14],[8,0],[2,0]],'#3a2a1c',1);
 P([[-10,-31],[10,-31],[12,-12],[-12,-12]],'#6a5a4a',1.2);P([[0,-31],[10,-31],[12,-12],[0,-12]],DK,0);B(-11,-17,22,4,'#4a3220',.9);E(0,-15,2.2,2,'#c9a54a',.6);
 E(0,-36,6.5,6,'#c99a72',1);P([[-7,-37],[-6.5,-44],[0,-47],[6.5,-44],[7,-37]],'#8a8680',1.1);L(-7,-38,7,-38,INK,1);L(0,-47,0,-38,INK,.7);
 P([[-6,-35],[6,-35],[5,-24],[0,-18],[-5,-24]],'#a24e22',1);L(-2,-32,-1,-22,'rgba(60,20,8,.5)',.7);L(2,-32,1,-22,'rgba(60,20,8,.5)',.7);E(-2.3,-38.5,.8,.8,INK,0);E(2.3,-38.5,.8,.8,INK,0);
 const a=rec>0?-.9:0;g.save();g.translate(11,-24);g.rotate(a);L(0,8,0,-20,INK,3);L(0,8,0,-20,'#7a5734',1.6);P([[0,-20],[9,-24],[11,-15],[0,-12]],'#9a948a',1.1);P([[0,-20],[-6,-22],[-7,-15],[0,-13]],'#9a948a',1.1);g.restore()}
function elbinFig(rec=0){shadow(7,2.2);P([[-3.5,-16],[-.5,-16],[-1,0],[-4,0]],'#4a4a38',.8);P([[.5,-16],[3.5,-16],[4,0],[1,0]],'#4a4a38',.8);
 P([[-6,-34],[6,-34],[5,-20],[8,-6],[-8,-6],[-5,-20]],'#7d8a6a',1);P([[1,-34],[6,-34],[5,-20],[8,-6],[1,-6]],DK,0);L(-5,-20,5,-20,'#c9a54a',1);
 P([[-4,-36],[-5,-26],[-2,-24],[0,-36]],'#e0c070',.6);E(0,-38,3.6,4,'#e8cfa8',.9);P([[-4,-38],[-2,-43],[2,-43],[4,-39],[3,-36],[-4.5,-30]],'#e8c86a',.8);L(3.6,-39,6,-41,INK,.7);
 P([[4,-31],[11,-35],[12,-32.5],[5,-27]],'#7d8a6a',.8);g.beginPath();g.moveTo(7,-56);g.quadraticCurveTo(21,-38,15,-14);g.strokeStyle=INK;g.lineWidth=2.2;g.stroke();g.strokeStyle='#d9c27a';g.lineWidth=1.1;g.stroke();
 const sx=6+rec*3;g.beginPath();g.moveTo(7,-56);g.lineTo(sx,-34);g.lineTo(15,-14);g.strokeStyle='#efe6c8';g.lineWidth=.5;g.stroke();if(rec<.5)L(sx,-34,19,-38,'#efe6c8',.9)}
function zaubererFig(gl=0){shadow(9,3);P([[-9,-36],[9,-36],[12,0],[-12,0]],'#7f7c78',1.2);P([[0,-36],[9,-36],[12,0],[0,0]],DK,0);B(-9,-22,18,3,'#4a3a2a',.8);
 E(0,-40,4.2,4.5,'#d9bf9c',.9);P([[-5,-40],[5,-40],[3,-30],[0,-25],[-3,-30]],'#e8e4dc',.9);P([[-9,-42],[9,-42],[3,-46],[1,-62],[-3,-46]],'#6f6c68',1.1);L(-9,-42,9,-42,INK,1.2);
 L(13,2,13,-58,INK,2.6);L(13,2,13,-58,'#8a6a46',1.3);E(13,-60,3.2,3.2,gl>0?'#fffbe0':'#d8dce8',1);if(gl>0||NIGHT)gl0(13,-60,gl>0?70:30,gl>0?1:.4)}
function wolfFig(){at(0,0,.62,()=>warg(true))}
const BG_FIG={falke:t=>falkeFig(t),wolf:()=>wolfFig(),zwerg:r=>zwergFig(r),elbin:r=>elbinFig(r),zauberer:r=>zaubererFig(r)};
function bgZeichnen(t){for(const k of BG().einsatz){if(!k||!bgAktiv(k))continue;const P=BEGL[k];
  if(k=='falke'){const x=P.x+Math.cos(t*.6)*120,y=P.y+Math.sin(t*1.2)*35;at(x,y,1,()=>falkeFig(t))}
  else if(k=='wolf'){let x=P.x+Math.sin(t*.7)*10,y=P.y;const s=RT.wolfSprung;if(s){const u=1-s.t/.35;x+=(s.x-x)*Math.sin(u*Math.PI)*.35;y+=(s.y-y)*Math.sin(u*Math.PI)*.35}at(x,y,1,()=>wolfFig(),Math.cos(t*.7)<0)}
  else if(k=='zwerg')at(P.x,P.y,.85,()=>zwergFig(RT.zwergHieb||0));
  else if(k=='elbin')at(P.x,P.y,.85,()=>elbinFig(RT.elbinRec>0?1:0));
  else if(k=='zauberer')at(P.x,P.y,.85,()=>zaubererFig(RT.zauberGlanz||0),true)}
 for(const f of RT.fx){if(f.art=='falke'){const a=f.t/.6;g.strokeStyle=`rgba(210,170,60,${a})`;g.lineWidth=2;g.beginPath();g.arc(f.x,f.y-6,7+(1-a)*8,0,7);g.stroke()}
  if(f.art=='blend'){const a=f.t/.6;g.fillStyle=`rgba(255,250,220,${.45*a})`;g.beginPath();g.arc(f.x,f.y-20,30+(1-a)*30,0,7);g.fill()}}
 for(const e of RT.gegner)if(!e.tot&&e.mark>0){const h=hoehe(e);P([[e.x-4,e.y-h-24],[e.x+4,e.y-h-24],[e.x,e.y-h-17]],'#c9a54a',1)}}
function bgLicht(p,x,y){for(let i=1;i<6;i++){g.fillStyle=`rgba(255,250,210,${.5-i*.08})`;g.beginPath();g.arc(x-(p.x1-p.x0)*.02*i,y-(p.y1-p.y0)*.02*i,5-i*.6,0,7);g.fill()}E(x,y,5,5,'#fffbe6',1);gl0(x,y,70,.8)}

// ---------- Oberfläche ----------
function bgStatus(k){return bgUnterwegs(k)?'<span class="rot">auf Quest</span>':bgImEinsatz(k)?'<span class="gruen">an der Mauer</span>':'im Lager'}
function beglHtml(){const G=BG();if(UI.bg)return bgDetailHtml(UI.bg);let h='<h2>Begleiter</h2>';
 const nx=bgQuestNaechste(),liste=bgListe();
 if(!liste.length)h+=`<p class="sub">Noch keine Begleiter. Ab Stufe ${C('bq_falke')} erscheint eine Begleiter-Quest unter Quests.</p>`;
 h+=`<h3>An der Mauer</h3><p class="sub">Drei Plätze. Wer auf Quest ist, fehlt dort, bis er zurück ist.</p><div class="slots">`;
 G.einsatz.forEach((k,i)=>{h+=`<button class="slot" data-a="bgplatz" data-i="${i}"><small>Platz ${i+1}</small><span>${k?BEGL[k].n+(bgUnterwegs(k)?' (unterwegs)':''):'frei'}</span></button>`});h+='</div>';
 if(UI.bgPlatz!=null){h+=`<div class="chips" style="flex-wrap:wrap"><button data-a="bgsetz" data-i="${UI.bgPlatz}" data-k="">Frei lassen</button>`+liste.map(k=>`<button style="flex:0 0 auto" data-a="bgsetz" data-i="${UI.bgPlatz}" data-k="${k}" class="${G.einsatz[UI.bgPlatz]==k?'an':''}">${BEGL[k].n}</button>`).join('')+'</div>'}
 if(liste.length)h+='<h3>Deine Begleiter</h3>';
 for(const k of liste){const b=G.hat[k];h+=`<button class="teil knopf" data-a="bgauf" data-k="${k}" style="width:100%;text-align:left;border-color:rgba(43,25,11,.5)"><div class="kopfzeile"><canvas data-bg="${k}" class="ic gr"></canvas><div class="voll"><div class="zeile"><b>${BEGL[k].n}</b><span class="sub">Stufe ${b.lvl}</span></div><small>${bgStatus(k)} · ${BEGL[k].a.n} ${b.a.l} · ${BEGL[k].b.n} ${b.b.l}</small>${balken(b.ep/bgEPBedarf(b.lvl),'duenn')}</div></div></button>`}
 const fehlt=BEGL_REIHE.filter(k=>!bgDa(k));if(fehlt.length){h+='<h3>Noch nicht dabei</h3>';for(const k of fehlt)h+=`<div class="eintrag grau"><div><b>${BEGL[k].n}</b><small>${BEGL[k].text} · Begleiter-Quest ab Stufe ${C('bq_'+k)}${k==nx?' – <span class="gruen">jetzt verfügbar</span>':''}</small></div></div>`}
 return h}
function bgDetailHtml(k){const G=BG(),b=G.hat[k];if(!b){UI.bg=null;return beglHtml()}const P=BEGL[k],w=bgAW(k);
 if(UI.bgItem)return bgPlatzHtml(k,UI.bgItem);
 let h=`<button class="zurueck" data-a="bgzu">‹ Begleiter</button><div class="kopfzeile"><canvas data-bg="${k}" class="ic gr"></canvas><div><h2>${P.n}</h2><p class="sub">Stufe ${b.lvl} · ${bgStatus(k)}</p></div></div><p class="sub">${P.text}</p>`;
 h+=`<div class="zeile"><span>Erfahrung</span><span class="sub">${fmt(b.ep)} / ${fmt(bgEPBedarf(b.lvl))}</span></div>${balken(b.ep/bgEPBedarf(b.lvl))}`;
 h+=`<div class="werte"><div><small>Schaden</small><b>${nf(bgDmg(k))}</b></div><div><small>Tempo</small><b>${pz(bgTempo(k)-1,0)}</b></div><div><small>Krit</small><b>${pz(bgKrit(k),0)}</b></div><div><small>Beute allein</small><b>${pz(bgBeute(k),0)}</b></div></div>`;
 h+=`<h3>Fähigkeiten</h3><p class="sub">Steigen durch Benutzen.</p>`;for(const s of['a','b']){const o=b[s];h+=`<div class="eintrag"><div class="voll"><div class="zeile"><b>${P[s].n} ${o.l}</b></div><small>${P[s].t(o.l)}</small>${balken(o.xp/skillBedarf(o.l),'duenn')}</div></div>`}
 h+=`<h3>Ausrüstung</h3><div class="slots">`;for(const[p]of BPLATZ){const t=b.ausr[p];h+=`<button class="slot" data-a="bgslot" data-k="${p}" style="${t?'border-color:'+SEL_FARBE[t.sel]:''}"><small>${bPlatzName(k,p)}</small><span style="color:${t?SEL_FARBE[t.sel]:'#8a7a60'}">${t?SEL[t.sel]+(t.plus?' +'+t.plus:''):'leer'}</span></button>`}h+='</div>';
 if(bgUnterwegs(k)){const q=S.lauf.quests.bq[k],rest=(q.ende-Date.now())/1000;h+=`<div class="aktiv"><div class="zeile"><b>${q.name}</b><span class="sub">noch ${fz(rest)}</span></div>${balken(1-rest/q.dauer)}<small>${Math.round(q.anteil*100)} % der Beute</small><button class="klein" data-a="bgqabbr" data-k="${k}">${UI.aktion=='bqa'+k?'Wirklich abbrechen? Keine Beute – nochmal tippen':'Quest abbrechen'}</button></div>`}
 else h+=`<p class="sub">Auf Quest schickst du ${P.n} unter Held → Quests.</p>`;
 return h}
function bgPlatzHtml(k,p){const b=BG().hat[k],t=b.ausr[p],typ=BPLATZ.find(x=>x[0]==p)[1];let h=`<button class="zurueck" data-a="bgslotzu">‹ ${BEGL[k].n}</button><h2>${bPlatzName(k,p)}</h2>`;
 h+=t?teilHtml(t,false)+`<button class="klein" data-a="bgab" data-k="${p}">Ablegen</button>`:'<p class="sub">Nichts angelegt.</p>';
 const pass=S.lauf.inv.filter(x=>x.typ==typ).sort((a,c)=>c.sel-a.sel||c.ilvl-a.ilvl);h+=`<h3>Passende Teile im Inventar (${pass.length})</h3>`;
 for(const x of pass)h+=teilHtml(x,false)+`<button class="mini" data-a="bgan" data-k="${x.id}">Anlegen${t?' (tauschen)':''}</button>`;
 if(!pass.length)h+='<p class="sub">Keine. Begleiter-Ausrüstung gibt es aus Quests und beim Schmied.</p>';return h}
function bgQuestHtml(){const Q=S.lauf.quests;BG();let h='';const k=bgQuestNaechste();
 if(Q.aktiv&&Q.aktiv.sonder)h+='';
 else if(k)h+=`<div class="aktiv"><b>Begleiter-Quest: ${BEGL[k].quest}</b><small>${fz(C('beglQuestDauer')*3600)} · Der Waldläufer geht selbst. Danach schließt sich ${BEGL[k].n=='Elbenbogenschützin'?'die':'der'} ${BEGL[k].n} an. Läuft nicht ab und belegt keinen Quest-Platz.</small><button class="klein" data-a="bgqstart" data-k="${k}" ${Q.aktiv?'disabled':''}>${Q.aktiv?'Erst nach der laufenden Quest':'Aufbrechen'}</button></div>`;
 for(const b in Q.bq){const q=Q.bq[b],rest=(q.ende-Date.now())/1000;h+=`<div class="aktiv"><div class="zeile"><b>${BEGL[b].n}: ${q.name}</b><span class="sub">noch ${fz(rest)}</span></div>${balken(1-rest/q.dauer)}<small>Allein unterwegs · ${Math.round(q.anteil*100)} % der Beute${bgImEinsatz(b)?' · fehlt an der Mauer':''}</small></div>`}
 return h}
function bgWerHtml(q){const Q=S.lauf.quests,frei=bgListe().filter(k=>!bgUnterwegs(k));const st='style="flex:0 0 auto;white-space:nowrap"';return`<div class="chips" style="flex-wrap:wrap">`+(Q.aktiv?'':`<button ${st} data-a="qwer" data-k="${q.id}" data-t="held">Waldläufer · 100 %</button>`)+frei.map(k=>`<button ${st} data-a="qwer" data-k="${q.id}" data-t="${k}">${BEGL[k].kurz||BEGL[k].n} · ${Math.round(bgBeute(k)*100)} %</button>`).join('')+'</div>'}
function bgBilder(el){el.querySelectorAll('canvas[data-bg]').forEach(c=>{const k=c.dataset.bg;miniBild(c,k=='falke'?()=>{g.translate(0,-16);falkeFig(1)}:()=>BG_FIG[k](0),{falke:1.1,wolf:1.2,zwerg:.95,elbin:.85,zauberer:.8}[k])})}
function klickBegl(a,b){
 switch(a){
  case'bgplatz':UI.bgPlatz=UI.bgPlatz==+b.dataset.i?null:+b.dataset.i;return true;
  case'bgsetz':akt_bgEinsatz(+b.dataset.i,b.dataset.k||null);UI.bgPlatz=null;return true;
  case'bgauf':UI.bg=b.dataset.k;UI.bgItem=null;$('inhalt').scrollTop=0;return true;
  case'bgzu':UI.bg=null;UI.bgItem=null;return true;
  case'bgslot':UI.bgItem=b.dataset.k;$('inhalt').scrollTop=0;return true;
  case'bgslotzu':UI.bgItem=null;return true;
  case'bgan':if(!akt_bgAnlegen(+b.dataset.k,UI.bg))toast('Geht nicht');else UI.bgItem=null;return true;
  case'bgab':if(!akt_bgAblegen(UI.bg,b.dataset.k))toast('Inventar voll');return true;
  case'bgqabbr':{const k=b.dataset.k;if(UI.aktion=='bqa'+k){akt_bgQuestAbbruch(k);UI.aktion=null}else UI.aktion='bqa'+k;return true}
  case'bgqstart':if(akt_bgQuest(b.dataset.k))toast('Der Waldläufer bricht zur Begleiter-Quest auf',1);return true;
  case'qwer':{const id=+b.dataset.k,t=b.dataset.t;UI.qwahl=null;if(t=='held'){if(akt_questStart(id))toast('Der Waldläufer bricht auf')}else if(akt_bgQuestStart(id,t))toast(`${BEGL[t].n} bricht auf`);return true}}
 return false}
