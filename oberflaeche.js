// 150 Grad Öchsle: Oberfläche. Anzeige und Knöpfe, startet das Spiel. Seit 13.1 eigene Datei, vorher in index.html.
// Lädt nach zahlen.js und kern.js, alle Namen sind global.
'use strict';
/* ================= Helfer ================= */
const $=s=>document.querySelector(s);
const badge=b=>b?`<span class="badge ${b==='rot'?'rot':''}"></span>`:'';
// MORT ist das Stück, das gerade laufen soll. SMUSIK ist ein Stück, das ein offenes Fenster verlangt (Wettbewerb). MSP: Abspieler je Stück, FXB: geladene Geräusche.
let AC=null, AN=false, MORT=null, MKEY=null, SMUSIK=null, FXT=-1; // Der Ton startet erst mit dem ersten Tipp, vorher lässt ihn kein Browser zu.
function tonAn(){
  if(AN) return; AN=true;
  try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){AC=null}
  setInterval(mischer,TAKT);
  if(AC&&NETZ) for(const n of TOENE) fetch('ton/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(b=>{FXB[n]=b}).catch(()=>{});
  musikStell();
}
// Ein Abspieler: v ist seine Lautstärke jetzt (0 bis 1), z das Ziel, dt die Sekunden für eine volle Blende.
function stimme(name){
  const el=new Audio('ton/musik-'+MUSIK[name]+'.mp3'), s={el,g:null,v:0,z:0,dt:BLENDE};
  el.preload='auto'; el.loop=true;
  if(AC&&NETZ) try{s.g=AC.createGain(); s.g.gain.value=0; AC.createMediaElementSource(el).connect(s.g); s.g.connect(AC.destination)}catch(e){s.g=null}
  if(!s.g) el.volume=0;
  return s;
}
// Stellt die Ziele neu: Nur das Stück des Ortes spielt, alles andere blendet aus.
// neu: Der Ort hat gewechselt. Nur dann spielt bei der Stellung kurz ein kurzes Stück, sonst bleibt es still.
function musikStell(neu){
  if(!AN) return;
  const an=TON.musik!=='aus'&&MORT&&!document.hidden;
  for(const n in MSP) if(!an||n!==MORT) for(const s of MSP[n].s) if(s){s.z=0; s.dt=BLENDE}
  if(!an) return;
  const P=MSP[MORT]||(MSP[MORT]={s:[stimme(MORT),null],akt:0}), a=P.s[P.akt];
  if(TON.musik==='an'||musikVoll()){P.ende=0; a.z=1; a.dt=BLENDE; spiel(a.el); return}
  if(!neu) return;
  // Kurz: Läuft das Stück schon hörbar, spielt es von dort noch KURZ Sekunden weiter. Sonst startet es an einer zufälligen Stelle.
  if(a.v===0||a.el.paused){
    const el=a.el, setz=()=>{try{el.currentTime=Math.random()*Math.max(0,el.duration-KURZ-2*KURZ_BLENDE)}catch(e){}};
    if(el.duration) setz(); else el.addEventListener('loadedmetadata',setz,{once:true});
  }
  P.ende=performance.now()+KURZ*1000; a.z=1; a.dt=KURZ_BLENDE; spiel(a.el);
}
// Version 7.8: Ton als zwei Zeilen untereinander, je Knopf und Regler daneben (Maik 17.11.2026). Die Knöpfe sind gleich breit, damit die Regler bündig stehen.
function tonZeile(id,knopf,k){return `<div style="display:flex;align-items:center;gap:10px;margin:8px 0"><button class="klein" data-a="ton" data-id="${id}" style="flex:0 0 11.5em;margin:0">${knopf}</button>`
  +`<input type="range" min="0" max="100" step="5" value="${TON[k]}" oninput="tonLaut('${k}',this.value)" style="flex:1;min-width:0" aria-label="Lautstärke"><b class="tlz-${k}" style="flex:0 0 3em;text-align:right">${TON[k]}\u00a0%</b></div>`}
// Regler bewegt: wirkt sofort (Musik auch auf das, was gerade spielt) und wird gemerkt.
function tonLaut(k,v){TON[k]=+v; if(k==='laut') for(const n in MSP) for(const s of MSP[n].s) if(s) laut(s); document.querySelectorAll('.tlz-'+k).forEach(e=>e.textContent=TON[k]+'\u00a0%'); try{localStorage.setItem(TON_KEY,JSON.stringify(TON))}catch(e){}}
let ZEIT_T=performance.now(), ZEIT_TIPP=performance.now(), ZEIT_OFFEN=0;
function zeitTipp(){ZEIT_TIPP=performance.now(); ZEIT_OFFEN=0}
['pointerdown','keydown','wheel','touchmove'].forEach(n=>document.addEventListener(n,zeitTipp,{capture:true,passive:true}));
setInterval(()=>{
  const t=performance.now(), d=Math.min(2,(t-ZEIT_T)/1000); ZEIT_T=t;
  // Auf dem Titelbild (#titel gefüllt) zählt sie noch nicht.
  if(!S||window.BOT||document.hidden||S.zeit==null){ZEIT_OFFEN=0; return}
  const ti=document.getElementById('titel'); if(ti&&ti.innerHTML){ZEIT_OFFEN=0; return}
  if(t-ZEIT_TIPP>=ZEIT_LEER*1000){if(ZEIT_OFFEN){S.zeit=Math.max(0,S.zeit-ZEIT_OFFEN); ZEIT_OFFEN=0}; return}
  S.zeit+=d; ZEIT_OFFEN+=d;
},1000);
// Seit 17.6.6.5 (Bauplan 17.6.6, Annahme 8): "Bis zum Rang" mit der Kurzform (rangK), sonst bricht "Weingutsbesitzerin" bei 375 Pixel um (seit 17.3).
function zeitStand(){
  if(S.zeit==null) return '';
  const kv=(a,x)=>`<div class="kv"><span>${a}</span><span>${x}</span></div>`, mon=monatNr()-(S.zeitAb||0);
  const L=(S.zeitRang||[]).slice().sort((a,b)=>a.r-b.r);
  return `<h4 class="gs">⏱️ Spielzeit</h4>${kv('Gesamt',zeitTxt(S.zeit))}${kv('Je Spieljahr',mon>=1?zeitTxt(S.zeit/mon*12):'noch kein Monat')}
    ${L.length?`<h4 class="gk">Bis zum Rang</h4>${L.map(x=>kv(esc(rangK(x.r)),`Jahr ${x.j}, nach ${zeitTxt(x.s)}`)).join('')}`:''}
    ${S.zeitAlt?`<p class="mut" style="margin:6px 0 0">Gezählt seit 8.3, die Zeit davor kennt das Spiel nicht.</p>`:''}`;
}
document.addEventListener('visibilitychange',()=>{
  if(S&&!window.BOT&&S.zeit!=null){ZEIT_OFFEN=0; if(document.hidden) save(); else zeitTipp()}
  if(!AN) return;
  if(document.hidden){for(const n in MSP) for(const s of MSP[n].s) if(s){s.v=s.z=0; laut(s); s.el.pause()}}
  else{if(AC&&AC.state==='suspended') AC.resume(); musikStell()}
});
// Kurzes Geräusch, mal-fach im Abstand von 400 ms (Auktionshammer). Der Tipp-Klick schweigt, wenn im selben Augenblick schon ein anderes Geräusch kam.
function fx(name,mal){
  if(!AN||!TON.fx) return;
  const t=performance.now(); if(name==='klick'&&t-FXT<80) return; FXT=t;
  for(let i=0;i<(mal||1);i++){
    if(AC&&FXB[name]){const q=AC.createBufferSource(), g=AC.createGain(); g.gain.value=TON.fxLaut/100; q.buffer=FXB[name]; q.connect(g); g.connect(AC.destination); q.start(AC.currentTime+i*.4)}
    else setTimeout(()=>{const el=new Audio('ton/'+name+'.mp3'); el.volume=TON.fxLaut/100; spiel(el)},i*400);
  }
}
function tonKnoepfe(){return `<div class="card"><h3>🔊 Ton</h3>${tonZeilen()}</div>`}

/* ================= Bilder ================= */
// Alle Bilder liegen als Dateien im Ordner bilder (gebaut von _medien_bauen.py).
// Stationen statt Streifen (Weingut seit 9.1, Kellerei und Stadt seit 9.2): Jeder Unterreiter hat sein eigenes Bild von Timo (PANO_BILD Pixel groß), das Spiel gleitet von Bild zu Bild.
// Die Teilbilder passen an den Nähten nicht zusammen, deshalb kein durchgehender Schwenk. Gewechselt wird über die Leiste unten, durch Wischen übers Bild oder Tippen an den Bildrand.
let PANO_ALT={tab:null}, ORT_ALT=null;
// Je Ort eine eigene Hintergrundfarbe (Klasse am html-Element). Die Leiste des Handys ganz oben bekommt die Farbe der Kopfleiste.
function ortFarbe(tab){const h=document.documentElement; h.className='ort-'+tab; const m=$('meta[name="theme-color"]'); if(m) m.content=getComputedStyle(h).getPropertyValue('--kopf').trim()||'#7b1e3a'}
const sbild=n=>`<div class="sbild" style="background-image:url(bilder/${n}.jpg)${SBILD_POS[n]?';background-position:'+SBILD_POS[n]:''}"></div>`;
// Das Bild des Ortes mit Holzrahmen. Unten im Bild steht, wo man ist. Gewechselt wird über die Leiste unten, durch Wischen übers Bild oder Tippen auf ein Motiv.
function ortBild(titel){
  const L=SUBS[TAB];
  return `<div class="pano ${TAB} s-${SUB} teile" data-a="bild"><div class="ptitel"><b>${L.find(s=>s[0]===SUB)[1]} ${esc(titel)}</b></div></div>`;
}
// Dauer des Jahreszeiten-Wechsels im Winzerboten und wann danach die Zeitung herunterrollt (zuerst 2,5 s, Maik 18.11.2026: länger, jetzt 4 s und 1,5 s Ruhe).
let JZ_DAUER=4000, JZ_ROLLE=600+JZ_DAUER+1500, JZ_TEILE=18;
// Teilchen beim Jahreszeiten-Wechsel: Blüten, Laub, Schnee, im Sommer ein paar aufsteigende Lichtpunkte.
function teilchen(jz){
  const n=jz==='sommer'?Math.round(JZ_TEILE*.55):JZ_TEILE;
  return `<div class="iteile ${jz}">${Array.from({length:n},(_,k)=>`<i style="left:${(k*53+7)%100}%;animation-delay:${(.5+(k*.29)%2.2).toFixed(2)}s;animation-duration:${(3.2+(k%4)*.6).toFixed(1)}s;--d:${(k%2?1:-1)*(12+k*7%34)}px"></i>`).join('')}</div>`;
}
function tafelText(el,T){
  // Alte Spielstände ohne eigenen Namen zeigen nur das Weingut. Nach einer Übergabe steht hier der Erbe.
  const t=tafelOrt(el,T), ich=S.ich||(S.erbe&&S.erbe.name)||'', adr=`${WAND_STR[S.region]||'Weinstraße'} ${wandNr(S.name||'')}`, d=document.createElement('div');
  d.className='tafel'; d.setAttribute('aria-hidden','true');
  d.style.cssText=`left:${t.x}px;top:${t.y}px;width:${t.w}px;height:${t.h}px;font-size:${t.w/100}px`;
  d.innerHTML=`<i>Weinhof und Weinberg der Familie</i><b>${esc(S.name)}</b>${ich?`<em>${esc(ich)}</em>`:''}<span class="orn">~ ❦ ~</span><s>${esc(adr)}</s><u>Weinbaugebiet ${esc(R().name)}</u>`;
  el.append(d);
  const lang=[...d.querySelectorAll('i,b,em')], k=[S.name,ich,Math.round(t.w)].join('|'), fit=TAFEL_FIT[k];
  if(fit) return lang.forEach((e,i)=>{if(fit[i]) e.style.fontSize=fit[i]+'px'});
  const pass=()=>lang.map(e=>{e.style.fontSize=''; let f=parseFloat(getComputedStyle(e).fontSize), g=0; while(e.offsetWidth>t.w*.9&&f>4){f-=.5; g=f; e.style.fontSize=f+'px'} return g});
  const r=pass();
  if(document.fonts&&document.fonts.status!=='loaded') document.fonts.ready.then(()=>{if(d.isConnected) pass()}); else TAFEL_FIT[k]=r;
}
function teilEbene(el,sub){
  const i=document.createElement('i'); i.style.backgroundImage=`url(bilder/${PANO_TEILE[TAB][sub]}.jpg)`;
  el.insertBefore(i,el.querySelector('.ptitel'));
  const T=(PANO_TAFEL[TAB]||{})[sub]; if(T) tafelText(i,T);
  return i;
}
// Stationswechsel: Im selben Hauptreiter gleitet das neue Bild aus der Laufrichtung mit weicher Kante herein, das alte wandert leicht mit.
// Hat das alte Bild eine Tafel, zoomt es erst zurück. Hat das neue eine, zoomt es nach kurzer Ruhe darauf. Sonst (anderer Hauptreiter, Knopf gedrückt, Handy gedreht) steht das Bild sofort ruhig da.
// Das Spiel baut die Seite bei jeder Aktion neu auf. Läuft dabei noch ein Wechsel, setzt er an derselben Stelle fort (t0 und ende in PANO_ALT, die Abläufe starten mit negativer Verzögerung).
function teileStell(){
  const el=$('.pano.teile'); if(!el) return;
  el.querySelectorAll(':scope>i').forEach(x=>x.remove());
  Object.values(PANO_TEILE[TAB]).forEach(n=>{if(TEILE_DA.has(n)) return; TEILE_DA.add(n); const b=new Image(); b.src=`bilder/${n}.jpg`});
  const jetzt=performance.now(), A=PANO_ALT, T=PANO_TAFEL[TAB]||{};
  let von=null, t0=jetzt;
  if(A.tab===TAB&&A.sub&&A.sub!==SUB) von=A.sub;
  else if(A.tab===TAB&&A.sub===SUB&&A.von&&jetzt<A.ende){von=A.von; t0=A.t0}
  if(!el.animate||matchMedia('(prefers-reduced-motion:reduce)').matches) von=null;
  const alt=von?teilEbene(el,von):null, neu=teilEbene(el,SUB), zn=T[SUB]&&tafelZoom(neu,T[SUB]);
  if(zn){neu.style.transformOrigin=zn.mitte; neu.style.transform=zn.zoom}
  if(!alt){PANO_ALT={tab:TAB,sub:SUB}; return}
  const L=SUBS[TAB].map(s=>s[0]), r=L.indexOf(SUB)>L.indexOf(von)?1:-1, za=T[von]&&tafelZoom(alt,T[von]), ab=za?TAFEL_RAUS:0;
  const o=(dauer,start,fill,easing=PANO_KURVE)=>({duration:dauer,delay:start-(jetzt-t0),easing,fill});
  if(za){alt.style.transformOrigin=za.mitte; alt.animate([{transform:za.zoom},{transform:'none'}],o(TAFEL_RAUS,0,'both','ease-in-out'))}
  alt.animate([{transform:'translateX(0)'},{transform:`translateX(${-r*9}%)`}],o(GLEIT_MS,ab,'forwards'));
  neu.style.maskImage=neu.style.webkitMaskImage=`linear-gradient(${r>0?'to left':'to right'},#000 calc(var(--pk) - 30%),transparent var(--pk))`;
  neu.animate([{'--pk':'0%',transform:`translateX(${r*9}%)`},{'--pk':'130%',transform:'translateX(0)'}],o(GLEIT_MS,ab,'both'))
    .finished.then(()=>{alt.remove(); neu.style.maskImage=neu.style.webkitMaskImage=''},()=>{});
  let ende=ab+GLEIT_MS;
  if(zn){neu.animate([{transform:'none'},{transform:zn.zoom}],o(TAFEL_REIN,ende+TAFEL_RUHE,'forwards')); ende+=TAFEL_RUHE+TAFEL_REIN}
  PANO_ALT={tab:TAB,sub:SUB,von,t0,ende:t0+ende};
}
const panoStell=teileStell;
// Seit 8.1: Ändert sich die Fenstergröße (Handy drehen, Browser breiter), Bild und Tafel-Text ohne Gleiten neu ausrichten. Sonst blieb der Text am alten Platz stehen (Maik 17.11.2026).
let PANO_RS=0;
addEventListener('resize',()=>{cancelAnimationFrame(PANO_RS); PANO_RS=requestAnimationFrame(()=>{if(!S||!$('.pano')) return; PANO_ALT={tab:null}; panoStell()})});
// Tipp ins Bild: Es ist nur ein Motiv zu sehen. Ein Tipp ins linke Drittel geht einen Ort zurück, ins rechte einen vor, die Mitte macht nichts (Annahme Claude 18.11.2026).
function panoTipp(e){
  const el=e.target.closest('.pano'); if(!el||!PANO_TEILE[TAB]) return null;
  const b=el.getBoundingClientRect(), fr=(e.clientX-b.left)/b.width, L=SUBS[TAB].map(s=>s[0]); return L[L.indexOf(SUB)+(fr<1/3?-1:fr>2/3?1:0)]||null;
}
// altEdel (Edelfäulnis alter Spielstände vor Version 3.3) ist seit 17.4.5 raus, alte Stände laden seit 17.4.1 nicht mehr.
// Zusatz in den Verkaufsfenstern (seit Teil D): Der Betrag steht dort schon mit dem Zuschlag.
function rufTxt(){const k=RUF_BONUS?rufStufe():0; return k?`<br>🏅 mit ${rufProz(k)} % Ruf des Hauses`:''}
let RUF_M=0;
// Meldung unten im Bild, derselbe Platz wie beim Siegel. nach=1: alter Spielstand, die Stufe wird nachgereicht.
function rufMeldung(k,nach){
  const el=$('#ksiegel'); if(!el||!S||!k) return;
  const t=`Ruf des Hauses: ${RUF_NAMEN[k-1]}`, u=nach?`Deine ${kompZahlen().hab} Siegel reichen für Stufe ${k} von ${RUF_STUFEN.length}, die Händler zahlen dir ${rufProz(k)} % mehr`:`Stufe ${k} von ${RUF_STUFEN.length}, die Händler zahlen dir ${rufProz(k)} % mehr`;
  schild({h:`<i class="ksg s3 an"></i><div><b>${esc(t)}</b><small>${esc(u)}</small></div>`,ms:4200,ton:'korken'});
}
// Seit 16.8.2 (Bauplan 16.8, Entscheidung 2): eine Schlange für das Schild unten. Neue Siegel, Ruf des Hauses und kurze Meldungen kommen nacheinander,
// jedes bleibt seine Zeit stehen (Siegel 3,6, Ruf 4,2, Meldung 3,5 Sekunden), nach einer kurzen Pause kommt das nächste. Geht auch auf der Seite der
// Spielstände ohne laufendes Spiel. x: h (Inhalt), ms, ton, id (Siegel zum Aufschlagen), art ('kurz' für Meldungen, ein Tipp schiebt sie nur weg).
let SCHILD_Q=[], SCHILD_T=0, SCHILD_AN=0;
function schild(x){SCHILD_Q.push(x); if(!SCHILD_AN) schildNaechst()}
function schildNaechst(){
  clearTimeout(SCHILD_T); SCHILD_T=0; const el=$('#ksiegel'), x=SCHILD_Q.shift(); if(!el||!x){SCHILD_AN=0; return}
  SCHILD_AN=1; el.dataset.id=x.id||''; el.dataset.art=x.art||''; el.innerHTML=x.h;
  // Liegt ein Fenster von unten offen, kommt das Schild oben, sonst verdeckt es dessen Knöpfe.
  el.classList.toggle('oben',$('#sheet').classList.contains('an')); el.classList.toggle('kurz',x.art==='kurz'); el.classList.toggle('lang',!!x.lang); el.classList.add('an'); if(x.ton) fx(x.ton);
  SCHILD_T=setTimeout(schildWeg,x.ms||3500);
}
function schildWeg(){clearTimeout(SCHILD_T); const el=$('#ksiegel'); if(el) el.classList.remove('an'); SCHILD_AN=SCHILD_Q.length?1:0; SCHILD_T=SCHILD_AN?setTimeout(schildNaechst,450):0}
// Passt die Meldung aufs Schild? Faustregel von Maik: Was nicht in eine Zeile passt, wird ein Info-Panel. Gemessen wird der echte Text in der Schrift
// des Schilds bei der Breite, die es auf diesem Gerät höchstens hat, Titel und Text je eine Zeile.
function schildPasst(t,text){
  const m=$('#kmess')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'kmess'})), w=Math.min(innerWidth*.92,520)-32;
  m.innerHTML=`<b>${esc(t)}</b><small>${esc(text)}</small>`; const [b,s]=m.children;
  return b.getBoundingClientRect().width<=w&&s.getBoundingClientRect().width<=w;
}
// Zähler der Meldungen, damit "Weiter, bis was passiert" und "Mehr" nach einer Meldung anhalten wie bis 16.7, als jede Meldung ein Fenster war.
let MELD_N=0;
// Karte "Ruf des Hauses" im Büro bei den Erfolgen (seit 16.7.2 im Kartenbaustein, Bauplan 16.7, Entscheidung 2). Zu: Stufe und Zuschlag, Balken der Siegel bis zur nächsten Stufe.
// Auf: die erreichten Stufen und die nächste, der Knopf zum Siegelbrett.
function rufFenster(){
  const n=rufStufe(), z=kompZahlen(), S7=RUF_STUFEN.length, nx=RUF_STUFEN[n], J=S.rufJ||[], von=n?RUF_STUFEN[n-1]:0;
  const kopf=kHin(n?'gruen':'grau',n?`Stufe ${n} von ${S7}: ${rufProz(n)} % mehr beim Verkauf`:'Noch keine Stufe')
    +kBal('🏅 Siegel',nx?clamp((z.hab-von)/(nx-von)*100,0,100):100,'',`${num(z.hab)} von ${num(z.max)} Siegeln${nx?`, ${nx-z.hab===1?'noch 1 Siegel':`noch ${nx-z.hab} Siegel`} bis Stufe ${n+1}`:', alle Stufen erreicht'}`);
  const zeile=k=>{const da=k<n, j=J[k]; return `<div class="rl"><span>${da?'🏅':'🔒'}</span><div><b>${esc(RUF_NAMEN[k])}</b><span class="mut">${da?(j?`${MON[j.m]} ${j.j}, `:'')+`Stufe ${k+1}`:`ab ${RUF_STUFEN[k]} Siegeln`}, +${rufProz(k+1)} %</span></div></div>`};
  const L=Array.from({length:Math.min(S7,n+1)},(_,k)=>zeile(k)).reverse();
  return sKarte('ruf','Ruf des Hauses',kopf,L.join('')+kKn(pk('archivGeh','Siegelbrett','',{sec:1,id:'brett'})),{sym:'🏛️',buch:'buero',
    z:wbKv('Stufe',n?`${n} von ${S7}`:'noch keine')+wbKv('Zuschlag',`${rufProz(n)} %`)+wbKv('Siegel',`${z.hab} von ${z.max}`),
    i:`Je mehr Siegel du auf dem Siegelbrett sammelst, desto besser ist der Ruf deines Hauses. Bei ${RUF_STUFEN.slice(0,-1).join(', ')} und ${RUF_STUFEN[S7-1]} Siegeln steigt er um eine Stufe. Jede bringt eine Ehrung und ${rufProz(1)} % mehr bei jedem Verkauf: Großhandel, Exporthandel, Weinhandlungen, deine eigene Weinhandlung, Sekt und Federweißer. Mit allen sieben sind es ${rufProz(S7)} %. Es zählen die Siegel dieser Partie, das Album über alle Partien wirkt nicht mit.`});
}
function stZahle(n){
  const s=stOffen(); if(!s) return; const D=SPENDEN[s], b=stPreis(s);
  if(!S.stift||S.stift.s!==s) S.stift={s,bez:0};
  n=Math.min(n,b-S.stift.bez,Math.max(0,S.geld)); if(n<=0) return;
  S.geld-=n; S.stift.bez+=n; S.spJahr=(S.spJahr||0)+n;
  if(S.stift.bez<b){fx('kasse'); return}
  S.stift=null; ruhm(D.ans,1,'Stiftung');
  (S.spenden=S.spenden||[]).push({s,j:S.jahr,m:S.monat,n:S.ich||'',w:frau()?1:0,g:genNr(),st:1});
  (S.stBote=S.stBote||[]).push(s);
  if(s===8){S.feier={spende:8}; TAB='feier'; FSTUFE=0; return}
  fx('korken'); openSheet(`${sbild(stFoto(s))}<h3>🤝 Die Stiftung holt nach</h3><p>„Besser spät als nie“, sagt der Bürgermeister. „${esc(D.z.charAt(0).toUpperCase()+D.z.slice(1))}: Das ist jetzt erledigt, und das Dorf vergisst es dir nicht.“</p>
    <div class="spehre">${spEhrHtml(s,'neu')}</div><div class="spbringt"><div>⭐ ${D.ans} Ansehen</div></div>
    <div class="btns"><button data-a="close">Danke schön 🥂</button></div>`);
}
// Kleine Feier (Stufe 1 bis 7): Bild, Dank vom Bürgermeister, Schild oder Urkunde, was es bringt. Keine Fanfare.
function spDankHtml(s){
  const D=SPENDEN[s];
  return `${sbild(spFoto(s))}<h3>🤝 Das Dorf sagt Danke</h3>${SP_DANK[s].map(t=>`<p>${esc(t)}</p>`).join('')}${s===7?spBankTafel():''}
    <div class="spehre">${spEhrHtml(s,'neu')}</div>
    <div class="spbringt"><div>⭐ ${D.ans} Ansehen</div><div>🎁 ${esc(D.lohn)}</div></div>
    <div class="btns"><button data-a="close">Danke schön 🥂</button></div>`;
}
const spBankTafel=()=>`<div class="spmessing">Ein Platz zum Verweilen,<br>gestiftet vom Weingut ${esc(S.name)}</div>`;
// Die Ehrung einer Stufe: rundes Schild (Stufe 1 bis 4) oder Urkunde (ab Stufe 5, Stufe 8 als Ehrenbürgerbrief). e ist der Eintrag aus S.spenden.
function spEhrHtml(s,kl,e){
  const D=SPENDEN[s]; e=e||(S.spenden||[]).find(x=>x.s===s)||{j:S.jahr,m:S.monat,n:S.ich||'',w:frau()?1:0};
  if(s<=4) return `<div class="spschild m-${D.ehre} ${kl||''}"><small>Die Gemeinde dankt</small><b>${esc(D.kurz)}</b><i>${e.j}</i></div>`;
  // Seit 17.8.3 (Bauplan 17.8.3, Annahme 4): im Hochformat (urkHochHtml), der Anlass im verzierten Feld, darunter der Name, unten Inhaber, Monat und Gebiet.
  const wer=e.n||S.name, unten=`${e.n?`${e.w?'Inhaberin':'Inhaber'} von ${esc(S.name)}<br>`:''}${MON[e.m]} ${e.j} · ${esc(REGIONEN[S.region].name)}`;
  const kopf=s===8?`<div class="utitel">Ehrenbrief</div><p>Der Gemeinderat ernennt ${e.w?'zur':'zum'}</p><b class="urang">${e.w?'Ehrenbürgerin':'Ehrenbürger'}</b>`
    :`<p>Die Gemeinde dankt für die Spende für</p><b class="urang lang">${esc(D.z)}</b>`;
  return urkHochHtml(kopf,`<b class="uname">${esc(wer)}</b>`,unten,kl);
}
// Seit 12.3 (Maik 20.11.2026) steht "Familie …" in Alegreya SC fett statt Fraktur, seit 12.3.5 geschnitzt: Gold mit Verlauf, Ranken und feine Goldlinie.
// Namenstafel unter dem Holzbogen: alle Generationen aus der Chronik und die heutige, die Ehrenbürger-Generation mit Stern.
function spTafel(){
  // Seit 12.3.5: Rolle vor dem Namen (Gründer, Sohn, Enkel, Urenkel, Ururenkel …), ohne Namen nur die Rolle, nie mehr "Generation 1" (Maik 20.11.2026).
  const C=S.chronik||[], n=genNr(), e=S.erbe||{}, w=art=>art==='t', rolle=(nr,art)=>nr===1?(w(art)?'Gründerin':'Gründer'):nr===2?(w(art)?'Tochter':'Sohn'):nr===3?(w(art)?'Enkelin':'Enkel'):'Ur'+'ur'.repeat(nr-4)+(w(art)?'enkelin':'enkel');
  const Z=C.map(c=>[c.n,c.name,rolle(c.n,c.art),`${c.von} bis ${c.bis}`]);
  Z.push([n,S.ich||e.name||'',rolle(n,S.anrede?(S.anrede==='w'?'t':'s'):e.art),`seit ${genJahr(n-1)}`]);
  return `<div class="sptafel"><b><span class="ranke">❦</span>Familie ${esc(S.name)}<span class="ranke r">❦</span></b><div class="linie"></div>${Z.map(([nr,name,r,j])=>`<div>${spBuerger(nr)?'★ ':''}<span class="grolle">${r}</span>${name?' '+esc(name):''}, ${j}</div>`).join('')}</div>`;
}
function spBogenHtml(){return `<div class="spbogen" style="background-image:url(bilder/${bogenBild()}.jpg)"></div>${SP_BILD.bogen?'':`<div class="spspruch">„${SP_SPRUCH}“</div>`}${spTafel()}`}
function medHtml(l){return l.med&&l.med.length?`<div class="gold" style="font-size:14px">${l.med.map(esc).join(' · ')}</div>`:''}

// Fehlende Erntehelfer: so viele, wie man mindestens einstellen muss. Seit 8.0 machen neue Helfer auch stillstehende Maschinen wieder flott.
function helferFehlen(){const b=rebenGesamt(); let k=0; while(helferReben(S.helfer+k)<b) k++; return k}
function dot(id){return `<i class="dot ${SORTEN[id].farbe==='weiss'?'weiss':'rotw'}"></i>`}

// Seit 8.0: Satz zur Handlese für Felder mit Edelfäulnis, vor leer.
function handText(f,vor){
  if(!handFeld(f)||!(f.menge>0)||f.gelesen) return '';
  // Seit 14.2.4 auch für Weinberge ohne Maschine.
  const n=handBedarf(f), w='Diesen Weinberg'; // seit 17.4.3 nur noch nach der Erziehungsform (handFeld)
  if(handFehlt(f)) return `${vor}<b>✋ Handlese:</b> <span class="rot">${w} liest man von Hand, dafür brauchst du ${n} Erntehelferinnen, du hast ${S.helfer}. Liest du so, liest die Maschine, und es gibt höchstens Tafelwein.</span>`;
  return `${vor}<b>✋ Handlese:</b> ${w} liest man von Hand, mit seiner Erziehungsform darf gerade keine Maschine hinein. ${n?`Dafür rechnet man ${n} ${n===1?'Erntehelferin':'Erntehelferinnen'}, du hast ${S.helfer}`:'Das schafft deine Familie allein'}.`;
}
// Von 17.4.2 bis 17.4.4.4 stand hier reifeZeile, eine schlichte Zeile mit Öchsle, Säure und reifen Trauben unter der Lese-Hilfe (Annahme 14 im Bauplan 17.4.2),
// bis die Balken kamen. Seitdem steht die Reife als eigener Abschnitt mit zwei Balken im Info-Panel des Weinbergs (wbReifePanel).
// Seit 16.1.7 (Maik 25.11.2026): die beste Weinstufe, die jetzt gelesen werden kann. Seit 17.4.3 der Weinstil aus leseZeilen (am Rang gedeckelt), Lese-Hilfe
// und Siegel am Öchsle-Balken rechnen damit. Bis 17.4.2 über die drei Lesearten (Weitergabe 2 aus 17.4.2).
function besteJetzt(f){const z=leseZeilen(feldId(f)); return {best:z?z.zeilen[0].stil:null}}
// Lese-Hilfe im Info-Panel (seit 17.4.3): was die Lese jetzt brächte, die Zeilen wie im Lese-Fenster, in den Gesellenjahren dazu "noch X Grad bis …",
// in der Meisterprüfung mit dem Reife-Treffer. Gerechnet mit dem Stand von jetzt, die Lese deckt vorher die restlichen Wochen des Monats auf.
function leseHilfe(f){
  const id=feldId(f);
  if(sektSorte(id)&&!S.sektkeller) return '<b>Ohne Sektkeller kein Sekt.</b> Die Sekt-Sorte liest du erst mit Sektkeller.';
  const Z=leseZeilen(id); if(!Z) return '';
  const M=S.schwer==='schwer', z=x=>`${stilName(x.stil)} (${LESE_TRAUBEN[x.la]}), ${num(x.liter)}\u00a0${x.stil==='sekt'?'Flaschen':'l'}${M?`, ${x.rt}\u00a0%`:''}`;
  let h=`<b>Jetzt möglich:</b> ${Z.zeilen.map(z).join(' oder ')}`;
  if(S.schwer==='mittel'){const n=leseNoch(id,Z.oe); if(n) h+=`<br><b>Nächste Stufe:</b> ${n}`}
  return h+handText(f,'<br>');
}
// Für das Lese-Fenster (seit 17.4.3): Sterne, Trauben je Leseart, "noch X Grad bis …" (Gesellenjahre) und der Satz des alten Winzers (Lehr- und Gesellenjahre).
const LESE_TRAUBEN={reif:'nur reife Trauben',ueber:'nur überreife Trauben',alles:'alle Trauben'};
const sterneH=n=>`<span class="sterne" aria-label="${n} von 5 Sternen">${'★'.repeat(n)}${'☆'.repeat(5-n)}</span>`;
const num1=x=>(Math.round(x*10)/10).toLocaleString('de-DE');
// Seit 17.5.3 aus leseSchwelle (kern.js, Bauplan 17.5.3 Annahme 3): nur Stufen, die Rang, Rolle und Deckel erlauben, wie im Minispiel, damit Info-Panel,
// Minispiel und Weinstil-Wahl dasselbe sagen (Annahme von Claude 17.5.3.3). Ohne höhere Stufe leer. Bis 17.5.2 die nächste Schwelle der Leiter ohne Rang.
function schwelleText(id,oe){const s=leseSchwelle(id,oe);
  return s.n!=null?wbT(WB_TEXT.unter,{n:wbT(WB_TEXT.grad,{n:s.n}),next:stilName(s.st)}):s.kein!=null?wbT(WB_TEXT.keinSekt,{n:s.kein}):LESE_ANZ.hoechste}
function leseNoch(id,oe){return leseSchwelle(id,oe).top?'':schwelleText(id,oe)}
// Seit 17.5.2 (Bauplan 17.5.2 Annahme 7, Maiks Entscheidung 5): die vier Wochen des Monats als Karten im Holzrahmen nebeneinander, aufgedeckte mit ihrem Wetterbild
// (WOCHE_BILD) und Namen, die neueste mit rotem Rahmen, verdeckte mit Rückseite (WOCHE_RUECK, bis dahin Traube im leeren Rahmen). Bis 17.5.1 eine Liste (leseWochen).
// Seit 17.5.3 (Annahme 5): In der Meisterprüfung steht unter den Karten je aufgedeckte Woche ihre Wirkung auf diesen Weinberg (f.wk aus wochenBis).
// Seit 17.9.8 (Bauplan 17.9.8, Annahme 3, Maik 03.12.2026: "Man klickt lieber auf die Wochenkarten, um sie aufzudecken"): Mit tipp ist die nächste verdeckte Karte
// ein Knopf mit derselben Aktion wie "Noch eine Woche warten" (leseWarten) und heißt "Aufdecken". Der leise Knopf unten bleibt.
function leseKartenH(id,tipp){const m=S.monat, Z=m>=7&&m<=11?jgVon().stapel[m].zug:[], w=S.woche||0, f=S.felder[id], tw=i=>LESE_SPIEL.woche.replace('{w}',i+1);
  const wk=S.schwer==='schwer'&&f&&f.wk&&w?Z.slice(0,w).map((k,i)=>f.wk[i]?`<b>${tw(i)}:</b> ${wirkText(f.wk[i])}`:'').filter(Boolean):[];
  return `<div class="wkr">${[0,1,2,3].map(i=>{const k=i<w?Z[i]:null, t=tw(i);
    return k?`<div class="wkk${i===w-1?' neu':''}"><small>${t}</small><span class="wkb"><img src="bilder/${WOCHE_BILD[k]}.jpg" alt=""></span><b>${KARTEN[k][1]}</b></div>`
      :tipp&&i===w?`<button class="wkk zu auf" data-a="leseWarten" data-id="${id}" aria-label="${t} ${LESE_SPIEL.aufdecken}"><small>${t}</small><span class="wkb">${WOCHE_RUECK?`<img src="bilder/${WOCHE_RUECK}" alt="">`:`<i>${WOCHE_RUECK_SYM}</i>`}</span><b>${LESE_SPIEL.aufdecken}</b></button>`
      :`<div class="wkk zu"><small>${t}</small><span class="wkb">${WOCHE_RUECK?`<img src="bilder/${WOCHE_RUECK}" alt="">`:`<i>${WOCHE_RUECK_SYM}</i>`}</span><b>${LESE_SPIEL.verdeckt}</b></div>`}).join('')}</div>`
    +(wk.length?`<p class="lwirk">${wk.join('<br>')}</p>`:'')}
// Wirkung einer Woche [Öchsle, reif, überreif, verloren] als Text, ganze Zahlen mit Vorzeichen, verlorene Prozent als Minus bei der Menge.
function wirkText(d){const W=LESE_ANZ.wirk, v=x=>(x>0?'+':'−')+Math.abs(x), P=[], r=d.map(Math.round);
  if(r[0]) P.push(wbT(W.oe,{n:v(r[0])})); if(r[1]) P.push(wbT(W.r,{n:v(r[1])})); if(r[2]) P.push(wbT(W.ue,{n:v(r[2])})); if(r[3]) P.push(wbT(W.w,{n:v(-r[3])}));
  return P.join(', ')||W.nichts}
// Tipp-Satz des alten Winzers (seit 17.5.3, Bauplan 17.5.3 Annahme 6, TIPP in zahlen.js): die erste passende Regel, nur in Lehr- und Gesellenjahren.
// Regel 1 (Graufäule) braucht keinen Code, ohne Trauben zeigt das Fenster nur den Satz zur Graufäule. Die Regeln nutzen nur, was die Gesellen ohnehin sehen:
// Rest-Stapel (restStapel), Schwelle (leseSchwelle), Geisterbalken (leseGeist) und den Reife-Treffer der oben genannten Zeile. Null ohne Tipp.
function leseTipp(id,Z=leseZeilen(id)){if(!Z||S.schwer==='schwer') return null;
  const T=TIPP.satz, vz=Z.zeilen[Z.vor], N=restStapel(), n=k=>N&&N[k]||0;
  if(Z.frost&&Z.zeilen.some(z=>z.stil==='eis')) return T.frost;
  if(vz.rt>=TIPP.gut&&N&&(n('faeule')>0||n('regen')>=n('sonne')+n('gold'))) return wbT(T.riskant,{ein:T.ein[STIL_ART[vz.stil]||'Der'],wein:stilName(vz.stil)});
  // Seit 17.8.4: nach der vierten Woche "bis nächsten Monat" (lohntM, gutM), in der letzten Dezemberwoche nur noch dez (Bauplan 17.8.4, Annahme 5).
  const w4=(S.woche||0)>=4; if(w4&&S.monat===11) return T.dez;
  const s=leseSchwelle(id,Z.oe), g=leseGeist(id);
  if(g&&s.n!=null&&!n('faeule')&&g[1]>=Z.oe+s.n) return wbT(w4?T.lohntM:T.lohnt,{next:stilName(s.st)});
  if(vz.rt<TIPP.offen) return T.sonne;
  return w4?T.gutM:T.gut}
// Das Minispiel "Noch warten?" (seit 17.5.2, Annahmen 1, 4, 5 und 8): oben die Karten, darunter Weinname mit Sternen und Mengenbalken des Weinbergs,
// dann "Noch eine Woche warten" leise und "Jetzt lesen" groß. Nach der vierten Woche heißt der leise Knopf "Bis nächsten Monat hängen lassen" (im Dezember
// "Hängen lassen, im Januar verfault alles") und schließt das Fenster. Nach Graufäule nur Karte, Satz und "Schließen". In allen Spielstufen gleich bis 17.5.3.
// Seit 17.5.3 je Spielstufe (Bauplan 17.5.3 Annahme 1, Konzept Teil 1 Abschnitt 7, Maiks Wahl vom 30.11.2026, Entwurf lese.html):
//   Lehrjahre: Karten, Weinname mit Sternen, Mengenbalken mit Legende ohne Zahlen, Tipp-Satz des alten Winzers.
//   Gesellenjahre: dazu "Öchsle noch X° bis …" mit Öchsle-Balken, Schwellen-Strichen und schraffiertem Geisterbalken, und den Rest-Stapel ("Üblich im …").
//   Meisterprüfung: Karten mit Wirkung, Reife-Treffer in Prozent, Öchsle mit Zahl und Schwelle, Liter, Menge und Säure in Zahlen, Rest-Stapel, kein Tipp, kein Geisterbalken.
// Keine Ampeln in keiner Stufe. Öchsle-Balken auf der Skala der Rolle (REIFE_ZONE), Striche an den Schwellen, die Rang, Rolle und Deckel erlauben.
// Ist das Lese-Fenster schon offen (Warten, Jetzt lesen, Zurück), wird nur der Inhalt getauscht, damit es nicht jedes Mal neu von unten hochfährt.
function lesefenZeig(h){const d=$('#sheet.an>div'); if(!d||!d.querySelector('.lesefen')) return frageSheet(h);
  d.innerHTML=(d.querySelector('.igriff')?'<i class="igriff"></i>':'')+h; const B=d.querySelectorAll('.btns'), u=B[B.length-1]; if(u&&!u.nextElementSibling) u.classList.add('unten')}
function leseSpielSheet(id){const f=S.felder[id], so=SORTEN[id]; if(!f||!so) return; const T=LESE_SPIEL, Z=leseZeilen(id), w=S.woche||0, herbst=S.monat>=7&&S.monat<=11, frageSheet=lesefenZeig;
  let h=`<div class="lesefen lspiel${S.schwer==='einfach'?'':' lvoll'}"><h3>${so.name} lesen</h3><p class="lmon">${LAGEN[lageVon(id)]?LAGEN[lageVon(id)].kurz+' · ':''}${MON[S.monat]} ${S.jahr}</p>${herbst?leseKartenH(id,!!Z&&w<4):''}`;
  if(!Z) return frageSheet(h+`<p class="rot">${f.faul?T.faeule:'Hier hängen keine Trauben mehr. Dieses Jahr gibt es hier nichts mehr zu lesen.'}</p><div class="btns unten"><button class="sec" data-a="close">${T.schliessen}</button></div></div>`);
  const vz=Z.zeilen[Z.vor], A=wbAnteile(f), X=LESE_ANZ, L=S.schwer==='einfach', M=S.schwer==='schwer', rl=rolleK(id);
  h+=`<div class="lwname">${stilName(vz.stil)} ${sterneH(vz.sterne)}${M?`<span class="tr">${vz.rt} %</span>`:''}${Z.frost&&vz.stil==='eis'?'<small>nur in dieser Woche</small>':''}</div>`;
  if(!L){const sk=(REIFE_ZONE[rl]||REIFE_ZONE.menge).skala, pz=x=>Math.max(0,Math.min(100,(x-sk[0])/(sk[1]-sk[0])*100)), noch=schwelleText(id,Z.oe), g=M?null:leseGeist(id), Mn=R().min;
    const sw=rl==='sekt'?[LESE_STIL.sekt.von,LESE_STIL.sekt.bis]:(LESE_STIL[rl]||LESE_STIL.menge).filter(s=>Mn[s]<=oeGrenze(id)&&stilDarf(id,s)).map(s=>Mn[s]);
    h+=`<p class="lzl">${X.oe} <em>${M?wbT(X.oeM,{oe:Z.oe,noch}):noch}</em></p><div class="wbbar oebar" role="img" aria-label="${esc(X.oe)}">`
      +(g?`<s style="left:${pz(g[0])}%;width:${Math.max(1.5,pz(g[1])-pz(g[0]))}%"></s>`:'')+`<i style="width:${pz(Z.oe)}%"></i>${sw.filter(o=>o>sk[0]&&o<sk[1]).map(o=>`<u style="left:${pz(o)}%"></u>`).join('')}</div>`
      +(g?`<p class="lgeist">${X.geist}</p>`:'')}
  h+=`<p class="lzl">${X.menge}${M?` <em>${wbT(X.mengeM,{l:num(vz.liter),e:vz.stil==='sekt'?'Flaschen':'l',st:stilName(vz.stil)})}</em>`:''}</p>`
    +`<div class="wbbar menge" role="img" aria-label="${esc(WB_TEXT.menge)}"><i class="u" style="width:${A.u}%"></i><i class="r" style="width:${A.r}%"></i><i class="ue" style="width:${A.ue}%"></i></div>`
    +(M?`<p class="legende">${wbT(X.anteileM,A)+(A.w?wbT(X.weg,A):'')}</p>`:`<p class="legende">${['u','r','ue','weg'].filter(k=>k!=='weg'||A.w).map((k,i)=>`<b class="${k}"></b>${X.legende[i]}`).join('')}</p>`);
  if(M){const zo=REIFE_ZONE[STIL_ZONE[vz.stil]]||REIFE_ZONE.menge; h+=`<p class="lzl">${X.saeure} <em>${wbT(X.saeureW,{sa:num1(Z.sa),a:num1(zo.sa[0]),b:num1(zo.sa[1])})}</em></p>`}
  if(!L&&herbst){const N=restStapel(); if(N) h+=`<div class="lrest"><i>🃏</i><span><b>${wbT(X.rest,{mon:MON[S.monat]})}</b> ${restText(N)}</span></div>`}
  if(!M){const t=leseTipp(id,Z); if(t) h+=`<div class="tipp"><i>💬</i><span>${t}</span></div>`}
  if(L) h+=`<p class="mut lstand">${T.stand}</p>`;   // seit 17.5.3 nur in den Lehrjahren, sonst passt das Fenster nicht ohne Rollen (Annahme von Claude 17.5.3.3)
  const leise=!herbst?'':w<4?`<button class="leise" data-a="leseWarten" data-id="${id}">${T.warten}</button>`:`<button class="leise" data-a="close">${S.monat===11?T.haengenDez:T.haengen}</button>`;
  return frageSheet(h+`${leise?`<div class="btns lleise">${leise}</div>`:''}<div class="btns unten">${w<4||!herbst?`<button class="sec" data-a="close">${T.spaeter}</button>`:''}<button data-a="leseJetzt" data-id="${id}">${T.jetzt}</button></div></div>`)}
const STIL_ART={tafel:'Der',sekt:'Der',kab:'Der',spat:'Die',aus:'Die',ba:'Die',tba:'Die',eis:'Der'};
function leseRat(Z){const a=Z.zeilen[0], n=stilName(a.stil);
  if(Z.zeilen.length<2) return a.stil==='sekt'?'Ein schöner Grundwein für den Sekt.':'Für einen besseren Wein reicht es noch nicht, hier wird es Tafelwein aus allen Trauben.';
  if(a.stil==='eis') return Z.vor===0?'Eiswein gibt es nur in dieser Frost-Woche, er bringt ein Vielfaches.':'Der Tafelwein bringt hier mehr Geld als der Eiswein.';
  return Z.vor===0?`${STIL_ART[a.stil]} ${n} bringt mehr Geld${a.liter<Z.zeilen[1].liter?', obwohl es weniger Liter sind':''}.`:`Der Tafelwein aus allen Trauben bringt hier mehr Geld als ${STIL_ART[a.stil].toLowerCase()} ${n}.`}

// Neues Siegel: Zeile für den nächsten Winzerboten, Album, und die Siegel-Meldung unten im Bild.
// KOMP_LEISE: Beim Monatswechsel und bei der Arbeit der Manager kommt keine Meldung, dann reicht die Zeile im Winzerboten.
let KOMP_LEISE=0, KOMP_Q=[], KOMP_T=0, KOMP_AKT='sorte';
function kompMeldung(){
  KOMP_T=0; const el=$('#ksiegel'), Q=KOMP_Q; KOMP_Q=[];
  if(!el||!S||!Q.length) return;
  const [id,st]=Q[Q.length-1], t=Q.length===1?`Neues Siegel: ${KOMP[id].titel}`:`${Q.length} neue Siegel`, u=Q.length===1?`${KOMP_ST[st]} auf dem Siegelbrett`:Q.map(q=>KOMP[q[0]].titel).join(', ');
  schild({h:`<i class="ksg s${st} an"></i><div><b>${esc(t)}</b><small>${esc(u)}</small></div>`,id,ms:3600,ton:'korken'});
  // Seit 11.5 (Teil D): Bringt das Siegel eine neue Stufe im Ruf des Hauses, folgt deren Meldung, sobald die des Siegels weg ist (seit 16.8.2 über die Schlange).
  if(RUF_M){const k=RUF_M; RUF_M=0; rufMeldung(k)}
}
/* ---- Anzeige: Fenster von unten, aus dem Kellerbuch und aus dem Büro ---- */
const kompSiegel=(st,k)=>`<span class="ksg3${k?' '+k:''}">${[1,2,3].map(i=>`<i class="ksg s${i}${st>=i?' an':''}"></i>`).join('')}</span>`;
function kompZeile(id){
  const D=KOMP[id], st=kompSt(id);
  if(D.wissen) return `<button class="bzeile" data-a="kompEintrag" data-id="${id}"><div class="bz1"><b>${esc(D.titel)}${id==='gebiet_'+S.region?' (dein Gebiet)':''}${lexNeu(id)?'<span class="lneu">Neu</span>':''}</b><span class="kpf">›</span></div><div class="bz2">${esc(kompKurz(id))}</div></button>`;
  return `<button class="bzeile${st?'':' kzu'}" data-a="kompEintrag" data-id="${id}"><div class="bz1"><b>${esc(D.titel)}</b>${kompSiegel(st)}</div>${D.immer?`<div class="bz2">${D.text()}</div>`:''}<div class="${D.immer?'bz3':'bz2'}">${esc(kompNaechst(id))}</div></button>`;
}
// Seit 16.7.3 (Bauplan 16.7, Entscheidung 4, Timos Bild 16): Das Siegelbrett ist eine Karte in den Erfolgen (Kennung 'brett' wie das alte Fenster, Spielführer m5, m6).
// Zu: Siegel in dieser Partie mit Balken. Auf: das Brett mit Holzrahmen und Banner aus Bild 16 (bilder/siegelbrett-rahmen.webp als Rahmen, die Felder zeichnet das Spiel).
// Je Sorte aus KOMP_BRETT ein Abschnitt mit einem Raster runder Felder, je Eintrag eins: das höchste Siegel als Wachs- (Bronze rot, Silber violett, darunter die drei kleinen Siegel)
// beziehungsweise Gold-Siegel, noch keins als leere Prägung. Ein Tipp öffnet den Eintrag (kompEintrag, unverändert). Unter jedem Raster "Als Nächstes" mit kompNaechst() des
// nächsten Eintrags, die Balken je Eintrag stehen im Eintrag. Der Ruf des Hauses steht nur in seiner Karte direkt darüber (Entscheidung 3.2), die Album-Fußnote bleibt unten.
// Bis 16.7.3 war jeder Eintrag eine Zeile mit Balken (kompBrettZeile, kompEtikett), das Gold-Etikett steht im Eintrag.
// Das Motiv im Feld: das Qualitätssiegel der Stufe aus Bild 24 (bilder/siegel-<Stufe>.webp), ohne eigenes Siegel ein Zeichen (SB_SYM).
// Seit 16.7.8 (Maiks Wunsch 25.11.2026): zwei Reihen zu je fünf Feldern, oben die Menge (Federweißer bis Spätlese), unten die Kür (Spitze von Auslese bis Eiswein und
// der Sekt). Je Feld drei Zustände, nur Anzeige (kompSt, kompNaechst unverändert): geholt = Wachs- oder Gold-Siegel wie bisher, als Nächstes dran (.dran) = der Eintrag, den
// "Als Nächstes" nennt, mit hellem Ring, noch nicht dran = leere Prägung blass. In der Kür je Sorte eine Zeile "Als Nächstes", denn Spitze und Sekt laufen getrennt.
// Namen in den Feldern 13 Pixel auf dunklem Schild (Stilfibel, Problem 3), Album-Zeile dunkel auf Papyrus (Problem 2).
const SB_BILD=['qba','kab','spat','aus','ba','tba','eis'], SB_SYM={feder:'🍇',tafel:'🍷',sekt:'🍾'}, SB_KURZ={feder:'Feder&shy;weißer',tafel:'Tafel&shy;wein',qba:'Voll&shy;treffer',spat:'Spät&shy;lese',ba:'Beeren&shy;auslese',tba:'Trocken&shy;beeren&shy;auslese',eis:'Eis&shy;wein'};
const sbName=id=>id==='sekt'?(S.rollen?'Regional-Sekt':'Sekt'):KOMP[id].name;
function sbFeld(id,dran){
  const st=kompSt(id), k=id.replace(/^stufe_/,'');
  return `<button class="sbfeld s${st}${dran?' dran':''}" data-a="kompEintrag" data-id="${id}" aria-label="${esc(sbName(id))}, ${st?KOMP_ST[st]:'noch kein Siegel'}${dran?', als Nächstes dran':''}"><span class="sbrund">${SB_BILD.includes(k)?`<img src="bilder/siegel-${k}.webp" alt="">`:`<i>${SB_SYM[k]||'🍷'}</i>`}</span><small>${SB_KURZ[k]||esc(sbName(id))}</small>${kompSiegel(st,'klein')}</button>`;   // seit 17.9.7.5 auch leer (blass), damit die drei Plätze immer zu sehen sind
}
function vBrett(){
  const z=kompZahlen(), RL=kompRollen(), fr=S.region==='franken', S7=RUF_STUFEN.length, oR=!S.rollen;
  let h='';
  for(const [titel,rls] of [['Menge',['menge']],['Kür',['spitze','sekt']]]){
    const I=rls.flatMap(kompBrettIds), hab=I.reduce((a,id)=>a+kompSt(id),0), NX=rls.map(rl=>[rl,kompBrettIds(rl).find(id=>kompSt(id)<3)]);
    const so=rls.length===1?SORTEN[RL.menge].name:`${SORTEN[RL.spitze].name}, Sekt ${oR?'jeder Sorte':'aus '+SORTEN[RL.sekt].name}`;
    const nz=NX.some(x=>x[1])?NX.map(([rl,nx])=>`<div>${nx?`<b>Als Nächstes</b> · ${esc(sbName(nx))}: ${esc(kompNaechst(nx))}`:`✔ ${rl==='sekt'?'Sekt':'Spitze'}: alle Siegel`}</div>`).join(''):'✔ Alle Siegel dieser Reihe';
    h+=`<section class="sbteil"><h4>${titel}<small>${esc(so)} · ${hab} von ${I.length*3}</small></h4><div class="sbraster">${I.map(id=>sbFeld(id,NX.some(x=>x[1]===id))).join('')}</div>`
      +`<div class="sbnext">${nz}</div></section>`;
  }
  const A=kompAlbumLies(), an=KOMP_ALBUM.filter(id=>A[id]).length, sg=KOMP_ALBUM.reduce((s,id)=>s+Math.min(3,Math.max(0,Math.floor(+A[id]||0))),0), alt=KOMP_ALBUM_ALT.filter(id=>A[id]).length;
  const leg=`<div class="sblegende" aria-hidden="true">${[1,2,3].map(i=>`<span><i class="ksg s${i} an"></i>${KOMP_ST[i]}</span>`).join('')}</div>`;   // seit 17.9.7.5
  const auf=`<div class="sbrett">${leg}${h}</div><p class="fussnote album">📚 Album über alle Partien: ${an} von ${KOMP_ALBUM.length} Weinen entdeckt, ${sg} von ${KOMP_ALBUM.length*3} Siegeln.${alt?`<br>Aus der Zeit vor Version 11.4: ${alt} von ${KOMP_ALBUM_ALT.length} Einträgen.`:''}</p>`;
  return sKarte('brett','Siegelbrett',kBal('🏅 Siegel',z.hab/z.max*100,'',`${z.hab} von ${z.max} in dieser Partie`),auf,{sym:'🏅',buch:'buch',kl:'sbkarte',
    z:wbKv('Siegel in dieser Partie',`${z.hab} von ${z.max}`)+wbKv('Album',`${an} von ${KOMP_ALBUM.length} Weinen`),
    i:`Für die neun Stufen und den Sekt gibt es je drei Siegel, und jeder Eintrag hängt an einer deiner Rebsorten: Federweißer bis Spätlese an der Menge-Sorte, Auslese bis Eiswein an der Spitzen-Sorte, der Sekt an der Sekt-Sorte. Bronze und Silber bringen verkaufte Flaschen, Gold viele Flaschen oder eine Goldmedaille. Mit allen drei Siegeln bekommt der Wein sein Gold-Etikett${fr?', ein Silvaner in Franken den Bocksbeutel':''}. Bei ${RUF_STUFEN.slice(0,-1).join(', ')} und ${RUF_STUFEN[S7-1]} Siegeln steigt der Ruf des Hauses um eine Stufe, jede bringt ${rufProz(1)} % mehr bei jedem Verkauf. Ein Tipp auf ein Siegel zeigt die Geschichte des Weins und was noch fehlt. Die Siegel zählen je Partie, das Album merkt sich deine besten über alle Partien.`});
}
// Seit 16.7.4 (Bauplan 16.7, Entscheidung 5): Das Weinlexikon ist eine Karte unter Wissen im Büro (Kennung 'lexikon'), aufgeklappt die Kapitel-Chips (kompKap) und die Seiten
// (kompZeile) wie bis 16.7.3 im Weinarchiv. Neue Seiten zeigen "Neu" am Titel der Karte und klein an der Kachel Wissen.
function vLexikon(){
  lexInit();
  if(!KOMP_KAP.some(k=>k[0]===KOMP_AKT)) KOMP_AKT='sorte';
  const K=KOMP_KAP.find(k=>k[0]===KOMP_AKT), L=lexSeiten(K[0]), nz=lexNeuZahl();
  return sKarte('lexikon',`${nz?'<span class="lneu">Neu</span> ':''}Weinlexikon`,`<div class="wbunter">${lexAlle().length} Seiten zum Nachlesen, ohne Siegel</div>`+(nz?kHin('',`${nz} ${nz===1?'neue Seite':'neue Seiten'}`):''),
    `<div class="chips kchips">${KOMP_KAP.map(k=>`<button class="chip ${k[0]===KOMP_AKT?'an':''}" data-a="kompKap" data-id="${k[0]}">${k[1]} ${k[2]}${lexSeiten(k[0]).some(lexNeu)?'<i class="lpunkt"></i>':''}</button>`).join('')}</div>
    <h4 class="gk">${K[1]} ${K[3]} · ${L.length} ${L.length===1?'Seite':'Seiten'}</h4><div class="fzl">${L.map(kompZeile).join('')}</div>`,{sym:'📚',buch:'buch',iName:'Weinlexikon',
    z:wbKv('Seiten',lexAlle().length)+(nz?wbKv('Neu',nz):''),
    i:'Alles zum Nachlesen, ohne Siegel: deine Rebsorten, die Edelfäulnis und die Regeln zur Reifezeit, Gebiet und Lagen und die Gefahren. Oben wählst du ein Kapitel, ein Tipp auf eine Seite zeigt ihre Geschichte und was im Spiel gilt. Neue Seiten tragen ein gelbes „Neu“, bis du sie einmal geöffnet hast.'});
}
// Eine Seite: Geschichte, die Zeile "Im Spiel" und bei Einträgen mit Siegeln die drei Bedingungen. Die Geschichte gibt es mit dem ersten Siegel, auf Wissens-Seiten sofort.
// Seit 17.4.5: Seiten aus dem Kapitel "technik" nehmen KOMP_KAP_TECHNIK (zahlen.js), vorher brach kompEintragHtml('form') ab.
function kompEintragHtml(id){
  const D=KOMP[id], w=D.wissen, e=(S.komp||{})[id]||{st:0}, st=w?0:e.st||0, K=KOMP_KAP.find(k=>k[0]===D.kap)||KOMP_KAP_TECHNIK, aid=w?null:kompAlbumId(id), A=aid?Math.floor(+kompAlbumLies()[aid]||0):0;
  const bal=(a,b)=>`<div class="bar g"><i style="width:${Math.min(100,(a||0)/b*100)}%"></i></div>`;
  const bed=(i,extra)=>`<div class="kbed"><i class="ksg s${i}${st>=i?' an':''}"></i><div><b>${KOMP_ST[i]}, ${KOMP_ST_WORT[i]}</b><span>${esc(kompBed(D,e,i))}${extra||''}</span>${st===i-1&&(i<3||D.w[2])?bal(e.f,D.w[i-1]):''}</div></div>`;
  return `${KOMP_BILD(id)?sbild(KOMP_BILD(id)):''}<h3>${K[1]} ${esc(D.titel)}</h3><p class="mut" style="margin:-4px 0 8px">${w?K[3]:(KOMP_BRETT.find(b=>b[0]===D.rl)||[0,K[3]])[1]} · ${w?'zum Nachlesen':st?`${KOMP_ST[st]}, ${KOMP_ST_WORT[st]}`:'noch kein Siegel'}</p>
    <p>${st||w?kompGeschichte(id):'<span class="mut">Die Geschichte dazu gibt es mit dem ersten Siegel.</span>'}</p>
    <div class="hilfe kspiel"><b>📌 Im Spiel</b><br>${D.text()}</div>
    ${w?'':`<p class="mut">${esc(kompZaehlt(id))}</p>${bed(1)}${bed(2)}${bed(3,`${/\.$/.test(kompBed(D,e,3))?'':'.'} Dafür gibt es ${kompBocks(id)?'den Bocksbeutel':'das Gold-Etikett'}.`+(st<2?' Gold zählt erst, wenn du Silber hast.':'')+(e.gm&&!D.w[2]&&st<3?' ✔ Die Goldmedaille hast du schon.':''))}
    ${A>st?`<p class="mut" style="margin-top:8px">📚 Im Album aus einer anderen Partie: ${KOMP_ST[A]}.</p>`:''}`}
    ${e.l?`<div class="kv" style="margin-top:8px"><span>Bisher gelesen</span><span>${num(e.l)} l</span></div>`:''}
    <div class="btns"><button class="sec" data-a="archivGeh" data-id="${w?'lexikon':'brett'}">Zurück</button></div>`;
}
// Seit 11.8: Alle Wege ins frühere Weinkompendium führen ins Weinarchiv, aufs Siegelbrett oder ins Lexikon.
// Seit 16.7.3 (Bauplan 16.7, Entscheidung 9): 'brett' führt ins Büro zu den Erfolgen, klappt die Karte Siegelbrett auf und rollt sie ins Bild
// (Ehrungen "Aufschlagen", Ruf des Hauses, Zurück im Eintrag). Der Name des Befehls bleibt.
function archivGeh(teil){
  if(!S) return; if($('#sheet').classList.contains('an')) closeSheet();
  // Seit 16.7.4 'lexikon' nach Wissen zur Karte Weinlexikon. Seit 16.7.6 gibt es das Weinarchiv nicht mehr, alles andere führt aufs Siegelbrett.
  bueroKarte(teil==='lexikon'?'wissen':'erfolge',teil==='lexikon'?'lexikon':'brett');
}
// Öffnet im Büro einen Bereich mit genau dieser Karte offen (seit 16.7.5). Erst zeichnen, denn render() schließt beim Ortswechsel alle offenen Karten.
function bueroKarte(bereich,id){geh('buero',bereich); render(); FI_AUF.clear(); FI_AUF.add('wb:'+id); render(); bueroRoll(id)}
// Rollt eine Karte im Büro an den oberen Rand unter die Kopfzeile (seit 16.7.3).
function bueroRoll(id){const el=$('#wb_'+id); if(!el) return; const top=($('#top')||{}).offsetHeight||0; window.scrollBy(0,el.getBoundingClientRect().top-top-14)}
// Seit 16.7.6 (Bauplan 16.7, Entscheidung 9) ist das Fenster "Weinarchiv" im Büro (kompFenster) gelöscht, der Zähler steht beim Siegelbrett.
// Der Winzerbote: Themen melden sich mit schlag() in TOP, das wichtigste wird Schlagzeile, der Rest Artikel. FUSS sammelt Kurzes für ganz unten.
let TOP=[], FUSS=[];
// p ist die Wichtigkeit, bild ein Foto aus bilder/, o weitere Angaben (archiv, sonder, gold, ende, liste, stand, wett).
// Version 4.1 bis 8.0: Rat vom alten Winzer, ein Tipp je Ausgabe in den ersten zwei Spieljahren. Seit 8.1 (Paket B, Maik 17.11.2026) gibt es den Rat
// nur noch als Sprechblase des Spielführers, die Ecke im Winzerboten füllt von Anfang an die Rubrik (Annahme Claude).
function ratHtml(b,k){
  const u=!k.sonder&&!k.ende&&b.rub&&typeof b.rub==='object'?b.rub:null;
  return u?`<div class="zrat"><h4>${esc(u.h)}</h4>${esc(u.text)}${u.von?`<br><i>${esc(u.von)}</i>`:''}</div>`:'';
}
const nfZeile=()=>nfName()?`<div class="mut" style="margin-top:8px">Es übernimmt: ${esc(nfName())}.</div>`:'';
function zeigeNachfolger(){
  const f=S.ende.nf, alt=$('#nfname'), name=alt?alt.value:f.name;
  pflichtSheet(`${sbild(GEN_BILD.uebergabe)}<h3>Der letzte Schlüssel</h3><p>Zum letzten Mal liegt der alte Kellerschlüssel auf dem Küchentisch. Mit dieser Übergabe endet die Partie, danach kommt die Chronik.</p>
    <h3>Wer übernimmt?</h3><div class="chips">${[['t','Die Tochter'],['s','Der Sohn']].map(([k,t])=>`<button class="chip ${f.art===k?'an':''}" data-a="nfArt" data-id="${k}">${t}</button>`).join('')}</div>
    <input type="text" id="nfname" maxlength="20" placeholder="${esc(nfVorschlag())}" value="${esc(name)}">
    <div class="btns"><button class="vb" data-a="nfJa">Zum Küchentisch</button></div>`);
}
// Reiter ende: Bild der Übergabe, die Geschichte, die Chronik als Abspann, die Bestenliste und der Knopf für ein neues Spiel.
// Die Chronik: Generationen, der Weg durch die Ränge, die Wahlen, die Weltweinschauen, Spenden mit Stiftung, Medaillen und das Weingut in seinen Stufen.
function vEnde(){
  const E=S.ende, A=S.amt||{}, st=E.stand||{}, C=S.chronik||[], L=bestenZeilen();
  const kv=(a,x)=>`<div class="kv"><span>${a}</span><span>${x}</span></div>`, karte=(t,h)=>h?`<div class="card"><h3>${t}</h3>${h}</div>`:'';
  const wer=(nr,name,art)=>nr===1?(name?`${esc(name)}, ${art==='t'?'die Gründerin':'der Gründer'}`:'die Gründung'):name?`${esc(name)}, ${art==='s'?'der Sohn':'die Tochter'}`:'die nächste Generation';
  const titel=c=>c.ehr?(c.art==='t'?'Ehrenpräsidentin':'Ehrenpräsident'):c.alt?(c.art==='t'?'Altpräsidentin':'Altpräsident'):c.art==='t'&&RAENGE[c.rang].kw||RAENGE[c.rang].kurz;
  const gen=C.map(c=>`<div class="rl"><span>${c.n}.</span><div><b>${c.von} bis ${c.bis}: ${wer(c.n,c.name,c.art)}</b><span class="mut">übergeben als ${titel(c)} mit ${num(c.ans)} Ansehen</span></div></div>`).join('');
  // Ränge: Monat und Jahr aus den Ehrungen (je Aufstieg eine), die Spielzeit aus S.zeitRang.
  const R_=(S.ehrungen||[]).filter(e=>e.a&&e.r!=null).sort((a,b)=>a.r-b.r);
  const raenge=R_.map(e=>{const z=(S.zeitRang||[]).find(x=>x.r===e.r); return kv(esc(e.w&&RAENGE[e.r].w||RAENGE[e.r].name),`${MON[e.m]} ${e.j}${z&&!S.zeitAlt?`<small class="bzs">${zeitTxt(z.s)}</small>`:''}`)}).join('');
  const W=A.wahlen||[], wahlen=W.length?W.map(w=>kv(`${MON[w.m]} ${w.j}${w.geg?' gegen '+esc(w.geg):''}`,`${w.ok?(w.im?'gewonnen':'zurück im Amt'):(w.im?'abgewählt':'verloren')} · ${w.s} zu ${w.marke}`)).join('')
    :`<div class="mut">Zu einer Wahl ist es nicht mehr gekommen.</div>`;
  // Seit 13.6.5: Jahr und Generation des Sieges und jeder Krone, darunter jede Schau mit ihrer Klasse (alte Einträge ohne Klasse wie bisher).
  const WS=A.welt||[], KR=A.kronen||[], kName=k=>(KRONEN.find(K=>K.k===k)||{}).name||'';
  const welt=A.brief?((A.ehren?kv('🎗️ Der Sieg',`${A.ehren.j}${A.ehren.gen?`, ${A.ehren.gen}. Generation`:''}`):'')
    +KRONEN.map(K=>{const x=KR.find(y=>y.k===K.k); return kv(`${K.sym} ${K.name}`,x?`${x.j}, ${x.gen}. Generation`:'nicht geholt')}).join('')
    +(WS.length?WS.map(w=>kv(`${w.j}${w.kl?' · '+kName(w.kl):''}${w.wein?': '+esc(w.wein):''}`,w.platz===1?(w.kl?'👑 Krone':'🌍 Sieg'):w.platz?`Platz ${w.platz}`:'nicht angetreten')).join(''):`<div class="mut">Der Brief kam ${monJahr(A.brief).replace(/^(\S+) /,'im $1 ')}, zu einer Schau ist es nicht mehr gekommen.</div>`))
    :`<div class="mut">Die Weltweinschau kam nie ins Dorf. Dafür hätte es alle ${SPENDEN.length-1} Spenden und eine gewonnene Wahl gebraucht.</div>`;
  const SP=(S.spenden||[]).slice().sort((a,b)=>a.s-b.s), spenden=SP.length?SP.map(x=>kv(esc(spKurz(x.s,x))+(x.st?' (Stiftung)':''),`${MON[x.m]} ${x.j}`)).join('')+(SP.length<SPENDEN.length-1?`<div class="mut">${SP.length} von ${SPENDEN.length-1} Stufen.</div>`:''):'';
  const wein=(S.ehrungen||[]).filter(e=>!e.a&&MED_NAME[e.i]), med=wein.length?`<div class="gold" style="font-size:17px">${ehrSumme(wein)}</div>`:'';
  const stufen=Array.from({length:Math.min(10,S.rang+1)},(_,k)=>`<div style="background-image:url(bilder/${wgBild(k+1,'sommer')}.jpg)"><span>${esc(rangK(k))}</span></div>`).join('');
  const amtZ=A.zeit?`${A.zeit} ${A.zeit===1?'Amtszeit':'Amtszeiten'}`:'';
  return `<div id="ende"><div class="ehero" style="background-image:url(bilder/${ENDE_BILD.best}.jpg)"><div><small>Das beste Ende</small><b>Die Übergabe am Küchentisch</b></div></div>
  <div class="ein">
    <div class="card etext">${endeText().map(x=>`<p>${esc(x)}</p>`).join('')}<p class="mut">${MON[E.m]} ${E.j}: ${esc(S.ich||S.name)} übergibt als ${duN()}. Mehr geht nicht: ${anr('Präsident','Präsidentin')}, alle ${KRONEN.length} Kronen der Weltweinschau, ${ehrP()}.</p></div>
    <div class="card"><h3>📜 Chronik von ${esc(S.name)}</h3>${kv('Gespielt',`${st.jahre} Jahre, ${genNr()} ${genNr()===1?'Generation':'Generationen'}`)}${S.zeit!=null?kv('Spielzeit',zeitTxt(S.zeit)+(S.zeitAlt?' (seit 8.3)':'')):''}${kv('Vermögen',eur(st.verm||0))}${kv('Ansehen',num(st.ans||0))}${amtZ?kv('Im Amt',amtZ):''}${kv('Das Ende',ENDE_NAME[E.art])}${A.ehren?kv('Der Sieg',`${A.ehren.j}${A.ehren.gen?`, ${A.ehren.gen}. Generation`:''}`):''}${E.platz?kv('Bestenliste',`Platz ${E.platz}`):''}</div>
    ${karte('👪 Die Generationen',gen+nfZeile())}${karte('🪜 Der Weg nach oben',raenge)}
    ${stufen?`<div class="card"><h3>🏡 Das Weingut wächst</h3><div class="ewg">${stufen}</div></div>`:''}
    ${karte('🗳️ Die Wahlen im Verband',wahlen)}${karte('🌍 Die Weltweinschau',welt)}${karte('🤝 Für das Dorf',spenden)}${karte('🏅 Medaillen',med)}
    ${L.length?`<div class="card"><h3>🏆 Bestenliste</h3>${L.map(bestenZeile).join('')}</div>`:''}
    <div class="mut" style="margin:0 0 10px">Dieser Spielstand ist abgeschlossen. Er bleibt mit seiner Chronik auf seinem Platz liegen, bis du ihn löschst.</div>
    <div class="btns"><button data-a="titelNeu">Neues Spiel</button><button data-a="menue">Spielstände</button></div>
  </div></div>`;
}
// Das Schriftstück zur Übergabe: Geschichte, Zahlen, dann Tochter oder Sohn und der Vorname. Bis zum Übergeben geht nichts anderes.
// Seit 17.8.3 (Annahme 6): Neben der Geschichte steht dein Gesicht als Vater oder Mutter, älter geworden (elternGesicht), denn am Küchentisch sprichst du zu deinem Kind.
function zeigeErbe(){
  const e=S.erbe, T=GEN_TEXT[e.k]||GEN_TEXT.weiter, alt=$('#erbname'), name=alt?alt.value:e.name, G=elternGesicht();
  pflichtSheet(`${sbild(GEN_BILD.uebergabe)}<h3>${esc(T.t)}</h3><img class="eltgesicht" src="bilder/${G.bild}.jpg" alt="">${T.p().map(x=>`<p>${esc(x)}</p>`).join('')}${e.ratte?'<p>Im Korkenlager wuselt es. Die Kleine heißt natürlich auch Frau Öchsle.</p>':''}
    <p class="mut">Erbschaftssteuer: ${eur(e.steuer)}, ${pz(ERB_STEUER)} von ${eur(e.verm)} Vermögen.${e.kredit?` Davon leiht dir die Bank ${eur(e.kredit)} über ${ERB_LAUFZEIT} Monate, das zählt nicht gegen deinen Kreditrahmen.`:''} Ansehen: ${num(e.ansVor)} vorher, ${num(e.ans)} jetzt. Rang, Fläche, Keller, Wein, Leute und Manager bleiben.</p>
    <h3>Wer übernimmt?</h3><div class="chips">${[['t','Die Tochter'],['s','Der Sohn']].map(([k,t])=>`<button class="chip ${e.art===k?'an':''}" data-a="erbeArt" data-id="${k}">${t}</button>`).join('')}</div>
    <input type="text" id="erbname" maxlength="20" placeholder="${esc(erbeVorschlag())}" value="${esc(name)}">
    <div class="btns"><button class="vb" data-a="erbeJa">Übergeben</button></div>`);
}
// Schriftstück ohne Eingabe (bisher nur der Anfang). S.erz merkt es bis zum nächsten Zeichnen, der Test-Spieler schließt es gleich wieder.
// Von 17.4.1.7 bis 17.4.4.5 kam hier am 1. Januar ein Info-Fenster zum neuen Jahrgang (zeigeJahrgang, Fenster-Plan Neue Fenster Nr. 4).
// Seit 17.4.4.6 (Maiks Entscheidung 5 vom 01.12.2026, Bauplan 17.4.4) bleibt der Jahrgang still, die Texte in JAHRGANG_TEXT warten auf den Siebenschläfer (17.5).
function zeigeErz(){
  const T=GEN_TEXT[S.erz]; S.erz=null; save(); if(!T) return;
  openSheet(`${sbild(GEN_BILD[T===GEN_TEXT.anfang?'anfang':'uebergabe'])}<h3>${esc(T.t)}</h3>${T.p().map(x=>`<p>${esc(x)}</p>`).join('')}${T.mut?`<p class="mut">${esc(T.mut())}</p>`:''}<div class="btns"><button data-a="close">Weiter</button></div>`);
}
// Generationen-Chronik im Büro.
function chronikHtml(){
  const C=S.chronik||[], n=genNr(), e=S.erbe, wer=(nr,name,art)=>nr===1?(name?`${esc(name)}, ${art==='t'?'die Gründerin':'der Gründer'}`:'die Gründung'):name?`${esc(name)}, ${art==='s'?'der Sohn':'die Tochter'}`:'die nächste Generation';
  // Seit 16.7.5 (Bauplan 16.7, Entscheidung 7): Karte in der Familie, zu die Generation und seit wann.
  // Seit 17.8.3 (Annahme 7): Die Gründer-Zeile trägt das Gesicht des Opas (gruenderBild), sobald eine Generation vor dir übergeben hat.
  return bKarte('chronik','Generationen-Chronik',`${C.map(c=>`<div class="rl"><span>${c.n}.</span>${c.n===1?`<img class="rlgesicht" src="bilder/${gruenderBild(c.art)}.jpg" alt="">`:''}<div><b>${c.von} bis ${c.bis}: ${wer(c.n,c.name,c.art)}</b><span class="mut">übergeben als ${c.ehr?(c.art==='t'?'Ehrenpräsidentin':'Ehrenpräsident'):c.alt?(c.art==='t'?'Altpräsidentin':'Altpräsident'):c.art==='t'&&RAENGE[c.rang].kw||RAENGE[c.rang].kurz} mit ${num(c.ans)} Ansehen${c.ende?'':`, Erbschaftssteuer ${eur(c.steuer)}`}</span></div></div>`).join('')}
    ${S.ende?'':`<div class="rl du"><span>${n}.</span><div><b>seit ${genJahr(n-1)}: ${wer(n,S.ich||(e&&e.name),S.anrede?(S.anrede==='w'?'t':'s'):e&&e.art)}</b><span class="mut">${S.flascheAuf?'Die Flasche vom ersten Jahrgang ist getrunken. ':S.gesch&&S.gesch.flasche?'Die Flasche vom ersten Jahrgang liegt noch im Regal. ':''}${amtEhre()?`Letzte Übergabe im Januar ${endeJahr()}`:`Nächste Übergabe im Januar ${genJahr(n)}`}</span></div></div>`}${S.ende?nfZeile():''}`,{
    sym:'📜',kopf:`<div class="wbunter">${S.ende?`${C.length} Generationen, die Partie ist zu Ende`:`Du bist die ${n}. Generation, seit ${genJahr(n-1)}`}</div>`,buch:'generationen',i:`Alle ${GEN_JAHRE} Jahre übernimmt die nächste Generation. Vom Ansehen bleiben ${pz(ERB_ANSEHEN)}, als Ehrenbürger ${pz(SP_ERBE)}, ${pz(ERB_STEUER)} vom Vermögen gehen als Erbschaftssteuer weg, alles andere bleibt. Zu Ende ist die Partie erst mit allen ${KRONEN.length} Kronen der Weltweinschau: Danach übergibst du ein letztes Mal, ohne Erbschaftssteuer, und es folgt die Chronik.`});
}
function bestenZeilen(){
  return besten().map((e,i)=>({platz:i+1,du:S&&e.d===S.bestenD,name:e.ich||e.name,
    sub:`${e.ich?e.name+' · ':''}${e.rang===R_MAX?'👑 ':''}${e.w&&(RAENGE[e.rang]||{}).kw||(RAENGE[e.rang]||RAENGE[0]).kurz} · ${(DIFF[e.schwer]||{}).name||''}${e.gen>1?` · ${e.gen}. Generation`:''}${e.amt?` · ${e.amt} ${e.amt===1?'Amtszeit':'Amtszeiten'}`:''}${ENDE_NAME[e.ende]?' · '+ENDE_NAME[e.ende]:''}${e.sj?` · Sieg ${e.sj}, ${e.sg}. Generation`:''}`,
    rechts:bestenZeit(e)+(e.zs!=null?`<small class="bzs">${zeitTxt(e.zs)}</small>`:'')}));
}
const bestenZeile=x=>`<div class="rl ${x.du?'du':''}"><span>${x.platz}.</span><div><b>${esc(x.name)}</b><span class="mut">${esc(x.sub)}</span></div><b class="rz">${x.rechts}</b></div>`;
function bestenHtml(){
  const L=bestenZeilen();
  return `<div class="card"><h3>🏆 Bestenliste</h3>${L.length?L.map(bestenZeile).join(''):`<div class="mut">Noch leer. ${BESTEN_I}</div>`}</div>`;
}
// Bilanz in der Sonderausgabe: Zahlen, Bestenliste, Knopf für ein neues Spiel.
function endeHtml(k){
  const st=k.stand||{}, L=bestenZeilen();
  const z=(t,w)=>`<div><small>${t}</small><b${String(w).length>10?' class="lang"':''}>${w}</b></div>`;
  return `<div class="zstand">${z('Gespielt',`${st.jahre} Jahre`)}${z('Rang',RAENGE[st.rang]?rangK(st.rang):RAENGE[0].kurz)}${z('Platz',`${st.platz}. von ${S.gegner.length+1}`)}${z('Vermögen',eur(st.verm||0))}${z('Ansehen',num(st.ans||0))}</div>
    ${L.length?`<div class="zart"><h3>Die Bestenliste</h3><div class="zliste">${L.map(x=>`<div class="${x.du?'du':''}"><span>${x.platz}.</span><b>${esc(x.name)}<small>${esc(x.sub)}</small></b><span>${x.rechts}</span></div>`).join('')}</div></div>`:''}
    <div class="zknopf"><button data-a="infoWeiter">Weiterspielen ▶</button> <button data-a="titelNeu">Neues Spiel</button></div>`;
}
function zeigePruefer(){
  const F=panschListe(), max=Math.floor(Math.min(BESTECH_MAX,S.geld)/1000)*1000;
  pflichtSheet(`${sbild('kontrolle')}<h3>🔍 Weinkontrolle</h3><p>Der Prüfer steht im Keller und will dein Kellerbuch sehen. Darin ${F.length===1?'steht ein gepanschter Wein':`stehen ${F.length} gepanschte Weine`}:</p>
    <ul class="kl">${F.map(l=>`<li>${esc(lotName(l))}, ${num(l.liter)}\u00a0l</li>`).join('')}</ul>
    <p class="mut">${F.length===1?'Findet er ihn, wird er vernichtet':'Findet er sie, werden sie vernichtet'}. ${verwarnOffen()?KONTR_TEXT.verwarnErst:`Dazu kommen ${eur(strafeHoehe())} Strafe${strafeAns()?` und ${strafeAns()} Ansehen Abzug`:''}, und fünf Jahre lang kommt er jedes Jahr wieder.`}</p>
    <div class="btns"><button class="vb" data-a="pruefBestechen" ${max<BESTECH_MIN?'disabled':''}>Bestechen</button><button class="vb" data-a="pruefJa">Prüfen lassen</button></div>`);
}
// Alle Texte zum Amt an einer Stelle. k ist der Fall, p sind die gemerkten Zahlen und Namen. Fällt eine Übergabe in denselben Monat,
// schreibt erbeBenennen die Texte mit der neuen Anrede noch einmal (Merkmal amt an der Schlagzeile).
function amtTxt(k,p){
  const P=anr('Präsident','Präsidentin'), AP=altP(), kopf='Der Weinbauverband hat gewählt.';
  const latte=p.neu>p.marke?` Dann liegt die Latte höher: Du brauchst ${p.neu}.`:` Die Latte bleibt bei ${p.neu}.`;
  if(k==='umfrage'){
    const vorn=p.s>=p.marke, klar=p.s>=p.marke+15, hilf=klar?'Das sieht gut aus. Aber die Stimmung bröckelt jeden Monat ein wenig, also bleib sichtbar.'
      :vorn?'Das ist knapp, denn bis zur Wahl bröckelt die Stimmung jeden Monat. Medaillen, ein Hoffest und alles, was Ansehen bringt, halten dich vorn.'
      :'Das reicht nicht. Jetzt helfen Medaillen, ein Hoffest und alles, was Ansehen bringt. Wer es eilig hat, findet im Rathaus auch andere Wege.';
    return {t:klar?(p.im?'Umfrage zur Wahl: Du liegst vorn':'Umfrage zur Wahl: Der Stuhl wackelt'):vorn?'Umfrage zur Wahl: Es wird eng':'Umfrage zur Wahl: Es reicht noch nicht',
      text:`In einem Jahr, im ${p.wann}, wählt der Weinbauverband. ${p.im?`${p.g} ${p.wo} fordert dich heraus.`:`Du trittst gegen ${p.g} an, ${p.gw?'die':'der'} seit deiner Abwahl auf dem Stuhl sitzt.`} In der Umfrage des Winzerboten steht die Stimmung für dich bei ${p.s} von 100, am Wahltag brauchst du ${p.marke}. ${hilf}`};
  }
  if(k==='gewonnen') return {t:`Wiedergewählt: Du bleibst ${P}`,text:`${kopf} Die Stimmung für dich lag bei ${p.s}, gebraucht hast du ${p.marke}. ${p.g} gratuliert mit zusammengebissenen Zähnen. ${p.letzte?`Deine ${p.zeit}. Amtszeit beginnt. Es war deine letzte Wahl: Im Januar ${p.letzte} übergibst du das Weingut.`:`Deine ${p.zeit}. Amtszeit beginnt, die nächste Wahl ist im ${p.wann}.${latte}`}`};
  if(k==='zurueck') return {t:`Zurück auf dem Stuhl: Du bist wieder ${P}`,text:`${kopf} Die Stimmung für dich lag bei ${p.s}, gebraucht hast du ${p.marke}. ${p.g} räumt den Stuhl im Festsaal, das Kissen ist noch warm. ${p.letzte?`Deine ${p.zeit}. Amtszeit beginnt. Es war deine letzte Wahl: Im Januar ${p.letzte} übergibst du das Weingut.`:`Deine ${p.zeit}. Amtszeit beginnt, die nächste Wahl ist im ${p.wann}.${latte}`}`};
  if(k==='verloren') return {t:`Abgewählt: ${p.g} übernimmt den Stuhl`,text:`${kopf} Die Stimmung für dich lag bei ${p.s}, gebraucht hättest du ${p.marke}. ${p.g} ${p.wo} sitzt jetzt auf dem Stuhl im Festsaal. ${amtEhre()?`Den Stuhl bist du los, ${ehrP()} bleibst du, und du`:`Du bist ${AP} und`} behältst alles, was du aufgebaut hast: Rang, Fläche, Geld und Ansehen. ${p.letzte?`Eine weitere Wahl gibt es für dich nicht mehr: Im Januar ${p.letzte} übergibst du das Weingut.`:`Im ${p.wann} wird wieder gewählt. Dann kannst du dir den Stuhl zurückholen${p.neu!=null?(p.neu<p.marke?`, und dafür reichen dann ${p.neu}`:`, dafür brauchst du wieder ${p.neu}`):''}.`}`};
  if(k==='wieder') return {t:`${p.g} bleibt auf dem Stuhl`,text:`${kopf} Die Stimmung für dich lag bei ${p.s}, gebraucht hättest du ${p.marke}. ${p.g} bleibt ${p.gw?'Präsidentin':'Präsident'}, du bleibst ${amtEhre()?ehrP():AP}. ${p.letzte?`Eine weitere Wahl gibt es für dich nicht mehr: Im Januar ${p.letzte} übergibst du das Weingut.`:`Im ${p.wann} wird wieder gewählt.`}`};
  if(k==='skandal') return {t:'Stimmenkauf im Verband aufgeflogen',text:`Ein Umschlag ist am falschen Tisch gelandet. Jetzt weiß der ganze Verband, dass bei ${S.name} Stimmen gekauft werden sollten. Das Geld ist weg, und die Stimmung für dich ist um ${KAUF_STRAFE} gefallen.`};
  return {t:'Im Verband wird jetzt gewählt',text:`Der Weinbauverband hat seine Satzung geändert: Ab sofort wird alle ${WAHL_JAHRE} Jahre gewählt, und auch ${anr('der Präsident','die Präsidentin')} muss sich stellen. Die Stimmung für dich steht bei ${p.s} von 100, deine erste Wahl ist im ${p.wann}. Alles dazu steht im Rathaus im Fenster „Weinbauverband“.`};
}
function zeigePleite(){
  pflichtSheet(`${sbild('pleite')}<h3>Dein Weingut ist pleite</h3><p>Der Gerichtsvollzieher hat gepfändet. Deine Schulden von ${eur(schulden())} lagen dreimal in Folge über dem Kreditrahmen.</p>${(st=>`<h4 class="gk">Was bis hierher geschafft war</h4><div class="kv"><span>Gespielt</span><span>${st.jahre} Jahre, ${genNr()}. Generation</span></div><div class="kv"><span>Rang</span><span>${esc(duN())}</span></div><div class="kv"><span>Platz</span><span>${st.platz}. von ${S.gegner.length+1}</span></div><div class="kv"><span>Ansehen</span><span>${num(st.ans)}</span></div>${S.pleiteP?`<div class="kv"><span>Bestenliste</span><span>Platz ${S.pleiteP}, als pleite</span></div>`:''}`)(endStand())}
    <h4 class="gk">👪 Die Generationen</h4>${pleiteGen()}
    <p class="mut">Der Spielstand bleibt mit allem liegen, bis du ihn löschst. Ein neues Spiel kannst du auch auf einem freien Platz unter „Spielstände“ beginnen.</p>
    <div class="btns"><button class="sec" data-a="menue">Spielstände</button><button data-a="pleiteNeu">Neues Spiel</button></div>`);
}
// Seit 11.7 (A29): die Generationen im Pleite-Fenster, wie in der Chronik, die laufende mit dem Jahr der Pfändung.
function pleiteGen(){
  const C=S.chronik||[], n=genNr(), e=S.erbe;
  const wer=(nr,name,art)=>nr===1?(name?`${esc(name)}, ${art==='t'?'die Gründerin':'der Gründer'}`:'die Gründung'):name?`${esc(name)}, ${art==='s'?'der Sohn':'die Tochter'}`:'die nächste Generation';
  const titel=c=>c.ehr?(c.art==='t'?'Ehrenpräsidentin':'Ehrenpräsident'):c.alt?(c.art==='t'?'Altpräsidentin':'Altpräsident'):c.art==='t'&&RAENGE[c.rang].kw||RAENGE[c.rang].kurz;
  return C.map(c=>`<div class="rl"><span>${c.n}.</span><div><b>${c.von} bis ${c.bis}: ${wer(c.n,c.name,c.art)}</b><span class="mut">übergeben als ${titel(c)} mit ${num(c.ans)} Ansehen</span></div></div>`).join('')
    +`<div class="rl du"><span>${n}.</span><div><b>${genJahr(n-1)} bis ${S.jahr}: ${wer(n,S.ich||(e&&e.name),S.anrede?(S.anrede==='w'?'t':'s'):e&&e.art)}</b><span class="mut">gepfändet als ${esc(rangK(S.rang))} mit ${num(S.ansehen)} Ansehen</span></div></div>`;
}

function neuLies(){const a=$('#nm'), b=$('#nmI'); if(a) NEU.name=a.value; if(b) NEU.ich=b.value}
// Seit 17.3.7.1 (Bauplan 17.3.7, Annahme 5, Fenster-Plan "Info-Fenster"): Die Fenster vor der Partie sind Bedienfenster im Grundmuster (sKarte, Bild aus FENSTER_BILD),
// ohne Sichtbarkeit je Spielstufe. Namen sind beim Start aufgeklappt (AKT.slotNeu), Anrede und Spielstufe zeigen die Wahl wie im Fenster von unten (Rahmen in Weinrot und ✓).
// Je Gebiet eine Karte mit dem Bild gebiet-<Gebiet> links (Vollbild per Tipp), ein Tipp auf den Text wählt das Gebiet und klappt seinen Steckbrief auf (o.textA 'region'),
// das gewählte hat den Rahmen in Weinrot. Kennungen (neu_namen, g_<Gebiet>, neu_mit, neu_schwer) und Befehle (region, neuOpt, start) wie bisher.
function vStart(){
  const namen=`<label class="feld">Dein Name<input type="text" id="nmI" maxlength="30" placeholder="Vorname Nachname" autocomplete="off" value="${esc(NEU.ich||'')}"></label>
    <label class="feld">Name des Weinguts<input type="text" id="nm" maxlength="${NAME_MAX}" placeholder="Rebenreich" autocomplete="off" value="${esc(NEU.name)}"></label>
    <div class="feld">Anrede</div><div class="zwei">${[['m','Herr'],['w','Frau']].map(([k,x])=>`<button class="wahl neuwahl ${NEU.anrede===k?'an':''}" data-a="neuOpt" data-k="anrede" data-v="${k}"><b>${x}</b></button>`).join('')}</div>`;
  const gebiete=Object.entries(REGIONEN).map(([id,r])=>{
    // Seit 13.4.1: statt der Schilder leicht, mittel, riskant der Satz zur Spielweise und bei der Pfalz der Hinweis für die erste Partie.
    const G=GEBIET_TEXT[id], an=NEU.region===id, sb=steckbrief(id,{fen:1,neu:!!ROLLEN_NEU}), kuehl=gebietKlima(r)==='kuehl';
    const hin=an?kHin('gruen','Gewählt'):kuehl?kHin('','Spielt sich schwerer'):G.erst?kHin('grau','Für die erste Partie'):kHin('grau','Tippen zum Wählen');
    return sKarte('g_'+id,r.name,hin+`<div class="wbunter">🎯 ${G.spiel}</div>`,(kuehl?'<div class="wbklein">❄️ Kühles Gebiet: langsamer Öchsle, dafür der beste Eiswein</div>':'')+`<div class="sb">${sb.rumpf}</div>`,
      {klein:sb.art,kl:an?'gan':'',textA:'region',textId:id,buch:'',sym:'🗺️',i:'Das Gebiet bestimmt deine Rebsorten, das Wetter und was sich besonders lohnt. Ein Tipp auf den Namen wählt das Gebiet und zeigt seinen Steckbrief. Gewechselt wird später nicht mehr.'})}).join('');
  const Dn=DIFF[NEU.schwer]||DIFF.mittel;
  return `<div id="top"><div><b>150 Grad Öchsle</b><small>Neues Spiel auf Spielstand ${SLOT+1}</small></div></div><main>
  ${[0,1,2].some(i=>roh(i))?'<div class="btns" style="margin:0 0 18px"><button class="sec klein" data-a="menue">◀ Zu den Spielständen</button></div>':''}
  ${liesAlt(SLOT)?sKarte('neu_alt','Alter Spielstand',kHin('grau','Läuft hier nicht weiter'),`<div class="wbklein">${ALT_SATZ}</div>`,{klein:esc(liesAlt(SLOT).name||''),buch:'',sym:'📜',i:ALT_SATZ}):''}
  ${sKarte('neu_namen','Deine Namen',`<div class="wbunter">${NEU.anrede==='w'?'Frau':'Herr'} ${esc(NEU.ich||'ohne Namen')}</div><div class="wbunter">🏡 ${esc(NEU.name||'Rebenreich')}</div>`,namen,{klein:'Für Vertrag und Urkunden',buch:'',sym:'✍️',i:'Dein Name steht auf dem Kaufvertrag, auf jeder Urkunde, in der Bestenliste, in der Chronik und im Winzerboten. Der Name des Weinguts steht am Hof, in der Rangliste und in den Schlagzeilen. Die Anrede bestimmt, ob du Winzer oder Winzerin, Inhaber oder Inhaberin bist. Übernimmt später dein Kind, ersetzt sein Name deinen.'})}
  ${gebiete}
  ${sKarte('neu_mit','Mitspieler',`<div class="wbunter">🍇 3 Computer-Winzer</div>`,`<div class="wbklein">Die Vorsichtige, der Qualitätsfanatiker und der Zocker.</div><div class="wbklein">🔒 Online mit Freunden, kommt später</div>`,{klein:'Wer mit dir spielt',buch:'',sym:'🍇',i:'Du spielst gegen drei Computer-Winzer: die Vorsichtige, den Qualitätsfanatiker und den Zocker. Sie spielen nach denselben Regeln wie du und wollen auch Präsident werden. Später kannst du hier Freunde einladen.'})}
  ${''/* Seit 13.7.7: Die Meisterprüfung bleibt ausgegraut, bis auf diesem Gerät einmal in den Gesellenjahren übergeben wurde. */}
  ${sKarte('neu_schwer','Schwierigkeit',kHin('gruen',Dn.name)+`<div class="wbunter">${Dn.kurz}</div>`,`<div class="zwei stufu">${Object.entries(DIFF).map(([id,d])=>{const zu=id===MEISTER_STUFE&&!meisterFrei();
    return `<button class="wahl neuwahl stufk ${NEU.schwer===id&&!zu?'an':''}" data-a="neuOpt" data-k="schwer" data-v="${id}"${zu?' disabled':''}><small>${d.kurz}</small><b>${d.name}</b>${zu?`<em class="sperr">🔒 ${MEISTER_SPERRE}</em>`:''}</button>`}).join('')}</div><div class="wbklein">${Dn.text}</div>`,{klein:'Deine Spielstufe',buch:'',sym:'🎚️',
    i:Object.values(DIFF).map(d=>`<b>${d.name}:</b> ${d.text}`).join('<br>')+(meisterFrei()?'':`<br><br>Die ${DIFF[MEISTER_STUFE].name} wartet, bis du einmal in den ${DIFF[MEISTER_VON].name}n ein Weingut an die nächste Generation übergeben hast. Das merkt sich dein Gerät über alle Partien, und es reist mit „Als Datei sichern“ mit.`)+`<br><br>Bis zum Präsidenten dauert es rund 100 bis 120 Spieljahre, danach kommen noch die Jahre im Amt. Alle ${GEN_JAHRE} Jahre übernimmt die nächste Generation, Präsident wird meist erst dein Enkel. Gespeichert wird nach jedem Monat, du kannst also jederzeit aufhören.`})}
  ${''/* Seit 12.6.8 (Maik 21.11.2026): keine Frage "Mit Spielführer?" mehr, jede neue Partie startet mit Spielführer, ausschalten geht im Büro. */}
  <div class="btns"><button data-a="start">Spiel starten</button></div></main>`;
}
// Liste der drei Speicherplätze: weiterspielen, neu anfangen, als Datei sichern, aus Datei laden, löschen.
// Seit 17.3.7.1 (Bauplan 17.3.7, Annahme 5): je Platz eine Karte im Grundmuster (Kennung slot_<Platz>), links das Weingut des Spielstands in seiner Stufe und Jahreszeit,
// ein leerer Platz zeigt den Torbogen, ein Stand vor 13 die Erbschaft. Zugeklappt Name, Gebiet und Stand, aufgeklappt die Knöpfe wie bisher (Befehle unverändert).
// Darunter Bestenliste und Ton als Karten wie im Büro, die Fußnoten in heller Schrift auf dem Holz.
function vSlots(){
  const titelVon=o=>o.amt&&o.amt.ehren?(o.anrede==='w'?'Ehrenpräsidentin':'Ehrenpräsident'):o.amt&&!o.amt.im?(o.anrede==='w'?'Altpräsidentin':'Altpräsident'):(RAENGE[o.rang]||RAENGE[0]).kurz;
  const slot=i=>{const o=lies(i), alt=liesAlt(i), id='slot_'+i, T=`Spielstand ${i+1}`, si={buch:'',sym:'💾',i:'Gespeichert wird von selbst nach jedem Monat. Mit „Als Datei sichern“ bekommst du eine Datei, die du aufheben oder auf ein anderes Gerät mitnehmen kannst.'};
    if(alt) return sKarte(id,esc(alt.name||T),kHin('grau','Läuft hier nicht weiter'),`<div class="wbklein">${ALT_SATZ}</div>`+kKn(pk('slotNeu','Neues Spiel','',{id:i}),pk('slotWegFrage','Löschen','',{id:i,wag:1})),{...si,klein:T,bild:'erbschaft'});
    if(!o) return sKarte(id,T,'<div class="wbunter">Neues Spiel oder aus Datei laden</div>',kKn(pk('slotNeu','Neues Spiel','',{id:i}),pk('slotDatei','Aus Datei laden','',{id:i,sec:1})),{...si,klein:'Leerer Platz',bild:'titel'});
    const st=Math.min(10,(+o.rang||0)+1), jz=JZ[+o.monat]||'sommer';
    return sKarte(id,esc(o.name),(o.ende?kHin('grau',ENDE_NAME[o.ende.art]||'beendet'):'')+`<div class="wbunter">${esc(MON[o.monat]||'')} ${esc(o.jahr)} · ${REGIONEN[o.region].name}</div><div class="wbunter">${titelVon(o)}${o.ende?'':' · '+eur(+o.geld||0)}</div>`,
      kKn(pk('slotLaden',o.ende?'Chronik ansehen':'Weiterspielen','',{id:i}))+kKn(pk('slotSichern','Als Datei sichern','',{id:i,sec:1}),pk('slotWegFrage','Löschen','',{id:i,wag:1})),{...si,klein:T,bild:wgBild(st,jz)})};
  return `<div id="top"><div><b>150 Grad Öchsle</b><small>Spielstände</small></div></div><main>
  ${[0,1,2].map(slot).join('')}
  ${(L=>sKarte('besten','Bestenliste',`<div class="wbunter">${L.length?`${L.length} ${L.length===1?'Partie':'Partien'}, vorn ${esc(L[0].name)}`:'Noch leer'}</div>`,L.length?L.map(bestenZeile).join(''):`<div class="wbklein">Noch leer. ${BESTEN_I}</div>`,{buch:'',sym:'🏆',i:BESTEN_I}))(bestenZeilen())}
  ${sKarte('ton','Ton',`<div class="wbunter">🎵 Musik ${musikText()} · 🔔 Geräusche ${TON.fx?'an':'aus'}</div>`,tonZeilen(),{buch:'',sym:'🎵',i:'Musik „an“ spielt durchgehend, „kurz“ spielt beim Wechsel zwischen den Orten ein paar Sekunden, „aus“ ist still. Mit den Reglern stellst du Musik und Geräusche getrennt leiser oder lauter.'})}
  <p class="holzfuss">Gespeichert wird von selbst nach jedem Monat. Mit „Als Datei sichern“ bekommst du eine Datei, die du aufheben oder auf ein anderes Gerät mitnehmen kannst.</p>
  <p class="holzfuss">Bilder, Musik und Geräusche sind mit KI erstellt (Musik mit Treblo, Geräusche mit ElevenLabs, elevenlabs.io).</p></main>`;
}
// Seit 17.3.6.1 (Entscheidung 6): nur die Liste, sie steht aufklappbar im Rang-Block (kbRangBlock), bis dahin mit Überschrift in "Dein Stand".
function rangLeiter(){const r=S.rang;
  return `<div class="rleiter">${RAENGE.map((x,i)=>{const k=i<r?'ok':i===r?'jetzt':'zu';
    return `<div class="rgl ${k}"><b>${k==='ok'?'✓':k==='jetzt'?'▸':'🔒'}</b><span>${k==='jetzt'?duK():rangK(i)}</span>${k==='zu'?`<small>${LEITER[i]}</small>`:''}</div>`}).join('')}</div>`}
// Seit 16.7.2 ist vRang() gelöscht (Fenster "Aktueller Rang" aus Aktuelles, seit 16.3.5 ungenutzt), sein Inhalt steht in der Karte "Dein Rang" im Büro (bueroRang).
// Version 10.0: Balken der Stimmung von 0 bis 100, der Strich ist die Marke des Herausforderers.
function amtBalken(){const A=S.amt, s=stimmZ(); return `<div class="bar stb ${s>=A.marke?'':'g'}"><i style="width:${s}%"></i><u style="left:${A.marke}%"></u></div>`}
// Seit 10.1: Zeile zur Weltweinschau in der Rang-Karte, erst nach dem Brief. Seit 16.7.2 als kleine Zeile (die Wertezeile brach bei 375 Pixeln um).
function weltZeile(){
  const A=S.amt; if(!A||!A.brief) return '';
  // Seit 13.6.3: Kronen und was gerade ansteht.
  return `<div class="wbklein">🌍 Weltweinschau: ${A.ehren?`alle Kronen, die letzte ${A.ehren.j}`:`${kronen().length} von ${KRONEN.length} Kronen · ${schauAnm()?'Anmeldung diesen Monat':S.schau?'Schau im '+MON[WELT_MONAT]:'Anmeldung im '+wettNaechst('welt')}`}</div>`;
}
// Seit 16.6.3 (Bauplan 16.6, Entscheidungen 4 und 5.1, 5.2): Karte "Weltweinschau" im Kartenbaustein, die Schau steht nur noch hier (nicht mehr in "Wettbewerbe").
// Zu: Hinweis (Rot "Anmelden nur diesen Monat" unter derselben Bedingung wie bisher die rote Zeile), Balken der Kronen. Auf: die drei Kronen mit Jahr und Generation,
// welche dran ist, Favorit, und direkt über dem Anmelde-Knopf (schau, unverändert) der Kronen-Hinweis aus kroneFehltText: Rot, solange angemeldet werden kann,
// sonst grau, leer, wenn nichts fehlt (Maik 25.11.2026, Entwurf Punkt 7).
function vWeltschau(){
  const A=S.amt; if(!A||!A.brief) return '';
  const T=WB_TEXT.stadt, H=T.hin, kl=A.ehren?null:S.schau?S.schau.kl:kroneKl(), s=S.schau, K=kl!=null?KRONEN[kl]:null, an=schauAnm(), nk=kronen().length;
  const z=KRONEN.map((X,i)=>{const x=kronen().find(y=>y.k===X.k); return `<div class="kv"><span>${x?'✅':i===kl?'▶️':'⏳'} ${X.sym} ${X.name}</span><span>${x?`${x.j}, ${x.gen}. Gen.`:i===kl?'dieses Jahr':'danach'}</span></div>`}).join('');
  const satz=!K?`Alle ${KRONEN.length} Kronen geholt, die letzte ${A.ehren.j}. Als ${ehrP()} trittst du nicht mehr an.`
    :`${kroneText(K)} ${an?(s.ein?`Angemeldet: ${esc(s.ein.name)}. Tauschen geht bis zum Monatsende.`:'Angemeldet wird nur diesen Monat.'):s?`${s.ein?`Angemeldet: ${esc(s.ein.name)}.`:'Kein Wein angemeldet.'} Die Schau ist im ${MON[WELT_MONAT]}.`:`Angemeldet wird im ${wettNaechst('welt')}, die Schau ist im ${MON[WELT_MONAT]}.`}`;
  const n=an?S.lots.filter(l=>schauFaehig(l)).length:0, kf=K?kroneFehltText(kl):'';
  const hw=!K?['gruen',H.schauFertig]:an?(s.ein?['gruen',wbT(H.schauAn,{name:esc(s.ein.name)})]:['rot',H.schauJetzt]):s?(s.ein?['gruen',wbT(H.schauAn,{name:esc(s.ein.name)})]:['grau',H.schauKein]):['grau',wbT(H.schauNaechst,{m:wettNaechst('welt')})];
  const kopf=kHin(...hw)+kBal(T.kronen,nk/KRONEN.length*100,'',`${nk} von ${KRONEN.length}${K?` · ${K.sym} ${K.name}`:''}${s&&!an&&K?` · ${wbT(H.schauIm,{m:MON[WELT_MONAT]})}`:''}`);
  const auf=z+`<div class="wbklein">${satz}</div>${K?`<div class="kv"><span>⭐ Der Favorit</span><span>${esc(K.fav.split(',')[0])}</span></div><div class="wbklein"><small>${esc(K.gesch||'')}</small></div>${A.schauB||(s&&s.ein)?'':`<div class="wbklein">Die erste Krone gibt es im ${MON[WELT_MONAT]} nach deiner ersten Anmeldung im ${MON[WELT_ANM]}.</div>`}`:''}`
    +(kf?`<div class="skrone${an?' rot':''}">${esc(kf)}</div>`:'')
    +kKn(an&&pk('schau',s.ein?'Tauschen':n?'Wein anmelden':'Ansehen','',{sec:!!s.ein||!n}));
  return sKarte('weltschau',T.weltschau,kopf,auf,{
    z:wbKv(T.kronen,`${nk} von ${KRONEN.length}`)+(K?wbKv('Dran',`${K.sym} ${K.name}`):''),
    i:`Jedes Jahr im ${MON[WELT_MONAT]} ist Weltweinschau auf dem Dorfplatz, angemeldet wird im ${MON[WELT_ANM]}. Es geht um eine Krone nach der anderen: ${KRONEN.map(X=>`die ${X.name} mit ${X.was}`).join(', ')}. Verlierst du, ist im nächsten Jahr dieselbe Krone dran, gewonnene Kronen bleiben, auch nach einer Abwahl. Jede Krone bringt ${KRONE_ANS} Ansehen.${KRONEN.filter(X=>X.sorten).map(X=>KRONE_SORTE_TEXT.info.replace('{krone}',X.name)).join('')} Mit der dritten wirst du ${ehrP()}, danach kommen die letzte Übergabe und die Chronik.`});
}
// Karte "Weinbauverband" im Rathaus, nur mit Amt (im Amt oder abgewählt). Seit 16.6.3 im Kartenbaustein: zu Hinweis zur Stimmung (Rot im Wahlkampf, wenn sie nicht reicht,
// wie bisher die rote Zeile) und der Balken der Stimmung mit der Marke (amtBalken). Auf: Amtszeiten, nächste Wahl, Herausforderer, die zwei Schlüssel zur Weltweinschau
// (kurze Etiketten, die Zeile "Verband: eine gewonnene Wahl" brach bei 375 Pixeln um), die Übergabe und der Knopf "Stimmen kaufen" (stimmKauf). Die Regeln im Info-Panel.
function vVerband(){
  const T=WB_TEXT.stadt, H=T.hin, A=S.amt, s=stimmZ(), kampf=amtKampf(), g=amtGegner(), st=!A.im&&S.gegner.find(x=>x.id===A.stuhl), frei=KAUF_MAX-A.kauf;
  const hw=kampf?(s>=A.marke?['gruen',H.stimmGut]:['rot',H.stimmSchlecht]):wahlAus()?['grau',H.keineWahl]:['grau',wbT(H.umfrage,{m:monJahr(A.wahl-WAHL_UMFRAGE)})];
  const kopf=kHin(...hw)+`<div class="wbunter">${T.stimmung} ${s} von 100 · ${A.im?'am Wahltag':'für die Rückkehr'} ${A.marke}</div>${amtBalken()}`;
  const auf=`<div class="kv"><span>${A.im?'Deine Amtszeit':'Amtszeiten bisher'}</span><span>${A.zeit}${A.im?'.':''}</span></div>
    <div class="kv"><span>Nächste Wahl</span><span>${wahlAus()?'keine mehr':monJahr(A.wahl)}</span></div>
    ${st?`<div class="kv"><span>Auf dem Stuhl</span><span>${esc(st.name)}</span></div>`:kampf&&g?`<div class="kv"><span>${gFrau(g)?'Herausforderin':'Herausforderer'}</span><span>${esc(g.name)}</span></div>`:''}
    <h4 class="gk">Der Weg zur Weltweinschau</h4>
    <div class="kv"><span>${keyDorf()?'✅':'🔑'} Dorf</span><span>${keyDorf()?'erledigt':`${SPENDEN.length-1-stAnzahl()} von ${SPENDEN.length-1} Spenden`}</span></div>
    <div class="kv"><span>${keyVerband()?'✅':'🔑'} Verband</span><span>${keyVerband()?'erledigt':'eine Wahl gewinnen'}</span></div>
    ${A.brief?`<div class="kv"><span>🌍 Weltweinschau</span><span>${A.ehren?'alle Kronen':`${kronen().length} von ${KRONEN.length} Kronen`}</span></div>`:`<div class="wbklein">Mit beiden Schlüsseln kommt der Brief: Dann ist die Weltweinschau jedes Jahr im ${MON[WELT_MONAT]} bei dir im Dorf, mit ${KRONEN.length} Kronen nacheinander.${keyDorf()?'':' Verpasste Spenden holt unten die Stiftung nach.'}</div>`}
    <h4 class="gk">Die Übergabe</h4>
    ${A.ehren?`<div class="kv"><span>Letzte Übergabe</span><span>Januar ${endeJahr()}</span></div><div class="wbklein">Mit ihr endet die Partie, es folgt die Chronik.</div>`
      :`<div class="kv"><span>Nächste Generation</span><span>Januar ${genJahr(genNr())}</span></div><div class="wbklein">Zu Ende ist die Partie erst mit allen ${KRONEN.length} Kronen der Weltweinschau. Bis dahin übernimmt alle ${GEN_JAHRE} Jahre die nächste Generation und tritt weiter an.</div>`}`
    +(kampf?`<div class="wbklein">${frei<=0?`Mehr als ${KAUF_MAX} Käufe je Wahl gehen nicht.`:`Noch ${frei} von ${KAUF_MAX} Käufen. Jeder fliegt mit ${pz(KAUF_SKANDAL)} auf.`}</div>`
      +kKn(pk('stimmKauf',T.stimmKauf,eur(KAUF_PREIS),{klein:`+${KAUF_PLUS} Stimmung`,wag:1,aus:frei<=0,arm:S.geld<KAUF_PREIS})):'');
  return sKarte('verband',T.verband,kopf,auf,{buch:'wahl',
    z:wbKv(T.stimmung,`${s} von 100`)+wbKv(A.im?'Am Wahltag brauchst du':'Für die Rückkehr',A.marke),k:kampf?wbKv(T.stimmKauf,eur(KAUF_PREIS)):'',
    i:`Als ${anr('Präsident','Präsidentin')} musst du dein Amt alle ${WAHL_JAHRE} Jahre verteidigen. Es zählt die Stimmung im Verband: Liegt sie am Wahltag auf oder über der Marke (der Strich im Balken), bleibst du im Amt. Gewürfelt wird nicht.<br><br><b>Was die Stimmung hebt:</b> alles, was Ansehen bringt, zum Beispiel Medaillen, ein Hoffest, Sekt oder eine saubere Weinkontrolle. Von jedem gewonnenen Ansehen gehen ${pz(STIMM_PLUS)} auf die Stimmung. Nur das Ansehen aus der Stiftung fürs Dorf zählt nicht.<br><b>Was sie drückt:</b> Jeder Monat kostet ${String(STIMM_MONAT).replace('.',',')}, und von jedem Abzug beim Ansehen gehen ${pz(STIMM_MINUS)} auf die Stimmung.<br><br><b>Die Marke:</b> Dein Herausforderer ist der stärkste Gegner. Bei der ersten Wahl brauchst du ${MARKE_START}, nach jeder gewonnenen Wahl ${MARKE_PLUS} mehr, höchstens ${MARKE_MAX}. Nach jeder gewonnenen Wahl startet die Stimmung wieder bei ${STIMM_START}. Als ${anr('Ehrenbürger','Ehrenbürgerin')} startest du immer ${SP_STIMM} Punkte höher.<br><br><b>Wahlkampf:</b> Ein Jahr vor der Wahl bringt der Winzerbote die Umfrage. Ab dann kannst du hier Stimmen kaufen: ${eur(KAUF_PREIS)} vom Konto für ${KAUF_PLUS} Punkte, höchstens ${KAUF_MAX} Mal je Wahl. Jeder Kauf fliegt mit ${pz(KAUF_SKANDAL)} auf, dann ist das Geld weg und die Stimmung fällt um ${KAUF_STRAFE}. Auch der Herausforderer spielt im Wahlkampf nicht immer sauber.<br><br><b>Abgewählt:</b> Der Herausforderer übernimmt den Stuhl, du behältst alles andere. Die Stimmung startet dann bei ${STIMM_ALT}, die Marke sinkt um ${MARKE_ABWAHL} (nie unter ${MARKE_START}), und bei der nächsten Wahl kannst du dir den Stuhl zurückholen.<br><br><b>Weltweinschau:</b> Mit zwei Schlüsseln holst du sie ins Dorf. Dorf: alle ${SPENDEN.length-1} Spenden, verpasste holt die Stiftung fürs Dorf nach. Verband: eine gewonnene Wahl, auch eine Rückkehr zählt. Dann ist jeden ${MON[WELT_MONAT]} Schau, und du meldest in der Karte „Weltweinschau“ einen verkaufsreifen Prädikatswein oder Sekt an, gern auch jedes Jahr denselben. Platz 1 macht dich ${anr('zum Ehrenpräsidenten','zur Ehrenpräsidentin')}.<br><br><b>Übergabe:</b> Als ${anr('Präsident','Präsidentin')} übergibst du nur noch einmal, danach endet die Partie mit der Chronik. Die Familie wartet damit bis zum Januar nach deiner zweiten Wahl. Mit „Weingut übergeben“ gehst du früher, wann du willst. Erbschaftssteuer fällt dabei nicht an.`});
}
function ranglisteHtml(){
  return rangListe().map((x,i)=>`<div class="rl ${x.du?'du':''}"><span>${i+1}.</span><div><b>${esc(x.name)}</b><span class="mut">${esc(x.sub)}<br>${x.du?duK():x.stuhl?(x.w?'Präsidentin':'Präsident'):x.rang===R_MAX?(x.w?'Herausforderin':'Herausforderer'):x.w&&RAENGE[x.rang].kw||RAENGE[x.rang].kurz} · ${num(x.ans)} Ansehen · ${x.ha} ha · ${eur(x.verm)}<br>${x.du&&S.amt?`🗳️ Stimmung ${stimmZ()} · ${wahlAus()?'keine Wahl mehr':'Wahl im '+monJahr(S.amt.wahl)}`:x.stuhl?'🪑 sitzt auf dem Stuhl im Festsaal':bisZiel(x.rang)}</span></div></div>`).join('');
}
// Seit 16.7.2 Karte "Dein Rang" im Büro bei den Erfolgen, Kennung 'rangliste' wie das alte Fenster (Spielführer k09, z2-06).
// Seit 17.3.6.1 (Bauplan 17.3.6, Maik 26.11.2026 "Unter Erfolge gehört es aber nicht", Entscheidung 6 vom 01.12.2026): nur noch die Rangliste mit dem Platz unter den anderen Winzern.
// Rang, Balken und Abstand zur nächsten Stufe stehen im Rang-Block auf dem Klemmbrett, Stimmung im Verband und Rangleiter ebenda. Makler-Hinweis und Knopf zum Weinbauverband
// entfallen (Annahme 1), beide stehen im Rathaus. Zu: Platz und wer vor dir steht. Auf: was die Gegner treiben, der Stuhl im Festsaal und die ganze Liste (ranglisteHtml).
// Das i nennt die Generation wie bisher.
function bueroRang(){
  const T=RANG_TEXT, L=rangListe(), platz=L.findIndex(x=>x.du)+1, vor=L[platz-2];
  const kopf=`<div class="wbunter">📊 ${wbT(T.platz,{p:platz,n:L.length})}${vor?`, ${wbT(T.vor,{name:esc(vor.name)})}`:`, ${T.fuehrst}`}</div>`;
  const auf=[GEGNER_AKT[aktNr()-1],weltFormZeile()].filter(Boolean).map(t=>`<div class="wbklein">${t}</div>`).join('')
    +(S.sieger&&!S.amt?`<div class="wbklein">🪑 Auf dem Stuhl im Festsaal: ${esc(S.sieger)}</div>`:'')
    +`<div class="fzl">${ranglisteHtml()}</div>`;
  const gen=`Du bist die ${genNr()}. Generation, ${amtEhre()?`die letzte Übergabe ist im Januar ${endeJahr()}`:`die nächste übernimmt im Januar ${genJahr(genNr())}`}.<br><br>`;
  return sKarte('rangliste',T.rangliste,kopf,auf,{klein:duN(),sym:'📊',buch:'ziel',z:wbKv('Platz',`${platz} von ${L.length}`),
    i:gen+`Hier stehst du mit deinen Gegnern. ${RANGL_I} Wie weit es bis zum nächsten Rang ist, zeigt der Rang-Knopf auf dem Klemmbrett.`});
}
// "Weiter bis etwas ansteht": blättert ruhige Monate am Stück, höchstens zwölf. Hält an, sobald sprungHalt() einen Grund nennt,
// oder einer Warnung beim Weiterblättern. SPRUNG trägt die Schlagzeilen der übersprungenen Monate in die letzte Zeitung ("Kurz gemeldet").
let SPRUNG=[];
function lohnAngebot(k){const n=S.angebot[k], lage=lohnLage(n);return `<span class="${lage==='günstig'?'gruen':lage==='teuer'?'rot':''}">${eur(n)}, ${lage}</span>`}
function marktBericht(){
  const z=[];
  if(S.monat<=2) z.push(['Reben',proz(S.rebenF||1)+(S.rebenAng?`, ${SORTEN[S.rebenAng].name} ${proz(1-REBEN_ANGEBOT)}`:'')]);
  z.push(['Fassraum',`${eur2(fassPreis())} je Liter, ${proz(S.fassF||1)}`],['Flaschen',`${eur2(flaschePreis())} je Stück, ${proz(S.flaschF||1)}`],['Erntehelferinnen',eur(S.angebot.helfer)+' im Monat'],['Kellerleute',eur(S.angebot.lagerarb)+' im Monat'],['Weinpreise',proz(S.markt)]); if((DIFF[S.schwer]||{}).land) z.push(['Landpreise',proz(S.landF||1)]);
  if(S.lage) z.push([S.lage.typ==='mode'?SORTEN[S.lage.sorte].name:'Weinskandal',`${proz(S.lage.f)}, noch ${S.lage.rest} ${S.lage.rest===1?'Monat':'Monate'}`]);
  return '<h4>Marktbericht</h4>'+z.map(x=>`<div class="zz"><b>${x[0]}</b>${x[1]}</div>`).join('');
}
// Öchsle am Stock, ab August, solange noch Trauben hängen.
function oeBericht(){
  const kurz=f=>f.gelesen?'gelesen':f.menge<=0?'keine Trauben':`${Math.round(f.oe)}°${f.plus>0?` (+${f.plus})`:''} · ${num(f.menge)}\u00a0l${f.edel?' · edelfaul':''}`;
  return '<h4>Öchsle am Stock</h4>'+weinberge().filter(id=>S.felder[id].reben).map(id=>`<div class="zz"><b>${dot(id)}${SORTEN[id].name}</b>${kurz(S.felder[id])}</div>`).join('');
}
// Die Infoseite als Zeitung "Der Winzerbote". Das Bild der Jahreszeit liegt dahinter, die Zeitung beginnt etwa auf halber Höhe.
function vMonat(){
  let b=S.bericht||{titel:`${MON[S.monat]} ${S.jahr}`,zeilen:[]};
  // Alte Spielstände kennen nur Zeilen: Die erste wird zur Schlagzeile.
  if(!b.kopf){const z=b.zeilen||[]; b={...b,kopf:z.length?{t:z[0],text:''}:{t:FLAUTE[S.monat],text:FLAUTE_TEXT[S.monat]},art:[],zeilen:z.slice(1)}}
  // Seit 17.3.7.3 (Bauplan 17.3.7, Annahme 3, Maik 26.11.2026 "nur der Kauf und vielleicht das Wetter"): Die erste Ausgabe (Nr. 1) zeigt nur die Meldung zum Kauf und das Wetter.
  // Artikel, Rubrik, Markt, "Dein Weingut" und Fußzeilen werden weiter erzeugt (zeitung), hier nur nicht gezeichnet, ab Nr. 2 ist alles wie bisher.
  // Der Wortlaut des Weggelassenen steht in _geschichte entwurf.md unter "Aus 17.3 für 17.8", für den Spielführer.
  const erst=b.nr===1&&!b.kopf.sonder&&!b.kopf.ende;
  const k=b.kopf, W=erst?[]:b.wetter||[], E=erst?[]:(b.ehr||[]).filter(e=>!e.a), bild=monatBild(), Z=erst?[]:b.zeilen||[], F=erst?[]:b.fuss||[];
  // Version 9.0: Weingut der eigenen Stufe. Beginnt eine neue Jahreszeit, liegt erst die alte darunter (S.bildJz merkt sich die zuletzt gezeigte), außer im Monat eines Aufstiegs.
  const wg=/^weingut-/.test(bild), st=wgStufe(), jz=JZ[S.monat], wech=wg&&S.bildJz&&S.bildJz!==jz&&!wgAuf(S.feier)?wgBild(st,S.bildJz):null;
  const blur=wg&&!wgGross(st)?`<div class="iblur" style="background-image:url(bilder/${bild}.jpg)"></div>`:'';
  const hinten=blur+(wech?`<div class="ibild" style="background-image:url(bilder/${wech}.jpg)"></div><div class="ibild ineu" style="background-image:url(bilder/${bild}.jpg);--jzd:${JZ_DAUER}ms"></div>${teilchen(jz)}`
    :`<div class="ibild" style="background-image:url(bilder/${bild}.jpg)"></div>`);
  const foto=(x,kl)=>x.bild&&/^[\w-]+$/.test(x.bild)?`<div class="zfoto ${kl||''} ${x.archiv?'archiv':''} ${x.gold?'gold':''}" style="background-image:url(bilder/${x.bild}.jpg)"></div>`:'';
  const liste=x=>x.liste?`<div class="zliste">${x.liste.map(r=>`<div class="${r.du?'du':''}"><span>${esc(r.platz)}.</span><b>${r.m?esc(r.m)+' ':''}${esc(r.name)}</b><span>${esc(r.p)} P.</span></div>`).join('')}</div>`:'';
  // Artikel: höchstens ein kleines Foto, und nie dasselbe wie oben.
  let frei=1;
  const art=(erst?[]:b.art||[]).map(a=>{const f=(frei||a.foto)&&a.bild&&a.bild!==k.bild?(a.foto||(frei=0),foto(a,'klein')):''; return `<div class="zart">${f}<h3>${esc(a.t)}</h3>${a.text?`<p>${esc(a.text)}</p>`:''}${liste(a)}</div>`}).join('');
  const haengt=S.monat>=7&&weinberge().some(id=>S.felder[id].menge>0&&!S.felder[id].gelesen);
  const nah=wg?nahBild(st):null;
  // Seit 16.2.1: Kachel Boden wie die Sorten-Karten (wbDuengNoetig, wbDuengRot), bis 16.1 Rot und Düngen ist dran unter 80.
  const bodenW=weinberge().filter(id=>S.felder[id].reben>0), bodenRot=bodenW.some(wbDuengRot), bodenDran=bodenW.some(id=>duengOffen(id)&&!helferDuengt(id)&&wbDuengNoetig(id));
  const rechts=`<h4>Dein Weingut</h4>${nah?`<div class="zluft gross" style="background-image:url(bilder/${nah[0]}.jpg)"></div><div class="znah">${nah[2]}</div>`:wg?`<div class="zluft${wgGross(st)?' gross':''}" style="background-image:url(bilder/${bild}.jpg)"></div>`:''}<div class="zvier"><div class="zz"><b>Rang</b>${duK()}</div><div class="zz"><b>Boden</b><span class="${bodenRot?'rot':''}">${bodenMin()}\u00a0%${bodenDran?', Düngen ist dran':''}</span></div>
    <div class="zz"><b>Ansehen</b>${num(S.ansehen)}</div><div class="zz"><b>Konto</b><span class="${S.geld<0?'rot':''}">${eur(S.geld)}</span></div></div>`;   // Seit 10.2.1 zwei Spalten: Rang und Ansehen links, Boden und Konto rechts (Maik 19.11.2026)
  return `<div id="info" class="${wg?'wg'+(wgGross(st)?' gross':'')+(wech?' jzw':''):bild}">${hinten}<div class="iverl"></div>
  <div class="zt"><div class="zkopf"></div><div class="zmitte">
    <div class="ztitel">Der Winzerbote</div>
    <div class="zleiste"><span>${R().name}</span><span>${esc(b.titel)}</span><span>Nr. ${b.nr||1}</span></div>
    ${k.sonder?'<div class="zsonder">Sonderausgabe</div>':''}
    <h1 class="zschlag">${esc(k.t)}</h1>${foto(k)}
    ${k.text?`<p class="zlead ${/^\p{L}/u.test(k.text)?'init':''}">${esc(k.text)}</p>`:''}
    ${E.map(e=>`<div class="zehr"><span>${esc(e.i)}</span><b>${esc(e.t)}</b></div>`).join('')}
    ${liste(k)}${k.ende?endeHtml(k):''}
    <div class="zwetter"><div><small>Wetter heute</small>${wetterText()}</div><div><small>Vorhersage ${MON[(S.monat+1)%12]}</small>${progText()}</div></div>
    ${erst?'':ratHtml(b,k)}${art}
    ${W.length?`<div class="zart"><h3>Aus dem Weinberg</h3><ul>${W.map(z=>`<li>${esc(z)}</li>`).join('')}</ul></div>`:''}
    ${Z.length?`<div class="zart"><h3>Kurz gemeldet</h3><ul>${Z.map(z=>`<li>${esc(z)}</li>`).join('')}</ul></div>`:''}
    ${erst?'':`<div class="zzwei"><div>${haengt?oeBericht():marktBericht()}</div><div>${rechts}</div></div>`}
    ${F.length?`<div class="zfussz">${F.map(t=>`<p>${esc(t)}</p>`).join('')}</div>`:''}
  </div><div class="zende"></div></div>
  <div class="ifuss"><button data-a="infoWeiter">${k.schluss?'Zum Küchentisch':k.ende?'Weiterspielen':'Weiter'} ▶</button></div><div class="ischw"></div></div>`;
}
// ---- Version 7.2: Aufstiegsfeier nach dem Winzerboten, seit 7.7 mit Geschichte und auch beim Spielstart ----
// FSTUFE 0 ist die Bild-Bühne mit dem Kapitel, 1 die Urkunde (beim Start der Kaufvertrag). FT hält die Zeitgeber für Siegel und Freischaltungen.
// S.feier: {von, zu} beim Aufstieg (mehrere Ränge in einem Monat: Bühne und Kapitel vom höchsten), {start:1} beim Spielstart, platz = Platz in der Bestenliste.
let FSTUFE=1, FT=[];
// Die Bild-Bühne: Standbild mit Schwenk und Zoom (still = ruhig und unscharf hinter der Urkunde), darüber später das stumme Video aus 8.1.
// Das Video spielt einmal und bleibt auf dem letzten Bild stehen. Fehlt es (zum Beispiel ohne Internet), bleibt das bewegte Bild.
function szeneHtml(k,still){
  const z=SZENEN[k], vid=!still&&SZENE_VIDEO.includes(z.video);
  return `<div class="fbild ${still?'still':'bewegt'}" style="background-image:url(bilder/${z.bild}.jpg);--p0:${z.p0};--p1:${z.p1};--o:${z.o};--s:${z.s}"></div>`
    +(vid?`<video class="fvid" src="bilder/${z.video}.mp4" poster="bilder/${z.bild}.jpg" muted playsinline autoplay preload="auto" onerror="this.remove()"></video>`:'');
}
// Seit 11.7 (A13, Maik 20.11.2026): Bei einem Aufstieg über mehrere Ränge kommen die Kapitel aller neuen Ränge nacheinander auf dieselbe Bühne,
// jedes mit dem Rang als Zwischenzeile. Bild und Überschrift bleiben beim höchsten Rang.
function feierKapitel(F){
  const p=s=>`<p>${esc(s)}</p>`;
  if(F.start||F.von==null||F.zu-F.von<2) return kapitel(feierSzene(F)).map(p);
  const L=[]; for(let r=F.von+1;r<=F.zu;r++) L.push(`<p class="fzw">${esc(rangN(r))}</p>`,...kapitel(r).map(p));
  return L;
}
// Kurzer Schnitt aus Schwarz beim Wechsel zwischen Zeitung, Feier und Aktuelles.
function schnitt(){const s=document.createElement('div');s.className='schnitt';document.body.appendChild(s);setTimeout(()=>s.remove(),600)}
// Die Urkunde zum Rang. Seit 17.8.3 (Bauplan 17.8.3, Entscheidung 5 und Annahme 4) im Hochformat auf Timos Blatt (urkHochHtml), der Rangname steht im verzierten Feld,
// darunter der Name, unten Inhaber, Monat und Gebiet. Bis 17.8.2 quer auf urkunde.webp mit "Urkunde" als Titel, "Der Weinbauverband ernennt", Name und "zum Rang".
// Seit 7.9 steht der eigene Name auf der Urkunde. p ist der Stand beim Stempeln (Name und Anrede), alte Urkunden ohne Namen nennen den Inhaber des Weinguts.
const urkHoch=(kopf,name,unten,kl,w)=>urkHochHtml(kopf,name?`<b class="uname">${esc(name)}</b>`:`${w?'die Inhaberin':'den Inhaber'} von<br><b>${esc(S.name)}</b>`,
  `${name?`${w?'Inhaberin':'Inhaber'} von ${esc(S.name)}<br>`:''}${unten}`,kl);
function urkHtml(i,m,j,kl,p){
  p=p||{n:S.ich||'',w:frau()?1:0};
  const rn=p.w&&RAENGE[i].w||RAENGE[i].name;
  // Seit 8.3 steht auf der Urkunde zum Präsidenten die Spielzeit bis dahin.
  const z=i===R_MAX&&(S.zeitRang||[]).find(x=>x.r===i), zt=z?`<br><i>Spielzeit ${zeitTxt(z.s)}${S.zeitAlt?' (seit 8.3)':''}</i>`:'';
  return urkHoch(`<p>Der Weinbauverband ernennt ${p.w?'zur':'zum'}</p><b class="urang${rn.length>20?' lang':''}">${esc(rn)}</b>`,p.n,`${MON[m]} ${j} · ${esc(REGIONEN[S.region].name)}${zt}`,kl,p.w);
}
// Seit 17.3.7.2 (Bauplan 17.3.7, Annahme 1): Baustein für die Urkunde im Hochformat auf Timos leerem Blatt (Bild 25, bilder/vertrag-leer.webp).
// kopf steht im Rahmen unter dem Band (Titel, Anlass, Name), mitte darunter über der Zierlinie (zwei Zeilen), unten unter der Zierlinie (bis drei Zeilen).
// Das rote Siegel fällt wie bei der alten Urkunde auf das gemalte Siegel. Seit 17.8.3 nutzen ihn alle Urkunden: Rang, Spenden ab dem Gemeindehaus, Ehrenbürger,
// Kronen und Ehrenpräsident. Nur der Brief der Weltweinschau bleibt quer auf urkunde.webp, weil er eine Einladung ist und auf dem Blatt "Urkunde" im Band steht.
const urkHochHtml=(kopf,mitte,unten,kl)=>`<div class="urk hoch${kl?' '+kl:''}"><div class="utext">${kopf}</div><div class="umitte"><p>${mitte}</p></div><div class="uunten"><p>${unten}</p></div><div class="usiegel"></div></div>`;
// Version 7.7: Kaufvertrag beim Spielstart, seit 17.3.7.2 auf dem leeren Blatt im Hochformat (urkHochHtml) mit denselben Angaben wie bisher: im Rahmen der Name,
// darüber das Weingut, Gebiet und Datum, unter der Zierlinie, was gekauft ist. Seit 17.8.3 (Annahme 5): Ohne deinen Namen steht dort der Name des Weinguts, nie eine leere Stelle.
function vertragHtml(){
  return urkHochHtml(`<div class="utitel">Kaufvertrag</div><p>Verkauft an</p><b class="uname">${esc(S.ich||S.name||'dein Weingut')}</b>`,
    `${S.ich?`<b>Weingut ${esc(S.name)}</b><br>`:''}${esc(REGIONEN[S.region].name)} · Sommer ${START_JAHR-1}`,'drei Hektar Weinberg, ein alter Gewölbekeller und eine Untermieterin im Keller','vertrag neu');
}
// Seit 10.2: funken = goldene Funken statt bunter Schnipsel, beim Sieg der Weltweinschau.
function konfetti(n,funken){
  const F=funken?['#f0c75a','#ffe39a','#e8b84a','#fff4d0']:['#f0c75a','#d9a520','#fbeede','#9b2a4a','#e8b84a'];
  return `<div class="konf${funken?' funken':''}">${Array.from({length:n},(_,k)=>`<i style="left:${(k*37+11)%100}%;animation-delay:${((k*.29)%4).toFixed(2)}s;animation-duration:${(4.2+(k%5)*.7).toFixed(1)}s;background:${F[k%F.length]};transform:rotate(${k*47%360}deg)"></i>`).join('')}</div>`;
}
function vSpFeier(){
  // Mit Maiks Holzbogen schwenkt die Bühne am Handy langsam von links nach rechts über den Balken mit dem Spruch, die Karte steht unten.
  const B=SP_BILD.bogen, pos=B?'--p0:20% 50%;--p1:75% 50%;--o:50% 22%;--s:1.06':'--p0:45% 50%;--p1:55% 50%;--o:50% 45%;--s:1.15';
  const bild=k=>`<div class="fbild ${k}" style="background-image:url(bilder/${bogenBild()}.jpg);${pos}"></div>`;
  if(FSTUFE===0) return `<div id="feier" class="buehne${B?' unten':''}" data-a="feierAlle">${bild('bewegt')}<div class="fglanz"></div>${konfetti(12)}<div class="fverl"></div>
    <div class="fkarte"><small>🤝 Auf dem Dorfplatz</small><h2>Das Dorf sagt Danke!</h2>${spKapitel().map(s=>`<p>${esc(s)}</p>`).join('')}</div>
    <div class="ifuss"><button data-a="feierWeiter">Zum Ehrenbrief ▶</button></div><div class="ischw"></div></div>`;
  const P=[['⭐',`${SPENDEN[8].ans} Ansehen`],['🪵','Der Holzbogen auf dem Dorfplatz, im Rathaus jederzeit anzusehen'],['👪',`Bei der nächsten Übergabe bleiben ${pz(SP_ERBE)} statt ${pz(ERB_ANSEHEN)} vom Ansehen`],['🗳️',`Im Verband startet die Stimmung für dich bei ${STIMM_START+SP_STIMM} statt ${STIMM_START}`]];
  return `<div id="feier" class="urkseite">${bild('still')}<div class="fdunkel"></div>${konfetti(6)}
    <div class="fin"><div class="fkopf">Herzlichen Glückwunsch!</div>${spEhrHtml(8,'neu')}
    ${SP_BILD.bogen?'':`<div class="spspruch hell">„${SP_SPRUCH}“</div>`}${spTafel()}
    <div class="fliste"><h3>Das bringt dir der Dank des Dorfs</h3>${P.map((p,n)=>`<div style="animation-delay:${(2.8+n*.8).toFixed(2)}s"><span>${p[0]}</span>${esc(p[1])}</div>`).join('')}</div></div>
    <div class="ifuss"><button data-a="feierEnde">Danke schön 🥂</button></div><div class="ischw"></div></div>`;
}
function spFeierStart(){
  if(FSTUFE===0){
    const el=$('#feier'), karte=$('#feier .fkarte');
    if(matchMedia('(prefers-reduced-motion:reduce)').matches) return el.classList.add('alle');
    [...karte.querySelectorAll('p')].forEach((p,n)=>FT.push(setTimeout(()=>{p.classList.add('da'); karte.scrollTop=karte.scrollHeight},(1.4+n*SATZ_TAKT)*1000)));
    return;
  }
  FT.push(setTimeout(()=>fx('stempel'),2000));
  for(let k=0;k<3;k++) FT.push(setTimeout(()=>fx('klick'),2800+k*800));
}
// Bei der Wende erst nach dem Rauszoomen überblenden.
function vWachs(F){
  // Seit 10.2.1 auch beim Spielstart nach dem Kaufvertrag: Hof 1 im Sommer blendet in die Jahreszeit des Startmonats über, dann kommt der Winzerbote (Maik 19.11.2026).
  // Seit 17.3.7.3 (Annahme 2, Maik 26.11.2026): Der Satz beim Überblenden erklärt den Sprung vom Sommer in den Januar (START_NOTAR), bis dahin "Viel Arbeit, aber jetzt gehört er dir.".
  if(F.start){const bs=(z,kl)=>`<div class="wbild ${kl}" style="background-image:url(bilder/${wgBild(1,z)}.jpg);--wr:1.5"></div>`;
    return `<div id="feier" class="buehne wachs wtor" data-a="wachsAlle">${bs('sommer','walt')}${bs(JZ[S.monat],'wneu')}<div class="fverl"></div>
    <div class="fkarte"><small>🏡 ${esc(S.name)}</small><h2><span class="wvon">Gekauft im Sommer</span><span class="wzu">${MON[S.monat]} ${S.jahr}: Es geht los</span></h2>
    <p class="wsatz">${wbT(START_NOTAR,{jz:JZ_NAME[JZ[S.monat]]||'Winter'})}</p></div>
    <div class="ifuss"><button data-a="feierEnde">Zum Winzerboten ▶</button></div><div class="ischw"></div></div>`}
  const a=F.von+1, b=F.zu+1, rn=i=>esc(frau()&&RAENGE[i].w||RAENGE[i].name);
  const bild=(st,kl)=>`<div class="wbild ${kl}${wgGross(st)?' gross':''}" style="background-image:url(bilder/${wgBild(st,'sommer')}.jpg);--wr:${wgGross(st)?1.777:1.5}"></div>`;
  const art=b<=4?' wtor':a<=4?' wwende':' wlang';
  return `<div id="feier" class="buehne wachs${art}" data-a="wachsAlle">${bild(a,'walt')}${bild(b,'wneu')}<div class="fverl"></div>
    <div class="fkarte"><small>🏡 Dein Weingut wächst</small><h2><span class="wvon">${rn(F.von)}</span><span class="wzu">${rn(F.zu)}</span></h2>
    <p class="wsatz">${b===5?'Dein Gut ist zu groß für das Tor geworden.':b===10?'Das ganze Gut hat sich herausgeputzt.':'Schau dich um, was alles neu ist.'}</p></div>
    <div class="ifuss"><button data-a="feierBuehne">Zur Feier ▶</button></div><div class="ischw"></div></div>`;
}
const wfBild=(b,kl)=>`<div class="fbild ${kl}" style="background-image:url(bilder/${b}.jpg);${WF_POS[b]||''}"></div>`;
// Der Brief der Weltweinschau und die Urkunde zum Ehrenpräsidenten, im Stil der Urkunde.
function briefHtml(){
  return `<div class="urk vertrag neu"><div class="utext"><div class="utitel">Einladung</div><p>Die Weltweinschau bittet</p><b class="uname">${esc(S.ich||S.name)}</b><p>${S.ich?esc(S.name)+' und das ganze Dorf':'und das ganze Dorf'}<br>um die Ehre, Gastgeber zu sein</p><small>${weltAus()?'':`Jeden ${MON[WELT_MONAT]} ab ${wettNaechst('welt').split(' ')[1]} · `}${esc(REGIONEN[S.region].name)}</small></div><div class="usiegel"></div></div>`;
}
// Seit 13.6.3: Urkunde zu einer Krone der Weltweinschau, Wortlaut seit 13.8. Seit 17.8.3 beide im Hochformat (urkHoch), Krone und Titel im verzierten Feld.
function kroneUrkHtml(K){return urkHoch(`<p>Die Weltweinschau ehrt mit der</p><b class="urang">${esc(K.name)}</b>`,S.ich,`${MON[S.monat]} ${S.jahr} · Weltweinschau im eigenen Dorf`,'neu',frau())}
function ehrUrkHtml(){const w=frau();
  return urkHoch(`<p>Der Weinbauverband ernennt ${w?'zur':'zum'}</p><b class="urang">${esc(ehrP())}</b>`,S.ich,`${MON[S.monat]} ${S.jahr} · Weltweinschau im eigenen Dorf`,'neu',w);
}
function vWeltFeier(){
  const C=weltFeier(), n=C.B.length, last=FSTUFE>=n-1;
  if(FSTUFE<n){
    const b=C.B[FSTUFE], weiter=!last?['weltWeiter','Weiter ▶']:C.schrift?['weltWeiter',S.feier.welt==='brief'?'Zum Brief ▶':'Zur Urkunde ▶']:['feierEnde',C.knopf];
    return `<div id="feier" class="buehne${b.unten?' unten':''}" data-a="feierAlle">${wfBild(b.bild,'bewegt')}${b.ruhig?'':'<div class="fglanz"></div>'}${b.konf?konfetti(b.konf,b.funken):''}<div class="fverl"></div>
    <div class="fkarte">${b.etik||''}<small>${b.ort}</small><h2>${esc(b.h)}</h2>${b.p.map(s=>`<p>${esc(s)}</p>`).join('')}</div>
    <div class="ifuss"><button data-a="${weiter[0]}">${weiter[1]}</button></div><div class="ischw"></div></div>`;
  }
  return `<div id="feier" class="urkseite">${wfBild(C.B[0].bild,'still')}<div class="fdunkel"></div>${konfetti(S.feier.welt==='sieg'?12:6,S.feier.welt==='sieg')}
    <div class="fin"><div class="fkopf">${C.kopf}</div>${C.schrift}
    <div class="fliste"><h3>${C.titel}</h3>${C.P.map((p,k)=>`<div style="animation-delay:${(2.8+k*.8).toFixed(2)}s"><span>${p[0]}</span>${esc(p[1])}</div>`).join('')}</div></div>
    <div class="ifuss"><button data-a="feierEnde">${C.knopf}</button></div><div class="ischw"></div></div>`;
}
function weltFeierStart(){
  const C=weltFeier(), el=$('#feier');
  if(FSTUFE<C.B.length){
    if(FSTUFE===0&&S.feier.welt==='sieg'&&TON.musik==='aus') FT.push(setTimeout(()=>fx('fanfare'),250));
    const karte=$('#feier .fkarte');
    if(matchMedia('(prefers-reduced-motion:reduce)').matches) return el.classList.add('alle');
    [...karte.querySelectorAll('p')].forEach((p,n)=>FT.push(setTimeout(()=>{p.classList.add('da'); karte.scrollTop=karte.scrollHeight},(1.4+n*SATZ_TAKT)*1000)));
    return;
  }
  FT.push(setTimeout(()=>fx('stempel'),2000));
  for(let k=0;k<C.P.length;k++) FT.push(setTimeout(()=>fx('klick'),2800+k*800));
}
function vFeier(){
  if(S.feier&&S.feier.welt) return vWeltFeier();
  if(S.feier&&S.feier.spende) return vSpFeier();
  const F=S.feier||{von:Math.max(0,S.rang-1),zu:S.rang}, i=F.zu, k=feierSzene(F);
  if(FSTUFE===-1) return vWachs(F);
  if(FSTUFE===0) return `<div id="feier" class="buehne" data-a="feierAlle">${szeneHtml(k)}<div class="fglanz"></div>${konfetti(konfN(k))}<div class="fverl"></div>
    <div class="fkarte"><small>${SZENEN[k].ort}</small><h2>${k?`Du bist jetzt ${esc(rangN(i))}!`:'Die Anzeige'}</h2>${feierKapitel(F).join('')}</div>
    <div class="ifuss"><button data-a="feierWeiter">${k?'Zur Urkunde':'Zum Kaufvertrag'} ▶</button></div><div class="ischw"></div></div>`;
  const P=F.start?startPunkte():feierPunkte(F.von,i);
  return `<div id="feier" class="urkseite">${szeneHtml(k,1)}<div class="fdunkel"></div>${konfetti(konfN(k)>>1)}
    <div class="fin"><div class="fkopf">${F.start?'Auf gute Nachbarschaft!':'Herzlichen Glückwunsch!'}</div>${F.start?vertragHtml():urkHtml(i,S.monat,S.jahr,'neu')}
    ${F.platz?`<p class="fgruss">🏆 Du stehst jetzt in der Bestenliste auf Platz ${F.platz}.</p>`:''}
    <div class="fliste">${F.start?'<h3>Damit fängst du an</h3>':''}${P.map((p,n)=>p[2]==='h'?`<h3 style="animation-delay:${(2.8+n*.8).toFixed(2)}s">${esc(p[1])}</h3>`:`<div style="animation-delay:${(2.8+n*.8).toFixed(2)}s"><span>${p[0]}</span>${esc(p[1])}</div>`).join('')}</div></div>
    <div class="ifuss"><button data-a="feierEnde">${F.start?'Anpacken 💪':'Anstoßen 🥂'}</button></div><div class="ischw"></div></div>`;
}
// Töne passend zu den Bewegungen: das Siegel fällt nach 1,6 s (Stempel bei 2 s), dann ab 2,8 s alle 0,8 s ein Punkt mit leisem Klick (7.3 ruhiger, vorher 0,9 s und 0,45 s).
// Version 7.3: Die Fanfare hängt an den Geräuschen und spielt nur bei ausgeschalteter Musik (sonst läuft die Aufstiegsmusik).
// Seit 7.7 kommt sie bei jedem Aufstieg auf der Bühne, beim Spielstart nicht.
function feierStart(){
  feierStopp();
  if(S.feier&&S.feier.welt) return weltFeierStart();
  if(S.feier&&S.feier.spende) return spFeierStart();
  const F=S.feier||{von:S.rang-1,zu:S.rang};
  if(FSTUFE===-1){const el=$('#feier'); FT.push(setTimeout(()=>el.classList.add('neu'),matchMedia('(prefers-reduced-motion:reduce)').matches?300:el.classList.contains('wwende')?WACHS_WENDE:WACHS_WECHSEL)); return}
  if(FSTUFE===0){
    if(TON.musik==='aus'&&!F.start) FT.push(setTimeout(()=>fx('fanfare'),250));
    // Das Kapitel kommt Satz für Satz im Takt der Geschichte, die Karte wächst dabei nach oben. Ohne Bewegung steht alles gleich da.
    const el=$('#feier'), karte=$('#feier .fkarte');
    if(matchMedia('(prefers-reduced-motion:reduce)').matches) return el.classList.add('alle');
    [...karte.querySelectorAll('p')].forEach((p,n)=>FT.push(setTimeout(()=>{p.classList.add('da'); karte.scrollTop=karte.scrollHeight},(1.4+n*SATZ_TAKT)*1000)));
    return;
  }
  const n=F.start?startPunkte().length:feierPunkte(F.von,F.zu).length;
  FT.push(setTimeout(()=>fx('stempel'),2000));
  for(let k=0;k<n;k++) FT.push(setTimeout(()=>fx('klick'),2800+k*800));
}
function urkWand(){
  const U=(S.ehrungen||[]).map((e,n)=>[e,n]).filter(([e])=>e.a&&urkRang(e)>=0);
  if(!U.length) return `<div class="mut">Noch keine. Der erste Aufstieg führt zum ${RAENGE[1].name}, dann hängt hier deine erste Urkunde.</div>`+spWand();
  return `<div class="uwand">${U.map(([e,n])=>`<button class="umini" data-a="urkunde" data-n="${n}"><b>${esc(e.w&&RAENGE[urkRang(e)].kw||RAENGE[urkRang(e)].kurz)}</b><small>${e.j?`${MON[e.m].slice(0,3)} ${e.j}`:''}</small></button>`).join('')}</div><div class="mut" style="margin-top:6px">Tipp auf eine Urkunde, dann siehst du sie groß.</div>`+spWand();
}
// Version 9.0: Fenster "Mein Weingut" im Büro neben den Urkunden. Ein großes Sommerbild, darunter 10 Knöpfe für die Stufen (Maik 18.11.2026, ohne Regler für die Jahreszeit).
// Start bei der aktuellen Stufe. Die nächste Stufe (Schloss) steht als dunkler Schatten mit Rangname da, die übrigen Knöpfe sind grau und gehen nicht.
// WG_SICHT hält die gewählte Stufe bis zum nächsten Monat. Geladen wird nur das Sommerbild der gezeigten Stufe.
let WG_SICHT=null;
// Seit 10.2.1 "Dein Rang": nur die erreichten Ränge und der nächste mit Schloss, dahinter "+ x weitere" und darunter der Name des nächsten Rangs (Maik 19.11.2026).
function wgFenster(){
  const max=S.rang+1, n=Math.min(10,max+1), rest=10-n, nx=max<10?RAENGE[max]:null;
  // Seit 16.7.5: Karte in der Familie, zu die Stufe des Weinguts, aufgeklappt Bild und Knöpfe wie bisher (wgStart zeichnet das Bild nach dem Aufklappen).
  return bKarte('meingut','Mein Weingut',`<div class="wgbild"><div class="wgl"></div><div class="wgsch"></div><div class="wgtxt"></div></div>
    <div class="wgregler"><b>Dein Rang</b></div><div class="wgst">${Array.from({length:n},(_,k)=>`<button class="klein" data-a="wgSt" data-st="${k+1}">${k+1>max?'🔒':k+1}</button>`).join('')}${rest>0?`<span class="mut wgrest">+ ${rest} weitere</span>`:''}</div>
    ${nx?`<div class="mut wgnx">Nächster Rang: 🔒 <b>${esc(frau()&&nx.w||nx.name)}</b></div>`:''}`,
    {sym:'🏡',buch:'ziel',kopf:`<div class="wbunter">Stufe ${max} von 10${nx?` · als Nächstes ${esc(frau()&&nx.w||nx.name)}`:''}</div>`,i:'Mit jedem Rang wächst dein Weingut. Unten tippst du auf einen Rang und siehst, wie dein Weingut damals aussah. Der nächste Rang bleibt im Dunkeln, bis du aufsteigst.'});
}
// Zeichnet Bild, Text und Knöpfe der gewählten Stufe, ohne das Büro neu aufzubauen (die Seite springt nicht).
function wgZeig(){
  const b=document.querySelector('.wgbild'); if(!b) return; const max=S.rang+1, st=Math.min(wgSicht().st,10), zu=st>max, rn=esc(frau()&&RAENGE[st-1].w||RAENGE[st-1].name);
  b.classList.toggle('zu',zu); b.style.setProperty('--wgz',`url(bilder/${wgBild(st,'sommer')}.jpg)`);
  if(!zu) b.querySelector('.wgl').style.backgroundImage=`url(bilder/${wgBild(st,'sommer')}.jpg)`;
  b.querySelector('.wgtxt').innerHTML=zu?`<i>🔒</i><b>${rn}</b>Nächster Rang`:`<b>${rn}</b>Stufe ${st} · ${wgSeit(st-1)}`;
  (b.closest('.fen')||b.parentNode).querySelectorAll('.wgst button[data-st]').forEach(x=>x.classList.toggle('sec',+x.dataset.st!==st));
}
// Seit 16.7.5 (Bauplan 16.7, Entscheidung 7.1): die Namenstafel oben in der Familie, Teil 3 des Weingut-Panoramas mit dem Schild-Text aus tafelText (PANO_TAFEL.buero.familie, bis 16.9 gut.familie).
// Das Bild steht still, ohne Gleiten und Zoomen, so vergrößert, dass die Tafel vier Fünftel der Breite füllt.
function ntafelZeig(){const b=document.querySelector('.ntafel>i'); if(!b||b.dataset.ok) return; b.dataset.ok=1;
  const T=PANO_TAFEL.buero.familie, W=b.parentNode.clientWidth, H=b.parentNode.clientHeight, k=W*.8/(T[2]-T[0]);
  b.style.cssText=`width:${PANO_BILD[0]*k}px;height:${PANO_BILD[1]*k}px;left:${W/2-(T[0]+T[2])/2*k}px;top:${H/2-(T[1]+T[3])/2*k}px;background-image:url(bilder/${PANO_TEILE.gut.aktuell}.jpg)`;
  tafelText(b,T)}
function wgStart(){const b=document.querySelector('.wgbild'); if(!b||b.dataset.ok) return; b.dataset.ok=1; wgZeig()}
// Seit 8.2: unter den Urkunden die Ehrungen für die Spenden, Schilder rund, ab Stufe 5 als kleine Urkunde.
function spWand(){
  const E=(S.spenden||[]).slice().sort((a,b)=>a.s-b.s); if(!E.length) return '';
  return `<div class="mut" style="margin:12px 0 6px">Dank für deine Spenden</div><div class="uwand spw">${E.map(e=>{const D=SPENDEN[e.s];
    return `<button class="${e.s<=4?'spmini m-'+D.ehre:'umini'}" data-a="spEhre" data-n="${e.s}"><b>${esc(spFuge(spKurz(e.s,e)))}</b><small>${e.s<=4?e.j:`${MON[e.m].slice(0,3)} ${e.j}`}</small></button>`}).join('')}</div>`;
}
const sterne=n=>`<span class="sterne">${'★'.repeat(n)}<i>${'★'.repeat(3-n)}</i></span>`;
// Seit 11.4: o.neu wählt die Fassung (Rollen oder alte Sorten), ohne Angabe gilt die der laufenden Partie (rollenAn).
function steckbrief(id,o={}){
  const neu=o.neu??rollenAn(), r=REG(id,neu), [sym,art]=gebietArt(r), mi=r.min, pz=x=>Math.round(x*100)+'\u00a0%';
  // Seit 17.4.1.6 (Maik 01.12.2026): statt der alten Boni nur die Klimagruppe (gebietArt) und bei Mosel und Rheinhessen ihre 10 % (GEBIET_PLUS). Seit 17.4.2 ohne den Weg im Herbst.
  // Bis 17.4.1.5 standen hier Stärke und Problem aus den Boni in REGIONEN.
  const P=GEBIET_PLUS[id], bonus=P?P[0]:'';
  const stark=[r.klima==='warm'?'Die Trauben sammeln schnell Öchsle, von der Spätlese bis zur Trockenbeerenauslese gelingen hier alle Prädikatsweine leichter.':r.klima==='kuehl'?'Im November kommt hier keine Graufäule, deshalb gelingt der Eiswein, der König der Weine, hier am besten.':'Edelsüße Weine und Eiswein gelingen beide ordentlich, keins besonders.',P?P[1]:'',r.sektPreisF>1?`Sekt bringt ${pz(r.sektPreisF-1)} mehr Geld.`:''].join(' ').trim();
  const schwach=[    r.klima==='kuehl'?'Die Trauben sammeln langsamer Öchsle.':r.klima==='warm'?'Eiswein ist schwer, weil der Winter selten richtig kalt wird.':'',r.ertragF<1?`Die Reben tragen ${pz(1-r.ertragF)} weniger.`:'',r.sektPreisF<1?`Sekt bringt ${pz(1-r.sektPreisF)} weniger Geld.`:''].join(' ').trim();
  const G=gebietText(id,neu), lohnt=G.lohnt, SF=sortenFolge(id,neu);
  const stars=SF.filter(s=>SORTEN[s].sektStar).map(s=>SORTEN[s].name);
  const sekt=`<span class="sterne">${'🍾'.repeat(G.sekt)}<i>${'🍾'.repeat(3-G.sekt)}</i></span>`;
  // Seit 7.0: dazu, ab wann die Sorte kommt (sortenFolge, SORTE_RANG).
  const so=SF.map((s,i)=>{const e=eignung(s,id); return `${dot(s)}${SORTEN[s].name} ${rolleVon(s)?`<span class="rolle">${rolleVon(s).name}</span>`:sterne(e>=1?3:e>=.85?2:1)} <span class="mut">${i?`ab ${RAENGE[SORTE_RANG[i]].name}`:'zum Start'}</span>`}).join('<br>');
  const kv=(a,x)=>`<div class="kv"><span>${a}</span><span>${x}</span></div>`;
  // o.fen (seit 7.4): ohne eigene Karte, für das zugeklappte Fenster "Dein Gebiet" im Weinberg. Kopf und Rumpf kommen einzeln zurück.
  const rumpf=`<div class="schild">🎯 ${G.spiel}${G.erst?` · ⭐ ${G.erst}`:''}</div><div class="sbz">${so}</div>
    ${kv('🌡️ Klima',`${sym} ${KLIMA_NAME[r.klima]}`)}${neu?kv('🍾 Regional-Sekt',`vom ${stars[0]}`):kv('🍾 Sekt-Potenzial',sekt)}
    <div class="mut" style="font-size:13px">${neu?`Sekt vom ${stars[0]} bringt ${Math.round((SEKT_STAR-1)*100)} % mehr als Sekt aus den anderen Sorten.`:stars.length?`Sekt-Stars hier: ${stars.join(' und ')}, sie bringen als Sekt ${Math.round((SEKT_STAR-1)*100)} % mehr.`:'Hier wächst keine Sekt-Star-Sorte.'} Sekt gibt es ab ${RAENGE[R_SEKT].name}.</div>
    ${stark||schwach?`<div class="sbz">${[stark&&'💪 '+stark,schwach&&'⚠️ '+schwach].filter(Boolean).join('<br>')}</div>`:''}
    <div class="sbz">📏 Hürden: Spätlese ${mi.spat}°, Auslese ${mi.aus}°, Beerenauslese ${mi.ba}°</div>
    ${kv('🌸 Spätfrost im Frühjahr',`rund jedes ${SPAET_JAHR}. Jahr`)}
    <div class="lohnt">🎯 Lohnt sich hier: ${lohnt}</div>
    <div class="sbz"><b>So gehst du vor</b><ol class="strat">${G.strat.map(x=>`<li>${x}</li>`).join('')}</ol></div>`;
  return o.fen?{name:`${sym} ${r.name}`,art:`${art}${bonus?', '+bonus:''}`,rumpf}:`<div class="card sb"><h3>${sym} ${r.name}<small>${art}${bonus?', '+bonus:''}</small></h3>${rumpf}${o.buch?mib('gebiete'):''}</div>`;
}
// Version 4.1: Buch mit der Spielanleitung, Texte in anleitung.js. BUCH: null = zu, '' = Inhaltsverzeichnis, sonst die Kennung des Kapitels.
// "📖 Mehr im Buch" hinter dem i eines Fensters schlägt das Kapitel des Ortes auf (BUCH_ORT), Fenster von unten haben eigene Links (Kasse, Lese, Anmelden, Weinlexikon).
let BUCH=null;
const mib=id=>`<span class="mib" data-a="buch" data-id="${id}">📖 Mehr im Buch</span>`;
// Im Kapitel Gebiete stehen statt fester Zahlen die sechs Steckbriefe aus dem Code.
function gebieteGenauer(){
  const h=m=>REIHE.filter(st=>m[st]).map(st=>`${STUFEN[st].name} ${m[st]}°`).join(', ');
  return `<details open><summary>Genauer</summary><ul><li>Hürden in allen Gebieten: ${h(MIN_NORMAL)}.</li>
    <li>${rollenAn()?`Jedes Gebiet hat drei Rebsorten mit festen Rollen. Wie schnell die Trauben Öchsle sammeln, hängt am Hang, am Klima des Gebiets und am Wetter, mehr im Weinlexikon unter „Klima je Weinberg“. Spielstände von vor Version 11.4 behalten ihre alten Sorten mit Sternen.`:`Die Sorte mit ★★★ startet mit dem vollen Zucker, die anderen mindestens 1° darunter.${sternPreisText()}`}</li></ul>${Object.keys(REGIONEN).map(id=>steckbrief(id)).join('')}</details>`;
}
function buchZeig(){
  const b=$('#buch'); if(BUCH==null){b.className=''; b.innerHTML=''; return}
  const K=buchKap(), i=K.findIndex(k=>k.id===BUCH), k=K[i], vor=K[i+1], zur=K[i-1];
  const h=i<0?`<div class="binh"><h2>Inhalt</h2>${ANLEITUNG.map(t=>`<h3>${t.titel}</h3>${t.kap.map(k=>`<div class="bz" data-a="buch" data-id="${k.id}"><span>${k.nr}.</span>${k.titel}</div>`).join('')}`).join('')}</div>`
    :`<div class="bnr">Kapitel ${k.nr} von ${K.length}</div><h2>${k.titel}</h2><div class="kurz"><b>Kurz gesagt:</b> ${k.kurz}</div>${k.p}${k.id==='gebiete'?gebieteGenauer():k.g?`<details><summary>Genauer</summary>${k.g}</details>`:''}`;
  b.innerHTML=`<div class="bkopf"><b>Spielanleitung</b><button class="sec klein" data-a="buchZu" aria-label="Buch schließen">✕</button></div><div class="binnen">${h}</div>
    <div class="bfuss"><button class="sec klein" data-a="buch" data-id="${zur?zur.id:''}" ${zur?'':'disabled'}>◀ Zurück</button>${i<0?'':`<button class="klein" data-a="buch" data-id="">☰ Inhalt</button>`}<button class="klein" data-a="buch" data-id="${i<0?K[0].id:vor?vor.id:''}" ${i<0||vor?'':'disabled'}>Weiter ▶</button></div>`;
  b.className='an'; $('.binnen',b).scrollTop=0;
}
// Bis 17.3.3 stand hier die Karte "Dein Betrieb" (wbBetriebKarte, Info-Panel wbPanelBetrieb, seit 16.4.2, ab 17.3.1 unter dem Klemmbrett).
// Seit 17.3.3.4 (Maik 30.11.2026, Variante a "verteilt nach Aufgabe", Annahme 8) ist sie verteilt: Rang, Ansehen, Fläche, Lagen, Hof-Bild und Gebiet in den Rang-Block
// auf dem Klemmbrett, Fassraum und leere Flaschen stehen in der Kellerei (Vorrat), die Löhne in der Karte "Deine Leute", Kosten im Monat und Kredit in der Bank,
// die Maschinen im Ort Maschinen. Ihre Texte stehen wörtlich in _fuehrer entwurf.md unter "Aus 17.3 für 17.8".
const wbHa=x=>String(x).replace('.',',');
// Seit 17.3.1 (Bauplan 17.3.1, Annahme 3): Leute und Maschinen sind eigene Orte im Reiter Betrieb.
// Seit 17.3.4.1 (Bauplan 17.3.4, leute-maschinen.html Variante A mit Korrektur 17.2.9, Maik 26.11. und 01.12.2026): Solange niemand da ist, steht nur die Karte
// "Du machst alles selbst" (Kennung leute, grau und aufklappbar, in den Lehrjahren gar nicht, SICHT.leute). Danach je ein Fenster für die Handels-Managerin und den
// Weingut-Manager (kopf_handel, kopf_weingut) und je eine Karte für die Leute im Weinberg und im Keller (leute_helfer, leute_lagerarb), die nach ihrer Stufe heißt.
// Eingestellt wird weiter nur im Arbeitsamt, die Karten zeigen und springen hin. Bis 17.3.3 war das eine Karte "Deine Leute" mit Zeilen (leuteKopf, leuteLeiter).
function vLeute(){return leuteHtml()}
const LEUTE_BILD={helfer:'leute-erntehelferin.jpg',lagerarb:'manager-keller.jpg'};
// Titel einer Gruppe nach ihrer Stufe (WB_TEXT.leute.stufeTitel, seit 17.3.4.1 auch drinnen einzeln), ohne Stufe der ersten. Im Ort Leute und im Arbeitsamt gleich.
// Seit 16.9.6 (Bauplan 16.9, Entscheidung 14) draußen weiblich. Nur Anzeige
function leuteTitel(k){const st=leuteSt(k), W=WB_TEXT.leute.stufeTitel[k]; return W?W[Math.max(1,st)-1]||W[0]:st?leuteStName(k,st):LEUTE_ST[k].name}
// Reihenfolge der Köpfe: zuerst die Handels-Managerin, dann der Weingut-Manager (Maik 01.12.2026, wie sie freigeschaltet werden).
const KOPF_FOLGE=['handel','weingut'];
// Die ersten Leute sind da: eine Gruppe ist frei (ruhiger Einstieg) oder ein Kopf ist im Dienst.
const leuteDa=()=>einFrei('leute')||KOPF_FOLGE.some(b=>mgrSt(b)>0);
const leuteZumAmt=()=>`<div class="wbkn">${pk('arbeitsamt',WB_TEXT.leute.zumAmt,'',{sec:1})}</div>`;
// Fenster eines Kopfs: im Dienst grüner Hinweis, Stufe und Lohn, aufgeklappt was er übernimmt und "Einstellungen ›" (mgrFenster von unten, data-a="mgr" wie bisher).
// Noch nicht da: grau mit Schloss und "Ab dem Rang …", aufklappbar mit dem, was er später übernimmt (Stilfibel "Gesperrt", Ausnahme Leute).
function leuteKopfKarte(b){
  const M=MGR_BEREICHE[b], T=WB_TEXT.leute, K=T.kopf, st=mgrSt(b), E=MANAGER.filter(e=>e.bereich===b), G=mgrG(b), kommt=!st&&frei(mgrK(E[0]));
  const was=L=>wortListe(L.flatMap(e=>mgrAufg(e).map(k=>MGR_AUFGABEN[k].kurz))), spaeter=E.filter(e=>e.stufe>st);
  const kopf=st?`<div class="hinw gruen"><i></i><em>${K.dienst}</em></div><div class="wbunter">${wbT(T.stufe,{st,n:E.length})} · ${wbT(T.lohn,{lohn:eur(mgrEintrag(b,st).lohn)})}</div>`
    :kommt?`<div class="hinw grau"><i></i><em>${K.kommt}</em></div><div class="wbunter">${K.vonSelbst}</div>`
    :wbGrauKopf(E[0].rang)+`<div class="wbunter">${K.vonSelbst}</div>`;
  const I=b==='weingut'?[aufgabeAktiv('helfer')&&`${M.sym} ${G.Dein} ${M.name} stellt fehlende Erntehelferinnen beim Weiterblättern ein.`,aufgabeAktiv('lager')&&`${M.sym} ${G.Dein} ${M.name} stellt fehlende Kellerleute beim Weiterblättern ein.`]:[];
  const auf=st?I.filter(Boolean).map(x=>wbInfo(x,'mgr')).join('')+`<div class="wbklein">${wbT(K.tut,{was:was(E.filter(e=>e.stufe<=st))})}${spaeter.length?wbT(K.spaeter,{was:was(spaeter)}):''}${K.ab}</div>`
      +`<div class="wbkn">${pk('mgr',K.einst,'',{id:b,sec:1})}</div>`
    :`<div class="wbklein">${wbT(K.wird,{rang:rangN(E[0].rang),was:was(E)})}</div>`;
  return wbKarte('kopf_'+b,M.name,K.klein[b],kopf,auf,{iId:'kopf_'+b,iName:M.name,bildTitel:st?`${G.Dein} ${M.name}`:M.name,kl:'kopf',gesperrt:!st&&!kommt,aufbar:1});
}
// Karte einer Gruppe: Titel nach der Stufe, Hinweis rot, wenn jemand fehlt oder die Ernteleistung nicht reicht, grün erst, wenn wirklich Leute an Bord sind (Maik 26.11.2026).
// Darunter Anzahl und Lohn, aufgeklappt was sie schaffen, die rote Zeile zu Fehlenden, was sie können, und der Weg ins Arbeitsamt.
function leuteGruppe(k){
  const T=WB_TEXT.leute, st=leuteSt(k), n=S[k], fe=leuteFehlen()[k], h=k==='helfer', ms=h?maschHelfer():0, WM=`${MGR_BEREICHE.weingut.sym} Dein ${MGR_BEREICHE.weingut.name}`;
  const knapp=h&&leseFaktor()<1&&feldHaengt().length&&S.monat>=7;
  const hw=fe?['rot',fe===1?T.fehlt1:wbT(T.fehltN,{n:fe})]:knapp?['rot',T.hin.leistung]:n?['gruen',T.hin.fertig]:['grau',T.keiner];
  const kopf=`<div class="hinw ${hw[0]}"><i></i><em>${hw[1]}</em></div><div class="wbunter">${n?wbT(T.anzahl,{n})+' · '+wbT(T.lohn,{lohn:eur(lohnSumme(k))}):h?wbT(T.hand.familie,{ha:wbHa(ALLEIN_HA)}):wbT(T.hand.selbst,{l:num(ALLEIN_FASS),fl:num(ALLEIN_FL)})}</div>`;
  const L=[], add=(t,v,kl)=>L.push(`<div><dt>${t}</dt><dd${kl?` class="${kl}"`:''}>${v}</dd></div>`);
  if(h){add(T.reichen.replace(' {n} Reben',''),`${rbn(helferReben())} Reben`,fe?'rot':''); add(T.leistung.replace(' {n} Reben',''),`${rbn(leistung())} Reben`,leseFaktor()<1?'rot':'');
    if(ms) add(T.maschDeckt,haWort(ms))}
  else{add('Fassraum betreut bis',`${num(fassKap())} l`); add('Leere Flaschen betreut bis',num(flKap()))}
  const I=[h?aufgabeAktiv('helfer')&&`${WM} stellt fehlende Erntehelferinnen beim Weiterblättern ein.`:aufgabeAktiv('lager')&&`${WM} stellt fehlende Kellerleute beim Weiterblättern ein.`,csChef('leute')].filter(Boolean).map(x=>wbInfo(x,'mgr')).join('');
  const text=h?`Fest angestellt, pflegen die Reben und lesen die Trauben. Eine je ${haWort(REBEN_JE_HELFER/HA_REBEN)} Reben${ALLEIN_HA?`, die ersten ${ALLEIN_HA} Hektar schafft deine Familie`:''}${ms?`, deine Erntemaschinen im Einsatz decken ${haWort(ms)} ab`:''}. ${S.rang>=R_STREU?'Sie fahren auch die Maschinen und lesen von Hand, wo gerade keine Maschine hinein darf':'Bis zur ersten Maschine lesen sie alles von Hand'}.`
    :`Betreuen Fassraum und leere Flaschen. Einer je ${num(FASS_JE_LAGERARB)} l Fassraum und ${num(flJeLager())} Flaschen${bonusMasch('abfuell')?', mit der Abfüllanlage':''}${ALLEIN_FASS||ALLEIN_FL?`, ${num(ALLEIN_FASS)} l und ${num(ALLEIN_FL)} Flaschen betreust du selbst`:''}.${maschFrei('abfuell')||S.maschinen.some(x=>x.typ==='abfuell')?' Einer bedient auch die Abfüllanlage.':''}`;
  const auf=I+`<dl class="wbfakt">${L.join('')}</dl>`+(fe?`<div class="wbklein rot">${hw[1]}, ${T.sperre}.</div>`:'')+`<div class="wbklein">${text}</div><div class="wbklein">${leuteStufeText(k)}</div>`+leuteZumAmt();
  return wbKarte('leute_'+k,leuteTitel(k),`${T.gruppe[k]}${st?', '+wbT(T.stufe,{st,n:LEUTE_ST[k].stufen.length}):''}`,kopf,auf,{iId:'leute_'+k,iName:leuteTitel(k)});
}
// "Du machst alles selbst" (Maik 26.11.2026): grau mit Schloss, die Köpfe und die Gruppen erst beim Aufklappen, je mit ihrer Bedingung.
function leuteHand(){
  const T=WB_TEXT.leute, H=T.hand, gr=(bild,titel,txt)=>`<div class="lzeile gesperrt"><img src="bilder/${bild}" alt=""><div><b>🔒 ${titel}</b><span>${txt}</span></div></div>`;
  const auf=`<div class="wbklein">${H.text}</div>`+KOPF_FOLGE.map(b=>gr(MGR_BEREICHE[b].bild,MGR_BEREICHE[b].name,freiText(mgrK(MANAGER.find(e=>e.bereich===b))))).join('')
    +gr(LEUTE_BILD.helfer,leuteTitel('helfer'),wbT(H.helferAb,{ha:wbHa(ALLEIN_HA)}))+gr(LEUTE_BILD.lagerarb,leuteTitel('lagerarb'),wbT(H.lagerAb,{l:num(ALLEIN_FASS),fl:num(ALLEIN_FL)}))+leuteZumAmt();
  return wbKarte('leute',H.titel,H.klein,`<div class="hinw grau wbgrau"><i></i><img src="bilder/sym-schloss.webp" alt="Gesperrt"><em>${H.hin}</em></div><div class="wbunter">${wbT(H.familie,{ha:wbHa(ALLEIN_HA)})}</div>`,auf,
    {iId:'leute',iName:H.titel,kl:'lang',gesperrt:1,aufbar:1});
}
// Leer heißt: keine Zunge (zungen). In den Lehrjahren bis zu den ersten Leuten, in Gesellenjahren und Meisterprüfung steht vorher die graue Karte (Annahme 1).
function leuteHtml(){
  if(!leuteDa()) return sicht('leute',false)==='grau'?leuteHand():'';
  return KOPF_FOLGE.map(leuteKopfKarte).join('')+LEUTE_K.filter(k=>einFrei(k)).map(leuteGruppe).join('')+gaestehausKarte();
}
// Seit 17.5.4.3 (Bauplan 17.5.4 Annahme 3, Maiks Entscheidung 4, Fenster-Plan 17 Neue Fenster Nr. 8): Karte Gästehaus ganz unten im Ort Leute, Bild nah-gaestezimmer.
// Vor dem Weinbaurat grau mit Schloss "Ab dem Rang Weinbaurat" (aufklappbar wie die Köpfe, Stilfibel "Gesperrt", Ausnahme Leute), sichtbar in allen Spielstufen (SICHT).
// Frei wie der Sektkeller: grauer Hinweis "Noch kein Gästehaus", Preis darunter, aufgeklappt der Knopf Bauen, die Rückfrage trägt das Siegel. Gebaut: grün, drei Trupps.
function gaestehausKarte(){const K=TRUPP_TEXT.karte, fr=frei('gaestehaus'), sv=sicht('gaestehaus',fr), ab=freiAb('gaestehaus'), o={iId:'gaestehaus',iName:K.titel};
  if(sv==='aus') return '';
  if(sv==='grau') return wbKarte('gaestehaus',K.titel,K.klein,wbGrauKopf(ab)+`<div class="wbunter">${K.zu}</div>`,`<div class="wbklein">${wbT(K.wird,{rang:rangN(ab)})}</div>`,{...o,gesperrt:1,aufbar:1});
  if(S.gaestehaus) return wbKarte('gaestehaus',K.titel,K.klein,kHin('gruen',K.gebaut)+`<div class="wbunter">${TRUPP_TEXT.klemm} ${wbT(TRUPP_TEXT.klemmZ,{f:truppFrei(),n:truppMax()})}</div>`,`<div class="wbklein">${K.zu}</div>`,o);
  return wbKarte('gaestehaus',K.titel,K.klein,kHin('grau',K.offen)+`<div class="wbunter">${wbT(K.preis,{preis:eur(GAESTEHAUS_PREIS)})}</div>`,
    `<div class="wbklein">${wbT(K.auf,{preis:eur(GAESTEHAUS_PREIS)})}</div>`+kKn(pk('gaestehaus',K.bauen,eur(GAESTEHAUS_PREIS),{klein:K.einmal,arm:S.geld<GAESTEHAUS_PREIS})),o)}
// Info-Panels im Ort Leute (seit 17.3.4.1 je Fenster, bis 17.3.3 eines für die Karte "Deine Leute"): Zustand, Kosten mit allen Löhnen, als Tipp die Regeln.
function wbPanelLeute(iId){
  const T=WB_TEXT.leute, fe=leuteFehlen(), alle=wbKv(T.alle,eur(kosten().loehne))+wbKv(T.davonKoepfe,eur(mgrLohn()));
  const amt=`Deine Leute brauchst du das ganze Jahr: Fehlt jemand, geht es nicht in den nächsten Monat. Einstellen und entlassen kannst du im Arbeitsamt. Dort schwankt der Lohn jeden Monat zwischen ${eur(lohnF(LOHN_MIN))} und ${eur(lohnF(LOHN_MAX))}, wer eingestellt ist, behält seinen Lohn.`;
  const p=t=>`<p style="margin:0 0 6px">${t}</p>`;
  if(/^kopf_/.test(iId)){const b=iId.slice(5), M=MGR_BEREICHE[b], st=mgrSt(b), E=MANAGER.filter(e=>e.bereich===b), G=mgrG(b);
    const z=wbKv(T.stufeL,st?wbT(T.stufe,{st,n:E.length}):freiText(mgrK(E[0])))+`<div class="fstand" style="margin:6px 0 0">${E.map(e=>mgrStufenText(e,st)).join('<br>')}</div>`;
    return wbPanelRahmen(M.name,wbAbschnitt('<img src="bilder/sym-mitarbeiter.webp" alt="">',WB_TEXT.zustand,z)+wbAbschnitt('💶',WB_TEXT.kosten,(st?wbKv(T.lohnL,eur(mgrEintrag(b,st).lohn)):'')+alle)
      +wbAbschnitt('💡',WB_TEXT.tipps,p(`${G.Er} kommt mit deinem Rang von selbst, gehört dann fest zum Gut und steigt mit späteren Rängen auf. ${G.Er} erledigt beim Weiterblättern, was du in den Einstellungen einschaltest, und berichtet im Winzerboten. Einkäufe zahlt ${G.er} aus deiner Kasse.`)+mib('manager')))}
  if(/^leute_/.test(iId)){const k=iId.slice(6), h=k==='helfer';
    const z=h?wbKv(T.angestellt,`${S.helfer}, ${wbT(T.reichen,{n:rbn(helferReben())})}`,fe.helfer?'rot':'')+wbKv(T.leistung.replace(' {n} Reben',''),`${rbn(leistung())} Reben`,leseFaktor()<1?'rot':'')
      :wbKv(T.angestellt,String(S.lagerarb),fe.lagerarb?'rot':'')+wbKv('Gebraucht',String(lagerBedarf()),fe.lagerarb?'rot':'');
    return wbPanelRahmen(leuteTitel(k),wbAbschnitt('<img src="bilder/sym-mitarbeiter.webp" alt="">',WB_TEXT.zustand,z)+wbAbschnitt('💶',WB_TEXT.kosten,wbKv(T.lohnL,eur(lohnSumme(k)))+alle)
      +wbAbschnitt('💡',WB_TEXT.tipps,p(`${h?helferRegel():lagerRegel()}. ${amt}`)+mib('arbeit')))}
  return wbPanelRahmen(T.hand.titel,wbAbschnitt('💡',WB_TEXT.tipps,p(`${T.hand.text} ${helferRegel()}. ${lagerRegel()}. Eingestellt wird im Arbeitsamt, deine zwei Köpfe, ${MGR_BEREICHE.handel.name} und ${MGR_BEREICHE.weingut.name}, kommen mit deinem Rang von selbst.`)+`${mib('arbeit')} ${mib('manager')}`));
}
function reserveChips(){const d=S.dauer||{}; return `<div class="chips" style="flex-wrap:wrap">${DAUER_RESERVE.map(n=>`<button class="chip ${(+d.reserve||0)===n?'an':''}" data-a="dauerRes" data-id="${n}">${n?num(n):'keine'}</button>`).join('')}</div>`}
function mgrLogHtml(b){
  const L=((S.manager||{})[b]||{}).log||[];
  return `<div style="margin-top:8px"><b>Zuletzt erledigt</b></div>`+(L.length?L.slice().reverse().map(e=>`<div style="margin-top:3px"><b>${mgrWann(e.z)}:</b> ${esc(e.t)}</div>`).join('')
    :`<div>Noch nichts. Hier stehen später die letzten sechs Monate, in denen ${mgrG(b).er} etwas erledigt hat.</div>`);
}
function mgrPersonal(b){
  const M=MGR_BEREICHE[b], st=mgrSt(b), E=MANAGER.filter(e=>e.bereich===b), G=mgrG(b), n=mgrNaechste(b), id='p_'+b;
  const mI=`${G.Er} erledigt beim Weiterblättern, was du hier einschaltest, und berichtet im Winzerboten. Einkäufe zahlt ${G.er} aus deiner Kasse. ${G.Er} gehört fest zum Gut und steigt mit deinem Rang von selbst auf.`;
  const stufen=`<div class="fstand" style="margin:6px 0 0">${E.map(e=>mgrStufenText(e,st)).join('<br>')}</div>`;
  if(!st&&!frei(mgrK(E[0]))) return fenster(id,M.name,'',{zu:freiText(mgrK(E[0])),buch:'manager',i:mI+stufen});
  if(!st) return fenster(id,M.name,`<div class="kv"><span>Stufe</span><span>kommt mit dem nächsten Monat</span></div>${stufen}`,{
    buch:'manager',i:mI});
  return fenster(id,M.name,`<div class="pkopf">${M.bild?`<div class="mgrbild" style="background-image:url(bilder/${M.bild})"></div>`:''}<div>
    <div class="kv"><span>Stufe</span><span>${st} von ${E.length}</span></div><div class="kv"><span>Lohn im Monat</span><span>${eur(mgrEintrag(b,st).lohn)}</span></div></div></div>
    ${mgrSchalter(b)}`,{
    links:n?`Stufe ${n.stufe} kommt ${freiText(mgrK(n))}.`:'',buch:'manager',i:mI+mgrLogHtml(b)});
}
function pufferChips(b){const p=mgrPuffer(b); return `<div class="chips" style="flex-wrap:wrap">${MGR_PUFFER.map(n=>`<button class="chip ${p===n?'an':''}" data-a="mgrPuffer" data-b="${b}" data-id="${n}">${n?eur(n):'nichts'}</button>`).join('')}</div>`}
// Seit 17.3.1 (Maik 30.11.2026, geändert 01.12.2026 in 17.2.9): Die Karte "Köpfe" im Arbeitsamt (mgrAmt, mgr_amt) entfällt, die Köpfe stehen nur im Ort Leute.
// Schalter je Aufgabe der erreichten Stufen, darunter die noch fehlenden Stufen und die Auswahl für Reserve und Geldgrenze.
// Steht seit 7.5 im Fenster des Managers im Betrieb und im Fenster von unten, beide zeigen dasselbe.
// Seit 16.4.5 (Maiks Entscheidung 3): in Abschnitten. Beim Weingut-Manager Aufgaben (mit seiner Geldgrenze), Einsatzplan direkt (planSetz wie im eigenen Fenster)
// und Chefsache, bei der Handels-Managerin Aufgaben und Verkauf (Grenze, Reserve, Geldgrenze fürs Fest). Bis 16.4.4 stand der Einsatzplan hinter einem Knopf.
function mgrSchalter(b){
  const st=mgrSt(b), E=MANAGER.filter(e=>e.bereich===b), G=mgrG(b), T=WB_TEXT.mgr, ab=(titel,h)=>h?`<section class="mgrab"><h4>${titel}</h4>${h}</section>`:'';
  const teil=e=>e.stufe>st?`<div class="mut" style="margin:0 0 8px">${mgrStufenText(e,st)}</div>`
    :mgrAufg(e).filter(k=>!CS_AUFG[k]).map(k=>{const an=aufgabeAktiv(k); return `<button class="wahl schalter ${an?'an':''}" data-a="mgrAn" data-id="${k}">${an?'✅':'⬜'} ${k==='laeden'||k==='handel'?'📋 ':''}${MGR_AUFGABEN[k].text}</button>`}).join('');
  const puffer=(b==='handel'&&aufgabeAktiv('fest')||b==='weingut'&&mgrPufferFuer().length)?`<div class="mut" style="margin:8px 0 6px">${b==='weingut'?'Für '+wortListe(mgrPufferFuer()):'Für das Fest'} gibt ${G.er} nur so viel aus, dass mindestens das auf dem Konto bleibt:</div>${pufferChips(b)}`:'';
  if(b==='weingut') return ab(T.aufgaben,E.map(teil).join('')+puffer)
    +(aufgabeAktiv('plan')?ab(T.einsatz,`<p class="mut">${EINSATZ_TEXT.kopf}</p>${einsatzInhalt()}`):'')   // seit 14.7.4, seit 16.4.5 direkt im Fenster
    +(st?ab(CHEFSACHE_TEXT.titel,`<div class="mut">${CHEFSACHE_TEXT.kopf}</div>${csInhalt()}`):'');   // seit 14.7.5
  return ab(T.aufgaben,E.map(teil).join(''))
    +ab(T.verkauf,(st?`<div class="mut" style="margin:0 0 6px">${verkaufText('grenze')}</div>`:'')   // seit 14.7.6, Annahme 24
      +(aufgabeAktiv('laeden')||aufgabeAktiv('handel')||aufgabeAktiv('regal')?`<div class="mut" style="margin:8px 0 6px">${T.reserve}</div>${reserveChips()}`:'')+puffer);
}
// Seit 14.7.2 (Annahme 5): wofür der Weingut-Manager seine Geldgrenze nimmt.
function mgrPufferFuer(){return [(aufgabeAktiv('fass')||aufgabeAktiv('flaschen'))&&'Fassraum und Flaschen',(aufgabeAktiv('helfer')||aufgabeAktiv('lager'))&&'das Einstellen'].filter(Boolean)}
function wortListe(L){return L.length>1?L.slice(0,-1).join(', ')+' und '+L[L.length-1]:L.join('')
}
// Fenster von unten: Porträt, Lohn, zuletzt Erledigtes, die Schalter (mgrSchalter) und der Knopf zum Befördern. Öffnet sich nach Einstellen oder Befördern.
let MGR_OFFEN=null;
// Seit 11.5 (Teil C1): Kommt ein Manager neu oder steigt er auf, stellt er sich in diesem Fenster vor (MGR_NEU, Eintrag aus S.mgrNeu): wer er ist, was er abnimmt, was er im Monat kostet.
let MGR_NEU=0;
function mgrFenster(b){
  const M=MGR_BEREICHE[b], st=mgrSt(b), E=MANAGER.filter(e=>e.bereich===b), m=(S.manager||{})[b]||{};
  const G=mgrG(b), q=MGR_NEU&&(S.mgrNeu||[])[0], neu=q&&q.b===b?q:null, n=mgrNaechste(b), lohn=st?eur(mgrEintrag(b,st).lohn):'';
  const was=neu?E.filter(e=>e.stufe>neu.von&&e.stufe<=st).flatMap(e=>mgrAufg(e).map(k=>MGR_AUFGABEN[k].kurz)):[];
  const vor=!neu?'':(neu.von?`<p><b>${G.Dein} ${M.name} ist mit dir aufgestiegen und jetzt auf Stufe ${st}.</b> ${was.length?`Neu dazu: ${was.join(', ')}. `:''}${G.Er} bekommt jetzt ${lohn} im Monat.</p>`
    :`<p><b>${G.Dein} ${M.name} stellt sich vor.</b> Mit deinem Rang gehört ${G.er} ab jetzt fest zu deinem Weingut${was.length?` und übernimmt: ${was.join(', ')}`:''}. ${G.Er} bekommt ${lohn} im Monat.</p>`)
    +`<p class="mut">Alles Neue ist eingeschaltet. Was du lieber selbst machst, schaltest du hier oder später unter Betrieb bei den Leuten ab, der Lohn läuft trotzdem weiter.</p>`;
  return `<div class="mgrfen">${M.bild?`<div class="mgrportraet" style="background-image:url(bilder/${M.bild})"></div>`:''}<h3>${M.sym} ${st?G.Dein+' '+M.name:M.name}</h3>
  ${vor}<div class="mut" style="margin-bottom:8px">${st?`Stufe ${st} von ${E.length}. ${G.Er} erledigt beim Weiterblättern, was du hier einschaltest, und berichtet im Winzerboten. Einkäufe zahlt ${G.er} aus deiner Kasse.`:`${G.Er} kommt mit dem Rang ${RAENGE[E[0].rang].name} von selbst.`}</div>
  ${st?`<div class="kv"><span>Lohn im Monat</span><span>${lohn}</span></div>`:''}
  ${m.zuletzt?`<div class="kv"><span>Zuletzt</span><span>${esc(m.zuletzt)}</span></div>`:''}
  ${mgrSchalter(b)}
  ${n&&st&&!neu?`<div class="mut" style="margin:8px 0">Stufe ${n.stufe} kommt ${freiText(mgrK(n))}.</div>`:''}${st&&!neu?mgrLogHtml(b):''}${mib('manager')}
  ${neu?`<div class="btns"><button class="sec" data-a="mgrDa">Okay</button></div>`:`<div class="btns"><button class="sec" data-a="close">Zurück</button></div>`}</div>`;
}
// Seit 16.4.5: Nach einem Schalter im Fenster eines Kopfs das Fenster neu zeichnen und den Scrollstand halten, nur wenn es gerade offen ist (bis 16.4.4 reichte MGR_OFFEN).
const mgrAuf=()=>!!MGR_OFFEN&&$('#sheet').classList.contains('an')&&!!$('#sheet .mgrfen');
// Seit 16.8.3 (Bauplan 16.8, Entscheidung 8): Stellt sich ein Kopf neu vor, zählen Wischen und Tipp daneben wie "Okay" (mgrZu), dann kommt er beim nächsten Bild nicht noch einmal.
const mgrZu=()=>MGR_NEU?()=>AKT.mgrDa():null;
function mgrWieder(){if(!mgrAuf()) return; const d=$('#sheet>div'), y=d?d.scrollTop:0; openSheet(mgrFenster(MGR_OFFEN),null,'info',mgrZu()); const n=$('#sheet>div'); if(n) n.scrollTop=y}
// Stellt den nächsten Manager aus S.mgrNeu vor, sobald Zeitung und Feier vorbei sind und kein Fenster offen ist. Läuft am Ende von render.
function mgrVorstellen(){
  if(!S||window.BOT||S.ende||!S.mgrNeu||!S.mgrNeu.length||S.feier||!SUBS[TAB]||$('#sheet').classList.contains('an')) return;
  if(!mgrSt(S.mgrNeu[0].b)){S.mgrNeu.shift(); return}
  MGR_OFFEN=S.mgrNeu[0].b; MGR_NEU=1; openSheet(mgrFenster(MGR_OFFEN),null,'info',mgrZu());
}
// Hoffest ab Verbandsvorstand: Juni bis August, einmal im Jahr.
// Weinfest ab Winzermeister, ab Verbandsvorstand wird daraus das Hoffest. Beide teilen sich Bild, Monate und S.festJahr.
// Seit 7.4 als Fenster: {h, jetzt} oder vor dem Rang {zu}. jetzt heißt: Es ist Festzeit und noch nicht gefeiert, dann steht das Fenster im Betrieb oben.
function hoffestHtml(){
  const art=festArt(), F=FESTE[art||'weinfest'], m=S.monat, zeit=m>=5&&m<=7, schon=S.festJahr===S.jahr;
  const fI=`${F.text} bringt Ansehen. Gefeiert wird von Juni bis August, einmal im Jahr. Das Wetter im Festmonat entscheidet mit: Sonne bringt mehr, Regen weniger.${art!=='hoffest'?` Ab dem Rang ${RAENGE[R_HOFFEST].name} wird daraus das große Hoffest.`:''}`;
  if(!art) return {zu:''};   // bis 17.3.1 fenster() mit o.zu, das nichts zeichnete
  // Seit 17.3.2.1 im Grundmuster (bKarte), das Bild des Festes links statt als Band im Inhalt.
  const mf=!schon&&aufgabeAktiv('fest');
  return {jetzt:zeit&&!schon,h:bKarte('fest',F.name,`<div class="kv"><span>Kosten</span><span>${eur(F.preis)}</span></div><div class="kv"><span>Bringt</span><span>rund ${Math.round(festAns(F))} Ansehen</span></div>`,{
    hin:[mf&&`${MGR_BEREICHE.handel.sym} ${mgrG('handel').Dein} ${MGR_BEREICHE.handel.name} richtet das Fest aus, bei Sonne oder spätestens im August.`],
    links:schon?(S.fest?'Das Fest steigt diesen Monat, der Bericht kommt im nächsten Winzerboten.':`Das ${F.name} ${S.jahr} ist gefeiert. Nächstes Jahr wieder.`):zeit?'':'Gefeiert wird von Juni bis August.',
    kn:pk('hoffest','Feiern',eur(F.preis),{aus:!(zeit&&!schon),arm:S.geld<F.preis}),i:fI,sym:'🎉',klein:'Juni bis August, einmal im Jahr',bild:'hoffest'})};
}
// Aktuelles: der Rang und darunter die anklickbaren Hinweise, die zur passenden Stelle führen.
// Version 4.0: Kauf- und Verkaufsknopf mit dem Preis drauf. o: id, n (data-Werte), sec (zweiter Knopf), aus (gesperrt),
// arm (Geld fehlt: grau, aber antippbar, die Aktion erklärt es), klein (kleine Zeile unter dem Preis, etwa der Preis je Stück).
function pk(a,t,p,o={}){
  const at=['id','n'].filter(x=>o[x]!=null).map(x=>` data-${x}="${o[x]}"`).join('');
  return `<button class="pk${o.sec?' sec':''}${o.wag?' wag':''}${o.arm?' arm':''}${o.vb?' vb':''}" data-a="${a}"${at}${o.aus?' disabled':''}><span>${t}</span>${p?`<b>${p}</b>`:''}${o.klein?`<small>${o.klein}</small>`:''}</button>`;
}
// Zeile unten in der Karte: links eine kurze Erklärung, rechts die Knöpfe untereinander.
function kz(links,...kn){return `<div class="kz${links?'':' reihe'}"><div>${links||''}</div><div class="kzk">${kn.join('')}</div></div>`}
// Kurze Karte für einen Ort, an dem am Anfang noch nichts steht (ein Satz, was hier später passiert).
// Seit 17.3.2.1 im Grundmuster A (wbKarte, Kennung ein_<Ort>): zugeklappt der erste Satz, aufgeklappt der Rest, ohne i, weil es nichts zu erklären gibt.
function einKarte(id,titel,text){const s=String(text), i=s.search(/[.!?] /), k=i>0?s.slice(0,i+1):s, r=i>0?s.slice(i+2):'';
  return wbKarte('ein_'+id,titel,'',`<div class="wbunter">${k}</div>`,r?`<div class="wbklein">${r}</div>`:'',{ohneI:1,iName:titel,kl:'einkarte'})}
function fenster(id,titel,inhalt,o={}){
  if(einZu(id)) return '';
  const auf=FI_AUF.has(id), buch=o.buch===undefined?BUCH_ORT[SUB]:o.buch;
  const i=o.iWort?`<button class="fi wort" data-a="${o.iAkt}">${o.iWort}</button>`
    :o.i?`<button class="fi${auf?' an':''}" data-a="fi" data-id="${id}" aria-label="Erklärung zu ${esc(titel)}" aria-expanded="${auf}"><i>i</i></button>`:'';
  const info=o.i&&!o.iWort?`<div class="finfo"${auf?'':' hidden'}>${o.i}${buch?mib(buch):''}</div>`:'';
  if(o.zu) return '';
  const kern=Array.isArray(inhalt)?(inhalt.length?`<div class="fzl">${inhalt.join('')}</div>`:`<div class="fleer">${o.leer||'Gerade gibt es hier nichts zu tun.'}</div>`):(inhalt||'');
  return `<section class="card fen${o.kl?' '+o.kl:''}"><header class="fkopf"><h3>${titel}</h3>${i}</header>${info}<div class="fin">${(o.hin||[]).filter(Boolean).map(t=>`<div class="hilfe">${t}</div>`).join('')}${o.stand?`<div class="fstand">${o.stand}</div>`:''}${kern}${o.links||[].concat(o.kn||[]).length?kz(o.links||'',...[].concat(o.kn||[])):''}</div></section>`;
}
// Zeile im Fenster für einen Wein oder Posten: Name, graue Angaben, darunter links Zustand oder Warnung, rechts der Knopf.
function fz(name,angaben,zustand,...kn){return `<div class="fz"><b>${name}</b>${angaben?`<div class="mut">${angaben}</div>`:''}${zustand||kn.length?kz(zustand||'',...kn):''}</div>`}
// Klemmbrett (seit 16.3.1 der alte Ort Aktuelles ohne Zunge und ohne Bild, "Das steht an" seit Version 4.4 ganz oben).
// Seit 16.3.2 (Bild 05 und 13): Holzrahmen, Klemme, Papier, Banner "Klemmbrett, <Monat>" und ein Streifen vom Weingut der eigenen Stufe in der Jahreszeit.
// Die Aufgaben sind die Zeilen aus aufgaben(), unverändert: links Timos Symbol nach Ort (KB_SYM), Punkt und Schrift in Rot, Gelb oder Grau wie bisher, rechts der Pfeil,
// ein Tipp führt an denselben Ort wie bisher. "Aufgaben (N)" zählt wie der Reiter die Zeilen ohne ruhig, die grauen Hinweise stehen darunter ohne Zahl (Annahme 2).
// Keine Kästchen zum Abhaken, das Spiel hakt selbst ab (Maik 25.11.2026, 18:49 Uhr). Texte sind
const KB_SYM={berg:'traube',gut:'traktor',keller:'fass',stadt:'haendler'};
const kbSym=a=>KB_SYM[a.tab==='gut'&&a.sub==='berg'?'berg':a.tab]||'traktor';
const kbZeile=a=>`<button class="kbz ${a.rot?'rot':a.ruhig?'hin':'gelb'}" data-a="${a.akt||'tab'}" data-id="${a.tab||''}" data-sub="${a.sub||''}"><img src="bilder/aufg-${kbSym(a)}.webp" alt=""><i></i><span>${esc(a.t)}</span><b>›</b></button>`;
const kbTitel=t=>`<div class="kbtitel"><span class="kbranke">❧</span><h3>${t}</h3><span class="kbranke r">❧</span></div>`;
// Seit 16.3.3 bis 17.3.2 standen hier die Neuigkeiten (Wetter mit Vorhersage, Aufstieg, bis zu drei Schlagzeilen, kbNeu).
// Seit 17.3.3.3 (Klemmbrett A, Maik 26. und 30.11.2026, klemmbrett.html): darunter die Lage. Von August bis November die Öchsle je Weinberg mit Reben (wie wbZuZeile),
// dann der Markt mit denselben Grenzen wie die Karte "Markt diesen Monat" im Großhandel (über 1,04 gut, unter 0,96 schwach) und dem Budget des Großhandels.
// Die Schlagzeile steht nur noch im Monat eines Aufstiegs ("Aufgestiegen zum …"), Wetter und Vorhersage stehen in Kopfzeile und Winzerbote. Nur lesen, ohne Zufall.
// "Winzerbote lesen" öffnet den ganzen Winzerboten.
function kbLage(){
  const T=KB_TEXT, Z=[], auf=S.rangNeu===S.jahr*12+S.monat, m=S.monat;
  // Seit 17.5.2.7: Bildname nur aus Buchstaben, Ziffern und Bindestrich, sonst ein Zeichen. Bis dahin galt jedes sym länger als 2 als Bild, Emoji mit
  // Variantenzeichen (🌧️, 🎖️) luden dann bilder/🌧️.webp und fanden nichts (Fund in der Fenster-Prüfung 17.5.2.7).
  const zeile=(sym,was,text,kl,klein)=>`<div class="kbn${kl?' '+kl:''}">${/^[a-z0-9-]+$/i.test(sym)?`<img src="bilder/${sym}.webp" alt="">`:`<span class="kbsym">${sym}</span>`}<div><b>${was}</b> <em>${text}</em>${klein?`<small>${klein}</small>`:''}</div></div>`;
  if(auf) Z.push(zeile('🎖️',T.aufstieg,wbT(T.aufgestiegen,{rang:esc(rangN(S.rang))}),'gold'));
  if(m>=7&&m<=10) for(const id of weinberge()){const f=S.felder[id]; if(!f.reben) continue;
    // Seit 17.4.4.5: Weinstil und "noch … bis …" aus wbReife wie auf der Weinbergkarte (bis 17.4.3 die Öchsle-Stufe aus wbOe).
    const name=S.rollen?(istSL(id)?SL_NAME:LAGEN[lageVon(id)].kurz):SORTEN[id].name, W=wbReife(id);
    Z.push(zeile('aufg-traube',name+':',W?`${W.oe}°${wbPlus(f)}, ${stilName(W.z.stil)}, ${W.noch}`:f.gelesen?T.gelesen:T.keine))}
  // Von 17.4.1.7 bis 17.4.4.5 stand hier eine Zeile zum Jahrgang, wenn er nicht normal war. Seit 17.4.4.6 bleibt der Jahrgang still (Maiks Entscheidung 5).
  // Seit 17.5.1 (Annahme 7 im Bauplan 17.5.1): von Juli bis Dezember die Bauernregel, darunter, was Wetterfrosch und Wetterwarte gesagt haben, ein Tipp öffnet ihr Fenster (vhAuf).
  // Seit 17.5.2 (Bauplan 17.5.2 Annahme 9, Fenster-Plan Nr. 3): Ist im Lesemonat (August bis Dezember, im Code 7 bis 11) mindestens eine Woche aufgedeckt,
  // die Zeile "Lesewoche 2 von 4: Regen" mit der zuletzt aufgedeckten Karte. Mit dem neuen Monat (S.woche 0) geht sie wieder.
  {const K=leseKarten(); if(K.length){const k=K[K.length-1]; Z.push(zeile(KARTEN[k][0],LESE_SPIEL.klemm.replace('{w}',K.length),KARTEN[k][1]))}}
  // Seit 17.5.4.2 (Annahme 4): von August bis Dezember (im Code 7 bis 11), solange ein Weinberg hängt, die freien Lesetrupps.
  if(m>=7&&m<=11&&feldHaengt().length) Z.push(zeile('🧺',TRUPP_TEXT.klemm,wbT(TRUPP_TEXT.klemmZ,{f:truppFrei(),n:truppMax()})));
  if(vhZeile()) Z.push(vhKbZeile());
  const lg=S.markt>1.04?'gut':S.markt<.96?'schwach':'normal', mr=marktRest(), mf=marktFrei();
  Z.push(zeile('⚖️',wbT(T.markt,{lage:T[lg]}),wbT(T.preise,{p:proz(S.markt)}),'',wbT(T.budget,{r:eur(mr),f:eur(mf)})));
  return kbTitel(T.lage)+`<div class="kbneu">${Z.join('')}</div><button class="kbmehr" data-a="tab" data-id="monat">${T.bote} <b>›</b></button>`;
}
// Seit 17.5.1: die Zeile des Siebenschläfers als Knopf im Aussehen der Lage-Zeilen, kurz die Ansage der Bauernregel, klein die gekauften Ansagen.
function vhKbZeile(){jgSetzen(); const K=vhKauf(), g=['frosch','warte'].filter(q=>K[q]).map(q=>`${VH_QUELLEN[q].sym} ${VH_QUELLEN[q].kurz}: ${esc(vhName(S.jg[q]))}`).join(' · ');
  return `<button class="kbn kbvh" data-a="vhAuf"><span class="kbsym">🌦️</span><div><b>${SIEBEN_UI.zeile}</b> <em>${esc(SIEBEN_TEXT[S.jg.bauer].kurz)}</em>${g?`<small>${g}</small>`:''}</div><i class="kbpfeil">›</i></button>`}
// Seit 17.3.3.3 (Maik 30.11.2026, Antwort 5A, Annahme 6): Hat der Spielführer einen Tipp, der noch nicht gelesen ist, steht er als grüne Zeile bei den Hinweisen.
// Er zählt nicht in die Zahl der Aufgaben. Ein Tipp darauf öffnet die Blase (fuZeile).
// Seit 17.9.8 (Bauplan 17.9.8, Annahme 6, Maik 03.12.2026: "wenn man Verstanden drückt, sollte er auf dem Klemmbrett auch weg sein"): nur, wenn jetzt wirklich eine Blase
// kommen darf (fuNaechste mit Monatsbremse), bis 17.9.7 bei jeder erlaubten in der Warteschlange, auch wenn die Bremse sie zurückhielt.
function kbFuZeile(){if(!fuBereit()) return ''; const da=FU_AKT&&!FU_WO, q=!!fuNaechste(); if(!da&&!q) return '';
  const P=FU_SPRECHER[da?fuSprecher(FU_AKT).s:fuStandSp()]||FU_SPRECHER.winzer;
  return `<button class="kbz hin" data-a="fuZeile"><span class="kbsym">💬</span><i></i><span>${wbT(KB_TEXT.fuehrer,{name:P.name})}</span><b>›</b></button>`}
// Seit 17.3.3.3 (Klemmbrett A): Papyrus ohne Klemme, Banner und Hofbild. Oben links Monat und Jahr, darunter nur Besonderes (wetterBes, wie die Kopfzeile),
// rechts der Rang-Knopf (17.3.3.4). Dann die Aufgaben wie bisher aus aufgaben() (rot, gelb, die Hinweise grün mit Punkt), dazu die Zeile des Spielführers,
// darunter die Lage. Die Monatsknöpfe stehen fest über der Leiste (kbUnten), damit man nicht rollen muss.
function vKlemm(){
  const A=aufgaben(), K=A.filter(a=>!a.ruhig), H=A.filter(a=>a.ruhig), an=stehtAn()||fuSperre(), auf=FI_AUF.has('ansteht'), fz_=kbFuZeile();
  const i='Hier steht, was diesen Monat zu tun ist. Ein Tipp führt dich direkt an den Ort. <b>Rot</b> kann nicht warten, <b>Gelb</b> hat Zeit, <b>Grün</b> ist nur ein Hinweis. Die Punkte unten an der Leiste zeigen dasselbe, Hinweise bekommen keinen Punkt.<br><br>⏩ „Weiter, bis was passiert“ blättert am Stück, höchstens zwölf Monate. Es hält bei Rot, bei Schlagzeilen, die dich selbst betreffen, und wenn der Spielführer einen neuen Tipp für dich hat. Bei Gelb und bei Hinweisen blättert es weiter. Ausnahme ist die Lese: Von September bis Dezember hält es einmal im Monat, solange Trauben hängen.<br><br>Unter „Lage“ stehen von August bis November die Öchsle deiner Weinberge, in der Lesezeit die Lesewoche und deine freien Lesetrupps, ab Juli die Bauernregel und immer der Markt. „Winzerbote lesen“ zeigt die letzte Ausgabe noch einmal. Tipps gibt dir der Spielführer in der Sprechblase.'+(fuSperre()?(S.ein?'<br><br>Mit dem Spielführer gibt es ⏩ ab April, bis dahin zeigt dir der alte Winzer das Pflanzen.':'<br><br>Mit dem Spielführer gibt es ⏩ erst ab dem Januar des zweiten Jahres, im ersten Jahr kommt fast jeden Monat ein Tipp.'):'');
  // Die i-Taste behält die Kennung 'ansteht', damit Spielführer (e1-05) und Buch sie weiter finden. fi() sucht das nächste .fen.
  return `<section class="fen klemmbrett">
    <div class="kbmon"><div><h2>${MON[S.monat]} ${S.jahr}</h2>${wetterBes()?`<small>${wetterText()}</small>`:''}</div>${kbRangKnopf()}</div>${kbRangBlock()}
    <div class="kbkopf">${kbTitel(`Aufgaben (${K.length})`)}<button class="fi${auf?' an':''}" data-a="fi" data-id="ansteht" aria-label="Erklärung zu Aufgaben" aria-expanded="${auf}"><i>i</i></button></div>
    <div class="finfo"${auf?'':' hidden'}>${i}${mib(BUCH_ORT.aktuell)}</div>
    <div class="kbliste">${K.map(kbZeile).join('')}${!K.length?`<div class="kbleer">${H.length||fz_?'Diesen Monat ist nichts dringend.':'Diesen Monat steht nichts an. Du kannst weiterblättern.'}</div>`:''}${H.length||fz_?`<div class="kbhin">${H.map(kbZeile).join('')}${fz_}</div>`:''}</div>
    <div class="kbtrenn">❦</div>
    ${kbLage()}
  </section>${kbKnoepfe(an)}`;
}
// Seit 16.3.4 (Bauplan 16.3, Annahme 3): "Nächster Monat" (#weiter, AKT.weiter) immer, bei fehlText() gesperrt mit "Leute fehlen", "Weiter, bis was passiert"
// (AKT.weiterBis) nur, wenn nichts ansteht und der Spielführer es erlaubt. Seit 17.3.3.3 fest über der Leiste, kbUnten setzt den Abstand nach dem Zeichnen.
function kbKnoepfe(an){const fehlt=fehlText();
  return `<div class="kbunten" id="kbunten"><div class="kbknoepfe"><button id="weiter" class="kbnm${fehlt?' zu':''}" data-a="weiter">${fehlt?'<span class="kbschloss">🔒</span>Leute fehlen':'<img src="bilder/kopf-kalender.webp" alt="">Nächster Monat'}</button>${an?'':`<button class="kbbis" data-a="weiterBis"><b>»</b><span>Weiter, bis was passiert</span></button>`}</div></div>`}
function kbUnten(){const u=$('#kbunten'), d=$('#dock'), m=document.querySelector('main'); if(!m) return; if(!u||!d){m.style.paddingBottom=''; return}
  const h=d.getBoundingClientRect().height; u.style.bottom=h+'px'; m.style.paddingBottom=(h+u.getBoundingClientRect().height+12)+'px'}
addEventListener('resize',()=>{if(typeof S!=='undefined'&&S) kbUnten()});
// Seit 17.3.3.4 (Maik 30.11.2026, Runde 2, Antwort 3, Vorlage rang-betrieb.html Variante A): Rang-Knopf oben rechts neben dem Monat mit drei Häkchen ✓/○
// für Ansehen, Fläche und Vermögen. Die Häkchen rechnen wie aufstiegFehlt() in kern.js (Annahme 7), auf dem höchsten Rang gibt es keine.
// Ein Tipp klappt den Rang-Block auf (FI_AUF 'wb:rang' wie eine Karte, der Knopf heißt deshalb wb_rang, Spielführer-Sprünge können ihn mit karte:'rang' öffnen):
// Hof-Bild mit Vollbild, Rang und Platz, was bis zur nächsten Stufe fehlt, drei Balken, die Lagen und der Name des Gebiets mit dem Weg zum Steckbrief.
// Das Rang-Schild der Kopfzeile öffnet ihn von überall (rangSchild). Seit 17.3.6.1 (Maik 01.12.2026, Entscheidung 6) ist "Dein Stand" (geldInfo) aufgeteilt:
// hier unten Stimmung im Verband (mit Amt) und die Rangleiter zum Aufklappen, Kasse des Jahres und monatlich Fälliges im Konto der Bank, die Spielzeit in "Dein Spiel".
function rangHaken(){const n=RAENGE[S.rang+1]; if(!n) return null;
  return [ansHuerde(S.rang+1)-S.ansehen<=0, Math.round((n.ha-flaecheBep())*10)/10<=0, n.verm-vermoegen()<=0]}
// Seit 17.6.4.4 (Annahme 9): Braucht der nächste Rang kein Ansehen (Jungwinzer bis Winzermeister), fehlen Häkchen und Balken fürs Ansehen (rangOhneAns).
const rangOhneAns=()=>{const n=RAENGE[S.rang+1]; return !!n&&!ansHuerde(S.rang+1)};   // seit 17.7.8 die Schwelle deiner Spielstufe
function kbRangKnopf(){const H0=rangHaken(), H=H0&&rangOhneAns()?H0.slice(1):H0, auf=FI_AUF.has('wb:rang'), T=RANG_TEXT, n=H?H.filter(Boolean).length:3;
  const hk=H?`<small aria-hidden="true">${H.map(x=>`<i class="hk ${x?'ok':'nok'}">${x?'✓':'○'}</i>`).join('')}</small>`:'';
  return `<button class="kbrang${auf?' an':''}" id="wb_rang" data-a="kbRang" aria-expanded="${auf}" aria-label="${esc(wbT(H?T.knopfAria:T.knopfAriaTop,{rang:duK(),n,m:H?H.length:3}))}"><span>${esc(duK())} <i>${auf?'▴':'▾'}</i></span>${hk}</button>`}
function kbRangBlock(){if(!FI_AUF.has('wb:rang')) return '';
  const T=RANG_TEXT, r=S.rang, n=RAENGE[r+1], v=vermoegen(), bep=flaecheBep(), L=rangListe(), platz=L.findIndex(x=>x.du)+1, vor=L[platz-2], H=rangHaken();
  const lang=esc(frau()&&RAENGE[r].w||RAENGE[r].name), bild=`bilder/${wgBild(wgStufe(),JZ[S.monat])}.jpg`, w=(ist,soll)=>soll?clamp(ist/soll*100,0,100):100;
  const fehlt=!n?T.top:H.every(Boolean)?wbT(T.alles,{ziel:esc(rangN(r+1))}):wbT(T.fehlt,{ziel:esc(rangN(r+1)),was:[!H[0]&&`${num(ansHuerde(r+1)-S.ansehen)} ${T.ans}`,!H[1]&&`${(Math.round((n.ha-bep)*10)/10).toLocaleString('de-DE')} ${T.haBep}`,!H[2]&&eur(n.verm-v)].filter(Boolean).join(', ')});
  const z=(t,bar,zahl)=>`<div class="wbal"><b>${t}</b>${bar}<b class="zahl">${zahl}</b></div>`, bar=(ist,soll)=>wbBalken(w(ist,soll),ist>=soll?'':'gelb');
  const barF=soll=>`<div class="wbbar fl${bep>=soll?'':' gelb'}"><i class="hell" style="width:${w(S.ha,soll)}%"></i><i style="width:${w(bep,soll)}%"></i></div>`;
  const balken=n?(rangOhneAns()?'':z(T.bAns,bar(S.ansehen,ansHuerde(r+1)),`${num(S.ansehen)} / ${num(ansHuerde(r+1))}`))+z(T.bFl,barF(n.ha),`${bep.toLocaleString('de-DE')} / ${n.ha} ha`)+z(T.bVerm,bar(v,n.verm),geldKurz(v))
    :z(T.bAns,wbBalken(100),num(S.ansehen))+z(T.bFl,wbBalken(100),`${bep.toLocaleString('de-DE')} ha`)+z(T.bVerm,wbBalken(100),geldKurz(v))+(S.amt?z(T.bStimm,wbBalken(stimmZ(),'gelb'),`${stimmZ()} von 100`):'');
  const ges=S.ha*HA_REBEN, frei=ges-rebenGesamt();
  const mehr=`<div class="rgmehr">${wbT(T.flaeche,{ha:wbHa(S.ha),lagen:hangZeile()})}${S.spitze?`, ${SL_NAME} ${SPITZE_HA} ha`:''}${frei>=10?`. ${wbT(T.frei,{n:rbn(frei)})}`:''}</div>`
    +(einZu('gebiet')?'':`<button class="rggebiet" data-a="gebietSb"><img src="bilder/gebiet-${S.region}.webp" alt=""><span>${wbT(T.gebiet,{name:esc(R().name)})}</span><b>›</b></button>`);
  return `<div class="rgblock" id="rgblock"><div class="rgkopf"><button class="rgbild" data-a="vollbild" data-bild="${bild}" data-titel="${esc(S.name)}, ${lang}" aria-label="${T.bildAria}" style="background-image:url(${bild})"><i aria-hidden="true">⤢</i></button>
    <div><b class="rgname">${lang}</b><span>${esc(S.name)} · ${wbT(T.platz,{p:platz,n:L.length})}${vor?`, ${wbT(T.vor,{name:esc(vor.name)})}`:`, ${T.fuehrst}`}</span></div></div>
    <div class="rgfehlt${!n||H.every(Boolean)?' gruen':''}">${fehlt}</div>${balken}${mehr}
    ${S.amt?`<div class="rgmehr">${amtSatz()}</div>`:''}<details class="rgleiter"><summary>${wbT(T.leiter,{r:r+1,n:RAENGE.length})}</summary>${rangLeiter()}</details>
    <button class="kbmehr" data-a="rangliste">${T.rangliste} <b>›</b></button></div>`}
// Seit 17.3.3.4: Merkt für den Spielführer (e1-06), dass der Spieler seinen Stand gesehen hat, bis 17.3.3 über "Dein Stand", seitdem über den Rang-Knopf.
const fuGeldGesehen=()=>{if(S.fu&&!S.fu.geld){S.fu.geld=1; save()}};
// Seit 17.3.3.4: Steckbrief des Gebiets als Info-Panel, der Weg vom Rang-Block (bis 17.3.3 zugeklappt in der Karte "Dein Betrieb").
function gebietPanel(){const G=steckbrief(S.region,{fen:1}); return wbPanelRahmen(G.name,`<p class="mut" style="margin:0 0 6px">${G.art}</p><div class="sb">${G.rumpf}</div>${mib('gebiete')}`)}
// Maschinen (seit 7.4 auf dem Fenster-Baustein): "Deine Maschinen" mit einer Zeile je Maschine, darunter je Bauart ein Fenster zum Kaufen.
// Was der Rang noch sperrt, ist seit 10.6 ausgeblendet (bis 10.5 zugeklappt mit Schloss unten): die kleine Maschine ab Winzermeister, der Vollernter ab Gutsherr.
// Seit 16.4.6 (Bild 22, Annahmen 1 bis 4): je eigene Maschine eine Karte im Kartenbaustein mit Timos Bild, Hinweis-Zeile und Zustandsbalken, darunter der Knopf
// "Maschine kaufen" für das Fenster mit allen Maschinen (bis 16.4.5 je Typ eine Kauf-Karte). Die Befehle heißen wie bisher: maschWarten, maschVerkauf, maschKauf, abfAusbau.
// Hinweis aus den Bedingungen, die das Spiel schon nutzt (maschStatus, MASCH_GELB, MASCH_ROT, maschPasst).
const MASCH_TEXT_I=()=>`Kaufen und verkaufen kannst du von Januar bis März, warten das ganze Jahr.<br><br>🚜 <b>Keine Leute, keine Bewegung:</b> Jede Maschine braucht ihre Leute: die Erntemaschine ${MASCH.klein.fahrer} am Steuer, der Vollernter ${MASCH.gross.fahrer}, Düngerstreuer und Laubschneider je ${MASCH.duenger.fahrer}, die Abfüllanlage ${MASCH.abfuell.fahrer} aus deinen Kellerleuten. Am Steuer sitzen deine Erntehelferinnen, wer welche Maschine fährt, ist egal. Reichen sie nicht für alle, bekommen erst die Erntemaschinen ihre Fahrerinnen, die großen zuerst. Eine Maschine ohne Fahrerin steht still: Eine Erntemaschine zählt dann weder als Helfer noch bei der Ernteleistung, bei den anderen fällt der Bonus weg.<br><br>🔧 <b>Abnutzung:</b> Eine Maschine nutzt sich nur im Einsatz ab. Eine Erntemaschine verliert voll ausgelastet im Jahr rund ${ABNUTZ_VOLL} Prozentpunkte, halb ausgelastet rund die Hälfte, und mit dem Zustand sinkt ihre Leistung bei der Lese. Der Düngerstreuer verliert rund ${STREU_ABN} je Düngung, der Laubschneider rund ${LAUB_ABN} je Sommer, die Abfüllanlage rund ${ABF_ABN} je ${num(ABF_NORM)} Flaschen. Unter ${MASCH_GELB} % lohnt sich das Warten, unter ${MASCH_ROT} % fällt sie ganz aus, bis sie gewartet ist. Bei Düngerstreuer, Laubschneider und Abfüllanlage hält dich das nicht auf, dann fehlt nur der Bonus.<br><br>✨ <b>Pflege lohnt sich:</b> Steht sie vor dem Einsatz bei ${PFLEGE[0][0]} % oder mehr, nutzt sie sich um ein Fünftel weniger ab, bei den Erntemaschinen zählt der Stand vor der ersten Lese des Jahres. Unter ${PFLEGE[1][0]} % nutzt sie sich um zwei Fünftel mehr ab.`;
const MASCH_WIE={duenger:`Er hilft beim Düngen, von Hand und bei deinem Weingut-Manager.`,laub:'Er läuft im Juni von selbst, sobald er da ist und eine Fahrerin hat.',abfuell:'Sie hilft beim Abfüllen, von Hand und bei deinen Kellergesellen.'};
function maschHin(ma){const H=WB_TEXT.masch.hin, st=maschStatus(ma);
  return ma.zustand<MASCH_ROT?['rot',H.rot]:!maschPasst(ma)?['grau',H.still]:st!=='im Einsatz'?['rot',mTyp(ma).leute==='lagerarb'?H.keller:H.fahrer]:ma.zustand<MASCH_GELB?['gelb',H.gelb]:['gruen',H.einsatz]}
// Zeile der Kellerhelfer zum Warten (bis 16.4.5 einmal im Fenster "Deine Maschinen", seit 16.4.6 auf jeder Karte) und der Schalter vor dem Weingut-Manager.
const maschWartZeile=()=>csBeiMgr()?csZeile('warten'):kellerWartet()?`🔧 Deine Kellerhelfer warten nach der Lese jede Maschine unter ${MGR_WART_AB} % auf 100 %, eine ausgefallene Erntemaschine sofort.`:csIst('warten');
// Seit 16.5.3: Kopf und aufgeklappter Teil einer Maschine in maschKarteTeile (nicht maschTeile aus kern.js), damit die Karte "Wein abfüllen" im Keller die Abfüllanlage mit denselben Zeilen zeigt.
function maschKarte(ma,i){const m=maschKarteTeile(ma,i); return wbKarte('masch'+i,m.titel,'',m.kopf,m.auf,{bild:'maschkarte-'+m.typ,bildArt:'webp',iId:'masch_'+i,iName:m.titel})}
function maschKarteTeile(ma,i){
  const T=mTyp(ma), M=WB_TEXT.masch, st=maschStatus(ma), ein=st==='im Einsatz', saison=S.monat<=2, gl=S.maschinen.filter(x=>mTyp(x)===T), nr=gl.length>1?' '+(gl.indexOf(ma)+1):'', hw=maschHin(ma);
  const typ=Object.keys(MASCH).find(k=>MASCH[k]===T)||'klein';
  const kopf=`<div class="hinw ${hw[0]}"><i></i><em>${hw[1]}</em></div><div class="wbal"><b>${M.zustand}</b>${wbBalken(ma.zustand,ma.zustand<MASCH_ROT?'rot':ma.zustand<MASCH_GELB?'gelb':'')}</div><div class="wbunter"><b class="zahl">${ma.zustand} %</b></div>`;
  const L=[], add=(k,v,kl)=>L.push(`<div${kl?` class="${kl}"`:''}><dt>${k}</dt><dd>${v}</dd></div>`);
  add(M.einsatzL,`<span class="${ein?'':'rot'}">${st}</span>`,'breit');
  if(T.bonus) add(M.bonus,`<span class="${ein?'':'rot'}">${ein?M.wirkt:M.weg}</span>`); else add(M.leistung,`${ein?rbn(T.leist*ma.zustand/100):0} Reben`);
  add(M.wartung,wbT(M.jeP,{p:eur(T.wart)}));
  if(typ==='abfuell') add(M.stufe,`${abfStufe(ma)} von 2`);
  if(saison) add(M.verkauf,eur(T.preis*.5*ma.zustand/100));
  const K=[pk('maschWarten','Warten','',{id:i,aus:ma.zustand>=100,arm:S.geld<T.wart,klein:wbT(M.jeP,{p:eur(T.wart)})})];
  if(saison) K.push(pk('maschVerkauf','Verkaufen','+'+eur(T.preis*.5*ma.zustand/100),{id:i,sec:1}));
  // "Verbessern" nur bei der Abfüllanlage, der Ausbau auf Stufe 2 wie bis 16.4.5 (Annahme 3), sonst wäre es eine neue Regel.
  if(typ==='abfuell'&&abfStufe(ma)<2&&frei('masch_abfuell2')) K.push(pk('abfAusbau',M.verbessern,eur(ABF_PREIS2),{aus:!saison,arm:S.geld<ABF_PREIS2,sec:1}));
  const cs=csKnopf('warten');
  const auf=wbInfo(maschWartZeile())+`<dl class="wbfakt">${L.join('')}</dl>`+(saison?'':`<div class="wbklein">${M.abJan}</div>`)+`<div class="wbkn">${K.join('')}${cs}</div>`;
  return {titel:T.name+nr,typ,kopf,auf};
}
// Info-Panel einer Maschine: Zustand, Kosten, als Tipp die Regeln aus dem i des alten Fensters.
const maschKaufSatz=id=>{const T=MASCH[id]; return (T.bonus?'':`Deckt übers Jahr ${T.helfer} Hektar Reben ab. `)+`Zu kaufen ${maschFreiText(id)} für ${eur(T.preis)}.`};   // seit 17.3.5.6
function wbPanelMasch(i){
  const ma=S.maschinen[+i]; if(!ma) return ''; const T=mTyp(ma), M=WB_TEXT.masch, st=maschStatus(ma), ein=st==='im Einsatz';
  const z=wbKv(M.zustand,`${ma.zustand} %${ma.zustand<MASCH_ROT?'':ma.zustand<MASCH_GELB?', '+M.hin.gelb:''}`,ma.zustand<MASCH_ROT?'rot':'')+wbKv(M.einsatzL,st,ein?'':'rot')
    +(T.bonus?wbKv(M.bonus,T.bonus&&MASCH_BONUS[Object.keys(MASCH).find(k=>MASCH[k]===T)]?MASCH_BONUS[Object.keys(MASCH).find(k=>MASCH[k]===T)]():''):wbKv(M.leistung,`${ein?rbn(T.leist*ma.zustand/100):0} Reben`));
  const k=wbKv(M.wartung,wbT(M.jeP,{p:eur(T.wart)}))+wbKv(M.verkauf,`${eur(T.preis*.5*ma.zustand/100)}, ${S.monat<=2?'jetzt':'ab Januar'}`);
  // Seit 17.3.5.6: aus dem Eintrag der Maschine im Kapitel "Keller und Technik" nur, was oben noch nicht steht (Fläche übers Jahr, ab wann und für wie viel zu kaufen).
  const mid=Object.keys(MASCH).find(x=>MASCH[x]===T), kt=maschKaufSatz(mid);
  return wbPanelRahmen(T.name,wbAbschnitt('🚜',WB_TEXT.zustand,z)+wbAbschnitt('💶',WB_TEXT.kosten,k)+wbAbschnitt('💡',WB_TEXT.tipps,`<p style="margin:0 0 6px">${kt}<br><br>${MASCH_TEXT_I()}<br><br>Warten bringt den Zustand wieder hoch, verkaufen bringt die Hälfte vom Neupreis, je nach Zustand.</p>${mib('maschinen')}`));
}
// Seit 17.3.4.2 (Bauplan 17.3.4, Annahmen 1 und 2, leute-maschinen.html Variante A, Maik 26.11.2026): je eigene Maschine eine Karte in fester Reihenfolge
// (MASCH_FOLGE: Düngerstreuer, Erntemaschine, Vollernter, Laubschneider, mehrere gleiche untereinander, bis 17.3.3 in Kaufreihenfolge), darunter "Maschine kaufen".
// Ohne Maschine die Karte "Noch alles von Hand" mit Timos Feld (ein_maschinen), "Maschine kaufen" erst beim Aufklappen, der Düngerstreuer wird nicht genannt.
// Sichtbar nach SICHT.ein_maschinen: in den Lehrjahren erst, wenn die erste Maschine frei ist (sonst ohne Zunge), sonst ab Rang 1 grau mit Schloss.
// Die Abfüllanlage steht seit 16.5.3 nur in der Kellerei ("Wein abfüllen"), gekauft und ausgebaut wird sie hier im Fenster "Maschine kaufen". Die Nummer i bleibt die Stelle in S.maschinen.
const MASCH_FOLGE=['duenger','klein','gross','laub'];
const maschArt=ma=>Object.keys(MASCH).find(k=>MASCH[k]===mTyp(ma))||ma.typ;
const maschKaufKn=()=>`<div class="mkauf"><button class="mkaufkn" data-a="maschKaufen">⚙️ ${WB_TEXT.masch.kaufen}</button></div>`;
function vMaschinen(){
  const K=S.maschinen.map((ma,i)=>[ma,i,MASCH_FOLGE.indexOf(maschArt(ma))]).filter(x=>x[2]>=0).sort((a,b)=>a[2]-b[2]||a[1]-b[1]).map(([ma,i])=>maschKarte(ma,i)).join('');
  if(K) return K+maschKaufKn();
  const v=sicht('ein_maschinen',einFrei('maschinen'));
  return v==='aus'?'':maschHand(v==='grau');
}
// "Noch alles von Hand": grau mit Schloss bis zur ersten freien Maschine (nicht aufklappbar), danach aufklappbar mit dem Knopf "Maschine kaufen".
function maschHand(grau){
  const H=WB_TEXT.masch.hand, r=Math.min(...MASCH_FOLGE.map(id=>FREI['masch_'+id].r));
  const kopf=(grau?wbGrauKopf(r):`<div class="hinw grau"><i></i><em>${H.hin}</em></div>`)+`<div class="wbunter">${H.unter}</div>`;
  return wbKarte('ein_maschinen',H.titel,H.klein,kopf,grau?'':`<div class="wbklein">${H.text}</div><div class="wbkn">${pk('maschKaufen','⚙️ '+WB_TEXT.masch.kaufen,'')}</div>`,
    {iId:'ein_maschinen',iName:H.titel,kl:'lang',gesperrt:grau});
}
// Info-Panel von "Noch alles von Hand": die Regeln aus dem Fenster "Maschine kaufen".
function wbPanelMaschHand(){const H=WB_TEXT.masch.hand;
  return wbPanelRahmen(H.titel,wbAbschnitt('💡',WB_TEXT.tipps,`<p style="margin:0 0 6px">${H.text}<br><br>${MASCH_TEXT_I()}</p>${mib('maschinen')}`))}
// Fenster von unten "Maschine kaufen" (Annahme 4): je Typ eine Zeile mit Bild, Angaben und Kaufen-Knopf, gesperrte mit Schloss und Freischalt-Text,
// der Ausbau der Abfüllanlage als eigene Zeile. Dieselben Bedingungen wie die Kauf-Karten bis 16.4.5 (Januar bis März, schon vorhanden, Geld).
function maschKaufFenster(){
  const M=WB_TEXT.masch, saison=S.monat<=2, Z=[];
  for(const [id,T] of Object.entries(MASCH)){
    const lw=T.leute==='lagerarb'?(T.fahrer===1?'Kellermensch':'Kellerleute'):(T.fahrer===1?'Fahrerin':'Fahrerinnen'), hat=maschEins(id)&&S.maschinen.some(x=>x.typ===id), bild=`<img src="bilder/maschkarte-${id}.webp" alt="">`;
    if(!maschFrei(id)){Z.push(`<div class="mkz gesperrt">${bild}<div><b>🔒 ${T.name}</b><span>${maschFreiText(id)}</span></div></div>`); continue}
    const was=(T.bonus?`${MASCH_BONUS[id]()}. ${MASCH_WIE[id]}`:`${M.leistung}: ${rbn(T.leist)} Reben. ${M.deckt}: ${T.helfer} Hektar Reben.${T.eins?` Mehr als ${T.f?'eine':'einen'} gibt es nicht.`:''}`)
      +` Braucht ${T.fahrer} ${lw}. ${M.wartung}: ${wbT(M.jeP,{p:eur(T.wart)})}.`
      // Seit 14.6.8 (Antwort zu D3): in Lehr- und Gesellenjahren ein Satz, wie viele deiner Reben die Erntemaschine lesen darf.
      +(T.ernte&&MASCH_FORM_STUFEN.includes(S.schwer)?' '+MASCH_FORM_TEXT.kauf.replace('{er}',maschEr({typ:id})).replace('{formen}',MASCH_FORM_TEXT.formen[id]).replace('{g}',rbn(rebenGesamt())).replace('{n}',rbn(maschFormReben(T))):'')
      // Seit 15.1.1 (Bauplan 15.1 Annahme 1): derselbe Satz beim Laubschneider, wie viele deiner Reben er schneiden darf.
      +(T===MASCH.laub&&MASCH_FORM_STUFEN.includes(S.schwer)?' '+MASCH_FORM_TEXT.kaufLaub.replace('{formen}',MASCH_FORM_TEXT.formen.laub).replace('{g}',rbn(rebenGesamt())).replace('{n}',rbn(laubFormReben())):'');
    Z.push(`<div class="mkz" id="mk_${id}">${bild}<div><b>${T.name}</b><span>${was}</span>${hat?`<span class="mut">${wbT(M.hat,{ein:T.f?'eine':'einen'})}</span>`:''}</div>
      <div class="mkkn">${pk('maschKauf','Kaufen',eur(T.preis),{id,aus:!saison||hat,arm:S.geld<T.preis,vb:1})}</div></div>`);
  }
  const A=S.maschinen.filter(x=>x.typ==='abfuell'), ein=A.find(x=>abfStufe(x)<2), was=`Stufe 2: ${Math.round(ABF_PLUS2*100)} statt ${Math.round(ABF_PLUS*100)} % mehr Flaschen aus jedem Fass, ein Kellermensch betreut ${num(ABF_FLASCHEN2)} statt ${num(ABF_FLASCHEN)} leere Flaschen.`;
  if(A.length) Z.push(!frei('masch_abfuell2')?`<div class="mkz gesperrt"><img src="bilder/maschkarte-abfuell.webp" alt=""><div><b>🔒 ${M.ausbau}</b><span>${freiText('masch_abfuell2')}</span></div></div>`
    :`<div class="mkz" id="mk_ausbau"><img src="bilder/maschkarte-abfuell.webp" alt=""><div><b>${M.ausbau}</b><span>${was}</span>${ein?'':`<span class="mut">${M.schonStufe2}</span>`}</div><div class="mkkn">${pk('abfAusbau','Ausbauen',eur(ABF_PREIS2),{aus:!saison||!ein,arm:S.geld<ABF_PREIS2,vb:1})}</div></div>`);
  return `<div class="mkfen"><h3>⚙️ ${M.kaufen}</h3><p class="mut">${M.kaufKopf}</p>${Z.join('')}<details class="mkregel"><summary>${M.regeln}</summary><p>${MASCH_TEXT_I()}</p></details>${mib('maschinen')}<div class="btns"><button class="sec" data-a="close">Zurück</button></div></div>`;
}
function ehrSumme(wein){
  const n={}; for(const e of wein) n[e.i]=(n[e.i]||0)+1;
  return Object.keys(n).sort((a,b)=>(Object.keys(MED_NAME).indexOf(a)+9)%9-(Object.keys(MED_NAME).indexOf(b)+9)%9).map(i=>`<span style="white-space:nowrap">${n[i]}× ${i} ${MED_NAME[i]||''}</span>`).join(' · ');
}
// Seit 7.9: Fehlt der eigene Name (alter Spielstand oder leer gelassen), steht im Büro ganz oben ein Fenster zum Nachtragen.
function namenFenster(){
  if(S.ich) return '';
  const w=frau(), e=S.erbe&&S.erbe.name||'';
  // Seit 16.7.5 (Bauplan 16.7, Entscheidung 7.2): Karte in der Familie unter der Namenstafel. Solange S.ich fehlt, steht im Klemmbrett die graue Aufgabe "Trag deinen Namen ein"
  // (ruhig, ohne Punkt und ohne Halt), ein Tipp darauf (namenGeh) öffnet diese Karte. Befehle namenJa und bAnrede unverändert.
  return bKarte('namen','Deine Namen',`<label class="feld">Dein Name<input type="text" id="bnI" maxlength="30" placeholder="Vorname Nachname" autocomplete="off" value="${esc(e)}"></label>
    <label class="feld">Name des Weinguts<input type="text" id="bnG" maxlength="${NAME_MAX}" autocomplete="off" value="${esc(S.name)}"></label>
    <div class="feld">Anrede</div><div class="zwei" id="bnA">${[['m','Herr'],['w','Frau']].map(([k,x])=>`<button class="wahl ${(k==='w')===w?'an':''}" data-a="bAnrede" data-v="${k}"><b>${x}</b></button>`).join('')}</div>`,{
    sym:'✍️',kopf:kHin('','Dein Name fehlt noch'),buch:'',hin:[S.ein?'✍️ Beim Start ist dein Name leer geblieben, trag ihn hier ein.':'✍️ Seit Version 7.9 gibt es zwei Namen: deinen eigenen und den des Weinguts. Trag hier beide ein.'],kn:'<button class="klein" data-a="namenJa">Speichern</button>',
    i:'Dein Name steht künftig auf Urkunden, in der Bestenliste, in der Chronik und im Winzerboten. Der Name des Weinguts steht am Hof und in den Schlagzeilen. Urkunden, die schon an der Wand hängen, bleiben, wie sie sind.'});
}
// Seit 16.7.1 (Bauplan 16.7, Entscheidung 1, Timos Bild 09): Das Büro öffnet mit den Kacheln groß zwei mal zwei (BUERO ''), ein Tipp öffnet den Bereich.
// Im Bereich steht oben eine schmale Leiste mit den Kacheln klein zum Wechseln, der offene Bereich hervorgehoben. Die Zunge Büro führt zurück zu den großen Kacheln (AKT.sub).
// Die Bilder sind die Kacheln aus Bild 09 (bilder/buero-<Bereich>.webp), in der Leiste nur ihr Motiv. Fehlen Bereiche (bueroBer), stehen nur die Kacheln, die es gibt.
// Seit 17.3.1 (Annahme 1): Die Bereiche sind die Zungen des Reiters Büro, die kleine Leiste mit den Kacheln im Bereich entfällt, gewählt wird über die Zunge.
// Seit 17.9.7.3 ohne Aufrufer (Maik 03.12.2026: "Das Büro braucht keine Hauptansicht"), bleibt für Update 18 stehen.
function bueroKacheln(){const BB=bueroBer();
  return `<div class="bgross" role="list" aria-label="Bereiche im Büro">${BB.map(([k,s,n])=>`<button class="bkg" role="listitem" data-a="buero" data-id="${k}" aria-label="${n}" style="background-image:url(bilder/buero-${k}.webp)">${bueroNeu(k)}</button>`).join('')}</div>`}
// Seit 16.7.4 (Entscheidung 5): neue Seiten im Weinlexikon zeigen "Neu" klein an der Kachel Wissen.
const bueroNeu=k=>k==='wissen'&&(lexInit(),lexNeuZahl())?'<span class="lneu">Neu</span>':'';
// Seit 16.7.2 (Bauplan 16.7, Entscheidungen 2 und 3): Die Erfolge sind Karten im Kartenbaustein (sKarte), Kennungen wie die alten Fenster, offen ist immer nur eine.
// Reihenfolge nach Briefing Entscheidung 18: Dein Rang, Ehrungen, Ruf des Hauses, Weinbotschafter, Deine Urkunden, Siegelbrett (16.7.3).
function bueroErfolge(){
  const E=(S.ehrungen||[]).slice().reverse(), wein=E.filter(e=>!e.a), sz=kompZahlen(), U=(S.ehrungen||[]).filter(e=>e.a&&urkRang(e)>=0).length;
  const zeile=e=>`<div class="rl"><span>${esc(e.i)}</span><div><b>${esc(e.t)}</b>${e.j?`<span class="mut">${MON[e.m]} ${e.j}</span>`:''}</div></div>`;
  return bueroRang()
    +sKarte('ehrungen','Ehrungen für deine Weine',wein.length?`<div class="gold" style="font-size:16px">${ehrSumme(wein)}</div>`:kHin('grau','Noch keine Ehrungen'),
      (wein.length?`<div class="wbklein">Zuletzt:</div>`+wein.slice(0,3).map(zeile).join(''):'')+`<div class="wbklein">🏅 Siegelbrett: ${sz.hab} von ${sz.max} Siegeln</div>`+kKn(pk('archivGeh','Aufschlagen','',{sec:1,id:'brett'})),{
      sym:'🏅',buch:'wettbewerb',z:wbKv('Ehrungen',wein.length)+wbKv('Siegel',`${sz.hab} von ${sz.max}`),
      i:'Medaillen gibt es bei der Landesprämierung, beim Bundeswettbewerb und als Präsident bei der Weltweinschau. Sie bringen Ansehen und machen den Wein wertvoller. Darunter steht, wie viele Siegel du auf dem Siegelbrett gesammelt hast.'})
    +rufFenster()
    +(bueroSicht('botschafter',S.rang>=R_BOTSCHAFT,R_BOTSCHAFT,'Weinbotschafter')??sKarte('botschafter','Weinbotschafter',kHin('gruen',`Jeden Januar +${BOTSCHAFT_ANS} Ansehen`),
      `<div class="wbklein">Seit dem Rang ${RAENGE[R_BOTSCHAFT].name} bist du Weinbotschafter ${WO[S.region]}. Für deine Reisen bekommst du jeden Januar ${BOTSCHAFT_ANS} Ansehen.</div>`,{
      klein:WO[S.region],bild:'weinbotschafter',sym:'🎗️',buch:'ziel',z:wbKv('Jeden Januar',`+${BOTSCHAFT_ANS} Ansehen`),
      i:`Seit dem Rang ${RAENGE[R_BOTSCHAFT].name} bist du Weinbotschafter ${WO[S.region]}. Für deine Reisen bekommst du jeden Januar ${BOTSCHAFT_ANS} Ansehen.`}))
    +(bueroSicht('urkunden',!einZu('urkunden'),1,'Deine Urkunden')??sKarte('urkunden','Deine Urkunden',kHin(U?'gruen':'grau',U?`${U} ${U===1?'Urkunde':'Urkunden'} an der Wand`:'Noch keine Urkunde'),urkWand(),{sym:'📜',buch:'ziel',z:wbKv('Urkunden',U),
      i:'Für jeden Aufstieg bekommst du eine Urkunde. Sie hängt hier an der Wand, die erste gibt es mit dem Aufstieg zum zweiten Rang. Darunter hängen die Schilder und Urkunden für deine Spenden im Rathaus.'}))
    +vBrett();   // seit 16.7.3 das Siegelbrett (Entscheidung 4)
}
// Seit 16.7.4 (Bauplan 16.7, Entscheidung 2): Büro-Fenster im Kartenbaustein. Nimmt die Angaben wie fenster() (Inhalt, hin, links, kn, i, buch, leer, zu) und baut daraus
// eine Karte (sKarte): zu o.kopf (sonst o.links als kleine Zeile), auf die Hilfe-Zeilen, der Inhalt und die Knöpfe, o.unter immer sichtbar, das i wird zum Info-Panel.
// Seit 17.3.6.1 (Bauplan 17.3.6, Annahme 2, Fenster-Plan "Büro"): Sichtbarkeit je Spielstufe nach SICHT. Liefert null (die Karte zeigen, Aufruf mit ??),
// '' (ausblenden) oder die graue Karte mit Schloss und "Ab dem Rang …" (wbGrauKopf), r ist der Rang, mit dem das Fenster frei wird.
function bueroSicht(id,frei,r,titel){const sv=sicht(id,frei); if(sv==='da') return null; if(sv==='aus') return '';
  ST_PANEL[id]={titel,z:'',k:'',t:wbT(WB_TEXT.gesperrt,{rang:rangN(r)})+'.',buch:'ziel',sym:'🔒'};
  return wbKarte(id,titel,'',wbGrauKopf(r),'',{iId:id,iName:titel,gesperrt:1,kl:'skarte'})}
function bKarte(id,titel,inhalt,o={}){
  if(o.zu) return '';
  const kern=Array.isArray(inhalt)?(inhalt.length?`<div class="fzl">${inhalt.join('')}</div>`:`<div class="fleer">${o.leer||'Gerade gibt es hier nichts zu tun.'}</div>`):(inhalt||'');
  const auf=(o.hin||[]).filter(Boolean).map(t=>`<div class="wbklein">${t}</div>`).join('')+kern+(o.kopf&&o.links?`<div class="wbklein">${o.links}</div>`:'')+kKn([].concat(o.kn||[]));
  return sKarte(id,titel,o.kopf||(o.links?`<div class="wbunter">${o.links}</div>`:''),auf,{sym:o.sym,buch:o.buch,i:o.i,z:o.z,unter:o.unter,klein:o.klein,kl:o.kl,iName:o.iName,bild:o.bild,bildArt:o.bildArt});
}
// Seit 16.7.4 (Bauplan 16.7, Entscheidung 5, Briefing Konflikt 2): Wissen hat die Spielanleitung und das Weinlexikon. Die Karte "Weinarchiv" (kompFenster) entfällt,
// ihr Siegel-Zähler steht beim Siegelbrett, das Lexikon ist hier eine Karte (vLexikon). Der Spielführer steht in den Einstellungen.
function bueroWissen(){
  return bKarte('anleitung','Spielanleitung',`<div class="wbklein">„Aufschlagen“ öffnet das Buch vorn, „Mehr im Buch“ in den Info-Panels schlägt das passende Kapitel auf.</div>`,{sym:'📖',
      kopf:`<div class="wbunter">Alles zum Nachschlagen in ${buchKap().length} kurzen Kapiteln, von der Bedienung bis zum Spielführer.</div>`,unter:kKn(pk('buch','Aufschlagen','')),
      i:'Das Büro öffnet gleich den ersten Bereich, gewechselt wird unten über die Zungen. <b>Erfolge:</b> deine Rangliste, Ehrungen, Ruf des Hauses, Weinbotschafter, Urkunden und das Siegelbrett. <b>Wissen:</b> Spielanleitung und Weinlexikon. <b>Familie:</b> die Namenstafel, Mein Weingut, Chronik und Bestenliste. <b>Einstellungen:</b> Ton, Spielführer, dein Spiel mit den Spielständen und deine Idee. Das kleine i erklärt jede Karte kurz, „Mehr im Buch“ schlägt das passende Kapitel auf.'})
    +vLexikon();
}
// Seit 16.7.4 (Bauplan 16.7, Entscheidungen 6 und 8): Einstellungen als Karten in der Reihenfolge Ton, Spielführer, Dein Spiel, Deine Idee, darunter die Fußnote zu den Bildern.
// "Neues Spiel" bleibt der Knopf neuFrage, seit 16.8 mit dem roten Warnknopf.
function bueroEinst(){
  return bKarte('ton','Ton',tonZeilen(),{sym:'🎵',kopf:`<div class="wbunter">🎵 Musik ${musikText()} · 🔔 Geräusche ${TON.fx?'an':'aus'}</div>`,
      i:'Musik „an“ spielt durchgehend, „kurz“ spielt beim Wechsel zwischen den Orten ein paar Sekunden, „aus“ ist still. Feiern, Wettbewerbe und Pfändung laufen auch bei „kurz“ in voller Länge. Mit den Reglern stellst du Musik und Geräusche getrennt leiser oder lauter.'})
    +fuFenster()
    +bKarte('spiel','Dein Spiel',`<div class="kv"><span>Speicherplatz</span><span>Spielstand ${SLOT+1}</span></div><div class="kv"><span>Schwierigkeit</span><span>${DIFF[S.schwer].name}</span></div><div class="wbklein">${DIFF[S.schwer].kurz}</div>`
      // Seit 8.5.1: Knopf "Spiel laden" statt "Spielstände", die Erklärung steht sichtbar beim passenden Knopf.
      +`<div class="fzl">${fz('Spiel laden','Hier lädst du einen anderen oder älteren Spielstand oder sicherst ihn als Datei.','',pk('menue','Spiel laden','',{sec:1}))}${fz('Neues Spiel','Löscht diesen Spielstand und fängt von vorn an.','',pk('neuFrage','Neues Spiel','',{sec:1}))}</div>`
      // Seit 17.3.6.1 (Maik 01.12.2026, Entscheidung 6): die Spielzeit aus "Dein Stand" (zeitStand), gesamt, je Spieljahr und bis zu jedem Rang.
      +zeitStand(),{sym:'💾',buch:'bedienung',
      kopf:`<div class="wbunter">Spielstand ${SLOT+1} · ${DIFF[S.schwer].name}</div>`,z:wbKv('Speicherplatz',`Spielstand ${SLOT+1}`)+wbKv('Schwierigkeit',DIFF[S.schwer].name)+(S.zeit!=null?wbKv('Spielzeit',zeitTxt(S.zeit)):''),
      i:'Gespeichert wird von selbst nach jedem Monat. Darunter steht, wie lange du schon spielst, auch je Spieljahr und bis zu jedem Rang.'})
    // Seit 11.0 (Idee A, Maik 19.11.2026): Ideen der Spieler gehen als Text über WhatsApp oder "Teilen" raus, ohne Nummer oder Adresse im Code.
    +bKarte('idee','💡 Deine Idee','<div class="wbklein">Schreib oder sprich deine Idee ins Textfeld, danach schickst du sie über WhatsApp oder „Teilen“ weiter.</div>',{sym:'💡',buch:'buero',
      kopf:'<div class="wbunter">Dir fehlt etwas im Spiel, oder etwas stört dich? Sag es uns.</div>',unter:kKn(pk('idee','Ich gebe meine Idee weiter',''),pk('ausblick','Was geplant ist','',{sec:1})),
      i:'Schreib oder sprich deine Idee ins Textfeld, das Mikrofon deiner Tastatur schreibt mit. Danach schickst du sie über WhatsApp oder „Teilen“ an Maik. Das Spiel selbst verschickt nichts und kennt keine Nummer, den Empfänger wählst du aus deinen Kontakten. „Was geplant ist“ zeigt, woran schon gearbeitet wird.'})
    +`<div class="fussnote">Bilder, Musik und Geräusche sind mit KI erstellt (Musik mit Treblo, Geräusche mit ElevenLabs, elevenlabs.io).</div>`;
}
// Seit 14.2.4: Erziehungsform. Gefragt wird beim ersten Pflanzen in einen leeren Weinberg, nicht in den Lehrjahren (Entscheidung 19), ohne Wahl gilt die passende.
// Seit 14.5.3 (Annahme 11): Die Formwahl kommt in allen Spielstufen, in den Lehrjahren mit der empfohlenen Form als Vorauswahl.
const formFrage=id=>!(S.felder[id]||{}).reben&&formenFuer(id).length>1;
// Wer liest in diesem Weinberg mit dieser Form.
// Seit 14.5.3 (Entscheidungen 40 und 42): für jede Sorte gleich, der Kordon nur mit dem Vollernter.
const formLese=(id,fm)=>{const F=FORMEN[fm]; return F.masch===1?'mit jeder Erntemaschine':F.masch==='voll'?(vollDa()?'mit dem Vollernter':'von Hand, bis der Vollernter kommt'):'nur von Hand'};
// Steckbrief einer Form für die Wahl und das Umstellen.
const formSteck=(id,fm)=>{const F=FORMEN[fm]; return `${Math.round(F.menge*100)} % Menge${F.schutz!=null?`, halber Verlust bei Spätfrost und bei Regen in der Lesezeit`:''}, ${F.qual} Punkte Qualität, ${epT(F.ep)} Punkte im Jahr, Rebschnitt ${eur(F.haErz)} je Hektar${F.ha!==F.haErz?` bis zum Rebstock, danach ${eur(F.ha)}`:''}, Lese ${formLese(id,fm)}`};
// Seit 14.7.4 (Bauplan 14.7, Annahmen 8 bis 16): Inhalt des Einsatzplans, je Weinberg mit Reben Rebschnitt und Düngen (der Chef-Weinberg), Laubschnitt
// ab dem Winzermeister und Ausdünnen ab dem Gutsherrn, je Chefsache oder Automatik. Ohne Erntehelfer und in den Lehrjahren ohne Wahl beim Chef-Weinberg,
// ohne die Stufe der Leute Chefsache ohne Wahl. Steht im Weinberg und als Sheet aus dem Fenster des Weingut-Managers.
function einsatzInhalt(){
  const T=EINSATZ_TEXT, chip=(id,art,w,an)=>`<button class="chip ${an?'an':''}" data-a="planSetz" data-id="${id}" data-art="${art}" data-w="${w}">${T[w]}</button>`, wahl=(id,art,a)=>`<div class="chips">${chip(id,art,'chef',a==='chef')}${chip(id,art,'auto',a==='auto')}</div>`;
  return chefKandidaten().map(id=>{const sa=helferSchneidet(id)?'auto':'chef', frei_=helferKann(1)&&!chefStill();
    // Seit 16.4.5 ohne Wertezeilen wie die Chefsache: Name der Arbeit, darunter die Wahl oder grau, warum es keine gibt.
    let z=`<div style="margin-top:8px"><b>${dot(id)}${esc(SORTEN[id].name)}</b></div><div class="csz"><span>${T.schnitt}</span>${!helferKann(1)?`<div class="mut">${T.chef}. ${T.ohneLeute}</div>`:chefStill()?`<div class="mut">${T[sa]}. ${T.still}</div>`:''}</div>`;
    if(frei_) z+=wahl(id,'schnitt',sa);
    if(chefRat()===id&&helferSchneidet(id)) z+=`<div class="mut">👴 ${CHEF_RAT_SATZ.replace('{sorte}',SORTEN[id].name)}</div>`;
    for(const [art,da,ab] of [['laub',frei('laub_hand'),T.abLaub],['ausd',ausdFrei(),T.abAusd]]) if(da){
      z+=`<div class="csz"><span>${T[art]}</span>${planAutoKann(art)?'':`<div class="mut">${T.chef}, ${ab}</div>`}</div>`; if(planAutoKann(art)) z+=wahl(id,art,planArt(id,art))}
    return z}).join('')||'<div class="fleer">Noch kein Weinberg mit Reben.</div>';
}
const einsatzSheet=()=>`<div class="einsatzSh"><h3>📋 Einsatzplan</h3><p class="mut">${EINSATZ_TEXT.kopf}</p>${einsatzInhalt()}<div class="btns"><button class="sec" data-a="close">Zurück</button></div></div>`;
const einsatzAuf=()=>$('#sheet').classList.contains('an')&&!!$('#sheet .einsatzSh');
// Seit 14.7.5 (Bauplan 14.7, Annahmen 14 bis 16): Chefsache für Keller, Einkauf und Einstellen. Ab dem Weingut-Manager der Block "Chefsache" in seinem Fenster
// (csInhalt, Muster wie der Einsatzplan), an der Arbeit nur die Info-Zeile (csZeile). Vorher sitzen die Schalter der Keller-Arbeiten an der Arbeit (csKnopf, csIst),
// Einkauf und Einstellen macht der Chef dann ohne Schalter (Annahme 15).
function csVorwahl(){const T=CHEFSACHE_TEXT, v=sektVorwahl(), chip=(h,t)=>`<button class="chip ${v===h?'an':''}" data-a="sektWahl" data-h="${h}">${t.replace('{h}',h)}</button>`;
  return `<div class="mut" style="margin-top:4px">${T.vorwahl}</div><div class="chips">${chip(SEKT_REIFE,T.reif)}${chip(HEFE_LANG,T.hefe)}</div>`}
function csInhalt(){
  const T=CHEFSACHE_TEXT, E=EINSATZ_TEXT, chip=(k,w,an)=>`<button class="chip ${an?'an':''}" data-a="csSetz" data-id="${k}" data-w="${w}">${E[w]}</button>`;
  return CS_ARBEIT.filter(k=>k!=='sekt'||sektRang()).map(k=>{const ok=csKann(k), c=chefsache(k);
    const ab=CS_STUFE[k]?T.ab.replace('{wer}',leuteStName('lagerarb',CS_STUFE[k])):T.abStufe.replace('{n}',mgrAufgabe(k==='leute'?'helfer':k).stufe);
    // Seit 16.4.5 ohne Wertezeile (sie brach um, gefunden in 16.2.5): Name der Arbeit, darunter die Wahl oder grau, ab wann es Automatik gibt.
    return `<div class="csz"><b>${T[k]}</b>`+(ok?`<div class="chips">${chip(k,'chef',c)}${chip(k,'auto',!c)}</div>`:`<div class="mut">${E.chef}, ${ab}</div>`)+(k==='sekt'&&ok&&!c?csVorwahl():'')+'</div>'}).join('');
}
const csZeile=k=>csBeiMgr()&&csKann(k)?(chefsache(k)?CHEFSACHE_ZEILE.chef:CHEFSACHE_ZEILE[k].replace('{wer}','deine '+leuteStName('lagerarb',CS_STUFE[k]||1))):'';
const csChef=k=>csBeiMgr()&&csKann(k)&&chefsache(k)?CHEFSACHE_ZEILE.chef:'';
const csIst=k=>!csBeiMgr()&&csKann(k)&&chefsache(k)?CHEFSACHE_TEXT.ist.replace('{arbeit}',CHEFSACHE_TEXT[k]):'';
function csKnopf(k){if(csBeiMgr()||!CS_STUFE[k]||!csKann(k)) return ''; const T=CHEFSACHE_TEXT, c=chefsache(k);
  return `<button class="klein" data-a="csSetz" data-id="${k}" data-w="${c?'auto':'chef'}">${T.knopf.replace('{arbeit}',T.kurz[k]||T[k]).replace('{stellung}',c?EINSATZ_TEXT.auto:T.selbst)}</button>`}
// Seit 16.1 (Bauplan 16.1 Weinberg, Timos Bild 1): je Sorte eine Karte zum Auf- und Zuklappen. Zu: Hinweis, Sorte mit Lage, Öchsle-Balken oder Stand.
// Auf: drei Balken mit Timos Symbolen, Fakten in zwei Spalten, ganz unten die Knöpfe. Offen ist immer nur eine (FI_AUF 'wb:<Sorte>', beim Ortswechsel alle zu).
// Texte in WB_TEXT
// Seit 17.8.2.2 (Bauplan 17.8.2, Maiks Entscheidung 1 vom 26.11.2026, Annahme 1): Jede Lage zeigt Timos Bild ihrer Jahreszeit, gleicher Blickwinkel,
// <Lage>-<Jahreszeit>.jpg nach WB_JZ[S.monat] wie zuvor der einfache Hang. Bis 17.8.2.1 nahm der einfache Hang die vier alten Jahreszeit-Bilder der Karte "Boden und Düngung", die Höhenlage fruehling,
// der Südhang nah-steillage und die Spitzenlage spitzenlage (alle fest).
const WB_BILD={einfach:'hang',hoehe:'hoehe',sued:'suedhang'};
const wbBild=id=>istSL(id)?'spitzenlage':WB_BILD[lageVon(id)]||'hang';
const wbBildPfad=id=>`bilder/${wbBild(id)}-${WB_JZ[S.monat]}.jpg`;
const wbAuf=id=>FI_AUF.has('wb:'+id);
const wbT=(s,o)=>String(s).replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:m);
// Seit 17.6.2.2 (Entwurf kellerbuch.html Variante A, Bauplan 17.6.2 Annahmen 2, 3 und 10): der Weinprüfer im Anmelde-Fenster. Reife zeigt die Öchsle mit dem
// Siegel des Weinstils aus der Lese und den Sternen aus dem Reife-Treffer, Qualität die Punkte gegen die Anspruch-Leiter, je mit Strich bei der nächsten Stufe
// (prueferSagt). Darunter ein Satz nach der ersten Lücke. Lehr- und Gesellenjahre mit Zahlen, die Meisterprüfung ohne Strich, ohne die Werte der nächsten Stufe
// und ohne fehlende Zahlen (Meisterprüfung ohne Rat, Konzept Teil 1 Abschnitt 7). Gärt das Fass, sagt er nur das. Sekt prüft er nicht.
function prueferBox(l){
  if(l.sekt||l.stil==='sekt') return '';
  const P=prueferSagt(l), T=PRUEFER_TEXT, ohne=S.schwer==='schwer', {b,n,q}=P, N=n?STUFEN[n].name:'';
  const pc=(v,m)=>Math.max(0,Math.min(100,Math.round(v/m*100)));
  const sg=st=>{const k=st==='tafel'?'qba':wkSg(st); return k?`<img class="siegel" src="bilder/siegel-${k}.webp" alt="${esc(stilName(st))}">`:''};
  const bar=(name,v,m,mark,rot,st)=>`<div class="wbal"><b>${name}</b><div class="wbbar mark${rot?' rot':''}">${mark!=null&&!ohne?`<s style="left:${pc(mark,m)}%"></s>`:''}<i style="width:${pc(v,m)}%"></i></div>${st?sg(st):''}</div>`;
  const leiter=REIHE.filter(st=>rolleDarf(l.sorte,st)&&(st!=='eis'||l.stil==='eis'));
  const oe=l.oe||0, oeMax=Math.max(oe,...leiter.map(mindest))*1.15, rRot=!!n&&(q.stil||q.oe>0), qRot=!!n&&q.qp>0;
  const qSt=[...leiter].reverse().find(st=>!anspruchFehlt(st,l.qp))||null;
  const nz=(w,ok)=>n&&!ohne?wbT(T.naechst,{stufe:N,wert:w})+(ok?' ✓':' ✗'):'';
  const reife=bar(T.reife,oe,oeMax,n?mindest(n):null,rRot,l.stil||b)
    +`<div class="wbunter">${l.stil?wbT(T.reifeZeile,{oe,stil:stilName(l.stil)}):wbT(T.reifeOhne,{oe})}${l.rt!=null&&!l.sekt?' '+sterneH(sterneVon(l.rt)):''}${n?nz(mindest(n)+'°',!rRot):''}</div>`;
  const qual=bar(T.qual,l.qp||0,100,n?ANSPRUCH[n]:null,qRot,qSt)+`<div class="wbunter">${wbT(T.qualZeile,{qp:l.qp||0})}${n?nz(ANSPRUCH[n],!qRot):''}</div>`;
  let satz;
  if(P.luecke==='gaert') satz=wbT(rolleDarf(l.sorte,'feder')&&!pruefeAnmeldung(l,'feder').length?T.gaertFeder:T.gaert,{mon:gaerMon(l)});   // seit 17.8.7: Federweißer-Vorschlag nicht mehr gegen "danach prüfe ich"
  else{const L=P.luecke, s=L==='oben'?T.oben:L==='rang'?wbT(T.rang,{stufe:N,rang:rangN(stufeFreiAb(n))})
      :L==='reife'?(ohne?wbT(T.reifeM,{stufe:N}):q.oe>0?wbT(T.reifeOe,{stufe:N,n:q.oe,min:mindest(n)}):wbT(T.reifeStil,{stufe:N,stil:stilName(l.stil)}))
        +(q.qp>0?' '+wbT(ohne?T.qualAuchM:q.qp===1?T.qualAuch1:T.qualAuch,{n:q.qp}):'')   // seit 17.8.7 auch die zweite Lücke
      :L==='qual'?wbT(ohne?T.qualM:q.qp===1?T.qualN1:T.qualN,{stufe:N,n:q.qp}):L==='masch'?T.masch:'';
    satz=(s?s+' ':'')+(b?wbT(T.best,{stufe:`<b>${STUFEN[b].name}</b>`}):T.keine)}
  return `<div class="pruef"><h4>${T.kopf}</h4>${reife}${qual}<p>${satz}</p></div>`}
// Stufe mit zwei Angaben (Entscheidung 3): wo man steht und was bis zur nächsten Stufe fehlt, dazu die Füllung des Balkens innerhalb der Stufe.
function wbStufe(st,z,SW,N,fmt){if(st>=N.length-1) return {p:100,t:wbT(WB_TEXT.top,{st:N[st]})};
  const a=SW[st],b=SW[st+1]; return {p:Math.max(0,Math.min(100,(z-a)/(b-a)*100)),t:wbT(WB_TEXT.bis,{st:N[st],n:fmt(Math.max(0,b-z)),next:N[st+1]})}}
// Seit 17.4.4 (Bauplan 17.4.4, Annahmen 1 bis 4): Reife des Weinbergs aus der Lese-Rechnung (leseZeilen), damit Karte und Lese-Fenster dasselbe sagen.
// z ist die Zeile, die das Lese-Fenster oben nennt (vorausgewählt nach Geld, Annahme 2), zo die Zielzone ihres Weinstils (REIFE_ZONE), noch der Satz nach Annahme 3.
// Vom 1. August (Monat im Code 7, im Konzept 8) bis zur Lese, solange der Weinberg Trauben trägt. Bis 17.4.3 stand hier wbOe mit der Öchsle-Stufe des alten Spiels.
function wbReife(id){const f=S.felder[id]; if(!f||!f.reben||S.monat<7) return null; const L=leseZeilen(id); if(!L) return null;
  const z=L.zeilen[L.vor], zo=REIFE_ZONE[STIL_ZONE[z.stil]]||REIFE_ZONE.menge;
  return {L,z,zo,oe:L.oe,sa:L.sa,noch:wbNoch(id,L.oe,zo)}}
// Annahme 3: Abstand zur nächsten Schwelle der Leiter des Weinbergs (LESE_STIL), die Rang, Rolle und Deckel erlauben; gibt es keine, die Zielzone.
// Die Sekt-Sorte hat nur ihr Fenster von bis Grad, darin die Zielzone, die der Balken zeigt (beim vorausgewählten Tafelwein dessen Zone, Fund im Selbsttest 17.4.4.7).
const wbZone=zo=>zo.oe[1]>=zo.skala[1]?wbT(WB_TEXT.zoneAb,{a:zo.oe[0]}):wbT(WB_TEXT.zone,{a:zo.oe[0],b:zo.oe[1]});
function wbNoch(id,oe,zo){const rl=rolleK(id), M=R().min, SK=LESE_STIL.sekt, g=n=>wbT(WB_TEXT.grad,{n});
  if(rl==='sekt') return oe<SK.von?wbT(WB_TEXT.unter,{n:g(SK.von-oe),next:stilName('sekt')}):oe>SK.bis?wbT(WB_TEXT.keinSekt,{n:SK.bis}):wbZone(zo);
  const st=(LESE_STIL[rl]||LESE_STIL.menge).find(s=>M[s]>oe&&M[s]<=oeGrenze(id)&&stilDarf(id,s));
  return st?wbT(WB_TEXT.unter,{n:g(M[st]-oe),next:STUFEN[st].name}):wbZone(zo)}
// Siegel des Weinstils wie im Lese-Fenster, Tafelwein und Sekt mit dem Siegel des Grundweins (Entwurf weinberg.html).
const wbSiegel=st=>'siegel-'+(st==='tafel'||st==='sekt'?'qba':st);
const wbPlus=f=>f.plus>0?` <span class="plus">+${f.plus}°</span>`:'';
// Seit 17.4.4.5: Hinweis "Überreif", sobald mindestens ein ganzes Prozent überreif ist (wie im Mengenbalken) und der Weinstil der Karte die überreifen
// Trauben nicht ganz nimmt (alles außer Beerenauslese, Trockenbeerenauslese und Eiswein). Bis 17.4.4 schon bei einem Bruchteil eines Prozents.
const wbUeber=id=>{const W=wbReife(id); return !!W&&Math.round(S.felder[id].ueber||0)>=1&&STIL_TRAUBEN[W.z.stil]!=='ueber'};
// Seit 16.1.7 (Maik 25.11.2026): "Düngen nötig" ab einem Jahresschnitt des Bodens unter der ersten Stufe von VERLUST (darunter steigt das Rebensterben), rot unter DUENG_ROT, statt der eigenen 80 %. Dünger-Balken rot wie der rote Hinweis.
const wbDuengNoetig=id=>bodenSchnitt(id)<VERLUST[0][0], wbDuengRot=id=>bodenSchnitt(id)<DUENG_ROT;
const wbBalken=(p,kl)=>`<div class="wbbar${kl?' '+kl:''}"><i style="width:${Math.round(p)}%"></i></div>`;
// Seit 17.3.3.1 (Bauplan 17.3.3, Weinbergkarte A, Maik 30.11.2026): zugeklappt unter dem Hinweis nur noch eine kleine Zeile, davor die Phase,
// im Juni die erwartete Menge (Entscheidung 5 aus 16.1). Seit 17.4.4.1 (Annahme 1, Entwurf "84° +3° · Kabinett ★★★★☆"): vom 1. August bis zur Lese
// Öchsle, Zuwachs im letzten Monat, Weinstil und Sterne aus wbReife, im Juli "Lese ab August", danach wbZustand (gelesen, verloren).
// Seit 17.4.4.8: kurz (zugeklappte Zeile) mit den Kurzformen aus WB_TEXT.zu, sonst passten "Gelesen im …" und die Graufäule nicht in die Zeile.
function wbZustand(id,kurz){const f=S.felder[id], m=S.monat, K=WB_TEXT.zu;
  if(f.reben&&f.gelesen&&f.lese&&f.lese.j===S.jahr) return wbT(kurz?K.gelesen:WB_TEXT.geleseIm,{m:MON[f.lese.m],l:num(f.lese.l),e:f.lese.st==='sekt'?'Flaschen':'l',st:stilName(f.lese.st)});
  if(f.reben&&f.faul&&m>=7) return kurz?K.faul:WB_TEXT.faul;
  return !f.reben?WB_TEXT.nicht:f.gelesen?WB_TEXT.gelesen:f.teil&&f.menge<=0?(kurz?K.teil:WB_TEXT.teil):m<5?PHASE[m]:m===5?wbT(WB_TEXT.erwartet,{l:num(f.menge)}):f.menge<=0?WB_TEXT.leer:m===6?WB_TEXT.abAug:''}
function wbZuZeile(id){const f=S.felder[id], W=wbReife(id);
  if(!W) return `<div class="wbunter wbzz">${wbZustand(id,1)}</div>`;
  return `<div class="wbunter wbzz"><b class="zahl">${W.oe}°</b>${wbPlus(f)} · ${stilName(W.z.stil)} ${sterneH(W.z.sterne)}</div>`}
// Dünger-Balken (Weinbergkarte A): zugeklappt immer zu sehen, rot wie der rote Hinweis, gelb, sobald "Düngen nötig" gilt (dieselben Grenzen wie der Hinweis).
// Seit 17.3.8.5 (Maik 01.12.2026, "Der gehört natürlich daneben, nicht ins Bild rein"): rechts neben dem Bild unter der Öchsle-Zeile statt unten im Bild.
const wbDuengKl=id=>wbDuengRot(id)?'rot':wbDuengNoetig(id)?'gelb':'';
const wbDuengZeile=id=>{const f=S.felder[id]; return f.reben?`<div class="wbal wbdue"><b>${WB_TEXT.dueng}</b>${wbBalken(f.boden,wbDuengKl(id))}<b class="zahl">${f.boden} %</b></div>`:''};
// Graue Info-Zeile (Entscheidungen 13, 14 und 21): Leute draußen mit 🧑‍🌾, der Weingut-Manager mit Timos Mitarbeiter-Symbol, sonst das Zeichen am Satzanfang.
function wbInfo(t,wer,kl){if(!t) return ''; const s=String(t), m=/^([^\p{L}\d<(„"]+)\s+/u.exec(s), rest=m?s.slice(m[0].length):s;
  // Seit 16.2.6: Leute draußen mit Timos Erntehelferin (Bild 41) statt 🧑‍🌾.
  const sym=wer==='leute'?'<img src="bilder/leute-erntehelferin.jpg" alt="">':wer==='mgr'?'<img src="bilder/sym-mitarbeiter.webp" alt="">':m?`<span class="em">${m[1].trim()}</span>`:'';
  return `<div class="wbinfo${kl?' '+kl:''}">${sym}<span>${rest}</span></div>`}
// Seit 17.3.3.1 (Bauplan 17.3.3, Weinbergkarte A, Maiks Reihenfolge vom 26.11.2026): aufgeklappt fünf gleich lange Balken, je der Knopf direkt daneben:
// Öchsle mit Lesen, Pflege mit Schneiden, Dünger mit Düngen, Bodenstufe und Qualität ohne Knopf. Macht die Arbeit jemand anderes, steht statt des Knopfs klein,
// wer sie macht. Die Werte sind dieselben wie bis 17.3.2 (Annahme 2), Qualität aus qualTeile wie im Info-Panel. Der Öchsle-Balken wird in 17.4 zum Reifebalken.
// kn: {lesen, schneiden, duengen} als fertige Knöpfe aus vBerg.
const wbStufeRest=(st,z,SW,N,fmt)=>st>=N.length-1?WB_TEXT.hoechste:wbT(WB_TEXT.unter,{n:fmt(Math.max(0,SW[st+1]-z)),next:N[st+1]});
const wbAuto=t=>`<span class="wbauto"><img src="bilder/leute-erntehelferin.jpg" alt="">${t}</span>`;
// Seit 17.4.4.2 (Bauplan 17.4.4, Maiks Entscheidungen 2 und 3, Entwurf weinberg.html Variante A): die Reihe "Öchsle" als Reife-Balken mit dem Siegel des Weinstils,
// Skala und gestrichelter Zielzone (REIFE_ZONE des Weinstils), Knopf Lesen daneben. Unterzeile je Spielstufe (Annahme 4): in den Lehrjahren Sterne und
// "noch … bis …", sonst dazu Reife-Treffer in Prozent und Säure. Ohne Trauben am Stock wie bis 17.4.3 der Zustand (wbZustand), vor Juni dazu "Lese ab August".
const wbProz=(x,[a,b])=>Math.max(0,Math.min(100,(x-a)/(b-a)*100));
const wbZoneBalken=(x,sk,zo)=>`<div class="wbbar zone"><s style="left:${wbProz(zo[0],sk).toFixed(1)}%;width:${(wbProz(zo[1],sk)-wbProz(zo[0],sk)).toFixed(1)}%"></s><i style="width:${wbProz(x,sk).toFixed(1)}%"></i></div>`;
function wbReifeReihe(id,z,lesen){const f=S.felder[id], W=wbReife(id);
  if(!W) return z('aufg-traube',WB_TEXT.oe,wbZustand(id)||WB_TEXT.leer,wbBalken(0),lesen,S.monat<6&&!f.gelesen?WB_TEXT.abAug:'');
  const L=S.schwer==='einfach', zw=L?wbT(WB_TEXT.reifeL,{s:sterneH(W.z.sterne),noch:W.noch}):wbT(WB_TEXT.reife,{s:sterneH(W.z.sterne),rt:W.z.rt,sa:num1(W.sa),noch:W.noch});
  // Seit 17.4.4.4 (Annahme 5): Ein Tipp auf Name, Balken oder Unterzeile öffnet das Info-Panel des Weinbergs mit Öchsle und Säure einzeln, der Knopf Lesen bleibt für sich.
  return z(wbSiegel(W.z.stil),WB_TEXT.oe,`${W.oe}° ${stilName(W.z.stil)}`,wbZoneBalken(W.oe,W.zo.skala,W.zo.oe),lesen,zw)
    .replace('<div><div class="wbkv">',`<div class="wbrtipp" data-a="bInfo" data-id="feld_${id}" role="button" aria-label="${esc(WB_TEXT.reifeTipp)}"><div class="wbkv">`)}
// Seit 17.4.4.4 (Maiks Entscheidung 3, Annahme 5, Konzept Teil 1 Abschnitt 5): Abschnitt "Reife" oben im Info-Panel, Öchsle und Säure je als Balken mit Skala
// und gestrichelter Zielzone des Weinstils, dazu Reife-Treffer mit Sternen und am Südhang ab Oktober die Edelfäule. In allen Spielstufen gleich.
function wbReifePanel(id){const W=wbReife(id); if(!W) return ''; const f=S.felder[id], P=WB_TEXT.rp, zo=W.zo, sa=SA_SKALA;
  const b=(name,wert,x,sk,zone,ein)=>`<div class="rpb"><div class="wbkv"><b>${name}</b><span>${wert}</span></div>${wbZoneBalken(x,sk,zone)}<div class="rpsk"><span>${num1(sk[0])}${ein}</span><span>${num1(sk[1])}${ein}</span></div></div>`;
  return b(WB_TEXT.oe,wbT(P.oe,{n:W.oe,zone:wbZone(zo)}),W.oe,zo.skala,zo.oe,'°')
    +b(P.sa,wbT(P.saW,{n:num1(W.sa),a:num1(zo.sa[0]),b:num1(zo.sa[1])}),W.sa,sa,zo.sa,' g/l')
    +wbKv(P.treffer,wbT(P.trefferW,{rt:W.z.rt,s:sterneH(W.z.sterne),st:stilName(W.z.stil),g:Math.round(zo.g[0]*100),gs:Math.round(zo.g[1]*100)}))
    +(f.edel?wbKv(P.edel,P.edelW):'')}
// Seit 17.4.4.3 (Maiks Entscheidung 3, Annahme 6, Entwurf weinberg.html): die Reihe "Menge" unter der Reife, ohne Knopf. Der Balken zeigt alle Trauben vom 1. August:
// unreif grau, reif grün, überreif in Bernstein von rechts, was Regen oder Hagel genommen haben, bleibt als helle Lücke ("weg" wie in lese.html).
// Daneben die Liter der vorausgewählten Zeile der Lese, gerundet, weil die restlichen Wochen des Monats sie noch ändern.
const wbRund=x=>Math.round(x/(x>=1000?100:10))*(x>=1000?100:10);
const wbMengeText=W=>wbT(WB_TEXT.mengeL,{l:num(wbRund(W.z.liter)),e:W.z.stil==='sekt'?'Flaschen':'l'});
// Seit 17.4.4.8: nach größtem Rest gerundet, damit die vier Anteile zusammen genau 100 ergeben (65,5 und 34,5 % gaben vorher 101 %).
function wbAnteile(f){const roh=[f.unreif||0,f.reif||0,f.ueber||0]; roh.push(Math.max(0,100-roh[0]-roh[1]-roh[2]));
  const a=roh.map(Math.floor); let rest=100-a.reduce((s,x)=>s+x,0);
  roh.map((x,i)=>[x-a[i],i]).sort((p,q)=>q[0]-p[0]||p[1]-q[1]).forEach(([d,i])=>{if(rest>0&&d>0){a[i]++; rest--}});
  return {u:a[0],r:a[1],ue:a[2],w:a[3]}}
function wbMengeReihe(id,z){const W=wbReife(id); if(!W) return ''; const A=wbAnteile(S.felder[id]);
  const bar=`<div class="wbbar menge" role="img" aria-label="${esc(WB_TEXT.menge)}"><i class="u" style="width:${A.u}%"></i><i class="r" style="width:${A.r}%"></i><i class="ue" style="width:${A.ue}%"></i></div>`;
  return z('aufg-traube',WB_TEXT.menge,wbMengeText(W),bar,'',wbT(WB_TEXT.anteile,A)+(A.w?wbT(WB_TEXT.weg,A):''))}
// Seit 17.5.4.2 (Annahme 2): Tipp auf den grauen Knopf Lesen. Die Kurzmeldung "Lesetrupps unterwegs", ab dem Weinbaurat ohne Gästehaus statt dessen ein Info-Panel
// mit dem Satz zum Gästehaus und einem leisen Sprung zum Ort Leute (Stilfibel: mit Bild oder mehr als einer Zeile kein Schild).
function truppUnterwegs(){const T=TRUPP_TEXT, w=wbT(T.wieder,{mon:MON[(S.monat+1)%12]});
  if(S.gaestehaus||!frei('gaestehaus')) return meldung(T.unterwegs,w);
  openSheet(`${sbild('nah-gaestezimmer')}<h3>${esc(T.unterwegs)}</h3><p>${esc(w)} ${esc(T.gast)}</p><div class="btns lleise"><button class="leise" data-a="zumGaestehaus">${esc(T.gastSprung)}</button></div><div class="btns"><button class="sec" data-a="close">Okay</button></div>`)}
// Seit 17.9.9.1 (Bauplan 17.9.9, Maik 03.12.2026 Punkt 20, Annahme 2): ganz unten die bepflanzte Fläche des Weinbergs als Balken, gepflanzte Reben geteilt durch
// gepflanzt plus freien Platz (platzFuer), darunter wie viele Reben noch fehlen, rechts der Knopf Pflanzen (oder Auftrag), solange die Pflanzzeit läuft und Platz frei ist.
// Ohne Reben steht nur diese Reihe da, damit der Knopf Pflanzen auch auf einem leeren Weinberg neben seinem Balken steht.
function wbFlaecheReihe(id,z,knopf){const f=S.felder[id], bep=f.reben||0, ges=bep+platzFuer(id), T=WB_TEXT.fl; if(ges<=0) return '';
  const rest=ges-bep, voll=rest<10;
  return z('sym-rebstufe',T.titel,wbT(T.wert,{n:Math.round(bep/ges*100)}),wbBalken(bep/ges*100),knopf,voll?wbT(T.voll,{n:rbn(bep)}):wbT(T.fehlt,{n:rbn(rest),g:rbn(ges)}))}
function wbReihen(id,kn={}){const f=S.felder[id];
  const z=(sym,k,wert,bar,knopf,zweit)=>`<div class="wbreihe5"><img src="bilder/${sym}.webp" alt=""><div><div class="wbkv"><b>${k}</b><span>${wert}</span></div>${bar}${zweit?`<div class="wbzweit">${zweit}</div>`:''}</div><div class="wbrk">${knopf||''}</div></div>`;
  if(!f.reben) return wbFlaecheReihe(id,z,kn.pflanzen);
  const pt=n=>wbT(WB_TEXT.punkte,{n:epT(n)}), st=f.pflSt||0, R_=wbStufe(st,f.ep||0,epSchwelle(id),PFLEGE_STUFEN,pt), bs=wbBoden(id), B=wbStufe(bs,wbBodenP(id),BODEN_SCHWELLE,BODEN_STUFEN,pt), Q=qualTeile(id);
  const T=WB_TEXT.boden, auto=WB_TEXT.auto;
  const oe=wbReifeReihe(id,z,kn.lesen)+wbMengeReihe(id,z);
  const pfl=z('sym-rebstufe',WB_TEXT.pflege,PFLEGE_STUFEN[st],wbBalken(R_.p),kn.schneiden||(helferSchneidet(id)?wbAuto(auto.schneiden):''),
    wbStufeRest(st,f.ep||0,epSchwelle(id),PFLEGE_STUFEN,pt)+(f.schnitt===S.jahr?`, ${WB_TEXT.geschnitten}`:''));
  const due=z('sym-duenger',WB_TEXT.dueng,`${f.boden} %`,wbBalken(f.boden,wbDuengKl(id)),kn.duengen||(helferDuengt(id)?wbAuto(auto.duengen):''),
    `${wbT(T.geduengt,{n:f.duengN||0,max:DUENG_MAX})}, <span class="${bodenSchnitt(id)<BODEN_GUT?'rot':''}">${wbT(T.jahr,{n:bodenSchnitt(id)})}</span>`);
  const bod=z('sym-bodenstufe',WB_TEXT.bod,BODEN_STUFEN[bs],wbBalken(B.p),'',wbStufeRest(bs,wbBodenP(id),BODEN_SCHWELLE,BODEN_STUFEN,pt));
  const qu=z('siegel-qba',WB_TEXT.qual,wbT(WB_TEXT.von100,{n:Q.q}),wbBalken(Q.q),'',WB_TEXT.qualAus);   // seit 17.9.9.1 mit Unterzeile (Maik: "die ergibt sich aus den Reben und dem Boden")
  // Seit 17.9.9.1 (Maik 03.12.2026, Punkt 20): Dünger über Pflege und Boden, unten die bepflanzte Fläche. Bis 17.9.8 Öchsle, Menge, Pflege, Dünger, Boden, Qualität.
  return oe+due+pfl+bod+qu+wbFlaecheReihe(id,z,kn.pflanzen)}
function wbFakten(id){const f=S.felder[id], so=SORTEN[id], m=S.monat, F=WB_TEXT.fakt, L=[], add=(k,v,breit)=>L.push(`<div${breit?' class="breit"':''}><dt>${k}</dt><dd>${v}</dd></div>`);
  if(f.reben) add(F.reben,rbn(f.reben));
  // Seit 17.4.4.3 (Entwurf): ab August die erwartete Menge wie in der Reihe "Menge", davor die Menge am Stock wie bisher.
  {const W=wbReife(id); if(W) add(F.erwartet,wbMengeText(W)); else if(f.reben&&m>=6&&f.menge>0&&!f.gelesen) add(F.menge,`${num(f.menge)} l`)}
  // Seit 17.3.3.1 (Maik 26.11.2026 "die Erziehungsform mit ihrer Wirkung"): Form mit Menge und Qualitätspunkten, dieselben Werte wie das Info-Panel.
  if(f.reben){const Fm=FORMEN[formVon(id)]; add(F.form,`${Fm.name} <span class="wbform">(${Math.round(formMenge(id)*100)} % Menge, ${Fm.qual} Punkte Qualität)</span>`,1)}
  add(rolleVon(id)?F.rolle:F.eignung,rolleVon(id)?rolleVon(id).name:eigText(eignung(id)));
  add(F.lage,istSL(id)?wbT(WB_TEXT.slLage,{name:SL_NAME,ha:SPITZE_HA,n:rbn(platzFuer(id))}):wbT(WB_TEXT.lage,{lage:`${LAGEN[lageVon(id)].sym} ${LAGEN[lageVon(id)].kurz}`,n:rbn(platzFuer(id))}),1);
  if(!f.reben){add(F.preis,eur2(rebenPreis(id)/STOCK_F)); add(F.ertrag,`rund ${String(Math.round(so.ertrag*(R().ertragF||1)/STOCK_F*10)/10).replace('.',',')} l`)}
  // Stellung im Einsatzplan: Rebschnitt und Düngen, dazu Laubschnitt und Ausdünnen, sobald sie frei sind. "Wer liest" entfällt, Lesen ist immer Chefsache (Entscheidung 18).
  if(f.reben){const E=EINSATZ_TEXT, P=[`${E.schnitt}: ${helferSchneidet(id)?E.auto:E.chef}`];
    if(frei('laub_hand')) P.push(`${E.laub}: ${autoLaub(id)?E.auto:E.chef}`); if(ausdFrei()) P.push(`${E.ausd}: ${autoAusd(id)?E.auto:E.chef}`);
    add(F.plan,P.join('<br>'),1)}
  return `<dl class="wbfakt">${L.join('')}</dl>`}
// Die Karte selbst. kopf ist der immer sichtbare Teil rechts vom Bild, auf der aufgeklappte Teil darunter. Gesperrte Karten klappen nicht auf.
// Seit 16.4.2: o.unter steht immer sichtbar unter Bild und Kopf über die ganze Breite (Zeilen, die neben dem Bild umbrechen würden). o.ohneBild gab es von 16.4.4 bis 17.3.2.2.
// Seit 17.3.2.1 (Bauplan 17.3.2, Grundmuster A, Maik 30.11.2026, Vorlage grundmuster.html und entwurf.css Teil 3): jedes Bedienfenster ist zugeklappt 160 hoch,
// links das Bild über die ganze Höhe mit ⤢ (ein Tipp öffnet das Vollbild, AKT.vollbild), rechts Titel und Unterzeile je einzeilig, Hinweis und ein Hauptwert,
// unten die Lasche. Bild, Text und Lasche haben eigene Tippflächen: Text und Lasche klappen auf, das Bild nicht. o.unter (bis 17.3.1 immer sichtbar unter dem Kopf)
// steht seitdem oben im aufgeklappten Teil, damit die Höhe fest bleibt (Annahme im Stand). o.aufbar: gesperrt, aber aufklappbar (Leute, Stilfibel "Gesperrt").
// Ohne Inhalt zum Aufklappen gibt es keine Lasche. Kennungen (id, iId) bleiben wie bisher.
function wbKarte(id,titel,klein,kopf,auf,o={}){
  const iId=o.iId||'feld_'+id, zu=(!o.gesperrt||o.aufbar)&&!!(auf||o.unter), offen=zu&&wbAuf(id), b=wbKBild(id,o);
  const tip=zu?` data-a="${o.textA||'karte'}" data-id="${o.textId??id}" role="button" aria-expanded="${offen}"`:'';   // o.textA und o.textId seit 17.3.7.1: eigener Befehl für den Text (Gebietswahl)
  const bild=b?`<button class="wbbild" data-a="vollbild" data-bild="${b}" data-titel="${esc(o.bildTitel||titel)}" aria-label="Bild von ${esc(titel)} groß ansehen" style="background-image:url(${b})"><i class="wblupe" aria-hidden="true">⤢</i></button>`
    :`<div class="wbbild leer"></div>`;   // o.imBild (Balken unten im Bild) gab es von 17.3.3.1 bis 17.3.8.5
  return `<section class="card fen wbk${o.kl?' '+o.kl:''}${o.gesperrt?' gesperrt':''}${offen?' auf':''}" id="wb_${id}"><i class="pin"></i>
    <div class="wbkopf">${bild}<div class="wbtext"${tip}><h3>${titel}<small>${klein||''}</small></h3>${kopf}</div>
      ${o.ohneI?'':`<button class="fi" data-a="bInfo" data-id="${iId}" aria-label="Erklärung zu ${esc(o.iName||'')}"><i>i</i></button>`}</div>
    ${offen?`<div class="fin wbauf"><div class="wbtrenn">❦</div>${o.unter?`<div class="wbunterz">${o.unter}</div>`:''}${auf||''}</div>`:''}${zu?`<button class="wbzu" data-a="karte" data-id="${id}" aria-label="${esc(titel)} auf- oder zuklappen"><span>${offen?'▴':'▾'}</span></button>`:''}</section>`}
// Bild der Karte (seit 17.3.2.3): zuerst FENSTER_BILD (zahlen.js) je Kennung, dann o.bild (Name ohne Endung, dazu o.bildArt), sonst das Bild der Sorte im Weinberg.
// o.ohneBild gibt es seitdem nicht mehr, jedes Bedienfenster hat ein Bild (Maik 26.11.2026).
function wbKBild(id,o){const t=FENSTER_BILD[id];
  if(t) return 'bilder/'+(t==='*hof'?wgBild(wgStufe(),JZ[S.monat])+'.jpg':t==='*keller'?KELLER_BILD[Math.min(S.keller||0,KELLER_BILD.length-1)]:t);   // '*keller' seit 17.8.2.3
  return o.bild?`bilder/${o.bild}.${o.bildArt||'jpg'}`:SORTEN[id]?wbBildPfad(id):''}
// Seit 17.3.2.2 (Bauplan 17.3.2, Annahme 5): Sichtbarkeit eines Fensters je Spielstufe nach SICHT (zahlen.js). frei ist die Bedingung, die der Ort schon prüft.
// Liefert 'da', 'aus' oder 'grau'. Grau steht nur der nächste Schritt (Grundaufbau "Umfang und Fortschritt"), alles Spätere bleibt aus.
function sicht(id,frei){const e=SICHT[id], v=e?e[['einfach','mittel','schwer'].indexOf(S.schwer)]??e[1]:'aus';
  if(frei||v==='da') return 'da'; return typeof v==='number'&&S.rang>=v?'grau':'aus'}
// Grauer Zustand im Grundmuster (Stilfibel "Gesperrt"): grauer Punkt mit Schloss und "Ab dem Rang …" als Hinweis, für wbKarte mit o.gesperrt (aufklappbar mit o.aufbar).
const wbGrauKopf=r=>`<div class="hinw grau wbgrau"><i></i><img src="bilder/sym-schloss.webp" alt="Gesperrt"><em>${wbT(WB_TEXT.gesperrt,{rang:rangN(r)})}</em></div>`;
// Seit 16.1.3 (Entscheidung 9): Pflanzen und Roden gehen von Januar bis März, wenn die Sorte frei ist (Bedingung wie bis 16.0).
const wbPflanz=id=>S.monat<=2&&sorteFrei(id)&&!(sektSorte(id)&&!S.sektkeller)&&!(istSL(id)&&slPlatz()<10);
// Seit 17.6.1: Prüfung vor dem Rebschnitt des Chefs, wie bis 17.6.1 im Knopf "Schneiden" (offen, Geld, Chef-Grenze). true, wenn er schneiden darf, sonst kommt die Meldung.
function schnittPruef(id){if(!schnittOffen(id)) return false; const k=schnittKosten(id);
  if(S.geld<k){meldung('Zu wenig Geld',`Der Rebschnitt kostet ${eur(k)}.`); return false}
  chefNorm(); if(chefSchnitte()>=CHEF_SCHNITT_MAX){const sc=weinberge().filter(x=>S.felder[x].schnitt===S.jahr&&S.felder[x].schnittWer!=='helfer'&&S.felder[x].schnittWer!=='kauf').map(x=>SORTEN[x].name).join(' und '); meldung('Keine Zeit mehr',`${CHEF_SCHNITT_MAX===1?'Mehr als einen Weinberg':`Mehr als ${CHEF_SCHNITT_MAX} Weinberge`} schaffst du in einem Winter nicht selbst. Diesen Winter hast du schon den ${sc} geschnitten.`); return false}
  return true}
// Seit 17.6.1 (Bauplan 17.6.1 Annahmen 4 bis 6, Entwurf konzept17.html Variante A): Fenster "Schneiden" (modus 'chef', Siegel und Kosten) oder "Anschnitt festlegen"
// (modus 'helfer', aus "Mehr"). Oben, wer schneidet und wie stark der Anschnitt deshalb wirkt, darunter drei Zeilen mit der Wirkung schon mal dem Können,
// Auswahl in zwei Schritten (wahlSetz, wahlOk). Seit 17.6.6.4 je Spielstufe (Maik 01.12.2026, Entscheidung "Der Anschnitt kommt zurück", Punkt "Je Spielstufe"):
// Lehrjahre drei Zeilen ohne Zahlen, der Rat (anRat) vorgewählt, ein Satz vom alten Winzer. Gesellenjahre ohne Vorwahl, Wirkung als Zahl, Rat mit Warum (ratWarum).
// Meisterprüfung nur die Zahlen, ohne Rat und ohne Vorwahl. Bis 17.6.6.4 war in allen Stufen der zuletzt gewählte (anWahl) vorgewählt, der Rat nur in den Lehrjahren.
// Hat ein Erntehelfer dieses Jahr schon geschnitten, zählt sein Können vom Schnitt (f.anK), sonst das der Leute heute.
function anKoennenJetzt(id,modus){const f=S.felder[id]; return modus==='chef'?ANSCHNITT.koennen.chef:anWirktJetzt(f)?(f.anK||0):anKoennen('helfer')}
function anRat(id){return rolleK(id)==='spitze'||istSL(id)?'wenig':rolleK(id)==='menge'&&zeitSpieljahr()<=ANSCHNITT_TEXT.RAT_AKT1?'viel':'normal'}
const anVz=n=>(n>0?'+':n<0?'−':'±')+String(Math.round(Math.abs(n)*10)/10).replace('.',',');
function anschnittSheet(id,modus){const f=S.felder[id], T=ANSCHNITT_TEXT, K=anKoennenJetzt(id,modus), chef=modus==='chef', st=leuteSt('helfer'), lehr=S.schwer==='einfach', rk=K>0?anRat(id):lehr?'normal':'schema', vor=lehr?rk:null;   // wirkt der Anschnitt nicht, rät der alte Winzer zum Schema
  const wer=chef?T.werChef:K>0?wbT(T.werHelfer,{stufe:LEUTE_ST.helfer.stufen[st-1]||LEUTE_ST.helfer.stufen[0]}):T.werSchema, wirkt=K>=1?T.voll:K>0?T.halb:T.nicht;
  const ziel=chef?'schneidenJa':'anschnittJa';
  let h=`<div class="anfen"><h3>${dot(id)}${wbT(chef?T.titelChef:T.titelHelfer,{sorte:esc(SORTEN[id].name)})}</h3><p class="lmon">${T.frage}</p>`;
  h+=`<div class="werzeile"><img src="bilder/${chef?'sym-rebstufe.webp':LEUTE_BILD.helfer}" alt=""><span><b>${wer}:</b> ${wirkt}.</span></div>`;
  h+=ANSCHNITT.reihe.map(k=>{const W=ANSCHNITT.wahl[k], Z=T.zeile[k];
    const kl=k==='normal'?T.normalKlein:K>0?wbT(T.wirkung,{l:anVz(W.liter*100*K),g:anVz(W.grad*K),q:anVz((W.faktor-1)*100*K)}):T.keine;
    return `<button class="wahl an3${k===vor?' an':''}" data-a="wahlSetz" data-ziel="${ziel}" data-id="${id}" data-an="${k}"><b>${Z[0]}</b><span>${Z[1]}</span>${lehr?'':`<small>${kl}</small>`}</button>`}).join('');
  const rat=lehr?T.rat:S.schwer==='mittel'?T.ratWarum:null;
  if(rat) h+=`<div class="tipp"><i>💬</i><span>${rat[rk]}</span></div>`;
  const vw=vor?` data-wahl="${esc(JSON.stringify({ziel,id,an:vor}))}"`:' disabled';   // ohne Vorwahl gesperrt bis zur Wahl (wahlSetz)
  const knopf=chef?`<button class="pk vb" id="wahlok" data-a="wahlOk"${vw}><span>${T.knopfChef}</span><b>${eur(schnittKosten(id))}</b></button>`
    :`<button id="wahlok" data-a="wahlOk"${vw}>${T.knopfHelfer}</button>`;
  frageSheet(h+`<div class="btns unten"><button class="sec" data-a="${chef?'close':'bMehr'}" data-id="${id}">${chef?'Abbrechen':'Zurück'}</button>${knopf}</div></div>`)}
// Inhalt von "Mehr": Form ändern, der Einsatzplan dieses Weinbergs (beim Weingut-Manager nur der Weg dorthin) und Roden.
// Seit 17.6.1 (Annahme 4): an Weinbergen der Erntehelfer "Anschnitt festlegen" von Januar bis April, danach zeigt "Mehr" den gewählten Anschnitt nur an.
function wbMehrListe(id){const f=S.felder[id], L=[], E=EINSATZ_TEXT, b=(x,txt,kl,da='')=>`<button class="${kl||''}" data-a="mehrTu" data-x="${x}" data-id="${id}"${da}>${txt}</button>`;
  if(!f||!f.reben) return L;
  if(helferSchneidet(id)){const an=ANSCHNITT_TEXT.kurz[anWahl(f)];
    L.push(S.monat<=SCHNITT_BIS?b('anschnittWahl',wbT(ANSCHNITT_TEXT.mehr,{an}),'sec'):`<p class="mut anzeig">${wbT(ANSCHNITT_TEXT.zeig,{jahr:S.jahr,an})}</p>`)}
  if(!istSL(id)&&S.schwer!=='einfach'&&S.monat<=SCHNITT_BIS&&formenFuer(id).length>1) L.push(b('formAendern','Form ändern','sec'));   // seit 17.8.7 nicht in den Lehrjahren, dort bricht formUm ab
  if(planBeiMgr()) L.push(b('einsatz',WB_TEXT.einsatz,'sec'));
  else{if(helferKann(1)&&!chefStill()) L.push(b('schneider',helferSchneidet(id)?WB_TEXT.chefMachen:WB_TEXT.chefAbgeben,'sec'));
    for(const art of ['laub','ausd']) if(planAutoKann(art)&&(art==='laub'?frei('laub_hand'):ausdFrei())){const au=planArt(id,art)==='auto';
      L.push(b('planSetz',`${E[art]}: ${au?'selbst machen':E.auto}`,'sec',` data-art="${art}" data-w="${au?'chef':'auto'}"`))}}
  if(wbPflanz(id)&&!istSL(id)) L.push(b('roden','Roden','wag'));
  return L}
// Erklärtext einer Sorte (bis 16.0 das i des Fensters im Weinberg).
function wbFeldI(id){const wm=`Dein ${MGR_BEREICHE.weingut.name}`, mr=aufgabeAktiv('reben');
  return `${!S.felder[id].reben&&!sorteFrei(id)?sorteSchild(id)+'. ':''}Gepflanzt und gerodet wird nur von Januar bis März, gelesen ab August. Je länger die Trauben hängen, desto mehr Öchsle und desto höher die Weinstufe. Aber Regen und Graufäule können viel kosten. ${S.rollen?'Jede Sorte hat ihre Rolle: Die Menge-Sorte trägt viel, die Sekt-Sorte gibt den besten Sekt, die Spitzen-Sorte die besten Weine.':'Die Sterne zeigen, wie gut die Sorte in dein Gebiet passt.'}${mr?` ${wm} pflanzt von Januar bis März nach, was über den Winter eingegangen ist.`:''}`}
// Seit 16.1.4 (Entscheidung 7, Timos Bild 3): Info-Panel von unten mit Zustand, Kosten und Tipps. Wischen nach unten oder ein Tipp auf den Rand schließt es.
// Inhalt aus dem, was bis 16.1.2 in der Karte stand, und dem i-Text. iId ist 'feld_<Sorte>' oder 'duengung'.
const wbKv=(k,v,kl)=>`<div class="kv"><span>${k}</span><span${kl?` class="${kl}"`:''}>${v}</span></div>`;
function wbAbschnitt(sym,titel,inhalt){return inhalt?`<section class="iab"><div class="isym">${sym}</div><div><h4>${titel}</h4>${inhalt}</div></section>`:''}
function wbPanel(iId){
  if(/^(leute|leute_\w+|kopf_\w+)$/.test(iId)) return wbPanelLeute(iId);
  if(iId==='gaestehaus'){const K=TRUPP_TEXT.karte; return wbPanelRahmen(K.titel,wbAbschnitt('🧺',WB_TEXT.zustand,wbKv(TRUPP_TEXT.klemm,wbT(TRUPP_TEXT.klemmZ,{f:truppFrei(),n:truppMax()}))
    +wbKv(K.titel,S.gaestehaus?K.gebaut:frei('gaestehaus')?K.offen:wbT(WB_TEXT.gesperrt,{rang:rangN(freiAb('gaestehaus'))})))+(S.gaestehaus?'':wbAbschnitt('💶',WB_TEXT.kosten,wbKv(K.titel,eur(GAESTEHAUS_PREIS))))
    +wbAbschnitt('💡',WB_TEXT.tipps,`<p style="margin:0 0 6px">${K.iText}</p>`))}   // seit 17.5.4.3   // seit 16.4.4, seit 17.3.4.1 je Fenster im Ort Leute
  if(/^masch_/.test(iId)) return wbPanelMasch(iId.slice(6));   // seit 16.4.6
  if(iId==='ein_maschinen') return wbPanelMaschHand();   // seit 17.3.4.2
  if(/^k_/.test(iId)) return wbPanelKeller(iId.slice(2));   // seit 16.5.2
  if(/^wl_/.test(iId)) return wbPanelWein(iId.slice(3));   // seit 16.5.5
  if(ST_PANEL[iId]) return wbPanelStadt(iId);   // seit 16.6.2, Karten der Stadt
  const id=iId.replace(/^feld_/,''), f=S.felder[id], so=SORTEN[id], m=S.monat, P=WB_TEXT;
  if(!f||!so) return '';
  let z='', k='';
  if(f.reben){const st=f.pflSt||0, Q=qualTeile(id), F=FORMEN[formVon(id)];
    z=wbKv(`Rebschnitt ${S.jahr}`,f.schnitt===S.jahr?'✂️ geschnitten':m<=SCHNITT_BIS?'offen bis Ende April':`nicht geschnitten, verwildert um ${wildVerlust(f.wild||0)} Punkte`,f.schnitt!==S.jahr&&m>SCHNITT_BIS?'rot':'')
      +wbKv(ANSCHNITT_TEXT.info,ANSCHNITT_TEXT.zeile[anWahl(f)][0]+(anWirktJetzt(f)?', '+(f.anK>=1?ANSCHNITT_TEXT.voll:f.anK>0?ANSCHNITT_TEXT.halb:ANSCHNITT_TEXT.nicht):''))   // seit 17.6.1
      +wbKv('Wirkung der Stufe',`${PFLEGE_STUFEN[st]}: ${Math.round(STUFE_MENGE[st]*100)}\u00a0% Menge`)
      +wbKv('Qualität',`${Q.q} von 100 Punkten: Pflege ${Math.round(Q.pflege)}, Boden ${Math.round(Q.boden)}, Form ${Q.form}, Laubschnitt ${Q.laub}${ausdFrei()?`, Ausdünnen ${Q.ausd}`:''}`)
      +wbKv('Erziehungsform',`${F.name}, ${Math.round(formMenge(id)*100)} % Menge, ${F.qual} Punkte Qualität, Lese ${formLese(id,formVon(id))}`)
      // Seit 17.3.3.1 (Maik 26.11.2026): "Deckel" und "Edelfäulnis nie bei der Sorte" stehen nicht mehr auf der Karte (wörtlich in _fuehrer entwurf.md, Aus 17.3 für 17.8).
      +wbKv('Klima',klimaText(id))+(f.edel&&!wbReife(id)?wbKv('Edelfäulnis','ja'):'')   // seit 17.4.4.4 steht die Edelfäule im Abschnitt Reife
      +(f.teil&&f.menge>0?wbKv('Lese','Ein Teil ist schon gelesen, der Rest hängt noch.'):'')
      +wbBodenZustand(id);
    const zs=zuwachsVon(helferSchneidet(id)?'helfer':'chef'), zd=zuwachsVon(helferDuengt(id)?'helfer':'chef',1), wer=helferSchneidet(id)?`${EINSATZ_TEXT.auto}, ${leuteStName('helfer',leuteSt('helfer'))}`:`${EINSATZ_TEXT.chef}, du selbst`;
    k=wbKv('Rebschnitt',`${eur(schnittKosten(id))}, ${eur(schnittHa(id))} je Hektar`)+wbKv('Düngen',`${eur(duengKosten(id))} je Düngung, höchstens ${DUENG_MAX} Mal im Jahr`)
      +(frei('laub_hand')?wbKv('Laubschnitt von Hand',`${eur(laubHandKosten(id))}, ${eur(LAUB_HAND_HA)} je Hektar`):'')+(ausdFrei()?wbKv('Ausdünnen',`${eur(ausdKosten(id))}, ${eur(AUSD_HAND_HA)} je Hektar`):'')   /* seit 16.9.6 (Fund 2) je Hektar wie beim Laubschnitt */
      +wbKv(EINSATZ_TEXT.schnitt,`${wer}, +${epT(epJahrSoll(id))} Punkte im guten Jahr, ${Math.round(zd*100)}\u00a0% Zuwachs beim Düngen`)}
  else z=P.nicht;
  k+=wbKv('Preis je Rebe',eur2(rebenPreis(id)/STOCK_F))+wbKv('Ertrag je Rebe',`rund ${String(Math.round(so.ertrag*(R().ertragF||1)/STOCK_F*10)/10).replace('.',',')} l`);
  const lese=m>=7&&f.reben&&f.menge>0&&!f.gelesen?`<div class="hilfe">${leseHilfe(f)}</div>`:'';
  if(f.reben&&bonusMasch('duenger')) k+=wbKv('Düngerstreuer',`${STREU_PLUS} statt ${DUENG_PLUS} Punkte Boden, ${Math.round(STREU_RABATT*100)} % billiger`);
  // Seit 17.3.5.6 (Kapitel "Keller und Technik" wird ⓘ): die Erziehungsformen im Vergleich (KOMP.form) stehen hier, wo man die Form wählt.
  const tipp=`<p style="margin:0 0 6px">${wbFeldI(id)}</p>${f.reben?`<p style="margin:0 0 6px">${KOMP.form.text()}</p>`:''}${lese}<p style="margin:0 0 6px">${wbBodenTipp()}</p>${mib(m>=7?'lese':'berg')}`;
  return wbPanelRahmen(`${S.rollen?(istSL(id)?SL_NAME:LAGEN[lageVon(id)].kurz)+', ':''}${so.name}`,wbAbschnitt(`<img src="bilder/${wbSiegel((wbReife(id)||{z:{stil:'tafel'}}).z.stil)}.webp" alt="">`,P.rp.titel,wbReifePanel(id))
    +wbAbschnitt('<img src="bilder/sym-rebstufe.webp" alt="">',P.zustand,z)
    +(f.reben?wbAbschnitt('<img src="bilder/sym-rebstufe.webp" alt="">',P.formen,wbFormVergleich(id)):'')+wbAbschnitt('🪙',P.kosten,k)+wbAbschnitt('💡',P.tipps,tipp));
}
// Seit 17.3.3.1 (Annahme 2): Was die Karte "Boden und Düngung" je Weinberg zeigte, steht im Info-Panel der Weinbergkarte, mit denselben Werten.
function wbBodenZustand(id){const f=S.felder[id]; if(!f.reben) return ''; const T=WB_TEXT.boden, st=wbBoden(id), v=verlustSpanne(bodenSchnitt(id)), fp=frostPlus();
  return wbKv('Bodenstufe',`${BODEN_STUFEN[st]}, ${epT(wbBodenP(id))} von ${BODEN_MAX} Punkten${st<BODEN_STUFEN.length-1?`, ab ${BODEN_SCHWELLE[st+1]} Punkten ${BODEN_STUFEN[st+1]}`:''}`)
    +wbKv('Boden',`${f.boden} %, ${bodenText(f.boden)}, ${wbT(T.jahr,{n:bodenSchnitt(id)})}, ${wbT(T.geduengt,{n:f.duengN||0,max:DUENG_MAX})}`,bodenSchnitt(id)<BODEN_GUT?'rot':'')
    +(istSL(id)?'':wbKv('Gutes Bodenjahr',wbT(T.gutJahr,{n:epT(BODEN_PUNKTE[lageVon(id)]*wbZd(id))})))
    +wbKv('Rebensterben',wbT(T.sterben,{von:v[1]+fp,bis:v[2]+fp}))}
// Annahme 4: Satz, was die eigene Form für Menge und Qualität bringt, darunter die Formen dieses Weinbergs im Vergleich.
function wbFormVergleich(id){const fm=formVon(id), F=FORMEN[fm];
  return `<p style="margin:0 0 6px">${wbT(WB_TEXT.formSatz,{form:F.name,m:Math.round(formMenge(id)*100),q:F.qual})}</p>`
    +formenFuer(id).map(k=>wbKv(`${k===fm?'✓ ':''}${FORMEN[k].name}`,`${Math.round(FORMEN[k].menge*100)} % Menge, ${FORMEN[k].qual} Punkte Qualität`)).join('')}
// Tipps zum Boden, wörtlich aus dem Info-Panel der Karte "Boden und Düngung" (bis 17.3.2, wbPanelBoden).
const wbBodenTipp=()=>`Jeder Weinberg hat seinen eigenen Boden. Er verliert jeden Monat ${BODEN_MONAT} Punkte, in einem Regenmonat ${BODEN_REGEN}, und mit jeder Lese 4. Einmal Düngen bringt ${DUENG_PLUS}, mit dem Düngerstreuer ${STREU_PLUS} und ${Math.round(STREU_RABATT*100)} % billiger, höchstens ${DUENG_MAX} Mal im Jahr je Weinberg, bezahlt nach seinen Hektar. Ein guter Boden bringt mehr Trauben, bessere Weine und weniger tote Reben: Je besser der Bodenschnitt des Jahres, desto weniger Reben gehen zum Jahreswechsel ein. Deinen Chef-Weinberg düngst du selbst auf seiner Karte, die Weinberge auf Automatik düngen deine Erntehelferinnen, sobald der Boden auf ${HELFER_DUENG} % fällt, im August schon unter 90 %.`;
const wbPanelRahmen=(titel,inhalt)=>`<div class="ipanel"><i class="igriff"></i><h3 class="iband">${wbT(WB_TEXT.panel,{titel:esc(titel)})}</h3>${inhalt}<p class="iwisch">${WB_TEXT.wisch}</p><div class="btns"><button class="sec" data-a="close">Zurück</button></div></div>`;
// Jahreszeit je Monat für die Bilder des einfachen Hangs (bis 17.3.2 das Bild der Karte "Boden und Düngung"): Dezember bis Februar Winter, März bis Mai Frühling,
// Juni bis August Sommer, sonst Herbst. wbZd ist der Zuwachs beim Düngen je nachdem, wer düngt.
// Seit 17.3.3.2 (Bauplan 17.3.3, Maik 26.11.2026, Weinbergkarte A): Die Karte "Boden und Düngung" (wbBodenKarte, Info-Panel wbPanelBoden, ⓘ 'duengung') entfällt.
// Dünger und Boden stehen in jeder Weinbergkarte, die Werte je Weinberg und die Tipps in ihrem Info-Panel, die roten Zeilen zu Erntehelfern und Ernteleistung
// auf dem Klemmbrett (aufgaben) und auf den Weinbergkarten, Regen und Rebenmarkt auf den Weinbergkarten, die Fläche beim Rang (17.3.3.4).
const WB_JZ=['winter','winter','fruehling','fruehling','fruehling','sommer','sommer','sommer','herbst','herbst','herbst','winter'];
const wbZd=id=>zuwachsVon(helferDuengt(id)?'helfer':'chef',1);
// Weinberg (seit 7.4 auf dem Fenster-Baustein): je Sorte ein Fenster (seit 4.4 oben), dann Düngung und Übersicht, darunter zugeklappt der Steckbrief des Gebiets.
// Sorten, die der Rang noch sperrt, sind seit 10.6 ausgeblendet (bis 10.5 zugeklappt mit Schloss unten). Lese-Hinweise und rote Warnungen bleiben sichtbar, die Erklärungen stehen im i.
function vBerg(){
  const m=S.monat, ges=S.ha*HA_REBEN, bep=rebenGesamt(), frei=ges-bep, ant=ges?bep/ges*100:0;
  const phase=PHASE, fp=frostPlus(), WM=`${MGR_BEREICHE.weingut.sym} Dein ${MGR_BEREICHE.weingut.name}`, wm=`Dein ${MGR_BEREICHE.weingut.name}`;
  const mr=aufgabeAktiv('reben'), mh=aufgabeAktiv('helfer'), rot=t=>`<div class="rot" style="font-size:14px;margin-top:4px">${t}</div>`;
  let h='', zu='';
  for(const id of weinberge()){
    // Seit 17.3.3.1 (Weinbergkarte A, Maik 26.11.2026 "Name, Sorte"): Titel ist der Weinberg (Lage oder Spitzenlage), darunter klein die Sorte mit ihrem Punkt.
    // Spielstände mit den alten Sorten ohne Rollen haben je Sorte denselben Hang, dort bleibt die Sorte der Titel und die Lage die Unterzeile.
    const f=S.felder[id], so=SORTEN[id], lg=istSL(id)?`${LAGEN.sued.sym} ${SL_NAME}`:`${LAGEN[lageVon(id)].sym} ${LAGEN[lageVon(id)].kurz}`;
    const titel=S.rollen?(istSL(id)?SL_NAME:LAGEN[lageVon(id)].kurz):dot(id)+so.name, klein=S.rollen?dot(id)+so.name:lg;
    if(einZu('feld_'+id)) continue;
    // Seit 16.1 (Entscheidung 2): Gesperrte Sorten stehen wieder da, zugeklappt, ausgegraut, mit Timos Schloss, ganz unten (bis 16.0 ausgeblendet).
    // Seit 17.3.3.2 (Maik 26.11.2026, Fenster-Plan "Betrieb: Weinberg"): je Spielstufe nach SICHT (berg_<Rolle>, die Spitzenlage berg_sl): in den Lehrjahren
    // aus, bis der Weinberg frei ist, sonst nur der nächste grau (Höhenlage ab Rang 3, Südhang ab Rang 5). Spielstände ohne Rollen bleiben wie bis 17.3.2.
    const da=!!f.reben||sorteFrei(id), sv=S.rollen?sicht('berg_'+(istSL(id)?'sl':rolleK(id)),da):da?'da':'grau';
    if(sv==='aus') continue;
    if(sv==='grau'){zu+=wbKarte(id,titel,klein,wbGrauKopf(sorteAb(id)),'',{gesperrt:1,iName:so.name}); continue}   // seit 17.3.2.2 der graue Zustand des Grundmusters
    const sektOhne=sektSorte(id)&&!S.sektkeller, kannLesen=m>=7&&f.menge>0&&!f.gelesen&&!sektOhne /* seit 17.4.3 auch im Dezember jeder hängende Weinberg */, pflanz=m<=2&&sorteFrei(id)&&!sektOhne&&!(istSL(id)&&slPlatz()<10), schnitt=schnittOffen(id), haengt=f.reben&&f.menge>0&&!f.gelesen&&m>5&&m<7;
    // Seit 16.1.3 (Entscheidung 8): ein Hinweis je Karte, der wichtigste zuerst. Rot vor Düngen, Schneiden, Sommerarbeit, Pflanzen, Eiswein und Überreif, Lesen, erledigt.
    // Laubschnitt, Ausdünnen und Pflanzen sind zwischen Schneiden und Überreif eingeordnet (Annahme der Bau-Sitzung 16.1).
    const H=WB_TEXT.hin, platz=platzFuer(id)>=10, chefD=f.reben&&!helferDuengt(id), dueng=f.reben&&duengOffen(id), lf=f.reben&&leuteFehlen().helfer;
    const fass=f.gelesen&&S.lots.some(l=>l.status==='trauben'&&l.sorte===id), knapp=kannLesen&&leseFaktor()<1;
    const hw=fass?['rot',H.fass]:lf?['rot',H.leute]:knapp?['rot',H.leistung]
      :dueng&&chefD&&wbDuengNoetig(id)?[wbDuengRot(id)?'rot':'gelb',H.duengen]:schnitt&&!helferSchneidet(id)?['gelb',H.schneiden]
      :laubHandOffen(id)&&!autoLaub(id)?['gelb',H.laub]:ausdOffen(id)&&!autoAusd(id)?['gelb',H.ausd]:pflanz&&platz&&!f.reben?['gelb',H.pflanzen]
      :kannLesen&&truppFrei()<=0?['grau',TRUPP_TEXT.unterwegs]   /* seit 17.5.4.2 (Annahme 2): kein Lesetrupp frei */
      :kannLesen&&wbUeber(id)?['gelb',H.ueber]:kannLesen?['gelb',H.lesen]
      :!f.reben?['grau',H.leer]:f.gelesen?['grau',H.gelesen]:['gruen',H.fertig];
    // Graue Info-Zeilen (Entscheidungen 13, 14, 21): Macht jemand anderes die Arbeit, steht statt des Knopfs die Zeile.
    const I=[], mg=x=>I.push(wbInfo(x,'mgr')), le=x=>I.push(wbInfo(x,'leute')), so_=(x,kl)=>I.push(wbInfo(x,'',kl)), wer=leuteStName('helfer',leuteSt('helfer'));
    if(fass) so_('Die Trauben müssen diesen Monat im Keller ins Fass.','rot');
    if(lf) so_(`${lf===1?'Es fehlt 1 Erntehelferin':`Es fehlen ${lf} Erntehelferinnen`}, ohne sie geht es nicht in den nächsten Monat. Einstellen im Arbeitsamt.`,'rot');
    if(knapp) so_(`Bei der Lese bleiben ${100-Math.round(leseFaktor()*100)} % hängen, die Ernteleistung reicht nicht.`,'rot');
    if(mr&&m<=2&&S.verlust&&S.verlust[id]>0) mg(`${WM} pflanzt beim Weiterblättern nach.`);
    if(helferKann(3)&&pflanzPlan(id)>=10) le(`Deine Erntehelferinnen pflanzen bis März ${rbn(pflanzPlan(id))} Reben nach.${pflanzPlan(id)<pflanzSoll(id)&&!pflanzMitA(id)?' Den übrigen Platz bekommt dein Auftrag.':''}`);
    if(helferSchneidet(id)&&schnitt) le(`Deine ${wer} schneiden beim Weiterblättern, sobald das Geld reicht.`);
    // Seit 16.2.1: dieselbe Bedingung wie helferArbeit in kern.js (bis 16.1 stand hier Boden unter 80).
    if(dueng&&!chefD&&helferDuengBoden(id)) le(wbT(WB_TEXT.helferDuengenJetzt,{wer,geld:S.geld<duengKosten(id)?WB_TEXT.helferDuengenGeld:''}));
    if(chefRat()===id&&helferSchneidet(id)) so_(`👴 ${CHEF_RAT_SATZ.replace('{sorte}',SORTEN[id].name)}`);
    if(f.reben&&planBeiMgr()&&helferKann(1)&&!chefStill()) mg(EINSATZ_TEXT.zeile.replace('{arbeit}',EINSATZ_TEXT.schnitt).replace('{stellung}',EINSATZ_TEXT[helferSchneidet(id)?'auto':'chef']));
    if(laubHandOffen(id)&&autoLaub(id)) le(EINSATZ_TEXT.autoLaub.replace('{wer}',leuteStName('helfer',2)));
    if(ausdOffen(id)&&autoAusd(id)) le(EINSATZ_TEXT.autoAusd.replace('{wer}',leuteStName('helfer',3)));
    {const ww=mgrWarnung(); if(ww&&ww.ids.includes(id)) mg(`${WM} warnt: ${Math.round(ww.anteil*100)} % deiner Ernte hängen noch, die Graufäule droht.`)}
    if(sektOhne) so_('Die Sekt-Sorte macht nur Sekt, erst den Sektkeller kaufen.');
    if(pflanz&&!platz) so_(istSL(id)?'Auf deinem Land ist kein Platz mehr frei.':LAGE_SATZ.voll.replace('{lage}',LAGE_SATZ.auf[lageVon(id)]));
    if(haengt) so_('Lese ab August.');
    // Seit 17.3.3.2 aus der Karte "Boden und Düngung": der ausgewaschene Boden auf jeder Karte mit Reben, der Rebenmarkt, wo gepflanzt werden kann.
    if(f.reben&&!einZu('duengung')&&S.nass!=null) so_(`🌧️ Der Regen im ${MON[S.nass]} hat den Boden ausgewaschen.`,'rot');
    if(pflanz&&platz) so_(`🌱 Rebenmarkt: ${rebenMarktText()}.`);
    // Knöpfe nur, wenn sie Sinn ergeben (Entscheidung 9). Die Befehle heißen wie bis 16.0, der Test-Spieler ruft sie direkt auf. Fehlt Geld, grau, aber antippbar.
    // Seit 17.3.3.1 (Weinbergkarte A): Lesen, Schneiden und Düngen stehen neben ihrem Balken (wbReihen), Lesen mit Siegel (Stilfibel "Siegel am Hauptknopf"),
    // die übrigen Knöpfe wie bisher unten. Bedingungen und Befehle unverändert.
    const K=[], arm=k=>S.geld<k, kn={};
    // Seit 17.5.4.2 (Maiks Entscheidung 2, Variante A, Annahme 4): im Knopf Lesen klein die freien Lesetrupps wie der Preis am Schneiden-Knopf. Ist keiner frei,
    // ist der Knopf grau ohne Siegel, aber antippbar, ein Tipp sagt warum (AKT.lesen). Bis 17.5.3 ein kleiner Knopf mit Siegel ohne Zeile.
    if(kannLesen){const tf=truppFrei(); kn.lesen=pk('lesen','Lesen','',{id,vb:tf>0,arm:tf<=0,klein:wbT(TRUPP_TEXT.knopf,{f:tf,n:truppMax()}).replace(/ (\S+ \S+)$/,'<br>$1')})}   // zweizeilig, "1 von 2" und "Trupps frei", neben dem Siegel ist eine Zeile zu kurz
    if(schnitt&&!helferSchneidet(id)) kn.schneiden=pk('schneiden','Schneiden',eur(schnittKosten(id)),{id,arm:arm(schnittKosten(id))});
    if(dueng&&chefD) kn.duengen=pk('duengen','Düngen',eur(duengKosten(id)),{id,arm:arm(duengKosten(id))});
    if(laubHandOffen(id)&&!autoLaub(id)) K.push(pk('sommerHand','Laubschnitt',eur(laubHandKosten(id)),{id,arm:arm(laubHandKosten(id))}));
    if(ausdOffen(id)&&!autoAusd(id)) K.push(pk('ausduennen','Ausdünnen',eur(ausdKosten(id)),{id,arm:arm(ausdKosten(id))}));
    // Seit 17.9.9.1 (Annahme 2): Pflanzen und Auftrag stehen neben dem Balken "Bepflanzte Fläche" (wbFlaecheReihe), bis 17.9.8 unten bei den Knöpfen.
    if(pflanz&&platz) kn.pflanzen=helferKann(3)?`<button class="pk" data-a="${formFrage(id)?'formWahl':'pflanzAuftrag'}" data-id="${id}" data-weiter="pflanzAuftrag"><span>Auftrag</span></button>`:`<button class="pk" data-a="${formFrage(id)?'formWahl':'pflanzen'}" data-id="${id}" data-weiter="pflanzen"><span>Pflanzen</span></button>`;
    if(wbMehrListe(id).length) K.push(`<button class="klein sec" data-a="bMehr" data-id="${id}">${WB_TEXT.mehr}</button>`);
    // Zeilen über den Knöpfen: was das Ausdünnen bringt (die Chance des alten Wagnisses ist seit 17.4.2 weg).
    const kl=[
      ausdOffen(id)&&!autoAusd(id)&&AUSD_LINKS.replace('{kosten}',eur(ausdKosten(id))).replace('{m}',`${Math.round(AUSD_MENGE*100)} %`).replace('{qp}',AUSD_QP)].filter(Boolean);
    const auf=I.join('')+wbReihen(id,kn)+wbFakten(id)+kl.map(x=>`<div class="wbklein">${x}</div>`).join('')+(K.length?`<div class="wbkn">${K.join('')}</div>`:'');
    h+=wbKarte(id,titel,klein,`<div class="hinw ${hw[0]}"><i></i><em>${hw[1]}</em></div>`+wbZuZeile(id)+wbDuengZeile(id),auf,{iName:so.name,bildTitel:`${S.rollen?titel+', ':''}${so.name}`});
  }
  h+=zu; zu='';
  // Seit 16.1.5 (Entscheidungen 2 und 10): Die Fenster Einsatzplan, Düngung und Übersicht sind weg. Der Einsatzplan steht unter "Mehr" auf der Sorten-Karte
  // und beim Weingut-Manager, Boden, Düngen und die Übersicht in der Karte "Boden und Düngung" ganz oben. Darunter die Sorten, die gesperrten, dann "Dein Gebiet" zu.
  // Seit 16.4.2 steht "Dein Gebiet" zugeklappt in der Karte "Dein Betrieb" (Annahme 4.3).
  return h+zu;   // seit 17.3.3.2 ohne die Karte "Boden und Düngung" ganz oben
}
// Startansicht des Kellers (seit 7.4 das Muster für den Fenster-Baustein): Keltern und Abfüllen oben, dann Sekt, darunter der Vorrat als kleines Fenster (Maik 17.11.2026).
// Seit 16.5.1 (Bauplan 16.5, Entscheidung 2): Unter den Arbeiten des Kellers stehen die Fenster der alten Hintertür (vSabotage).
// Seit 16.5.2 (Bauplan 16.5, Entscheidung 1, Timos Bild 23): Karten im Kartenbaustein auf dem Holzbrett, von oben Wein keltern, Fässer, Sektkeller, Wein abfüllen
// und Vorrat. Zu: Hinweis mit Punkt und Balken, auf: die Zeilen, Knöpfe und Info-Zeilen der alten Fenster mit denselben Bedingungen und Befehlen (keltern, abfuellen,
// anmelden, sektKeller, sektUmlagern, sektAbfuellen, sektAnlage, csSetz). Der ruhige Einstieg gilt wie bisher über einZu (keltern, abfuellen, vorrat).
// Kennungen der Karten k_<arbeit>, das i öffnet das Info-Panel (wbPanelKeller) mit den Texten der alten i.
// Seit 17.3.5.1 setzt vKellerei (kern.js) die Kellerei aus kellerArbeit, kellerUnten und dem Kellerbuch zusammen (bis dahin vKellerStart und vLager).
const kMon=n=>n===1?'Monat':'Monaten', kHin=(kl,t)=>`<div class="hinw ${kl}"><i></i><em>${t}</em></div>`;
const kBal=(t,p,kl,unter)=>`<div class="wbal"><b>${t}</b>${wbBalken(p,kl)}</div>${unter?`<div class="wbunter">${unter}</div>`:''}`;
const kInfo=L=>L.filter(Boolean).map(t=>wbInfo(t,/^\S*\s*Dein /.test(t)&&/Weingut|Manager/.test(t)?'mgr':'')).join('');
const kZeilen=(Z,leer)=>Z.length?`<div class="fzl">${Z.join('')}</div>`:`<div class="fleer">${leer}</div>`;
const kKn=(...K)=>{const k=K.flat().filter(Boolean); return k.length?`<div class="wbkn">${k.join('')}</div>`:''};
const kKarte=(k,titel,kopf,auf,o={})=>wbKarte('k_'+k,titel,o.klein||'',kopf,auf,Object.assign({bild:'kellerkarte-'+k,bildArt:'webp',iId:'k_'+k,iName:titel},o));
// Erklärtexte der alten Fenster, jetzt die Tipps im Info-Panel.
const K_I={
  keltern:()=>{const KM=MGR_BEREICHE.weingut.name, mk=aufgabeAktiv('fass'); return `Frisch gelesene Trauben müssen im Monat der Lese ins Fass. Sie brauchen freien Fassraum, was nicht hineinpasst, geht verloren.${mk?` Dein ${KM} kauft fehlenden Fassraum dazu.`:''}${kellerMacht('keltern')?' Deine Kellerleute keltern von selbst, sobald genug Fassraum frei ist. Von Hand keltern kannst du trotzdem jederzeit.':''}`},
  abfuellen:()=>{const KM=MGR_BEREICHE.weingut.name, mf=aufgabeAktiv('flaschen'); return `Der Wein bleibt mindestens einen Monat im Fass und höchstens sieben, danach verdirbt er. Abfüllen geht erst nach der Anmeldung im Rathaus. Abgefüllt wird immer das ganze Fass, ein Liter je Flasche. Mit der Abfüllanlage geht nichts daneben, dann kommen ${Math.round(ABF_PLUS*100)} % mehr Flaschen heraus, dafür brauchst du auch so viele leere.${mf?` Dein ${KM} kauft die Flaschen für angemeldete Fässer, anmelden musst du selbst.`:''}${kellerMacht('abfuellen')?' Deine Kellerleute füllen angemeldete Fässer von selbst ab.':''}`},
  sekt:()=>{const an=!!S.sektAnlage, ak=!an&&fuR65Zeit(), sektI=`Die ${ROLLEN.sekt.name} macht nur Sekt. Nach der Lese gärt der Most erst im Fass, danach legst du ihn in den Sektkeller, und ist die Hefezeit um, füllst du ihn ab. Ab dem Kellermeister macht das dein Kellermeister. Er reift ${SEKT_REIFE} Monate, mit ${HEFE_LANG} Monaten auf der Hefe kostet er ${HEFE_LANG_P} % mehr und bekommt bei der Jury ${HEFE_LANG_P} Punkte mehr. Das Hefelager wählst du bei der Lese.`;
    return !S.sektkeller?`Im Sektkeller gärt dein Wein ein zweites Mal, diesmal in der Flasche. Du kaufst ihn einmal für ${eur(SEKTKELLER_PREIS)}, danach machst du hier Sekt. ${sektI} Sektflasche, Korken und Agraffe kosten ${eur2(sektKosten())} je Flasche.`
      :`${sektI} Sektflasche, Korken und Agraffe kosten ${eur2(sektKosten())} je Flasche${an?`, dank der ${SEKT_ANLAGE_NAME} nur die Hälfte`:ak?`. Mit der ${SEKT_ANLAGE_NAME} wird nicht mehr von Hand degorgiert und verkorkt, dann kostet jede Flasche die Hälfte`:''}.`},
  // Seit 16.5.4 die i-Texte der drei Fenster der Hintertür.
  zuckern:()=>`Geht nur mit frisch gelesenen Trauben, bevor sie gekeltert sind. Zucker hebt die Öchsle, aber höchstens bis zum Deckel des Weinbergs, aus dem die Trauben kommen. Liegt der Most schon am Deckel, geht kein Zucker mehr. Wasser streckt die Menge und senkt die Öchsle. Beides geht um höchstens ${ZUCKER_MAX} %. Bis ${ZUCKER_ERLAUBT} % sind erlaubt, wenn du den Wein als Tafelwein anmeldest. Alles andere ist Panscherei und geht nur gegen Schmiergeld durchs Rathaus.`,
  pruefer:()=>{const C=kKontr(); return `Hinter der unscheinbaren Tür geht es nicht ganz sauber zu. Die Weinkontrolle kommt unangemeldet${C.kz!=='nichts'?`, alle ${C.kA[0]} bis ${C.kA[1]} Monate`:''}. Was bis dahin verkauft ist, findet sie nicht mehr.`}};   // seit 17.6.2.3 (Annahme 6) Weinkontrolle statt Weinprüfer
// Wein keltern (Entscheidung 1.1): Hinweis "N l Most bereit" in Gelb, wenn Trauben warten, in Rot, wenn eine Partie nicht mehr in den freien Fassraum passt
// (dieselbe Bedingung wie die rote Zeile), Balken belegter Fassraum. Auf: die Trauben je Sorte mit Keltern, darüber die Info-Zeilen, unten der Chefsache-Schalter.
function kKeltern(){
  const K=WB_TEXT.keller, H=K.hin, tr=S.lots.filter(l=>l.status==='trauben'), bel=fassBelegt(), frei=Math.max(0,S.fassraum-bel), KM=MGR_BEREICHE.weingut.name;
  const knapp=tr.some(l=>l.liter>frei), trL=tr.reduce((a,l)=>a+l.liter,0), hw=!tr.length?['grau',H.keineTr]:[knapp?'rot':'gelb',wbT(H.most,{l:num(trL)})];
  // Seit 17.3.5.1 (keller.html A): Der Balken zeigt die Trauben, gemessen am Fassraum, "volle Pulle" nach der Lese (Maik 26.11.2026), darunter der freie Fassraum.
  const kopf=kHin(...hw)+kBal(K.keltern,S.fassraum?Math.min(100,trL/S.fassraum*100):trL?100:0,knapp?'rot':'traube',wbT(K.trUnter,{l:num(frei)}));
  const Z=tr.map(l=>fz(dot(l.sorte)+SORTEN[l.sorte].name,
      `${num(l.liter)} l Trauben · ${l.oe}° Öchsle · ${LESE[l.leseart]}${mani(l)?' · 🤫 '+maniText(l):''}`,
      `<span class="rot">Muss diesen Monat ins Fass, sonst verdirbt alles.${l.liter>frei?` Frei sind nur ${num(frei)} l Fassraum.`:''}</span>`,
      `<button class="klein" data-a="keltern" data-id="${l.id}">Keltern</button>`));
  const auf=kInfo([aufgabeAktiv('fass')&&`🌿 Dein ${KM} kauft fehlenden Fassraum dazu.`,csBeiMgr()?csZeile('keltern'):kellerMacht('keltern')?'🛢️ Deine Kellerleute keltern beim Weiterblättern, sobald genug Fassraum frei ist.':csIst('keltern')])
    +kZeilen(Z,'Keine Trauben im Kelterhaus.')+kKn(csKnopf('keltern'));
  return kKarte('keltern',K.keltern,kopf,auf,{klein:K.kelternK});
}
// Fässer (Entscheidung 1.2): alle Weine im Fass mit ihrer Zeit im Fass als Balken, Abfüllen oder Anmelden je Wein wie bisher. Hinweis Rot, wenn ein Fass bald
// verdirbt (dieselbe Grenze wie die rote Zeile, ab 5 Monaten), sonst Gelb, wenn angemeldete Weine abgefüllt werden können oder Weine auf die Anmeldung warten.
// Seit 17.3.5.1 (Bauplan 17.3.5, Entscheidung 1, Annahme 3): Die Karte Fässer zeigt zu den Weinen im Fass auch den Fassraum aus dem aufgelösten Lager (bis dahin l_fassraum),
// zugeklappt den belegten Fassraum als Balken, aufgeklappt die Weine, darunter Fassraum mit "Fässer kaufen" (kaufFass) wie bisher. Die Karte steht ab Mai oder dem ersten
// Wein (einZu 'faesser', wie bisher der Fassraum im Lager), die Weine im Fass mit dem ersten Wein (einZu 'abfuellen').
function kFass(){
  const K=WB_TEXT.keller, H=K.hin, T=WB_TEXT.lager, fa=einZu('abfuellen')?[]:S.lots.filter(l=>l.status==='fass'), bald=fa.filter(l=>l.fassMonate>=5).length, bereit=fa.filter(l=>l.stufe).length;
  const bel=fassBelegt(), frei=Math.max(0,S.fassraum-bel), kf=fassKap()-S.fassraum, KM=MGR_BEREICHE.weingut.name;
  const hw=!fa.length?['grau',wbT(H.fassFrei,{l:num(frei)})]:bald?['rot',bald===1?H.bald:wbT(H.baldN,{n:bald})]:bereit?['gelb',bereit===1?H.bereit:wbT(H.bereitN,{n:bereit})]:fa.some(l=>!gaert(l))?['gelb',H.anmelden]:['grau',TAKT_TEXT.hinGaert];   // seit 17.5.5: nur gärende Weine
  // Seit 17.5.5 (Bauplan 17.5.5 Annahme 7, Fenster-Plan Nr. 9): am Fass-Balken je Lese in der Gärzeit eine Zeile "6.000 l Riesling gären bis September" (auch die
  // Sekt-Trauben, die im Fass gären). Ein gärendes Fass hat statt "Im Rathaus" die Zeile "gärt bis …", nur als Federweißer darf es schon ins Rathaus (Annahme 2).
  const gz=S.lots.filter(l=>(l.status==='fass'||l.status==='sektTr')&&gaert(l)).map(l=>`<div class="wbunter">${wbT(TAKT_TEXT.zeile,{l:num(l.liter),name:SORTEN[l.sorte].name+(l.sekt?'-Sekt':''),mon:gaerMon(l)})}</div>`).join('');
  // Seit 17.6.5.5 (Annahme 10): unter dem Fass-Balken je eine Zeile für Tank und Barrique, sobald es sie gibt.
  const KB=kellerBel(false), tb=(KB.T?`<div class="wbunter">${wbT(KELLER17_TEXT.tank,{bel:num(KB.tank),ges:num(KB.T)})}</div>`:'')+(barrRaum()?`<div class="wbunter">${wbT(KELLER17_TEXT.barr,{bel:num(KB.barr),ges:num(barrRaum())})}</div>`:'');
  const kopf=kHin(...hw)+kBal(K.faesser,S.fassraum?Math.min(100,bel/S.fassraum*100):0,bald?'rot':'fass',wbT(K.fassUnter,{bel:num(bel),ges:num(S.fassraum)}))+tb+gz;
  const Z=fa.map(l=>{const rest=8-l.fassMonate, ga=gaert(l)&&!l.stufe, gT=ga?wbT(TAKT_TEXT.gaert,{mon:gaerMon(l)}):''; return fz(dot(l.sorte)+lotName(l),
      `${num(l.liter)} l · ${l.oe}° Öchsle · seit ${l.fassMonate} ${kMon(l.fassMonate)} im Fass${wbBalken(l.fassMonate/8*100,l.fassMonate>=5?'rot':'')}`,
      `${ga?gT[0].toUpperCase()+gT.slice(1)+'. ':l.stufe?'':'Noch nicht angemeldet. '}<span class="${l.fassMonate>=5?'rot':''}">Verdirbt in ${rest} ${kMon(rest)}.</span>${l.stufe&&abfFl(l)>l.liter?` Mit der Abfüllanlage ${num(abfFl(l))} Flaschen.`:''}${l.stufe&&S.flaschen<abfFl(l)?` <span class="rot">${abfFl(l)-S.flaschen===1?'Es fehlt 1 leere Flasche':`Es fehlen ${num(abfFl(l)-S.flaschen)} leere Flaschen`}.</span>`:''}`,
      ...(l.stufe?[`<button class="klein" data-a="abfFenster" data-id="${l.id}">Zum Abfüllen</button>`]:ga&&pruefeAnmeldung(l,'feder').length?[]:[`<button class="klein sec" data-a="zumAnmelden" data-id="${l.id}">${WB_TEXT.keller.imRathaus}</button>`]))});   // seit 17.3.5.2 öffnet Abfüllen das gemeinsame Fenster, seit 17.3.5.4 springt Anmelden ins Rathaus
  const raum=`<div class="wbtrenn">❦</div><h4 class="kanl">${K.fassraumT}</h4>`+kInfo([aufgabeAktiv('fass')&&`🌿 Dein ${KM} kauft fehlenden Fassraum beim Keltern dazu.`,csChef('fass')])
    +`<div class="kv"><span>Betreut (Kellerleute: ${S.lagerarb})</span><span>bis ${num(fassKap())} l</span></div>`
    +`<div class="wbklein">${kf<500?'Für mehr Fassraum brauchst du mehr Kellerleute.':`Möglich sind noch ${num(kf)} l.`}</div>`
    +kKn(pk('kaufFass','Fässer kaufen',eur2(fassPreis()),{klein:'je Liter',arm:kf<500||S.geld<500*fassPreis()}));
  return kKarte('faesser',K.faesser,kopf,(einZu('abfuellen')?'':kZeilen(Z,'Alle Fässer sind leer.')+kKn(`<button class="sec" data-a="abfFenster">${K.abfuellen} ›</button>`))+raum,{bild:'kellerkarte-fass',klein:K.faesserK});
}
// Sektkeller (Entscheidung 1.3, seit 12.1 eine Karte): vor dem Kauf nur der Kaufknopf, danach die Sekt-Trauben und der Sekt auf der Hefe, Hinweis wie Bild 23
// ("Reift noch" oder fertig), Balken die Hefezeit des Sekts, der am weitesten ist.
function kSekt(){
  const K=WB_TEXT.keller, H=K.hin;
  if(!S.sektkeller) return kKarte('sekt',K.sekt,kHin('grau',H.sektKauf)+kBal(K.hefe,0),
    `<div class="wbklein">Ohne Sektkeller gibt es keinen Sekt.</div>`+kKn(pk('sektKeller','Kaufen',eur(SEKTKELLER_PREIS),{klein:'einmal',arm:S.geld<SEKTKELLER_PREIS})));
  const an=!!S.sektAnlage, ak=!an&&fuR65Zeit();   // 13.5.8: frei ist hier der freie Fassraum, deshalb über fuR65Zeit (Fehler seit 13.5.1)
  const l3=kellerMacht('sekt'), sk=sektKosten(), T=sektTrauben(), A=sektAufHefe();   // seit 14.7.5 nur auf Automatik
  const rest=A.map(l=>lager(l).min-l.flMonate), fertig=rest.some(n=>n<=0), naechst=A.length?Math.min(...rest):null;
  // Seit 17.5.5 (Annahme 5): Sekt-Trauben gären erst im Fass, solange ohne Knopf und ohne Mahnung, mit "Gärt bis …" (gaert, kern.js).
  const hw=T.some(l=>!gaert(l))?['gelb',H.sektTr]:fertig?['gelb',H.sektFertig]:A.length?['gruen',H.sektReift]:T.length?['grau',TAKT_TEXT.hinGaert]:['grau',H.sektLeer];
  const p=A.length?Math.max(...A.map(l=>Math.min(100,l.flMonate/lager(l).min*100))):0;
  const kopf=kHin(...hw)+kBal(K.hefe,p,'',A.length?(fertig?K.hefeFertig:wbT(K.hefeUnter,{n:naechst,mon:naechst===1?'Monat':'Monate'})):'');
  const Z=[...T.map(l=>gaert(l)?fz(dot(l.sorte)+lotName(l),`${num(l.liter)} Flaschen · frisch gelesen · ${l.hefe||SEKT_REIFE} Monate auf der Hefe gewählt`,wbT(l3?TAKT_TEXT.sektKm:TAKT_TEXT.sekt,{mon:gaerMon(l)})):fz(dot(l.sorte)+lotName(l),`${num(l.liter)} Flaschen · ${l.gaerBis!=null?'vergoren':'frisch gelesen'} · ${l.hefe||SEKT_REIFE} Monate auf der Hefe gewählt`,
      l3?'Deine Kellerleute legen ihn beim Weiterblättern in den Sektkeller.':`<span class="rot">Muss diesen Monat in den Sektkeller, sonst verdirbt alles.</span> Sektflasche, Korken und Agraffe kosten ${eur(Math.round(l.liter*sk))}.`,
      `<button class="klein" data-a="sektUmlagern" data-id="${l.id}">In den Sektkeller</button>`)),
    ...A.map(l=>{const n=lager(l).min-l.flMonate, fe=n<=0; return fz(dot(l.sorte)+lotName(l),`${num(l.liter)} Flaschen · Qualität ${l.qp}`,
      fe?(l3?'Die Hefezeit ist um, deine Kellerleute füllen ihn beim Weiterblättern ab.':'Die Hefezeit ist um, jetzt abfüllen. Erst danach kannst du ihn verkaufen.'):`Noch ${n} ${n===1?'Monat':'Monate'} auf der Hefe.${l3&&n===1?' Deine Kellerleute füllen ihn beim Weiterblättern ab.':''}`,
      ...(fe?[`<button class="klein" data-a="sektAbfuellen" data-id="${l.id}">Abfüllen</button>`]:[]))})];
  const auf=kInfo([csBeiMgr()?csZeile('sekt'):l3?'🥂 Deine Kellerleute legen den Sekt in den Sektkeller und füllen ihn ab, wenn die Hefezeit um ist.':csIst('sekt'),an&&`🍾 Mit der ${SEKT_ANLAGE_NAME} kostet jede Flasche nur ${eur2(sektKosten())}.`])
    +`<div class="fstand">${sektAnsText()+(!csBeiMgr()&&l3?csVorwahl():'')}</div>`   // seit 14.7.5: die Vorwahl der Hefezeit, bis der Weingut-Manager kommt
    +kZeilen(Z,'Gerade liegt kein Sekt auf der Hefe. Neuer Sekt kommt mit der Lese der Sekt-Sorte.')
    +(ak?`<div class="wbklein">Ausbau: ${SEKT_ANLAGE_NAME}, jede Flasche kostet dann die Hälfte.</div>`:'')
    +kKn(ak&&pk('sektAnlage','Ausbauen',eur(SEKT_ANLAGE_PREIS),{klein:'Anlage',arm:S.geld<SEKT_ANLAGE_PREIS}),csKnopf('sekt'));
  return kKarte('sekt',K.sekt,kopf,auf);
}
// Wein abfüllen (Entscheidung 1.4): Schalter oder Chefsache-Zeile zum Abfüllen und die Info-Zeilen dazu. Ohne Abfüllanlage "Von Hand" und ein Sprung zu
// "Maschine kaufen" im Betrieb, gekauft wird nur dort. Seit 16.5.3 steht die Abfüllanlage hier (bis 16.5.2 als Maschinen-Karte im Betrieb) mit Warten (maschWarten),
// Verkaufen (maschVerkauf) und Verbessern (abfAusbau).
// Seit 17.3.5.2 (Bauplan 17.3.5, Entscheidung 1, keller.html A): keine eigene Karte mehr, sondern ein Fenster von unten aus der Karte Fässer (AKT.abfFenster).
// Je angemeldetem Fass von Hand und mit der Anlage nebeneinander, die Variante, die gerade gilt, ist umrandet, Abfüllen ruft denselben Befehl wie bisher (abfuellen).
// Darunter die Info-Zeilen, der Chefsache-Schalter und die Abfüllanlage. ABF_AUF merkt sich, dass das Fenster offen ist, damit render() es nachzieht (abfNeu).
const kAnlagen=()=>S.maschinen.map((ma,i)=>[ma,i]).filter(([ma])=>ma.typ==='abfuell');
let ABF_AUF=false;
function abfFenster(){
  const K=WB_TEXT.keller, KM=MGR_BEREICHE.weingut.name, A=kAnlagen().map(([ma,i])=>maschKarteTeile(ma,i)), p=abfPlus(), ma0=kAnlagen().map(([ma])=>ma)[0], pA=ma0&&abfStufe(ma0)>1?ABF_PLUS2:ABF_PLUS;   // pA: was die eigene Anlage brächte, ohne Anlage die Stufe 1
  const fa=S.lots.filter(l=>l.status==='fass'), an=fa.filter(l=>l.stufe), wa=fa.filter(l=>!l.stufe);
  const zeile=l=>{const rest=8-l.fassMonate, n=abfFl(l), mit=Math.round(l.liter*(1+(p||pA)));
    return `<div class="abfw"><div class="row"><b>${dot(l.sorte)}${lotName(l)}</b><button class="klein" data-a="abfuellen" data-id="${l.id}">Abfüllen</button></div>`
      +`<div class="mut">${num(l.liter)} l · angemeldet · seit ${l.fassMonate} ${kMon(l.fassMonate)} im Fass · <span class="${l.fassMonate>=5?'rot':''}">verdirbt in ${rest} ${kMon(rest)}</span></div>`
      +`<div class="abfzwei"><div class="${p?'':'an'}">${K.hin.vonHand}<b>${num(l.liter)} Flaschen</b></div><div class="${p?'an':''}">${K.mitAnlage}<b>${num(mit)} Flaschen</b>${p?'':`<small>${A.length?K.anlageAus:K.anlageNicht}</small>`}</div></div>`
      +`<div class="mut">${K.flaschen}: ${num(S.flaschen)} da${S.flaschen<n?`, <span class="rot">es fehlen ${num(n-S.flaschen)}</span>`:' ✓'}</div></div>`};
  const warte=wa.length?`<div class="mut" style="margin:8px 0 0">${wa.map(l=>`${lotName(l)}: ${K.nochAnmelden}`).join('<br>')}</div>`:'';
  const info=kInfo([aufgabeAktiv('flaschen')&&`🍷 Dein ${KM} kauft fehlende Flaschen dazu.`,csBeiMgr()?csZeile('abfuellen'):kellerMacht('abfuellen')?'🍾 Deine Kellerleute füllen angemeldete Weine beim Weiterblättern ab, sobald genug leere Flaschen da sind.':csIst('abfuellen'),bonusMasch('abfuell')&&`🍾 Mit der Abfüllanlage kommen ${Math.round(abfPlus()*100)} % mehr Flaschen aus jedem Fass.`])+kKn(csKnopf('abfuellen'));
  const anl=A.length?A.map(m=>`<div class="wbtrenn">❦</div><h4 class="kanl">${m.titel}</h4>${m.kopf}${m.auf}`).join(''):`<div class="wbtrenn">❦</div><h4 class="kanl">${K.anlage}</h4><div class="wbklein">${K.ohneAnlage}</div>`+kKn(`<button class="sec" data-a="abfZumKauf">${K.zumKauf}</button>`);
  return `<div class="sbild" style="background-image:url(bilder/${FENSTER_BILD.k_abfuellen})"></div><div class="abf"><div class="abfkopf"><h3>${K.abfuellen}</h3><button class="fi" data-a="bInfo" data-id="k_abfuellen" aria-label="Erklärung zu ${K.abfuellen}"><i>i</i></button></div><p class="mut">${K.abfSatz}</p>`
    +(an.length?an.map(zeile).join(''):`<div class="fleer">${K.keinAbf}</div>`)+warte+info+anl+`</div><div class="btns"><button class="sec" data-a="close">Schließen</button></div>`;
}
function abfNeu(){const d=$('#sheet>div'); if(!ABF_AUF||!d||!$('#sheet').classList.contains('an')) return; const y=d.scrollTop; d.innerHTML=(SART!=='pflicht'?'<i class="igriff"></i>':'')+abfFenster(); d.scrollTop=y;
  const B=d.querySelectorAll('.btns'), u=B[B.length-1]; if(u&&!u.nextElementSibling) u.classList.add('unten')}
// Seit 17.3.5.1 (Bauplan 17.3.5, Entscheidung 1, Annahme 3): Flaschen, volle rot und leere hell in einem Balken (keller.html A), aufgeklappt die leeren Flaschen
// aus dem aufgelösten Lager (bis dahin l_flaschen) mit "Kaufen" (kaufFlaschen) wie bisher und der Weg ins Kellerbuch. Ersetzt die Karte Vorrat (k_vorrat) mit "Zum Lager".
// Hinweis Rot, wenn ein angemeldetes Fass mehr leere Flaschen braucht, als da sind (dieselbe Rechnung wie die rote Zeile der Fässer).
function kFlaschen(){
  const K=WB_TEXT.keller, H=K.hin, T=WB_TEXT.lager, kl=flKap()-S.flaschen, KM=MGR_BEREICHE.weingut.name;
  const voll=S.lots.filter(l=>l.status==='flasche').reduce((a,l)=>a+l.liter,0), leer=S.flaschen, g=voll+leer;
  const fehlt=S.lots.some(l=>l.status==='fass'&&l.stufe&&S.flaschen<abfFl(l));
  const hw=fehlt?['rot',H.flFehlen]:kl<100?['gelb',T.hin.leute]:['gruen',wbT(T.hin.fl,{n:num(kl)})];
  const bal=`<div class="wbbar flasche"><i class="voll" style="width:${g?Math.round(voll/g*100):0}%"></i><i class="leer" style="width:${g?Math.round(leer/g*100):0}%"></i></div>`;
  const kopf=kHin(...hw)+`<div class="wbal"><b>${K.flaschenT}</b>${bal}</div><div class="wbunter">${wbT(K.flVL,{v:num(voll),l:num(leer)})}</div>`;
  const auf=kInfo([aufgabeAktiv('flaschen')&&`🍷 Dein ${KM} kauft fehlende Flaschen beim Abfüllen dazu.`,csChef('flaschen')])
    +`<div class="kv"><span>Betreust du selbst</span><span>${num(ALLEIN_FL)}</span></div><div class="kv"><span>Kellerleute (${S.lagerarb}) betreuen</span><span>+ ${num(flKap()-ALLEIN_FL)}</span></div>`
    +`<div class="wbklein">${kl<100?'Für mehr Flaschen brauchst du mehr Kellerleute.':`Möglich sind noch ${num(kl)} leere Flaschen.`}</div>`
    +kKn(pk('kaufFlaschen','Kaufen',eur2(flaschePreis()),{klein:'je Flasche',arm:kl<100||S.geld<100*flaschePreis()}),!einZu('weine')&&`<button class="sec" data-a="zuBuch">${K.zumBuch}</button>`);
  return kKarte('flaschen',K.flaschenT,kopf,auf,{bild:'lagerkarte-flaschen',klein:K.flaschenK});
}
// Seit 17.3.5.1: oben der Ablauf, wie der Wein durch den Keller geht (Fenster-Plan, Kellerei Nr. 0 bis 4). Bis zur ersten Lese steht statt der Trauben "Noch keine Trauben"
// (ruhiger Einstieg über einZu wie bisher, alte Spielstände ohne S.ein sehen alle Karten). Fässer ab Mai oder dem ersten Wein, Flaschen mit dem ersten Wein im Fass.
function kellerArbeit(){
  return (einZu('keltern')?einKarte('keller','Noch keine Trauben','Nach der Lese kelterst du hier deine Trauben, später füllst du den Wein ab. Bis zur ersten Lese ab August ist es hier still.'):kKeltern())
    +(einZu('faesser')?'':kFass())
    +(einZu('flaschen')?'':kFlaschen());
}
// Seit 17.3.5.1: darunter Sektkeller, Kellerausbau und die Hintertür (Fenster-Plan, Kellerei Nr. 5 bis 9).
// Seit 17.3.5.3: Sektkeller nach SICHT (Gesellenjahre und Meisterprüfung ab Rang 3 grau mit Schloss, sonst aus bis frei), dann Kellerausbau und Hintertür.
function kellerUnten(){const sv=sicht('k_sekt',sektRang()), K=WB_TEXT.keller;
  return (sv==='da'?kSekt():sv==='grau'?wbKarte('k_sekt',K.sekt,'',wbGrauKopf(R_SEKT),'',{gesperrt:1,iId:'k_sekt',iName:K.sekt}):'')+kAusbau()+kSchatz()+vHintertuer()}   // seit 17.6.5.5 die Schatzkammer unter dem Kellerausbau
// Info-Panel einer Keller-Karte (Entscheidung 1): Zustand, Kosten, als Tipp der Erklärtext des alten Fensters mit dem Buchkapitel.
function wbPanelKeller(k){
  const K=WB_TEXT.keller, bel=fassBelegt(), tr=S.lots.filter(l=>l.status==='trauben'), fa=S.lots.filter(l=>l.status==='fass');
  const fr=wbKv(K.fassraum,wbT(K.fassUnter,{bel:num(bel),ges:num(S.fassraum)}))+wbKv(K.frei,`${num(Math.max(0,S.fassraum-bel))} l`), fl=wbKv(K.flaschen,num(S.flaschen));
  const kf=wbKv(K.fassPreis,eur2(fassPreis())), kl=wbKv(K.flPreis,eur2(flaschePreis()));
  let z='', c='', t='', buch='keller', titel=k==='flaschen'?K.flaschenT:K[k];
  const LT=WB_TEXT.lager;
  if(k==='keltern'){z=wbKv(K.trauben,`${num(tr.reduce((a,l)=>a+l.liter,0))} l`)+fr; c=kf; t=K_I.keltern()}
  // Seit 17.3.5.1 mit dem Fassraum und den leeren Flaschen aus dem aufgelösten Lager (bis dahin wbPanelLager), Buchkapitel lager.
  else if(k==='faesser'){z=wbKv(K.weine,fa.length)+wbKv(K.angemeldet,fa.filter(l=>l.stufe).length)+fr+wbKv(LT.betreut,`${num(fassKap())} l`)+wbKv(LT.moeglich,`${num(Math.max(0,fassKap()-S.fassraum))} l`);
    c=kf+kl; t=K_I.abfuellen()+'<br><br>'+L_I.fassraum()}
  else if(k==='schatz'){const ST=KELLER17_TEXT.schatz, W=schatzWeine(); titel=ST.titel; buch='lager';   // seit 17.6.5.5
    z=wbKv(ST.lagernT,W.length)+wbKv(ST.flT,num(W.reduce((a,l)=>a+l.liter,0)))+wbKv(ST.wertT,eur(W.reduce((a,l)=>a+lotWert(l),0))); t=ST.info}
  else if(k==='ausbau'){const KA=S.keller||0, pr=KELLER_PREISE[KA]; titel=LT.ausbau; buch='lager';   // seit 17.3.5.3, bis dahin wbPanelLager
    z=wbKv(LT.ausgebaut,wbT(LT.stufe,{k:KA,n:KELLER_PREISE.length}))+(KA?wbKv(LT.zuletzt,KELLER_NAMEN[KA-1]):'');
    // Seit 17.3.5.6 alle Stufen mit Preis, bis dahin die Einträge keller1 bis keller3 im Kapitel "Keller und Technik" (die Bedingungen stehen schon im Tipp, kellerRangText).
    c=KELLER_PREISE.map((p,i)=>wbKv(wbT(LT.stufeN,{k:i+1,name:KELLER_NAMEN[i]}),i<KA?LT.gebaut:eur(p))).join(''); t=L_I.ausbau()}
  else if(k==='flaschen'){const voll=S.lots.filter(l=>l.status==='flasche').reduce((a,l)=>a+l.liter,0);
    z=wbKv(LT.platz,wbT(LT.flUnter,{n:num(S.flaschen),ges:num(flKap())}))+wbKv(LT.moeglich,num(Math.max(0,flKap()-S.flaschen)))+wbKv(WB_TEXT.wein.flaschen,num(voll)); c=kl; t=L_I.flaschen(); buch='lager'}
  else if(k==='sekt'){const A=sektAufHefe(), KS=WB_TEXT.keller; z=wbKv(K.sekt,S.sektkeller?'gekauft':'noch nicht gekauft')+wbKv(K.sektHefe,A.length)+(S.sektAnlage?wbKv(SEKT_ANLAGE_NAME,'gebaut'):'');
    c=(S.sektkeller?'':wbKv(K.sektPreis,eur(SEKTKELLER_PREIS)))+wbKv(K.sektFlasche,eur2(sektKosten()))+(S.sektkeller&&!S.sektAnlage&&fuR65Zeit()?wbKv(wbT(K.anlagePreis,{name:SEKT_ANLAGE_NAME}),eur(SEKT_ANLAGE_PREIS)):''); t=K_I.sekt()
    // Seit 17.3.5.6: was nur im Eintrag "Sektkeller" des Kapitels "Keller und Technik" stand (ab welchem Rang, wann die Anlage kommt).
    +(sektRang()?'':' '+wbT(KS.sektRang,{rang:RAENGE[R_SEKT].name}))+(S.sektAnlage||fuR65Zeit()?'':' '+wbT(KS.sektAnl,{name:SEKT_ANLAGE_NAME,p:eur(SEKT_ANLAGE_PREIS),ab:freiText('sekt_anlage')}))}
  else if(k==='abfuellen'){const A=kAnlagen(), M=WB_TEXT.masch; z=fl; c=kl; t=K_I.abfuellen();
    if(!A.length){z=wbKv(K.anlage,K.hin.vonHand)+fl; t+=`<br><br>${maschKaufSatz('abfuell')}`}   // seit 17.3.5.6 der Eintrag Abfüllanlage aus "Keller und Technik"
    // Seit 16.5.3 mit der Abfüllanlage: Zustand, Einsatz, Stufe, Wartung und Verkauf wie im Panel der Maschinen-Karte, als Tipp dazu ihre Regeln.
    for(const [ma] of A){const T=mTyp(ma), st=maschStatus(ma);
      z=wbKv(M.zustand,`${ma.zustand} %${ma.zustand<MASCH_ROT?'':ma.zustand<MASCH_GELB?', '+M.hin.gelb:''}`,ma.zustand<MASCH_ROT?'rot':'')+wbKv(M.einsatzL,st,st==='im Einsatz'?'':'rot')+wbKv(M.stufe,`${abfStufe(ma)} von 2`)+z;
      c=wbKv(M.wartung,wbT(M.jeP,{p:eur(T.wart)}))+wbKv(M.verkauf,`${eur(T.preis*.5*ma.zustand/100)}, ${S.monat<=2?'jetzt':'ab Januar'}`)+c}
    if(A.length) t+=`<br><br>${MASCH_WIE.abfuell} ${MASCH_TEXT_I()}<br><br>Warten bringt den Zustand wieder hoch, verkaufen bringt die Hälfte vom Neupreis, je nach Zustand.`}
  // Seit 16.5.4 die Karten der Hintertür, Buchkapitel hintertuer wie die alten Fenster.
  else if(k==='zuckern'){z=wbKv(K.trauben,`${num(tr.reduce((a,l)=>a+l.liter,0))} l`)+wbKv(K.erlaubt,`bis ${ZUCKER_ERLAUBT} %`)+wbKv(K.hoechstens,`${ZUCKER_MAX} %`); t=K_I.zuckern(); buch='hintertuer'}
  else if(k==='pruefer'){const P=panschListe().length, C=kKontr(); z=wbKv(K.pansch,P,P?'rot':'')+(C.kz!=='nichts'?wbKv(K.kontrolle,C.abst,C.scharf?'rot':''):'');
    c=C.kz!=='nichts'?wbKv(K.strafe,C.strafe):''; t=K_I.pruefer(); buch='hintertuer'}
  else return '';
  return wbPanelRahmen(titel,wbAbschnitt('🛢️',WB_TEXT.zustand,z)+wbAbschnitt('🪙',WB_TEXT.kosten,c)+wbAbschnitt('💡',WB_TEXT.tipps,`<p style="margin:0 0 6px">${t}</p>${mib(buch)}`));
}
// Lager (seit 7.4 auf dem Fenster-Baustein, seit 16.5.6 Karten l_fassraum, l_flaschen, l_ausbau): seit 17.3.5 aufgelöst (Bauplan 17.3.5, Entscheidung 1).
// Fassraum steht in der Karte Fässer, die leeren Flaschen in der Karte Flaschen (17.3.5.1), der Kellerausbau als Karte k_ausbau unter dem Sektkeller (17.3.5.3).
// Die Erklärtexte L_I bleiben die Tipps in den Info-Panels dieser Karten.
const L_I={
  fassraum:()=>{const KM=MGR_BEREICHE.weingut.name, mk=aufgabeAktiv('fass'), la=aufgabeAktiv('lager'); return `Fassraum brauchst du zum Keltern, kauf ihn am besten vor der Lese. ${ALLEIN_FASS?`${num(ALLEIN_FASS)} l betreust du selbst, jeder Kellermensch ${num(FASS_JE_LAGERARB)} l dazu`:`Ein Kellermensch betreut ${num(FASS_JE_LAGERARB)} l Fassraum`}. Der Preis schwankt jeden Monat.${mk?` Dein ${KM} kauft beim Keltern nur so viel, wie gerade fehlt.${la?' Fehlen dafür Kellerleute, stellt er sie ein.':' Fehlen dafür Kellerleute, kauft er nichts.'}`:''}`},
  flaschen:()=>{const KM=MGR_BEREICHE.weingut.name, mf=aufgabeAktiv('flaschen'), la=aufgabeAktiv('lager'); return `Leere Flaschen brauchst du zum Abfüllen, ein Liter je Flasche. Kauf sie am besten vor dem Abfüllen. ${ALLEIN_FL?`${num(ALLEIN_FL)} leere Flaschen betreust du selbst, jeder Kellermensch ${num(FLASCHEN_JE_LAGERARB)} dazu`:`Ein Kellermensch betreut ${num(FLASCHEN_JE_LAGERARB)} leere Flaschen`}, mit der Abfüllanlage im Einsatz ${num(ABF_FLASCHEN)}. Der Preis schwankt jeden Monat.${mf?` Dein ${KM} kauft beim Abfüllen nur so viele, wie gerade fehlen.${la?' Fehlen dafür Kellerleute, stellt er sie ein.':' Fehlen dafür Kellerleute, kauft er nichts.'}`:''}`},
  ausbau:()=>'Jede Stufe lässt Prädikatsweine und Eiswein einen Monat früher verkaufsreif werden, und jeder Wein gewinnt beim Reifen in der Flasche schneller an Wert. Dazu bringt jede Stufe etwas Eigenes: '+KELLER17_TEXT.stufe.map((t,i)=>`${KELLER_NAMEN[i]}: ${t}`).join('. ')+'.'+kellerRangText()};   // seit 17.6.5.5 mit der Wirkung je Stufe
// Kellerausbau: vor der ersten Freigabe ausgeblendet wie bisher (das Fenster war zu und damit unsichtbar), sonst Stand, Schloss oder Ausbauen.
// Seit 17.3.5.3 eine Karte der Kellerei (k_ausbau, bis dahin l_ausbau im Lager), Bild nach FENSTER_BILD (seit 17.8.2.3 wächst es mit S.keller, KELLER_BILD), Befehl kellerAus wie bisher.
function kAusbau(){
  const T=WB_TEXT.lager, K=S.keller||0, pr=KELLER_PREISE[K], N=KELLER_PREISE.length;
  if(pr!=null&&!K&&!kellerFrei(0)) return '';
  const fertig=pr==null, zu=!fertig&&!kellerFrei(K);
  const hw=fertig?['gruen',T.hin.fertig]:zu?['grau',wbT(T.hin.zu,{st:K+1})]:[S.geld<pr?'grau':'gelb',wbT(T.hin.kann,{st:K+1})];
  const kopf=kHin(...hw)+kBal(T.ausgebaut,K/N*100,'',wbT(T.stufe,{k:K,n:N})+(K?`, ${KELLER_NAMEN[K-1]}`:''));
  // Seit 17.6.5.5 (Bauplan 17.6.5 Annahme 10): je Stufe eine Zeile mit ihrer Wirkung (KELLER17_TEXT.stufe), gebaute mit Haken.
  const auf=KELLER_NAMEN.map((n,i)=>`<div class="kv"><span>${i<K?'✅':'▫️'} ${n}</span><span></span></div><div class="wbunter">${KELLER17_TEXT.stufe[i]}</div>`).join('')
    +(K?`<div class="kv"><span>Prädikat und Eiswein</span><span>${K} ${K===1?'Monat':'Monate'} früher reif</span></div>`:'')
    +(fertig?`<div class="fleer" style="margin-top:6px">Dein Keller ist fertig ausgebaut.</div>`:zu?`<div class="fleer" style="margin-top:6px">🔒 Stufe ${K+1} (${KELLER_NAMEN[K]}) kannst du ${KELLER_RANG[K]!=null?`ab ${kellerMit(K)}`:`mit ${kellerMit(K)} im Kellerbuch`} ausbauen.</div>`
      :kKn(pk('kellerAus','Ausbauen',eur(pr),{klein:KELLER_NAMEN[K],arm:S.geld<pr})));
  return kKarte('ausbau',T.ausbau,kopf,auf,{klein:wbT(T.stufe,{k:K,n:N})});
}
// Schatzkammer (seit 17.6.5.5, Bauplan 17.6.5 Annahme 10, Entwurf konzept17.html Variante A, Fenster-Plan Nr. 7): Sichtbar nach SICHT.schatz, vor Kellerausbau Stufe 2 grau
// mit Schloss ("Ab Rang Gutsherr", ist der Rang schon da "Mit Kellerausbau Stufe 2"). Aufgeklappt oben je freiem Jahrgang der beste Wein, der hinein darf (höchstens drei,
// "Einlagern" öffnet das Mengen-Fenster), darunter jeder gelagerte Wein mit Balken bis SCHATZ_JAHRE und "Holen", unten die Regel. Bild seit 17.8.2.3 Timos schatzkammer, bis dahin panorama-keller-teil-4 (Regel 13).
function kSchatz(){const T=KELLER17_TEXT.schatz, KS=KELLER17, fr=schatzFrei(), sv=sicht('schatz',fr); if(sv==='aus') return '';
  const grau=t=>`<div class="hinw grau wbgrau"><i></i><img src="bilder/sym-schloss.webp" alt="Gesperrt"><em>${t}</em></div>`;
  if(sv!=='da'||!fr) return wbKarte('k_schatz',T.titel,T.kleinZu,grau(S.rang>=KELLER_RANG[1]?T.zuAusbau:wbT(T.zu,{rang:rangN(KELLER_RANG[1])})),'',{gesperrt:1,iId:'k_schatz',iName:T.titel});
  const W=schatzWeine().sort((a,b)=>a.schatzAb-b.schatzAb), N=new Map();
  for(const l of S.lots) if(schatzDarf(l)){const o=N.get(l.jahrgang); if(!o||weinWert(l.stufe,l)*l.liter>weinWert(o.stufe,o)*o.liter) N.set(l.jahrgang,l)}
  const neu=[...N.values()].sort((a,b)=>b.jahrgang-a.jahrgang).slice(0,3), max=Math.round(KS.SCHATZ_JE_JAHR*KS.SCHATZ_JAHRE*100), sg=l=>wkSiegel(l.sekt?'':l.stufe)||'';
  const hw=neu.length?['gelb',wbT(T.hinFrei,{jg:neu[0].jahrgang})]:['grau',!W.length?T.hinLeer:W.length===1?T.hinEiner:wbT(T.hinN,{n:W.length})];
  const kopf=kHin(...hw)+(neu.length&&W.length?`<div class="wbunter">${W.length===1?T.hinEiner:wbT(T.hinN,{n:W.length})}</div>`:'');
  const Z=[...neu.map(l=>fz(sg(l)+wbT(T.neu,{name:lotName(l)}),wbT(T.neuUnter,{n:num(l.liter),jg:l.jahrgang})+wbBalken(0),'',`<button class="klein vb" data-a="schatzEin" data-id="${l.id}">${T.ein}</button>`)),
    ...W.map(l=>{const j=schatzJahre(l), rest=KS.SCHATZ_JAHRE-j; return fz(sg(l)+lotName(l),(j>=KS.SCHATZ_JAHRE?wbT(T.fertig,{n:num(l.liter)}):wbT(T.zeit,{n:num(l.liter),j,jahr:j===1?'Jahr':'Jahre',rest,max}))+wbBalken(j/KS.SCHATZ_JAHRE*100),
      `+${Math.round((schatzPreisF(l)-1)*100)} %`,`<button class="klein sec" data-a="schatzHolen" data-id="${l.id}">${T.holen}</button>`)})];
  const auf=kZeilen(Z,T.hinLeer)+kInfo([wbT(T.regel,{je:Math.round(KS.SCHATZ_JE_JAHR*100),jahre:KS.SCHATZ_JAHRE,max}),T.dazu]);
  return kKarte('schatz',T.titel,kopf,auf,{klein:T.klein})}
// Hintertür im Keller (seit 7.4 auf dem Fenster-Baustein): Zuckern und Wässern (Verschneiden seit 15.6.9 raus), darunter der Weinprüfer als Zustand. Die Sabotage ist seit 13.5.9 raus.
// Seit 16.5.4 (Bauplan 16.5, Entscheidung 2): Karten im Kartenbaustein unten im Keller, Kennungen k_zuckern und k_pruefer (k_verschneiden fällt beim Zusammenführen
// nach 15.6.9 weg), Befehle unverändert (zuckern mit data-k wasser oder zucker). Bilder: Bild 23 hat keine dafür, deshalb Ausschnitte aus Timos Bildern sabotage.jpg und kontrolle.jpg (Design
// entschieden). Die roten Zeilen des Weinprüfers (gepanschte Weine, Kontrolle, Strafe, Warnung, Kieker) stehen immer sichtbar im Kopf und darunter (o.unter),
// aufgeklappt nur der Erklärtext, das Info-Panel hat das Buchkapitel hintertuer. Freischaltung und ruhiger Einstieg wie bisher.
// Seit 14.4.6: Was der Weinprüfer zeigt, je Spielstufe (KONTR_ZEIGE): Lehrjahre die Warnung des alten Winzers in Zahlen, Gesellenjahre Strafe und Abstand, Meisterprüfung keine Zahlen.
const kKontr=()=>{const scharf=S.kontr.scharf>0, kA=kontrAbstand();
  return {kz:KONTR_ZEIGE[S.schwer], kA, scharf, abst:scharf?'jedes Jahr':`alle ${kA[0]} bis ${kA[1]} Monate`, strafe:KONTR_TEXT.strafe.replace('{min}',eur(STRAFE_MIN))+(strafeAns()?`, ${strafeAns()} Ansehen`:'')}};
function kZuckern(){
  const K=WB_TEXT.keller, H=K.hin, tr=S.lots.filter(l=>l.status==='trauben');
  const kopf=kHin(...(tr.length?['gruen',wbT(H.zuckerMost,{l:num(tr.reduce((a,l)=>a+l.liter,0))})]:['grau',H.keineTr]))+`<div class="wbunter">${wbT(K.zuckerUnter,{erl:ZUCKER_ERLAUBT,max:ZUCKER_MAX})}</div>`;
  const Z=tr.map(l=>fz(dot(l.sorte)+SORTEN[l.sorte].name,
      `${num(l.liter)} l Trauben · ${l.oe}° Öchsle${l.oe>=deckel(l.sorte)?' · am Deckel':''}${mani(l)?' · 🤫 '+maniText(l):''}`,'',
      `<button class="klein wag" data-a="zuckern" data-id="${l.id}" data-k="wasser" ${(l.wasser||0)>=ZUCKER_MAX?'disabled':''}>Wässern</button>`,
      `<button class="klein wag" data-a="zuckern" data-id="${l.id}" data-k="zucker" ${zuckerBis(l)<1?'disabled':''}>Zuckern</button>`));
  return kKarte('zuckern',K.zuckern,kopf,kZeilen(Z,'Gerade liegen keine Trauben im Kelterhaus.'));
}
function kPruefer(){
  const K=WB_TEXT.keller, H=K.hin, P=panschListe().length, C=kKontr();
  const kopf=kHin(...(P?['rot',P===1?H.pansch1:wbT(H.panschN,{n:P})]:C.scharf?['rot',H.kieker]:['gruen',H.sauber]))+`<div class="wbunter">${K.pansch}: <b class="zahl${P?' rot':''}">${P}</b></div>`;
  const unter=(C.kz!=='nichts'?wbInfo(`🔍 ${K.kontrolle}: ${C.abst}`,'',C.scharf?'rot':'')+wbInfo(`⚖️ ${K.strafe}: ${C.strafe}`):'')
    +(C.kz==='warnung'?wbInfo(`👴 ${kontrWarn()}${verwarnOffen()?' '+KONTR_TEXT.verwarnErst:''}`):'')
    +(C.scharf?wbInfo(`🔍 ${K.kiekerZ}`,'','rot'):'');
  return kKarte('pruefer',K.pruefer,kopf,`<div class="wbklein">${K_I.pruefer()}</div>`,{unter});
}
// Seit 17.3.5.3 heißt vSabotage nach ihrem Inhalt vHintertuer (Bauplan 17.3.5, Annahme 6). Die Karten stehen in keiner Spielstufe grau (Entscheidung 6).
function vHintertuer(){
  // Seit 14.4.6: Im 1. Akt ist die Hintertür zu, sie geht mit dem Rang FREI.hintertuer auf.
  // Seit 16.5.1 steht vorher im Keller nichts davon, auch keine Karte "Die Hintertür ist zu" (KONTR_TEXT.zu bleibt für Buch und Spielführer).
  if(!hinterOffen()) return '';
  return (einZu('zuckern')?'':kZuckern())+(einZu('pruefer')?'':kPruefer());
}
// Seit 16.6.2 (Bauplan 16.6, Entscheidung 4): Karten der Stadt im Kartenbaustein ohne Bild auf dem Holzbrett (bis 17.3.2.2 ohne Bild, seitdem mit Bild aus FENSTER_BILD). Kennung wie das alte Fenster,
// damit Spielführer und Fenster-Prüfung sie finden, der ruhige Einstieg gilt wie bisher über einZu. Das i öffnet das Info-Panel (wbPanelStadt) mit Zustand (o.z),
// Kosten (o.k) und als Tipp dem Text des alten i (o.i) samt Buchkapitel. ST_PANEL merkt sich die Teile der zuletzt gezeichneten Karten.
// stadtBrett: die Orte der Stadt, die schon auf dem Holzbrett ohne Panorama liegen (Entscheidung 3, wie Betrieb und Keller).
const ST_PANEL={}, ST_SYM={amt:'🏛️',handel:'⚖️',laeden:'🍷',bank:'🏦',arbeit:'🧑‍🌾'};
const stadtBrett=()=>TAB==='stadt';   // seit 16.6.6 die ganze Stadt
function sKarte(id,titel,kopf,auf,o={}){
  if(einZu(id)) return '';
  ST_PANEL[id]={titel:o.iName||titel,z:o.z||'',k:o.k||'',t:o.i||'',buch:o.buch===undefined?BUCH_ORT[SUB]:o.buch,sym:o.sym||ST_SYM[SUB]||'🏛️'};
  return wbKarte(id,titel,o.klein||'',kopf,auf,{bild:o.bild,bildArt:o.bildArt,iId:id,iName:o.iName||titel,unter:o.unter,gesperrt:o.gesperrt,textA:o.textA,textId:o.textId,kl:'skarte'+(o.kl?' '+o.kl:'')});
}
function wbPanelStadt(id){const P=ST_PANEL[id];
  return P?wbPanelRahmen(P.titel,wbAbschnitt(P.sym,WB_TEXT.zustand,P.z)+wbAbschnitt('🪙',WB_TEXT.kosten,P.k)+wbAbschnitt('💡',WB_TEXT.tipps,`<div style="margin:0 0 6px">${P.t}</div>${P.buch?mib(P.buch):''}`)):''}
// Seit 16.6.1 (Bauplan 16.6, Entscheidungen 1, 2 und 10, Timos Bild 08): der Stadtplatz als Startansicht der Stadt. Das Bild über die volle Breite, darauf je Gebäude
// eine Tippfläche (STADT_PLATZ, mindestens 44 Pixel hoch) mit dem Namen für Bildschirmleser, ein Tipp öffnet das Gebäude wie die Zunge (data-a="sub").
// Wartet dort etwas, sitzt am Schild der Punkt aus badges, Rot oder Gelb wie an den Zungen.
function vPlatz(){
  const B=badges();
  return `<section class="fen stadtplatz" aria-label="Stadtplatz"><div class="spbild">${STADT_PLATZ.map(([s,x,y,w,h])=>{const b=B['stadt/'+s];
    return `<button class="spgeb" data-a="sub" data-id="${s}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-label="${SUB_NAME[s]}${b?b==='rot'?', dringend':', es wartet etwas':''}"></button>`}).join('')}
    ${STADT_PLATZ.map(([s])=>{const b=B['stadt/'+s], p=STADT_SCHILD[s]; return b?`<span class="badge spdot ${b==='rot'?'rot':''}" style="left:${p[0]}%;top:${p[1]}%"></span>`:''}).join('')}</div></section>`;
}
function vStadt(){
  if(SUB==='platz') return vPlatz();
  let h='';   // seit 16.6.6 ohne Panorama-Bild oben (bis 16.6.1 kopf mit Rathaus, Großhandel, Weinhandel oder Deine Weinhandlung, Bank, Arbeitsamt), die Zunge nennt den Ort
  // Rathaus (seit 7.4 auf dem Fenster-Baustein). Was der Rang noch sperrt, ist seit 10.6 ausgeblendet, das bleibt so. Am Ziel (Präsident) gibt es keinen Makler mehr.
  // Seit 16.6.2 (Bauplan 16.6, Entscheidungen 4 und 5): auf dem Holzbrett, Karten im Kartenbaustein ohne Bild (sKarte), Kennungen wie die alten Fenster, Reihenfolge wie bisher:
  // Verband und Weltweinschau (mit Amt), Wein anmelden, Wettbewerbe, Auktionen, Makler, Kontrolle anregen, Spenden, Stiftung. Zu: Hinweis mit Punkt, wo sinnvoll ein Balken,
  // auf: die Zeilen und Knöpfe der alten Fenster mit denselben Bedingungen und Befehlen (anmelden, wettbewerb, auktion, makler, anreg, spenden, stiften, spBank, spBogen).
  // Die Weltweinschau steht seit 16.6.3 nur noch in ihrer eigenen Karte (Entscheidung 5.1).
  if(SUB==='amt'){
    const T=WB_TEXT.stadt, H=T.hin, fa=S.lots.filter(l=>l.status==='fass'&&!l.stufe).sort(BSORT_F.dringend), mon=n=>n===1?'Monat':'Monaten';
    // Seit 10.0: Mit Amt steht der Weinbauverband ganz oben.
    if(S.amt) h+=vVerband()+vWeltschau();
    // Wein anmelden (Entscheidung 5.3): "N Fässer warten", Rot unter derselben Bedingung wie die rote Zeile "Verdirbt in …" (ab 5 Monaten im Fass).
    // Seit 17.6.2.2 (Annahme 10): gezählt werden nur Fässer, die jetzt angemeldet werden können (anmeldbar), gärende nicht. In der Liste stehen weiter alle.
    {const fw=fa.filter(anmeldbar), bald=fw.some(l=>l.fassMonate>=5);
      h+=sKarte('anmelden',T.anmelden,kHin(...(fw.length?[bald?'rot':'gelb',fw.length===1?H.fass1:wbT(H.fassN,{n:fw.length})]:['grau',H.fassKein])),
        kZeilen(fa.map(l=>{const rest=8-l.fassMonate; return fz(dot(l.sorte)+lotName(l),
          `${num(l.liter)} l · ${l.oe}° Öchsle · gelesen als ${stilName(l.stil)}${mani(l)?' · 🤫 '+maniText(l):''}`,
          `<span class="${l.fassMonate>=5?'rot':''}">Verdirbt in ${rest} ${mon(rest)}.</span>`,
          `<button class="klein" data-a="anmelden" data-id="${l.id}">Zur Anmeldung</button>`)}),   /* seit 17.9.7.4 (Maik 03.12.2026): erst "Zur Anmeldung", im Fenster "Wein anmelden" */'Kein Fasswein wartet auf die Anmeldung.'),{
        z:wbKv(T.fassweine,fa.length),
        i:'Im Rathaus meldest du deinen Fasswein an. Erst dann bekommt er seine Stufe und darf in die Flasche. Nach dem Tipp auf „Zur Anmeldung“ sagt dir der Weinprüfer, welche Stufe er bestätigt. Was zuerst verdirbt, steht oben.'});}
    // Seit 7.9: Wettbewerbe und Auktionen. Einreichen und Bieten gehen hier, die Tipps im Klemmbrett führen her.
    // Wettbewerbe (Entscheidung 5.1 und 5.3): nur Landesprämierung und Bundeswettbewerb, Rot "Einreichen nur diesen Monat" unter derselben Bedingung wie die rote Zeile.
    const wI=`Bei der Landesprämierung im Februar treten die Winzer deines Gebiets mit Prädikatsweinen vom letzten Jahrgang an.${S.rang>=R_BUND?' Der Bundeswettbewerb ist alle drei Jahre im Juni, mit verkaufsreifen Prädikatsweinen und Sekten aus der Flasche.':''} Eingereicht wird im Monat der Ausschreibung, das Ergebnis steht im nächsten Winzerboten. Ein Platz auf dem Treppchen bringt Ansehen und Punkte für den Wein.`;
    if(S.rang>=R_LAND){
      const w=S.wett&&!S.wett.fertig?S.wett:null, mb=aufgabeAktiv('wett')?mgrAufgabe('wett').bereich:'';
      const wz=typ=>{
        const name=WETTNAME[typ], rg=typ==='bund'?R_BUND:R_LAND;
        if(S.rang<rg) return '';   // Seit 10.6: Der Bundeswettbewerb taucht erst mit seinem Rang auf.
        if(!w||w.typ!==typ) return fz(name,`Gerade nichts, als Nächstes im ${wettNaechst(typ)}.`);
        const n=S.lots.filter(wettFaehig).length;
        return fz(`${name} ${S.jahr}`,w.ein?`Eingereicht: ${esc(w.ein.name)}`:n?`${n} ${n===1?'Wein ist':'Weine sind'} zugelassen`:'Du hast gerade keinen zugelassenen Wein.',
          w.ein?'Tauschen geht bis zum Monatsende.':n&&!mb?'<span class="rot">Einreichen geht nur diesen Monat.</span>':'',
          `<button class="klein${w.ein||!n?' sec':''}" data-a="wettbewerb">${w.ein?'Tauschen':n?'Einreichen':'Ansehen'}</button>`)};
      const da=w&&(w.typ==='land'||w.typ==='bund'&&S.rang>=R_BUND), n=S.lots.filter(wettFaehig).length, wer=mb&&`${mgrG(mb).Dein} ${MGR_BEREICHE[mb].name}`;
      const hw=!da?['grau',wbT(H.naechst,{m:wettNaechst('land')})]:w.ein?['gruen',wbT(H.eingereicht,{name:esc(w.ein.name)})]:!n?['grau',H.keinWein]:mb?['gelb',wbT(H.mgrReicht,{wer})]:['rot',H.einreichen];
      h+=sKarte('wettb',T.wettb,kHin(...hw),kInfo([mb&&`${MGR_BEREICHE[mb].sym} ${wer} reicht beim Weiterblättern deinen besten Wein ein.${S.amt&&S.amt.brief?' Den Wein für die Weltweinschau wählst du selbst.':''}`])
        +kZeilen([wz('land'),wz('bund')].filter(Boolean),'Gerade gibt es hier nichts zu tun.'),{z:wbKv(T.zugelassen,n),i:wI});
    }
    // Auktionen (Entscheidung 5.3): Hinweis zu den Geboten im Monat, Rot "Gebote nur diesen Monat" unter derselben Bedingung wie die rote Zeile.
    const aI=`Bei einer Auktion kommt Land unter den Hammer, meist viel billiger als beim Makler. Der Winzerbote kündigt sie einen Monat vorher an, im Monat danach bietest du hier mit. Mitgehen kannst du bis Konto plus freier Kreditrahmen. Auktionen gibt es nicht jedes Jahr, geboten wird wenn, dann im ${AUK_MONATE.map(m=>MON[(m+1)%12]).join(', ').replace(/, ([^,]*)$/,' oder $1')}.${deckelSatz()?' '+deckelSatz():''}`;
    if(S.rang>=R_AUKTION){
      const a=S.auktion, was=a?`${a.spitze?'Spitzenlage':losLage(a).sym+' '+losLage(a).kurz} mit ${a.ha} Hektar`:'', lim=Math.max(0,aukLimit()), zuG=a&&aukDeckel(a)?`<span class="rot">${AUK_ZU_GROSS}</span>`:'';
      const Z=!a?[]
        :a.phase===0?[fz(was,`Geboten wird im ${MON[(S.monat+1)%12]} · Startgebot ${eur(a.start)}`,zuG||((aukZeichen(a,a.start)?aukZeichen(a,a.start)+' ':'')+(lim>=aukPreis(a.start,a)?`Du kannst bis ${eur(lim)} mitgehen.`:`<span class="rot">Fürs Startgebot fehlen dir ${eur(aukPreis(a.start,a)-lim)}.</span>`)),`<button class="klein" data-a="auktion">Ansehen</button>`)]
        :a.ende?[fz(was,'Die Auktion ist beendet.','',`<button class="klein" data-a="auktion">Ansehen</button>`)]
        :[fz(was,`${a.fuehrer?'Höchstgebot':'Startgebot'} ${eur(a.gebot)}${a.fuehrer?' von '+esc(a.fuehrer):''}`,zuG||((aukZeichen(a,aukNaechstes())?aukZeichen(a,aukNaechstes())+' ':'')+(aukPreis(aukNaechstes(),a)<=lim?'<span class="rot">Geboten wird nur diesen Monat.</span>':'Zum Mitbieten reicht dein Geld nicht.')),`<button class="klein" data-a="auktion">${zuG?'Ansehen':'Bieten'}</button>`)];
      const hw=!a?['grau',H.aukKeine]:a.phase===0?['gelb',wbT(H.aukBald,{m:MON[(S.monat+1)%12]})]:a.ende?['grau',H.aukEnde]:zuG?['grau',H.aukZu]:aukPreis(aukNaechstes(),a)<=lim?['rot',H.aukJetzt]:['grau',H.aukArm];
      h+=sKarte('auktionen',T.auktionen,kHin(...hw),kZeilen(Z,`Gerade nichts, als Nächstes frühestens im ${aukNaechst()}.`),{z:wbKv(T.mitgehen,eur(lim)),i:aI});
    }
    // Makler (Entscheidung 5.3 und 5.4): Hinweis mit dem Grund aus maklerGrund(). "Für den nächsten Rang" brach bei 375 Pixeln um, jetzt kurzes Etikett "Nächster Rang".
    const mkI=`Der Makler kennt Winzer, die ihr Land lieber still verkaufen. Ein Hektar kostet bei ihm ${eur(MAKLER_PREIS)}, bei einer Auktion meist viel weniger. ${HA_NEU?`Mit dem Rang hat er mehr für dich: ${maklerStaffel()}. Er verkauft aber nur`:'Er verkauft dir höchstens einen Hektar im Jahr und nur'}, wenn dir für den nächsten Rang allein noch Land fehlt.${deckelSatz()?' '+deckelSatz():''}`;
    if(S.rang>=R_MAKLER&&S.rang<R_MAX){
      const g=maklerGrund(), n=RAENGE[S.rang+1];
      h+=sKarte('makler',T.makler,kHin(...(g?['grau',H.maklerNein]:['gruen',H.maklerJa]))+(g?`<div class="wbunter">${g}</div>`:''),
        wbKv(T.flaeche,`${S.ha}${haDeckel()<Infinity?' von höchstens '+haDeckel():''} Hektar`)+wbKv(T.naechsterRang,`${n.ha} Hektar bepflanzt`)
        +(maklerHa()>1?wbKv(T.maklerJahr,`${maklerDiesJahr()} von ${maklerHa()} Hektar`):'')
        +kKn(pk('makler','Kaufen',eur(MAKLER_PREIS),{klein:'1 Hektar',aus:!!g,arm:S.geld<MAKLER_PREIS})),{
        z:wbKv(T.flaeche,`${S.ha} Hektar`)+wbKv(T.naechsterRang,`${n.ha} Hektar`),k:wbKv(T.preisHa,eur(MAKLER_PREIS)),i:mkI});
    }
    const anI=`Einmal im Jahr kannst du dem Prüfer einen Hinweis geben. Findet er bei einem Gegner gepanschten Wein, kostet ihn das ${ANREG_ANS} Ansehen und Strafe. Findet er nichts, kostet dich die falsche Verdächtigung ${ANREG_FEHL} Ansehen. Gerüchte im Winzerboten helfen beim Raten.`;
    if(S.rang>=R_KONTROLLE){
      const schon=S.anregJahr===S.jahr, ger=S.gegner.some(g=>g.geruecht);
      h+=sKarte('anreg',T.anreg,kHin(...(schon?['grau',H.anregSchon]:ger?['gelb',H.geruecht]:['gruen',H.anregFrei])),
        kZeilen(S.gegner.map(g=>fz(esc(g.name)+(g.geruecht?' 🗣️':''),`${GEGNER_TYP[g.typ].art}, ${WO[g.region]}`,[g.geruecht?'Es gibt Gerüchte.':'',anregZeichen(g)].filter(Boolean).join(' '),
          `<button class="klein" data-a="anreg" data-id="${g.id}" ${schon?'disabled':''}>Hinweis geben</button>`)),'Gerade gibt es hier nichts zu tun.'),{
        z:wbKv(T.hinweis,schon?T.gegeben:T.frei)+wbKv(T.gegner,S.gegner.length),i:anI});
    }
    // Version 8.2: Spenden. Je Rang eine Stufe, Raten, Stand und der Dank des Dorfs. Nach der Bank und dem Holzbogen kann man beide hier wieder ansehen.
    // Seit 16.6.2: Balken "Gespendet" im Kopf der Karte.
    const spI=`Jeder Rang vom ${RAENGE[1].name} bis zum ${RAENGE[SPENDEN.length-1].name} hat eine Spende für das Dorf. Du zahlst in Raten, so viel und so oft du willst. Jede Rate senkt den Gewinn ihres Jahres und damit die Steuer, aber höchstens um ${pz(SP_DECKEL)} des Gewinns. Wer über mehrere Jahre verteilt zahlt, spart öfter.<br><br>Den Dank des Dorfs gibt es erst beim vollen Betrag: Ansehen, ein Schild oder eine Urkunde fürs Büro und eine Belohnung für dein Weingut. Steigst du vorher auf, verfällt der Rest, das Gezahlte senkt dann nur noch die Steuer.<br><br>Wer alle ${SPENDEN.length-1} Spenden schafft, hält später einen der zwei Schlüssel zur Weltweinschau in der Hand.`;
    if(S.rang>=1){
      const s=spOffen(), D=s&&SPENDEN[s], bez=spBezahlt(), st=D?D.b/SP_TEIL:0, fertig=(S.spenden||[]).length;
      const ansehen=[spLohn(7)&&pk('spBank','Bank ansehen','',{sec:1}),spFertig(8)&&pk('spBogen','Holzbogen ansehen','',{sec:1})].filter(Boolean);
      const kopf=(s?kHin('gelb',wbT(H.spStufe,{s}))+kBal(T.gespendet,Math.min(100,bez/D.b*100),'',vonGeld(bez,D.b)):kHin('gruen',fertig>=SPENDEN.length-1?H.spFertig:T.erledigt))
        +`<div class="wbunter">${fertig} von ${SPENDEN.length-1} Spenden erledigt${S.spJahr?` · dieses Jahr ${eur(S.spJahr)} gespendet`:''}</div>`;
      const auf=(s?wbKv(wbT(T.stufe,{s}),eur(D.b))+`<div class="wbklein">${wbT(T.fuer,{z:esc(D.z)})}</div>
        <div class="wbklein">Dank des Dorfs: ${D.ans} Ansehen, ${s<=4?'ein Schild':s===8?'der Ehrenbrief':'eine Urkunde'} fürs Büro. ${esc(D.lohn)}.</div>
        <div class="wbklein">Raten ab ${eur(Math.min(st,D.b-bez))}. Jede senkt die Steuer dieses Jahres.</div>`
        :`<div class="fleer">${S.rang>=SPENDEN.length?(stFehlt()?`Als ${anr('Präsident','Präsidentin')} spendest du nicht mehr. Was du verpasst hast, holt die Stiftung fürs Dorf nach.`:`Als ${anr('Präsident','Präsidentin')} spendest du nicht mehr, das Dorf weiß, was es an dir hat.`):S.rang===SPENDEN.length-1?'Das war die letzte Spende. Das ganze Dorf kennt deinen Namen.':`Die Spende für ${esc(SPENDEN[S.rang].z)} ist erledigt. Die nächste kommt mit dem Rang ${RAENGE[S.rang+1].name}.`}</div>`)
        +kKn(s&&pk('spenden','Spenden','',{klein:`noch ${eur(D.b-bez)}`,arm:S.geld<Math.min(st,D.b-bez)}),...ansehen);
      h+=sKarte('spenden',T.spenden,kopf,auf,{z:wbKv(T.gespendet,s?vonGeld(bez,D.b):T.erledigt)+wbKv(T.erledigt,`${fertig} von ${SPENDEN.length-1}`),k:s?wbKv(wbT(T.stufe,{s}),eur(D.b)):'',i:spI});
    }
    // Seit 10.1: Stiftung fürs Dorf, nur mit Amt und nur solange eine Spende fehlt. Die niedrigste verpasste Stufe zuerst, zum STIFT_FAKTOR-fachen Preis.
    {const s=stOffen(); if(s){
      const D=SPENDEN[s], b=stPreis(s), bez=stBezahlt(), st=b/SP_TEIL, n=stAnzahl();
      h+=sKarte('stiftung',T.stiftung,kHin('gelb',n===1?H.stFehlt1:wbT(H.stFehltN,{n}))+kBal(T.eingezahlt,Math.min(100,bez/b*100),'',vonGeld(bez,b))
        +(S.spJahr?`<div class="wbunter">Dieses Jahr ${eur(S.spJahr)} gegeben</div>`:''),
        wbKv(wbT(T.stufe,{s}),eur(b))+`<div class="wbklein">${wbT(T.fuer,{z:esc(D.z)})}</div>
        <div class="wbklein">Dank des Dorfs: ${D.ans} Ansehen und ${s<=4?'das Schild':s===8?'der Ehrenbrief':'die Urkunde'} fürs Büro. ${s===8?'Der Holzbogen auf dem Dorfplatz kommt mit.':'Die Belohnung der Spende gibt es nicht mehr.'}</div>
        <div class="wbklein">Raten ab ${eur(Math.min(st,b-bez))}. Jede senkt die Steuer dieses Jahres.</div>`
        +kKn(pk('stiften','Einzahlen','',{klein:`noch ${eur(b-bez)}`,arm:S.geld<Math.min(st,b-bez)})),{buch:'wahl',
        z:wbKv(T.eingezahlt,vonGeld(bez,b)),k:wbKv(wbT(T.stufe,{s}),eur(b)),
        i:`Die Stiftung holt nach, was du auf dem Weg nach oben nicht gespendet hast, eine Stufe nach der anderen und zum ${STIFT_FAKTOR===2?'doppelten':STIFT_FAKTOR+'-fachen'} Preis. Du zahlst in Raten wie bei den Spenden, mit demselben Steuervorteil (höchstens ${pz(SP_DECKEL)} des Gewinns).<br><br>Beim vollen Betrag gibt es das Ansehen und die Ehrung der Spende, aber nicht mehr ihre Belohnung. Nur der Holzbogen der letzten Stufe kommt mit. Auf die Stimmung im Verband zählt dieses Ansehen nicht. Sind alle ${SPENDEN.length-1} Stufen erledigt, hast du den Schlüssel „Dorf“ für die Weltweinschau.`});
    }}
    // Seit 17.3.1 (Maik 30.11.2026, Fenster-Plan "Der Ort Betrieb entfällt"): Weinfest und Hoffest stehen im Rathaus, von Juni bis August oben, sonst unten, wie bis 16.9 im Betrieb.
    {const F=hoffestHtml(); h=(F.jetzt?F.h:'')+h+(F.jetzt?'':F.h||'')+(F.zu||'')}
    if(einZu('anmelden')&&!S.amt&&S.rang<1&&!stOffen()) h+=einKarte('rathaus','Noch kein Wein','Im Rathaus meldest du deinen Wein an, sobald er im Fass liegt. Erst dann darf er in die Flasche.');
  }
  // Großhandel (seit 7.4 auf dem Fenster-Baustein): "Markt diesen Monat" mit Marktlage und Budget, darunter "Deine Weine". Budget und Exporthandel stehen im i.
  // Seit 16.6.4 (Bauplan 16.6, Entscheidung 6, Timos Bild 07): auf dem Holzbrett. "Markt diesen Monat" ist eine Karte (Marktlage als Hinweis, Budget übrig als Balken
  // von marktFrei()), darunter der Kopf "Deine Weine" und je Sorte eine Weinkarte aus dem Baustein von 16.5 (weinKarten mit o.pre 'wg', o.kopf, o.zeile), nur Flaschenwein
  // ohne Regal wie bisher, fest nach Dringlichkeit. Je Wein eine Zeile mit dem Preis des besten Absatzwegs, "noch N zum vollen Preis" oder "Markt satt", Haltbarkeit,
  // ein Tipp öffnet buchDetail, darunter der Knopf Verkaufen (verkaufen, unverändert). Verkauft die Handels-Managerin, steht im Kopf ihr Satz zur Grenze und nach dem
  // letzten Weiterblättern die Wartezeile (Entscheidung 6.2, beide aus VERKAUF_TEXT).
  if(SUB==='handel'){
    const T=WB_TEXT.stadt, H=T.hin, G=T.gh, fl=S.lots.filter(l=>l.status==='flasche'&&!l.regal).sort(BSORT_F.dringend), exSt=exportStufen(), pzx=f=>`+${Math.round((f-1)*100)} %`, D=dauerInfo('handel');
    const mi=`Der Großhandel zahlt jeden Monat nur bis zu seinem Budget den vollen Preis. Was über das Budget geht, drückt den Preis, und was du an Weinhandlungen verkaufst, zählt nicht mit. Jeder Rang hebt das Budget um ${eur(MARKT_RANG)}, jeder bepflanzte Hektar über ${HA_FREI} um ${eur(MARKT_HA)}.
      ${exSt?`<div style="margin-top:6px">🌍 Der Exporthandel nimmt dir mit jedem Rang mehr ab, gerade hebt er das Budget um ${eur(MARKT_EXPORT*exSt)}${exSt<EXPORT_STUFEN?`, ab dem Rang ${RAENGE[S.rang+1].name} um ${eur(MARKT_EXPORT*(exSt+1))}`:''}. Er zahlt mehr als das Inland:</div>
      ${EXPORT_ZEILEN.map(([k,t])=>`<div class="kv"><span>${t}</span><span>${pzx(EXPORT_F[k])}</span></div>`).join('')}`
      :`<div style="margin-top:6px">🌍 Den Exporthandel gibt es ${freiText('export')}. Er zahlt mehr als das Inland und nimmt dir mit jedem Rang mehr ab.</div>`}`;
    const lage=S.markt>1.04?['gruen',G.gut]:S.markt<.96?['gelb',G.schwach]:['grau',G.normal], mr=marktRest(), mf=marktFrei();
    const mz=wbKv(G.lage,S.markt>1.04?'gut 📈':S.markt<.96?'schwach 📉':'normal')+(S.lage?wbKv(S.lage.typ==='mode'?SORTEN[S.lage.sorte].name+' gefragt':'Weinskandal',proz(S.lage.f)):'')+wbKv(G.budget,`${eur(mr)} von ${eur(mf)}`);
    // Seit 17.9.7.5 baut die Markt-Karte unten mit den Hinweisen zu deinen Weinen (ghInfo), danach die Weinkarten (weinH).
    let ghInfo='', weinH='';
    // Ist noch nichts verkaufsreif, steht oben, wann der erste Wein so weit ist (seit 5.0).
    const erst=fl.length&&!fl.some(l=>preis(l))?fl.map(l=>({l,n:lager(l).min-l.flMonate})).sort((a,b)=>a.n-b.n)[0]:null;
    // Wartezeile: nach dem letzten Weiterblättern, aus dem Bericht der Handels-Managerin (VERKAUF_TEXT.wartet, gerechnet in dauerAuftrag).
    const M=(S.manager||{}).handel, wq=verkaufText('wartet','§').split('§'), wm=M&&M.zm===S.jahr*12+S.monat-1&&M.zuletzt?new RegExp('([\\d.]+)'+wq[1].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).exec(M.zuletzt):null;
    const gi=`Antippen zeigt alle Angaben, Verkaufen verkauft. Der Preis je Flasche gilt für den besten Absatzweg, Zoll ist abgezogen. Darunter steht, wie viele Flaschen der Großhandel diesen Monat noch zum vollen Preis nimmt. „Markt satt 📉“ heißt: Das Budget ist weg, jede weitere Flasche drückt den Preis. Was zuerst verdirbt, steht oben.${ladenFrei()?' Weine im Regal deiner Weinhandlung fehlen hier.':''} Wein aus dem Fass meldest du im Rathaus an und füllst ihn danach in der Kellerei ab. Tafelwein ist zwei Monate danach verkaufsreif.${D.text}`;
    if(!einZu('weine')){
      const reif=fl.filter(l=>wege(l).length);
      const kopfH=[D.hin&&wbInfo(D.hin,''),aufgabeAktiv('handel')&&wbInfo(verkaufText('grenze'),''),aufgabeAktiv('handel')&&wm&&wbInfo(verkaufText('wartet',wm[1]),'','rot'),
        erst&&`<div class="hilfe">⏳ Noch nichts verkaufsreif. Als Erstes reif: ${esc(lotName(erst.l))} im ${inMonaten(erst.n)}.</div>`,D.stand&&`<div class="fstand">${D.stand}</div>`].filter(Boolean).join('');
      // Seit 17.9.7.5 (Maik 03.12.2026, "Das Fenster ist total leer, was soll das?"): keine eigene Karte "Deine Weine" mehr (bis dahin gh_weine, i wg_alle).
      // Zahl der Weine und die Hinweise stehen aufgeklappt in "Markt diesen Monat", darunter direkt die Weinkarten. Eine Sorte mit nur einem Wein trägt
      // "Zum Verkauf" schon zugeklappt (ghKopf), aufgeklappt steht der Wein ohne zweiten Knopf (ghZeile mit einzeln).
      ghInfo=`<div class="wbunter">${fl.length?wbT(G.band,{n:fl.length,r:num(reif.reduce((a,l)=>a+l.liter,0))}):G.leer}</div>`+kopfH;
      const ein1=new Set(wkGruppen(fl).filter(([,L])=>L.length===1).map(([id])=>id));
      weinH=weinKarten(fl,{pre:'wg',kopf:ghKopf,zeile:l=>ghZeile(l,ein1.has(l.sorte))});
      for(const [id,L] of wkGruppen(fl)){const R=L.filter(l=>wege(l).length);
        ST_PANEL['wg_'+id]={titel:SORTEN[id].name,z:wbKv(G.weine,L.length)+wbKv(G.reifL,num(R.reduce((a,l)=>a+l.liter,0)))+(R.length?wbKv(G.best,eur2(Math.max(...R.map(l=>wege(l)[0].p)))):''),k:'',t:gi,buch:'handel',sym:'⚖️'}}
    }
    h+=sKarte('markt',G.markt,kHin(...lage)+(S.lage?`<div class="wbunter">${S.lage.typ==='mode'?SORTEN[S.lage.sorte].name+' gefragt':'Weinskandal'}, ${proz(S.lage.f)}</div>`:'')
      +kBal(G.budget,mf?Math.min(100,mr/mf*100):0,mr<=0?'rot':'',`${eur(mr)} von ${eur(mf)}`),mz+(ghInfo?'<div class="wbtrenn">❦</div>'+ghInfo:''),{z:mz,i:mi})+weinH;
    if(einZu('markt')&&einZu('weine_gh')) h+=einKarte('gross','Noch kein Wein','Hier verkaufst du deinen Wein, sobald er in der Flasche und verkaufsreif ist.');
  }
  // Weinhandel (seit 7.4 auf dem Fenster-Baustein), Reihenfolge nach der Regel "was diesen Monat ansteht, Handgriffe, Zustand, Gesperrtes":
  // die Weinhandlungen der anderen Gebiete mit ihrem Wunsch des Monats, dann "Ins Regal stellen" und "Dein Regal" der eigenen Weinhandlung (ab R_LADEN).
  // Vorher ist "Eigene Weinhandlung" wie seit 10.6 ausgeblendet. Die beiden kleinen Bilder sind raus, sie kommen in den Fenstern von unten.
  // Seit 16.6.5 (Bauplan 16.6, Entscheidung 7): auf dem Holzbrett, drei Karten im Kartenbaustein (laeden, regalRein, regal), Befehle ladenAngebot, regal, buchDetail wie bisher.
  // Der Hinweis der Weinhandlungen ist Gelb unter derselben Bedingung wie der Punkt an Zunge und Schild (ladenPunkt ohne das Regal).
  if(SUB==='laeden'){
    const T=WB_TEXT.stadt, W=T.wh, n=S.lots.filter(ladenOk).length, D=dauerInfo('laeden'), HM=`${mgrG('handel').Dein} ${MGR_BEREICHE.handel.name}`, mr=aufgabeAktiv('regal'), mehr=Math.round((LADEN_EIGEN_F-1)*100);
    // Ohne passenden Wein sagt ein Hinweis, was fehlt und ab wann es geht (seit 5.0). Wie man zu Kabinett kommt, steht im i.
    const bald=n?null:S.lots.filter(l=>l.status==='flasche'&&!l.regal&&!preis(l)&&(l.sekt||STUFEN[l.stufe].rang>=3)).map(l=>({l,n:lager(l).min-l.flMonate})).sort((a,b)=>a.n-b.n)[0];
    const LA=Object.entries(S.laeden), offen=LA.filter(([r,d])=>d.rest>0&&S.lots.some(l=>ladenPasst(l,r))).length;
    const hw=!n?['grau',W.keinWein]:offen?[aufgabeAktiv('laeden')?'gruen':'gelb',offen===1?W.nimmt1:wbT(W.nimmtN,{n:offen})]:['grau',W.nichts];
    h+=sKarte('laeden',T.laeden,kHin(...hw)+(D.hin?wbInfo(D.hin,''):''),
      (!n?`<div class="hilfe">🍷 <b>Noch kein passender Wein.</b> ${bald?`Als Erstes reif: ${esc(lotName(bald.l))} im ${inMonaten(bald.n)}.`:'Weinhandlungen nehmen nur Prädikatswein ab Kabinett oder Sekt.'} Bis dahin verkaufst du im Großhandel.</div>`:'')
      +(D.stand?`<div class="fstand">${D.stand}</div>`:'')
      +kZeilen(LA.map(([r,d])=>{const k=S.lots.filter(l=>ladenPasst(l,r)).length;
        return fz(`Weinhandlung ${WO[r]}`,`Sucht diesen Monat nur ${wunschName(d.wunsch)}`,
          d.rest<=0?'Nimmt diesen Monat nichts mehr.':`Nimmt noch ${num(d.rest)} Flaschen, ${k?`${k} ${k===1?'Wein passt':'Weine passen'}`:'du hast keinen passenden Wein'}.`,
          `<button class="klein" data-a="ladenAngebot" data-id="${r}"${d.rest>0&&k?'':' disabled'}>Anbieten</button>`)}),'Gerade gibt es hier nichts zu tun.'),{
      z:wbKv(W.passend,n)+wbKv(W.offen,`${offen} von ${LA.length}`),
      i:`Weinhandlungen in den anderen Anbaugebieten zahlen mehr als der Großhandel. Sie nehmen aber nur Prädikatswein und Sekt, jede nur das, was sie gerade sucht, und jeden Monat nur eine kleine Menge. Für Kabinett brauchen deine Trauben ab ${R().min.kab}° Öchsle, anmelden darfst du frühestens im Januar nach der Lese, danach reift er je nach Sorte noch einige Monate in der Flasche (mehr im Weinlexikon im Büro).${D.text}`});
    const regalI=`Was im Regal steht, verkauft sich jeden Monat von selbst, das Teuerste zuerst, bis ${eur(ladenEigen())} Listenwert. Dafür bekommst du ${mehr} % mehr als den Listenpreis. Regalweine fehlen im Großhandel.`;
    if(ladenFrei()){
      const rg=regalWeine(), kann=S.lots.filter(l=>l.status==='flasche'&&!l.regal&&preis(l)>0).sort((a,b)=>preis(b)-preis(a)), imR=rg.reduce((a,l)=>a+l.liter,0);
      h+=sKarte('regalRein',T.regalRein,kHin(...(kann.length?[mr?'gruen':'gelb',kann.length===1?W.passt1:wbT(W.passtN,{n:kann.length})]:['grau',W.keinReif]))+(mr?wbInfo(`${MGR_BEREICHE.handel.sym} ${HM} füllt das Regal beim Weiterblättern.`,'mgr'):''),
        kZeilen(kann.map(l=>`<button class="bzeile" data-a="regal" data-id="${l.id}"><div class="bz1"><b>${dot(l.sorte)}${esc(lotName(l))}</b><span>${eur2(preis(l)*LADEN_EIGEN_F)}</span></div><div class="bz2">${num(l.liter)} Flaschen · im Großhandel ${eur2(wege(l)[0].p)}</div></button>`),
          'Gerade hast du keinen verkaufsreifen Flaschenwein fürs Regal.'),{
        z:wbKv(W.kann,kann.length),
        i:`Antippen stellt einen Wein ins Regal, rechts steht sein Preis dort. ${regalI}${mr?` ${HM} füllt das Regal von selbst, mit Wein für rund ${MGR_REGAL} Monate.`:''}`});
      h+=sKarte('regal',T.regal,kHin(...(rg.length?['gruen',wbT(W.imRegal,{n:num(imR)})]:['grau',W.leer])),
        rg.length?`<div class="fzl">${rg.map(l=>`<button class="bzeile" data-a="buchDetail" data-id="${l.id}"><div class="bz1"><b>${dot(l.sorte)}${esc(lotName(l))}</b><span>${preis(l)?eur2(preis(l)*LADEN_EIGEN_F):'nicht verkaufsreif'}</span></div><div class="bz2">${num(l.liter)} Flaschen</div></button>`).join('')}</div>`
          :`<div class="fleer">Das Regal ist leer.</div>`,{
        z:wbKv(W.flaschen,num(imR))+wbKv(W.bis,eur(ladenEigen())),
        i:`${regalI} Antippen zeigt alle Angaben, dort nimmst du einen Wein auch wieder aus dem Regal.`});
    }
    if(einZu('laeden')&&!ladenFrei()) h+=einKarte('handel','Noch kein passender Wein','Ab Kabinett oder Sekt kaufen hier Weinhandlungen aus den anderen Gebieten. Bis dahin verkaufst du im Großhandel.');
  }
  // Bank (seit 7.4 auf dem Fenster-Baustein): "Dein Konto" mit dem, was zuletzt abgebucht wurde, darunter der Kredit.
  // Seit 7.9.2 steht dort der Spielraum bis zur Mahnung: Kreditrahmen minus Schulden, der Kredit für die Erbschaftssteuer zählt nicht mit.
  // Seit 16.6.5 (Bauplan 16.6, Entscheidung 8): auf dem Holzbrett, Karten "Dein Konto" (Hinweis Rot bei Minus oder Mahnung wie die roten Zeilen) und "Kredit" mit dem
  // Spielraum bis zur Mahnung als Balken, Knöpfe kredit und tilgen wie bisher. Die zweistufige Auswahl der Laufzeit baut 16.8.
  if(SUB==='bank'){
    const T=WB_TEXT.stadt, B=T.bank, k=S.kredit, K=kosten(), ab=S.bericht&&S.bericht.k, kv=(a,x)=>x?`<div class="kv"><span>${a}</span><span>${eur(x)}</span></div>`:'';
    const kvF=(a,x,c)=>`<div class="kv"><span>${a}</span><span class="${c||''}">${x}</span></div>`;
    const luft=rahmen()-(schulden()-erbRest()), stund=S.stundBis!=null&&monatNr()<S.stundBis;
    const hw=S.mahnung?['rot',wbT(B.mahnung,{n:S.mahnung})]:S.geld<0?['rot',B.minus]:['gruen',B.plus];
    const bal=kBal(B.spielraum,rahmen()?Math.max(0,Math.min(100,luft/rahmen()*100)):0,luft<0?'rot':'',luft<0?wbT(B.ueber,{x:eur(-luft)}):wbT(B.frei,{x:eur(luft),r:eur(rahmen())}));
    h+=sKarte('konto',T.konto,kHin(...hw)+`<div class="wkzu"><div><b class="zahl${S.geld<0?' rot':''}">${eur(S.geld)}</b> ${B.stand}</div></div>`,
      `<div class="kv"><span>Kontostand</span><span class="${S.geld<0?'rot':''}">${eur(S.geld)}</span></div>
      <div class="kv"><span>Kreditrahmen</span><span>${eur(rahmen())}</span></div>
      <div class="kv"><span>Schulden gesamt</span><span class="${schulden()>rahmen()?'rot':''}">${eur(schulden())}</span></div>
      ${luft<0?`<div class="kv"><span>Über dem Rahmen</span><span class="rot">${eur(-luft)}</span></div>`:`<div class="kv"><span>Bis zur Mahnung</span><span>${eur(luft)}</span></div>`}
      ${S.mahnung?`<div class="rot" style="font-size:14px;margin-top:4px">⚠️ ${S.mahnung}. Mahnung in Folge. Beim dritten Mal kommt der Gerichtsvollzieher.</div>`:''}
      ${stund?`<div style="font-size:14px;margin-top:4px">🕊️ Die Bank stundet noch ${S.stundBis-monatNr()} ${S.stundBis-monatNr()===1?'Monat':'Monate'}, so lange mahnt sie nicht.</div>`:''}
      ${ab?`<h4 class="gk">Zum letzten Monatswechsel abgebucht</h4>
      ${kv('Betriebskosten',ab.basis)}${kv('Löhne',ab.loehne)}${kv('Kreditrate',ab.rate)}${kv('Überziehungszinsen',ab.ueberz)}${kv('Steuer auf den Jahresgewinn',ab.steuer)}
      <div class="kv"><span><b>Zusammen</b></span><span>${eur(ab.basis+ab.loehne+ab.rate+ab.ueberz+ab.steuer)}</span></div>`:''}`
      // Seit 17.3.6.1 (Maik 01.12.2026, Entscheidung 6): aus "Dein Stand" die Kasse des Jahres und was jeden Monat fällig ist (bis dahin die eine Zeile "Kosten im Monat").
      // Die Restschuld steht nur in der Karte Kredit darunter (eine Funktion an einer Stelle).
      +`<h4 class="gk">${B.jahr}</h4>${kvF('📈 '+B.ein,eur(S.jahrEin),'gruen')}${kvF('📉 '+B.aus,eur(S.jahrAus),'rot')}${kvF('⚖️ '+B.erg,eur(S.jahrEin-S.jahrAus),S.jahrEin>=S.jahrAus?'gruen':'rot')}
      <h4 class="gk">${B.faellig}</h4>${kvF(B.loehne,eur(K.loehne))}${kvF(B.fest,eur(K.basis))}${k?kvF(B.zins,eur(K.zins))+kvF(B.tilg,eur(K.tilgung)):''}${kvF('<b>'+B.zus+'</b>',eur(K.basis+K.loehne+K.zins+K.tilgung))}`,{
      z:wbKv('Kontostand',eur(S.geld),S.geld<0?'rot':'')+wbKv('Schulden gesamt',eur(schulden()))+wbKv(luft<0?'Über dem Rahmen':'Bis zur Mahnung',eur(Math.abs(luft)),luft<0?'rot':''),
      k:wbKv(B.faellig,eur(K.basis+K.loehne+K.zins+K.tilgung))+(ab?wbKv('Zuletzt abgebucht',eur(ab.basis+ab.loehne+ab.rate+ab.ueberz+ab.steuer)):''),
      i:'Hier siehst du Kontostand, Kreditrahmen und was zuletzt abgebucht wurde. Der Kreditrahmen wächst mit deinem Rang. Minus auf dem Konto und Kredit zählen zusammen als Schulden. Der Spielraum zeigt, wie viel bis zum Kreditrahmen noch frei ist. Liegst du beim Monatswechsel darüber, mahnt die Bank, das kostet 6 Ansehen. Beim dritten Mal in Folge kommt der Gerichtsvollzieher. Darunter stehen Einnahmen und Ausgaben dieses Jahres und was jeden Monat von selbst abgebucht wird.'});
    const krI='Einen Kredit gibt es ab 5.000 €, Laufzeit 12 bis 48 Monate, 6 % Zinsen im Jahr auf die Restschuld. Die Rate wird jeden Monat von selbst abgebucht. Vorzeitig ablösen geht jederzeit, ohne Gebühr.';
    h+=k?sKarte('kredit',B.deinKredit,kHin('gelb',wbT(B.rest,{x:eur(k.rest)}))+bal,
      `<div class="kv"><span>Restschuld</span><span>${eur(k.rest)}</span></div>
      <div class="kv"><span>Rate diesen Monat</span><span>${eur(K.tilgung+K.zins)}</span></div>
      <div class="kv"><span>Restlaufzeit</span><span>${Math.ceil(k.rest/k.tilgung)} Monate</span></div>`
      +(S.geld<k.rest?`<div class="wbklein">Zum Ablösen reicht dein Geld gerade nicht.</div>`:'')+kKn(pk('tilgen','Ablösen',eur(k.rest),{arm:S.geld<k.rest})),{
      z:wbKv('Restschuld',eur(k.rest))+wbKv('Restlaufzeit',`${Math.ceil(k.rest/k.tilgung)} Monate`),k:wbKv('Rate diesen Monat',eur(K.tilgung+K.zins)),i:krI})
     :sKarte('kredit',T.kredit,kHin('grau',wbT(B.moeglich,{x:eur(rahmen())}))+bal,
      `<div class="kv"><span>Möglich</span><span>5.000 € bis ${eur(rahmen())}</span></div>
      <div class="kv"><span>Zinsen im Jahr</span><span>6 %</span></div>
      <div class="kv"><span>Laufzeit</span><span>12 bis 48 Monate</span></div>`+kKn(pk('kredit','Aufnehmen','')),{
      z:wbKv('Kreditrahmen',eur(rahmen())),k:wbKv('Zinsen im Jahr','6 %'),i:krI});
  }
  // Arbeitsamt (seit 7.4 auf dem Fenster-Baustein): Erntehelfer, Kellerleute, darunter die Köpfe. Die Erklärtexte stehen im i,
  // sichtbar bleiben Zustand, rote Warnungen und der Hinweis, wenn der Weingut-Manager das Einstellen übernimmt.
  // Seit 16.6.6 (Bauplan 16.6, Entscheidung 9, 16.4 "Deine Leute"): auf dem Holzbrett. Karten "Draußen" (helfer) und "Drinnen" (lagerarb) mit dem Bild der Leiter
  // (LEUTE_BILD), Titel der Stufenname (leuteStName), Hinweis Rot "Es fehlt einer" wie bisher die rote Warnung, Balken Ernteleistung von Bedarf beziehungsweise
  // Angestellt von Gebraucht, Knöpfe Einstellen und Entlassen (helfer, unverändert) immer sichtbar darunter. Die Löhne stehen aufgeklappt als eigene Zeile unter
  // dem Etikett (bis 16.6.5 brach "Ihre Löhne" um). Karte "Köpfe" (mgr_amt) mit den Zeilen aus "Deine Leute" (leuteKopf, ein Tipp öffnet das Fenster des Kopfs)
  // und aufgeklappt der nächsten Stufe. Eingestellt und entlassen wird nur hier.
  if(SUB==='arbeit'){
    const T=WB_TEXT.stadt, A=T.amt, L=WB_TEXT.leute, bed=rebenGesamt(), lei=leistung(), fe=leuteFehlen(), ms=maschErnte().length, WM=MGR_BEREICHE.weingut.name;
    const ohneGeld=k=>fe[k]?`<div class="rot" style="font-size:14px;margin:4px 0">${fe[k]===1?(k==='helfer'?'Es fehlt eine':'Es fehlt einer'):'Es fehlen '+fe[k]}, vorher geht es nicht in den nächsten Monat. Einstellen geht jetzt auch ohne Geld, dein Konto rutscht dann ins Minus.</div>`:'';
    const lohnTeil=k=>{const a=S.loehne[k];
      return `<div class="kv"><span>Angestellt</span><span>${S[k]}</span></div>
      ${a.length?`<div class="wbreihe"><div class="wbkv"><b>${A.loehne}</b></div><div class="wbunter">${lohnListe(k)}</div></div><div class="kv"><span>Lohnkosten im Monat</span><span>${eur(lohnSumme(k))}</span></div>`:''}
      <div class="kv"><span>Angebot diesen Monat</span>${lohnAngebot(k)}</div>`};
    const lohnKnoepfe=k=>{const a=S.loehne[k];
      return [pk('helfer','Einstellen',eur(VERMITTLUNG),{id:k,n:1,arm:S.geld<VERMITTLUNG&&!leuteFehlen()[k],klein:`+${eur(S.angebot[k])} Lohn`}),pk('helfer','Entlassen','',{id:k,n:-1,sec:1,aus:S[k]<1,klein:a.length?`−${eur(a[a.length-1])} Lohn`:''})]};
    const amtI=`Der Lohn beim Arbeitsamt schwankt jeden Monat zwischen ${eur(lohnF(LOHN_MIN))} und ${eur(lohnF(LOHN_MAX))}. Wer eingestellt ist, behält seinen Lohn. Die Vermittlung kostet einmalig ${eur(VERMITTLUNG)}. Entlassen wird immer, wer am meisten verdient. Deine Leute brauchst du das ganze Jahr: Fehlt jemand, geht es nicht in den nächsten Monat.`;
    const lb=k=>LEUTE_BILD[k].replace(/\.\w+$/,''), la=k=>(LEUTE_BILD[k].match(/\.(\w+)$/)||[])[1]||'jpg', nm=leuteTitel;   // seit 16.9.6 (Entscheidung 14): draußen weiblich
    // Seit 17.3.4.3 (Bauplan 17.3.4, Annahme 4): Titel, Bild und Stufe wie im Ort Leute (leuteTitel, LEUTE_BILD), darunter "einstellen, für …" statt Draußen und Drinnen.
    const fehlt=k=>fe[k]===1?L.fehlt1:wbT(L.fehltN,{n:fe[k]});
    const kz_=k=>`<div class="wkzu"><div><b class="zahl">${S[k]}</b> ${A.angestellt}${S[k]?`<div class="wbunter">${wbT(L.lohn,{lohn:eur(lohnSumme(k))})}</div>`:''}</div></div>`;
    // Draußen
    const hwH=fe.helfer?['rot',fehlt('helfer')]:lei<bed?['rot',L.hin.leistung]:['gruen',A.reicht];
    h+=sKarte('helfer',nm('helfer'),kHin(...hwH)+kz_('helfer')+kBal(A.leistung,bed?Math.min(100,lei/bed*100):100,lei<bed?'rot':'',`${rbn(lei)} von ${rbn(bed)} Reben`),
      kInfo([aufgabeAktiv('helfer')&&`${MGR_BEREICHE.weingut.sym} Dein ${WM} stellt fehlende Erntehelferinnen beim Weiterblättern ein.`,csChef('leute')])
      +lohnTeil('helfer')
      +(ms?`<div class="kv"><span>Erntemaschinen</span><span>${ms}, ${maschEinsatz().length} im Einsatz, ${maschEinsatz().length===1?'deckt':'decken'} ${haWort(maschHelfer())} ab</span></div>`:'')
      +(fahrerFehlen()?`<div class="kv"><span>Fahrerinnen fehlen</span><span class="rot">${fahrerFehlen()}</span></div>`:'')
      +(ALLEIN_HA?`<div class="kv"><span>Deine Familie schafft</span><span>${rbn(alleinReben())} Reben</span></div>`:'')
      +`<div class="kv"><span>Gebraucht für ${rbn(bed)} Reben</span><span class="${fe.helfer?'rot':''}">${helferBedarf()}</span></div>
      <div class="kv"><span>Deine Leute reichen für</span><span>${rbn(helferReben())} Reben</span></div>
      ${ohneGeld('helfer')}
      <div class="kv"><span>Ernteleistung</span><span class="${lei<bed?'rot':''}">${rbn(lei)} von ${rbn(bed)} Reben</span></div>`,{
      klein:A.einH,unter:kKn(lohnKnoepfe('helfer')),kl:'leutek',sym:`<img src="bilder/${LEUTE_BILD.helfer}" alt="">`,bild:lb('helfer'),bildArt:la('helfer'),
      z:wbKv('Angestellt',S.helfer)+wbKv('Gebraucht',helferBedarf(),fe.helfer?'rot':'')+wbKv(A.leistung,`${rbn(lei)} von ${rbn(bed)} Reben`,lei<bed?'rot':''),
      k:wbKv('Lohnkosten im Monat',eur(lohnSumme('helfer')))+wbKv('Vermittlung',eur(VERMITTLUNG)),
      i:`${helferRegel()}. Eine Erntemaschine im Einsatz deckt ${MASCH_HELFER} Hektar ab, ein Vollernter ${VOLL_HELFER}. Das gilt nur mit Fahrerinnen: Die Erntemaschine braucht ${MASCH.klein.fahrer}, der Vollernter ${MASCH.gross.fahrer}, gefahren wird von deinen Erntehelferinnen. Düngerstreuer und Laubschneider brauchen je ${MASCH.duenger.fahrer}, sie bekommen ihre Fahrerinnen erst nach den Erntemaschinen. Weinberge, in die mit ihrer Erziehungsform gerade keine Maschine darf, liest man von Hand, dafür rechnet man je ${rbn(HAND_REBEN)} Reben eine Erntehelferin${ALLEIN_HA?`, die ersten ${rbn(alleinReben())} liest deine Familie`:''}. Pflanzen kannst du nur so viel, wie deine Leute schaffen. Bei der Lese leistet eine abgenutzte Maschine weniger. ${amtI}${aufgabeAktiv('helfer')?` Dein ${WM} stellt zum Angebot des Monats ein, entlassen musst du selbst. Nur die Erntehelferinnen für die Handlese schickt er nach der Lese wieder heim.`:''}`});
    // Drinnen
    const lbd=lagerBedarf();
    h+=sKarte('lagerarb',nm('lagerarb'),kHin(...(fe.lagerarb?['rot',fehlt('lagerarb')]:['gruen',A.genug]))+kz_('lagerarb')+kBal(A.gebraucht,lbd?Math.min(100,S.lagerarb/lbd*100):100,fe.lagerarb?'rot':'',`${S.lagerarb} von ${lbd}`),
      kInfo([aufgabeAktiv('lager')&&`${MGR_BEREICHE.weingut.sym} Dein ${WM} stellt fehlende Kellerleute beim Weiterblättern ein.`,csChef('leute')])
      +lohnTeil('lagerarb')
      +`<div class="kv"><span>Gebraucht</span><span class="${fe.lagerarb?'rot':''}">${lbd}</span></div>
      <div class="kv"><span>Fassraum</span><span>${num(S.fassraum)} l, betreut bis ${num(fassKap())} l</span></div>
      <div class="kv"><span>Leere Flaschen</span><span>${num(S.flaschen)}, betreut bis ${num(flKap())}</span></div>
      ${ohneGeld('lagerarb')}`,{
      klein:A.einL,unter:kKn(lohnKnoepfe('lagerarb')),kl:'leutek',sym:`<img src="bilder/${LEUTE_BILD.lagerarb}" alt="">`,bild:lb('lagerarb'),bildArt:la('lagerarb'),
      z:wbKv('Angestellt',S.lagerarb)+wbKv('Gebraucht',lbd,fe.lagerarb?'rot':'')+wbKv('Fassraum betreut bis',`${num(fassKap())} l`),
      k:wbKv('Lohnkosten im Monat',eur(lohnSumme('lagerarb')))+wbKv('Vermittlung',eur(VERMITTLUNG)),
      i:`${lagerRegel()}, mit der Abfüllanlage im Einsatz ${num(ABF_FLASCHEN)} Flaschen. Einer deiner Kellerleute bedient sie. Mehr Fassraum oder Flaschen kaufen kannst du erst mit mehr Leuten. ${amtI}${aufgabeAktiv('lager')?` Dein ${WM} stellt zum Angebot des Monats ein, entlassen musst du selbst.`:''}`});
    // Seit 12.6.4 (Entscheidung 4): Solange die Familie alles schafft, steht hier nur eine Karte.
    // Seit 17.3.4.3: Titel "Die Familie packt an", weil "Noch packt die Familie an" bei 375 nicht einzeilig passt.
    if(einZu('helfer')&&einZu('lagerarb')) h+=einKarte('amt','Die Familie packt an',`Noch packst du mit deiner Familie allein an. Ab ${ALLEIN_HA} Hektar brauchst du Erntehelferinnen, dann geht hier die Tür auf.`);
    // seit 17.3.1 ohne Köpfe-Karte (mgrAmt), die Köpfe stehen im Ort Leute
  }
  return h;
}
// Seit 16.7.6 (Bauplan 16.7, Entscheidung 9) sind ARCHIV und archivKacheln() gelöscht, das Weinarchiv gibt es nicht mehr.
function kompLotZeile(l){const id=kompLotId(l); return id?`<div class="kv"><span>Zählt für</span><span>${esc(KOMP[id].titel)} ${kompSiegel(kompSt(id),'klein')}</span></div>`:''}
// Deine Weine (seit 7.4 auf dem Fenster-Baustein, bis 16.5.4 ein Teil im Weinarchiv): Zahl und geschätzter Wert, darunter je Wein eine kurze Zeile, fest nach Dringlichkeit.
// Seit 16.5.5 (Bauplan 16.5, Entscheidungen 4 bis 6, Timos Bild 07) oben im Lager: je Sorte eine Karte im Kartenbaustein, immer nur eine offen (karte schließt die
// anderen), Titel die Sorte, klein die Rolle, Bild die Flasche der Rolle aus Bild 07. Zu: Flaschen gesamt, Liter im Fass und das beste Qualitätssiegel, Rot, wenn ein Wein
// bald verdirbt (dieselbe Grenze wie die rote Zeile, haltText r<=2). Auf: je Wein eine Zeile (Stufe, Jahrgang, Preis, Siegel, Menge, Qualität, Haltbarkeit, die kleinen
// Siegel des Kompendiums), Eiswein und Sekt als eigene Zeilen, Wein im Fass als Zeile "Im Fass". Ein Tipp auf die Zeile öffnet wie bisher buchDetail.
// Reihenfolge wie bisher nach BSORT_F.dringend: die Karte mit dem Wein, der zuerst verdirbt, steht oben, in der Karte ebenso.
// Baustein für Lager und Großhandel (Entscheidung 5): weinKarten(ls,o) mit o.pre (Kennung, 'wl' im Lager), o.kn (Knöpfe je Wein, 16.6 Verkaufen) und o.akt (Befehl der Zeile).
// Gleiche Jahrgänge und Stufen bleiben eigene Zeilen, weil buchDetail, Verkauf und Spielführer je Wein arbeiten (Design entschieden).
const WK_BILD={menge:'weinkarte-menge',sekt:'weinkarte-sekt',spitze:'weinkarte-spitze'};
const wkBild=(id,ls)=>WK_BILD[(SORTEN[id]||{}).rolle]||(ls.some(l=>l.sekt)?WK_BILD.sekt:SORTEN[id].farbe==='rot'?WK_BILD.spitze:WK_BILD.menge);
const wkSg=st=>st&&STUFEN[st]&&(st==='eis'||STUFEN[st].rang>=STUFEN.kab.rang)?st:null; // seit 17.4.3 ab Kabinett, gleich wie vorher ab Qualitätswein
const wkSiegel=(st,kl)=>wkSg(st)?`<img class="${kl||'wksg'}" src="bilder/siegel-${st}.webp" alt="${STUFEN[st].name}">`:'';
const weinLager=()=>S.lots.filter(l=>l.status!=='trauben'&&l.status!=='schatz').slice().sort(BSORT_F.dringend);   // seit 17.6.5.3 ohne die Schatzkammer
const wkGruppen=ls=>{const G=new Map(); for(const l of ls){if(!G.has(l.sorte)) G.set(l.sorte,[]); G.get(l.sorte).push(l)} return [...G]};
function wkZeile(l,o){
  const T=WB_TEXT.wein, fl=l.status==='flasche', L=l.stufe?lager(l):null, p=preis(l), H=haltText(l), kid=kompLotId(l);
  const was=l.sekt?T.sekt:l.stufe?STUFEN[l.stufe].name:T.wein, klein=`${l.jahrgang}${!fl&&!l.stufe?' · '+T.nichtAn:''}`;
  const pr=p?eur2(p):fl?wbT(T.reif,{n:L.min-l.flMonate,mon:L.min-l.flMonate===1?'Monat':'Monaten'}):T.fass;
  return `<button class="bzeile wkz" data-a="${o.akt||'buchDetail'}" data-id="${l.id}"><div class="bz1"><b>${was} <small class="mut">${klein}</small>${l.pansch?' 🤫':''}${l.regal?' 🏪':''}${l.barr?KELLER17_TEXT.barrZ:''}${l.schatzJ?KELLER17_TEXT.schatzZ:''}${l.med&&l.med.length?' 🏅':''}</b><span>${pr}${fl?wkSiegel(l.stufe):''}</span></div>
      <div class="bz2">${num(l.liter)} ${fl?'Flaschen':'l im Fass'} · Qualität ${l.qp}${l.sekt&&hefeLang(l)?` · ${l.hefe} Monate Hefelager`:''}${jhWein(l)?' · Jahrhundertwein':''}</div>
      ${wkReife(l).bar}<div class="bz3 ${kid?'dws ':''}${wkReife(l).rot?'rot':''}">${kid?`<span>${wkReife(l).t}</span>${kompSiegel(kompSt(kid),'klein')}`:wkReife(l).t}</div></button>${o.kn?o.kn(l):''}`}
// Seit 17.8.2.6 (Bauplan 17.8.2 Annahme 6): Timos Etikett zur höchsten Stufe, die auf der Flasche steht (weinZusatz): Grand Cru, Premier Cru, sonst vom Terroir.
// Der Name der Stufe steht in der leeren Mitte in der Schrift der Knöpfe, ist der Wein zusätzlich vom Terroir, klein darunter. Rebstock und Jungrebe haben keins.
// Nur in der Großansicht eines Weins (buchDetail), in den schmalen Listen bleibt der Text. 17.8.3 nimmt es für die Feier "Erste Grand-Cru-Flasche".
function etikettHtml(l){const p=l.pfl||0, t=(l.bst||0)>=NAME_BODEN_AB, gc=p>=PFLEGE_STUFEN.length-1, art=gc?'grandcru':p>=NAME_PFLEGE_AB?'premier':t?'terroir':'';
  if(!art) return ''; const haupt=art==='terroir'?BODEN_STUFEN[l.bst]:PFLEGE_STUFEN[p], unter=art!=='terroir'&&t?'vom '+BODEN_STUFEN[l.bst]:'';
  return `<div class="wetik" style="background-image:url(bilder/etikett-${art}.webp)" aria-hidden="true"><b>${esc(haupt)}</b>${unter?`<small>${esc(unter)}</small>`:''}</div>`}
function weinKarten(ls,o={}){
  const T=WB_TEXT.wein, pre=o.pre||'wl';
  ls=ls.slice().sort(wkSort);   // seit 17.3.5.4 nach der Ordnung (wkSort), in Kellerbuch und Großhandel gleich
  return wkGruppen(ls).map(([id,L])=>{const so=SORTEN[id], ro=rolleVon(id), F=L.filter(l=>l.status==='flasche'), fa=L.filter(l=>l.status==='fass');
    const fl=F.reduce((a,l)=>a+l.liter,0), li=fa.reduce((a,l)=>a+l.liter,0), bald=L.filter(l=>haltText(l).r<=2).length;
    const best=F.map(l=>wkSg(l.stufe)).filter(Boolean).sort((a,b)=>STUFEN[b].rang-STUFEN[a].rang)[0];
    const nv=L.filter(l=>wkLage(l)==='v').length, nf=L.filter(l=>l.status==='fass'&&!l.stufe).length;
    const kopf=o.kopf?o.kopf(id,L):(bald?kHin('rot',bald===1?T.bald:wbT(T.baldN,{n:bald})):nv?kHin('gelb',wbT(T.nVerk,{n:nv})):nf?kHin('gelb',T.anmFass):'')
      +`<div class="wkzu"><div><b class="zahl">${num(fl)}</b> Flaschen${li?`<div class="wbunter">${wbT(T.fassL,{l:num(li)})}</div>`:''}</div>${best?wkSiegel(best,'wksgz'):''}</div>`;
    return wbKarte(pre+'_'+id,esc(so.name),ro?ro.name:'',kopf,`<div class="fzl wkl">${L.map(l=>o.zeile?o.zeile(l):wkZeile(l,o)).join('')}</div>`,{bild:wkBild(id,L),bildArt:'webp',iId:pre+'_'+id,iName:so.name,kl:'wkarte'})}).join('')}
// Seit 17.3.5.4 (Bauplan 17.3.5, Entscheidung 2, Annahmen 1 und 2, kellerbuch.html): die Ordnung der Weine. l.ord merkt sich je Wein "v" (Verkaufen) oder "r" (Reifen),
// ohne Eintrag gilt Behalten. Kein Preis liest l.ord, seit 17.6.3.4 aber Handels-Managerin und Daueraufträge (mgrDarf in kern.js, dort auch altOrdnung für alte Stände).
// wkLage: Was bald verdirbt (dieselbe Grenze wie die rote Zeile), steht oben, dann Verkaufen, Behalten, Wein im Fass, Reifen, noch nicht verkaufsfertig. "Reifen" rückt zu
// Verkaufen, sobald der Wein nur noch zwölf Monate hält. Bei gleicher Lage wie bisher BSORT_F.dringend.
const WK_RANG={bald:0,v:1,b:2,fass:3,r:4,reift:5};
function wkLage(l){const r=haltText(l).r; if(r<=2) return 'bald'; if(l.status!=='flasche') return 'fass'; if(l.flMonate<lager(l).min) return 'reift'; const o=l.ord||'b'; return o==='r'&&r<=12?'v':o}
const wkSort=(a,b)=>WK_RANG[wkLage(a)]-WK_RANG[wkLage(b)]||BSORT_F.dringend(a,b);
// Lagerbalken der Flaschenreife (Maik 26.11.2026, "je länger der Wein lagert, desto mehr Bonus"): grau bis verkaufsfertig, grün, solange der Wert steigt, rot im letzten Jahr,
// der Strich steht bei heute. Werte aus lager(l) und reifeFaktor(l), wie das Spiel rechnet. Unbegrenzt haltbare Weine haben kein rotes Stück.
function wkReife(l){const T=WB_TEXT.wein, H=haltText(l), fl=l.status==='flasche';
  if(!fl) return {bar:'',rot:H.r<=2,t:wbT(l.stufe?T.fassAn:T.fassNicht,{h:H.t})};
  const L=lager(l), unb=L.max===Infinity, mx=unb?Math.max(L.min*2,l.flMonate+12,24):L.max, pz=n=>Math.max(0,Math.min(100,n/mx*100));
  const a=pz(L.min), b=unb?100:Math.max(a,pz(L.max-12)), x=pz(l.flMonate), r=Math.round(L.rate*100), bo=Math.round((reifeFaktor(l)-1)*100);
  const bar=`<div class="wkreife" aria-hidden="true" style="background:linear-gradient(90deg,var(--f-reife-grau) 0 ${a}%,var(--f-balken) ${a}% ${b}%,var(--f-rot) ${b}% 100%)"><i style="left:${x}%"></i></div>`;
  const n=L.min-l.flMonate, t=H.r<=2?wbT(T.baldT,{n:H.r,mon:H.r===1?'Monat':'Monate'}):n>0?wbT(T.reiftIn,{n,mon:n===1?'Monat':'Monaten',r}):wbT(T.reifeB,{b:bo,r,h:H.t});
  return {bar,rot:H.r<=2,t}}
// Knopf je Wein im Kellerbuch: Ordnung weiterschalten (Behalten, Verkaufen, Reifen) oder beim Wein im Fass "Zur Anmeldung ›" ins Rathaus (bis 17.9.7 "Zum Anmelden ›"). Noch nicht verkaufsfertige Weine ohne Knopf.
function kbKnopf(l){const T=WB_TEXT.wein;
  if(l.status!=='flasche') return l.stufe?'':`<div class="wgkn"><button class="klein sec" data-a="zumAnmelden" data-id="${l.id}">${T.zumAnm}</button></div>`;
  // Seit 17.6.5.3 (Bauplan 17.6.5 Annahme 4): "Einlagern" in die Schatzkammer bei jedem Wein, der nach schatzDarf hinein darf, auch vor der Mindestreife.
  const sz=schatzDarf(l)?`<button class="klein sec" data-a="schatzEin" data-id="${l.id}">${KELLER17_TEXT.schatz.knopf}</button>`:'';
  // Seit 17.9.9.2 (Maik 03.12.2026, Punkt 19, Annahme 1): Die Ordnung erst, wenn die Handels-Managerin da ist, ohne sie bewirkt die Wahl nichts.
  if(wkLage(l)==='reift'||!aufgabeDa('laeden')) return sz?`<div class="wgkn">${sz}</div>`:'';
  const o=l.ord||'b';
  return `<div class="wgkn">${sz}<button class="klein sec ordn${o==='v'?' mv':''}" data-a="ordnung" data-id="${l.id}" aria-label="${T.ordAria}">${o==='v'?T.ordV:o==='r'?T.ordR:T.ordB}</button></div>`}
// Seit 16.6.4: Kopf und Zeile der Weinkarten im Großhandel (weinKarten mit o.kopf und o.zeile). Zu: verkaufsreife Flaschen und bester Preis der Sorte, Rot, wenn ein Wein
// bald verdirbt (dieselbe Grenze wie im Lager). Zeile wie bis 16.6.3 die Liste im Großhandel, ein Tipp öffnet buchDetail, Verkaufen darunter (nicht bei "reif in …").
function ghKopf(id,L){
  const T=WB_TEXT.wein, G=WB_TEXT.stadt.gh, R=L.filter(l=>wege(l).length), fl=R.reduce((a,l)=>a+l.liter,0), bald=L.filter(l=>haltText(l).r<=2).length;
  const best=R.length?Math.max(...R.map(l=>wege(l)[0].p)):0, n=R.length?0:Math.min(...L.map(l=>lager(l).min-l.flMonate));
  // Seit 17.3.5.5 (Entscheidung 3): derselbe Hinweis wie im Kellerbuch, rot vor "zum Verkaufen", Zeilen und Reihenfolge kommen aus weinKarten (wkSort, wkReife).
  const nv=L.filter(l=>wkLage(l)==='v').length;
  return (bald?kHin('rot',bald===1?T.bald:wbT(T.baldN,{n:bald})):nv?kHin('gelb',wbT(T.nVerk,{n:nv})):'')
    +`<div class="wkzu"><div><b class="zahl">${num(fl)}</b> ${G.reif}<div class="wbunter">${R.length?wbT(G.bis,{p:eur2(best)}):wbT(G.erst,{n,mon:n===1?'Monat':'Monaten'})}</div></div>${L.length===1&&R.length?`<button class="klein" data-a="verkaufen" data-id="${L[0].id}">${G.verkaufen}</button>`:''}</div>`}   // seit 17.9.7.5: ein einzelner Wein der Sorte mit "Zum Verkauf" gleich im Kopf
function ghZeile(l,einzeln){   // seit 17.9.7.5: einzeln = einziger Wein der Sorte, dann steht "Zum Verkauf" schon im Kopf der Karte
  const T=WB_TEXT.wein, W=wege(l), L=lager(l), H=haltText(l), was=l.sekt?T.sekt:l.stufe?STUFEN[l.stufe].name:T.wein;
  const z=(r,mehr)=>`<button class="bzeile wkz" data-a="buchDetail" data-id="${l.id}"><div class="bz1"><b>${was} <small class="mut">${l.jahrgang}</small>${l.med&&l.med.length?' 🏅':''}</b><span>${r}</span></div>
      <div class="bz2">${num(l.liter)} Flaschen · Qualität ${l.qp}</div>${mehr||''}${wkReife(l).bar}<div class="bz3 ${H.r<=2?'rot':''}">${wkReife(l).t}</div></button>`;   // seit 17.3.5.5 wie im Kellerbuch
  if(!W.length){const n=L.min-l.flMonate; return z(`reif in ${n} ${n===1?'Monat':'Monaten'}`)}
  // Seit 7.9 (Weg A): wie viele Flaschen der Großhandel diesen Monat noch zum vollen Preis nimmt, gerechnet mit dem Rest des Budgets.
  const w=W[0], fw=federHandel(l), voll=fw?l.liter:Math.min(l.liter,Math.floor(marktRest()/w.p)), satt=!fw&&voll<1;
  const zv=fw?'':`<div class="bz2">${satt?`alle zusammen im Schnitt ${eur2(w.p*marktF(l.liter*w.p))} je Flasche`:voll>=l.liter?'alle zum vollen Preis':`noch ${voll===1?'1 Flasche':num(voll)+' Flaschen'} zum vollen Preis`}</div>`;
  return z(satt?'Markt satt 📉':(w.name==='Inland'?'':w.flag+' ')+eur2(w.p),zv)+(einzeln?'':`<div class="wgkn"><button class="klein" data-a="verkaufen" data-id="${l.id}">${WB_TEXT.stadt.gh.verkaufen}</button></div>`)}
// Kopf über den Karten: Titel, Zahl der Weine und der geschätzte Wert, das i öffnet das Info-Panel mit dem alten i-Text.
// Seit 17.3.5.4 (Entscheidung 2, kellerbuch.html): das Kellerbuch unten in der Kellerei (bis dahin "Deine Weine" im Lager, vLagerWeine), Kennung wl_alle wie bisher.
// Zugeklappt der wichtigste Hinweis mit Zahl und Wert, aufgeklappt die Übersicht, wie man ordnet, die Flaschenreife am Lagerbalken und die Wege zu Großhandel und Rathaus.
function vKellerbuch(){
  const T=WB_TEXT.wein;
  if(einZu('weine')) return '';
  const ls=weinLager(), wert=ls.reduce((a,l)=>a+lotWert(l),0), F=ls.filter(l=>l.status==='flasche'), fa=ls.filter(l=>l.status==='fass');
  const bald=ls.filter(l=>wkLage(l)==='bald').length, nv=ls.filter(l=>wkLage(l)==='v').length;
  const hw=bald?['rot',bald===1?T.bald:wbT(T.baldN,{n:bald})]:nv?['gelb',wbT(T.nVerk,{n:nv})]:null;
  const kopf=(hw?kHin(...hw):'')+`<div class="wbunter">${ls.length?wbT(T.band,{n:ls.length,w:eur(Math.round(wert/100)*100)}):T.leer}</div>`;
  const bsp=F.find(l=>wkLage(l)!=='reift')||F[0];
  const auf=ls.length?wbKv(T.weine,ls.length)+wbKv(T.flaschen,num(F.reduce((a,l)=>a+l.liter,0)))+wbKv(T.imFassL,`${num(fa.reduce((a,l)=>a+l.liter,0))} l`)+wbKv(T.wert,eur(Math.round(wert/100)*100))
    +(aufgabeDa('laeden')?`<h4 class="kanl">${T.soOrd}</h4><div class="wbklein">${T.ordText}</div>`:'')   // seit 17.9.9.2 erst mit der Handels-Managerin (Annahme 1)
    +`<h4 class="kanl">${T.reifeT}</h4>${bsp?wkReife(bsp).bar:''}<div class="wbklein">${T.reifeText}</div>`
    +kKn(`<button class="sec" data-a="zumGh">${T.zumGh}</button>`,fa.some(l=>!l.stufe)&&`<button class="sec" data-a="zumAnmelden">${T.zumAnm}</button>`):'';
  return wbKarte('wl_alle',T.titelKb,T.kleinKb,kopf,auf,{bild:'kellerbuch',iId:'wl_alle',iName:T.titelKb,kl:'wkband'})+weinKarten(ls,{kn:kbKnopf})}
// Info-Panel: wl_alle für alle Weine, sonst je Sorte mit Flaschen, Fass, Wert und dem Satz der Rolle.
function wbPanelWein(id){
  const T=WB_TEXT.wein, alle=id==='alle', ls=weinLager().filter(l=>alle||l.sorte===id), so=SORTEN[id], ro=!alle&&rolleVon(id);
  if(!alle&&!so) return '';
  const F=ls.filter(l=>l.status==='flasche'), fa=ls.filter(l=>l.status==='fass'), wert=ls.reduce((a,l)=>a+lotWert(l),0);
  const z=wbKv(T.weine,ls.length)+wbKv(T.flaschen,num(F.reduce((a,l)=>a+l.liter,0)))+wbKv(T.imFassL,`${num(fa.reduce((a,l)=>a+l.liter,0))} l`)+wbKv(T.wert,eur(Math.round(wert/100)*100))
    +(ro?wbKv(WB_TEXT.fakt.rolle,`${ro.name}, ${ro.satz}`):'');
  return wbPanelRahmen(alle?T.titelKb:so.name,wbAbschnitt('🍷',WB_TEXT.zustand,z)+wbAbschnitt('💡',WB_TEXT.tipps,`<p style="margin:0 0 6px">${T.i}${alle?(aufgabeDa('laeden')?'<br><br>'+T.ordText+' '+T.iMgr:'')+'<br><br>'+KOMP.reife.text():''}</p>${mib('buch')}`));   // seit 17.3.5.4 mit der Ordnung, seit 17.9.9.2 erst mit der Handels-Managerin
}
// Winzerbote: Erst steht das Bild allein da, dann rollt sich die Zeitung wie eine Schriftrolle vom oberen Rand ab, bis ihr Kopf oben steht.
// Oben hängt immer die Rolle. Ganz hochgeschoben verschwindet die Zeitung darin und gibt das Bild frei, Tippen auf die Rolle rollt sie wieder ab.
// ZW merkt sich Ausgabe und Position, damit ein neues Zeichnen derselben Ausgabe nicht wieder von vorn weht.
let ZW=null;
function zGleite(el,ziel,ms){const von=el.scrollTop,t0=performance.now();let ab=0;const halt=()=>ab=1;el.addEventListener('touchstart',halt,{once:true,passive:true});el.addEventListener('wheel',halt,{once:true,passive:true});
  (function f(t){if(ab||!el.isConnected)return;const x=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-x,3);el.scrollTop=von+(ziel-von)*e;if(x<1)requestAnimationFrame(f)})(t0)}
// Aufrollen: Die Zeitung steht schon an ihrem Platz und wird von oben nach unten freigegeben, die Rolle läuft an der Kante mit.
function zRolle(el,z,ziel){
  if(!el.isConnected) return; el.scrollTop=ziel; ZW.top=ziel; z.classList.remove('zu');
  const h=z.offsetHeight, sicht=Math.min(innerHeight,h), ms=1300, e='cubic-bezier(.25,.6,.3,1)';
  const r=document.createElement('div'); r.className='zrolle'; el.appendChild(r);
  z.animate([{clipPath:`inset(0 0 ${h}px 0)`},{clipPath:`inset(0 0 ${h-sicht}px 0)`}],{duration:ms,easing:e});
  r.animate([{transform:'translateY(-15px)'},{transform:`translateY(${sicht-15}px)`,opacity:1,offset:ms/(ms+250)},{transform:`translateY(${sicht+20}px)`,opacity:0}],{duration:ms+250,easing:e,fill:'forwards'}).onfinish=()=>r.remove();
}
function zRolleTeil(el,z,ziel){
  if(!el.isConnected) return; el.scrollTop=ziel; ZW.top=ziel; z.classList.remove('zu');
  const h=z.offsetHeight, sicht=Math.min(innerHeight,h), a=Math.round(sicht*Z_TEIL), e='cubic-bezier(.25,.6,.3,1)';
  const r=document.createElement('div'); r.className='zrolle'; el.appendChild(r);
  const k1=z.animate([{clipPath:`inset(0 0 ${h}px 0)`},{clipPath:`inset(0 0 ${h-a}px 0)`}],{duration:1100,easing:e,fill:'forwards'});
  r.animate([{transform:'translateY(-15px)'},{transform:`translateY(${a-15}px)`}],{duration:1100,easing:e,fill:'forwards'});
  let fertig=0; const A=['click','touchstart','wheel'];
  const rest=ev=>{
    if(fertig||ev&&ev.target&&ev.target.closest&&ev.target.closest('button')) return; fertig=1; A.forEach(n=>el.removeEventListener(n,rest));
    const k2=z.animate([{clipPath:`inset(0 0 ${h-a}px 0)`},{clipPath:`inset(0 0 ${h-sicht}px 0)`}],{duration:1000,easing:e,fill:'forwards'});
    k2.onfinish=()=>{k1.cancel(); k2.cancel()};
    r.getAnimations().forEach(x=>x.cancel());
    r.animate([{transform:`translateY(${a-15}px)`},{transform:`translateY(${sicht-15}px)`,opacity:1,offset:.83},{transform:`translateY(${sicht+20}px)`,opacity:0}],{duration:1200,easing:e,fill:'forwards'}).onfinish=()=>r.remove();
  };
  A.forEach(n=>el.addEventListener(n,rest,{passive:true}));
}
function zWehen(){
  const el=$('#info'); if(!el) return; const z=el.querySelector('.zt'), b=S.bericht||{}, key=`${b.titel}|${b.nr}`;
  const ziel=()=>0, ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(ZW&&ZW.key===key) el.scrollTop=ZW.top;
  // Version 9.0: Beim Jahreszeiten-Wechsel rollt die Zeitung erst herunter, wenn die neue Jahreszeit ganz da ist. Die gezeigte Jahreszeit merkt sich S.bildJz.
  else{ZW={key,top:0}; const wech=!!el.querySelector('.ineu'); if(el.classList.contains('wg')) S.bildJz=JZ[S.monat]; wgVorladen();
    if(ruhig) el.scrollTop=ziel(); else{z.classList.add('zu'); if(!wech) setTimeout(()=>zRolle(el,z,ziel()),900)}
    // Der Wechsel startet erst, wenn das neue Bild geladen ist (höchstens 1,5 s warten), sonst ruckelt es. Die Zeitung rollt danach.
    if(wech){const n=el.querySelector('.ineu'), u=(/url\("?([^")]+)/.exec(n.style.backgroundImage)||[])[1], im=new Image(); let da=0;
      const los=()=>{if(da++||!el.isConnected) return; el.classList.add('los'); if(!ruhig) setTimeout(()=>zRolleTeil(el,z,ziel()),JZ_ROLLE)};
      im.src=u||''; (im.decode?im.decode():Promise.resolve()).then(los,los); setTimeout(los,1500)}
    // Version 7.2: Bei einer Sonderausgabe knallt der Stempel drauf, sobald die Zeitung ausgerollt ist.
    const so=z.querySelector('.zsonder'); if(so&&!(b.kopf&&b.kopf.ende)){so.classList.add('stempeln'); setTimeout(()=>{if(so.isConnected) fx('stempel')},ruhig?100:2350)}}
  el.addEventListener('scroll',()=>{ZW.top=el.scrollTop},{passive:true});
  const o=document.createElement('div'); o.className='zrolle oben'; o.addEventListener('click',()=>zGleite(el,0,900)); el.appendChild(o);
  z.addEventListener('click',e=>{if(e.target.closest('button'))return; if(z.getBoundingClientRect().bottom<innerHeight*.25) zGleite(el,0,900)});
}
// Seit 14.7.7: Blasen mit eigenem Auslöser (FU_EIGEN) behalten ihn, auch wenn ihre Kennung nach einem Rang aussieht.
if(typeof FUEHRER!=='undefined') for(const id in FUEHRER){const x=fuRang(id); if(x&&!FU_EIGEN[id]) FU_WANN[id]=()=>{const rm=(S.fu.rm||{})[x.r]; return rm!=null&&S.rang>=x.r&&monatNr()>=rm+Math.ceil(fuPlatz(id))-1&&(!FU_BEFOERD[id]||mgrSt(FUEHRER[id].s)>=1)}}
function fuLandZuViel(){
  const a=S.auktion; if(!a||a.phase===0||a.ende||S.rang<R_AUKTION) return false;
  const p=Math.min(...R().sorten.filter(sorteFrei).map(rebenPreis));
  return S.geld-aukNaechstes()<a.ha*HA_REBEN*p;
}
Object.assign(FU_WANN,{
  'r6-5':()=>fuR65Zeit()&&!!S.sektkeller&&!S.sektAnlage,
  'm5':()=>S.fu.h0===0&&kompZahlen().hab>0,
  'm6':fuM6,
  'w1':()=>TAB==='stadt'&&SUB==='amt'&&S.lots.some(fuKabFrueh),
  'w2':()=>TAB==='stadt'&&SUB==='amt'&&fuLandZuViel(),
  'w3':()=>S.fu.w3===monatNr(),
  'w4':()=>TAB==='stadt'&&SUB==='amt'&&S.lots.some(fuReiht),
  'w5':()=>S.monat===4&&(monatNr()>=12||!!S.ein)&&bodenMin()<80,
  'w6':()=>S.lots.some(fuLange),
  'w7':()=>S.geld<0,
  'w8':()=>S.monat===5&&monatNr()>=12&&weinberge().reduce((a,id)=>a+(S.felder[id].reben?S.felder[id].menge||0:0),0)>S.fassraum-fassBelegt()+tankRaum()-kellerBel(false).tank,
  // Seit 13.4.6: w9 warnt nach Maiks Regel, seit 17.4.2 im November und Dezember vor der Graufäule (mgrWarnung). h1 erklärte das alte Wagnis,
  // seit 17.4.2 aus, bis das Minispiel in 17.5 kommt (Text bleibt bis 17.8).
  'w9':()=>!!mgrWarnung(),
  // Seit 17.8.4: h1 erklärt die Wochenkarten im August gleich nach e1-12 (Bauplan 17.8.4, Annahme 5).
  // Seit 17.9.8 (Bauplan 17.9.8, Annahme 2, Maik 03.12.2026): beim ersten Öffnen des Lese-Fensters, über dem Fenster (FU_IM_FEN), vor allem anderen dort.
  'h1':()=>S.monat>=7&&S.monat<=11&&fuFen()==='lese',
  // Seit 13.4.9: h2 und h3 beim ersten angekündigten Los mit kühler Höhenlage und mit steilem Südhang (die Spitzenlage zählt mit).
  'h2':()=>S.rang>=R_AUKTION&&!!S.auktion&&S.auktion.lage==='hoehe',
  'h3':()=>S.rang>=R_AUKTION&&!!S.auktion&&S.auktion.lage==='sued',
  // Version 8.2: r3-4 kommt nicht nach Monaten, sondern sobald der gelbe Punkt der Spende im Rathaus zum ersten Mal leuchtet (November oder Dezember).
  'r3-4':()=>S.monat>=10&&spOffen()>0,
  // Seit 10.2: p1 im Monat nach dem Brief der Weltweinschau (solange sie nicht gewonnen ist), p2 im Monat nach dem Sieg.
  'p1':()=>!!(S.amt&&S.amt.brief&&!S.amt.ehren)&&monatNr()>S.amt.brief,
  'p2':()=>!!(S.amt&&S.amt.ehren)&&monatNr()>(S.amt.ehren.j-START_JAHR)*12+S.amt.ehren.m,
  // Seit 10.3: Amtsantritt (C23), Abschied des alten Winzers (A1), Anlässe (C28).
  'a1':()=>!!(S.amt&&S.amt.im&&!S.amt.alt)&&monatNr()>S.amt.seit&&monatNr()<=S.amt.seit+12,
  // Seit 17.8.5: erst der Übergabe-Satz der Eltern (g2-0, g3-0), dann der Abschied des alten Winzers und die Kellerleute.
  'g2-0':()=>genNr()===2&&fuGenFrisch(), 'g3-0':()=>genNr()===3&&fuGenFrisch(),
  'g2-1':()=>genNr()===2&&fuGenFrisch()&&(fuGes('g2-0')||!FUEHRER['g2-0']),
  'm1':()=>fuEhrNeu(e=>!!MED_NAME[e.i]),
  'm2':()=>S.fu.auk!=null&&monatNr()-S.fu.auk<=1,
  'm3':()=>genNr()>=3&&fuGenFrisch()&&(genNr()>3||fuGes('g3-0')||!FUEHRER['g3-0']),
  'm4':()=>fuEhrNeu(e=>e.i==='🏆')
});
// "Zeig mir, wo": Ort und was dort golden leuchtet. sel ist eine Liste, die erste Stelle, die es gibt, gilt.
// Bei Fenster-Tipps leuchtet das i (Regel 3), bei den Kern-Blasen der Knopf selbst.
// Seit 16.6.2: auch das i einer Karte mit derselben Kennung (die Stadt hat Karten statt Fenster, Kennungen wie bisher).
const fiSel=id=>`[data-a="fi"][data-id="${id}"],[data-a="bInfo"][data-id="${id}"]`;
// Seit 16.5.5: die Weinkarte im Lager, in der ein Wein steht, ohne Wein die oberste (sie hat den Wein, der zuerst verdirbt).
const fuWeinKarte=l=>{l=l||weinLager().sort(wkSort)[0]; return l?'wl_'+l.sorte:null};   // seit 17.3.5.4 die oberste Karte nach der Ordnung
// Seit 17.3.1 (Bauplan 17.3.1, Wege): Ziele auf die neuen Orte, Keller und Lager auf gut/keller, Betrieb auf Leute, Maschinen, Klemmbrett (Gebiet) oder Rathaus (Fest),
// Büro-Ziele auf den Reiter buero mit dem Bereich als Ort, die sechs Sprünge zur Köpfe-Karte im Arbeitsamt (mgr_amt) auf den Ort Leute.
const FU_ZEIG={
  // Seit 12.6: e1-0a ohne Ziel, e1-01 führt in den Weinberg.
  'e1-01':{tab:'gut',sub:'berg',sel:['#subs [data-id="berg"]']},
  'e1-02':{tab:'stadt',sub:'arbeit',sel:[fiSel('helfer'),fiSel('lagerarb')]},
  'e1-03':{tab:'gut',sub:'berg',sel:['[data-a="bInfo"][data-id^="feld_"]']},
  'e1-04':{tab:'gut',sub:'aktuell',sel:['#weiter']},   // seit 16.3.4 sitzt "Nächster Monat" im Klemmbrett
  'e1-05':{tab:'gut',sub:'aktuell',sel:[fiSel('ansteht')]},
  'e1-06':{tab:'gut',sub:'aktuell',sel:['#wb_rang']},   // seit 17.3.3.4 der Rang-Knopf auf dem Klemmbrett (bis 17.3.3 das Geld oben)
  'e1-07':{tab:'gut',sub:'berg',sel:['[data-a="pflanzen"]','[data-a="formWahl"]','[data-a="pflanzAuftrag"]','[data-a="bInfo"][data-id^="feld_"]']},
  'e1-08':{sel:['#top .wtr']},
  'e1-09':{tab:'gut',sub:'berg',sel:['[data-a="bInfo"][data-id^="feld_"]']},
  'e1-10':{tab:'gut',sub:'keller',sel:['[data-a="bInfo"][data-id="k_faesser"]']},   // seit 16.5.6 das i der Karte Fassraum, seit 17.3.5.1 der Karte Fässer (Lager aufgelöst)
  'e1-11':{tab:'gut',sub:'berg',sel:['[data-a="bInfo"][data-id^="feld_"]']},
  'e1-12':{tab:'gut',sub:'berg',sel:['[data-a="lesen"]','[data-a="bInfo"][data-id^="feld_"]']},
  'e1-13':{tab:'gut',sub:'keller',karte:'k_keltern',sel:['[data-a="keltern"]','#wb_k_keltern']},   // seit 16.5.2 mit aufgeklappter Karte
  'e1-14':{tab:'stadt',sub:'amt',karte:'anmelden',sel:['[data-a="anmelden"]',fiSel('anmelden')]},
  'e1-15':{tab:'gut',sub:'keller',karte:'k_faesser',sel:['[data-a="abfFenster"]','[data-a="zumAnmelden"]','#wb_k_faesser']},   // seit 17.3.5.2 öffnet Abfüllen das gemeinsame Fenster
  'e1-16':{tab:'stadt',sub:'handel',karte:()=>{const l=S.lots.filter(l=>l.status==='flasche'&&!l.regal&&wege(l).length).sort(BSORT_F.dringend)[0]; return l?'wg_'+l.sorte:''},sel:['[data-a="verkaufen"]']},
  'e1-17':{tab:'gut',sub:'berg',sel:['[data-a="lesen"]','[data-a="bInfo"][data-id^="feld_"]']},
  'e1-18':{tab:'gut',sub:'berg',sel:['[data-a="lesen"]','[data-a="bInfo"][data-id^="feld_"]']},
  'z2-00':{tab:'gut',sub:'berg',sel:['[data-a="schneiden"]','[data-a="bInfo"][data-id^="feld_"]']},   // seit 17.8.4 der Rebschnitt
  'z2-01':{tab:'stadt',sub:'amt',karte:'anmelden',sel:['[data-a="anmelden"]',fiSel('anmelden')]},
  'e1-19':{tab:'gut',sub:'aktuell',sel:['[data-a="weiterBis"]']},
  'k01':{tab:'gut',sub:'aktuell',sel:['[data-a="weiterBis"]']},
  'z2-02':{tab:'gut',sub:'berg',sel:['[data-a="pflanzen"]','[data-a="formWahl"]','[data-a="pflanzAuftrag"]','[data-a="bInfo"][data-id^="feld_"]']},
  'z2-03':{tab:'gut',sub:'keller',karte:()=>fuWeinKarte(),sel:['.bzeile[data-a="buchDetail"]','.wkband']},   // seit 16.5.5 Deine Weine im Lager
  'z2-04':{tab:'stadt',sub:'bank',sel:[fiSel('kredit')]},
  'z2-05':{tab:'stadt',sub:'laeden',sel:[fiSel('laeden'),'#subs [data-id="laeden"]']},
  'z2-06':{tab:'gut',sub:'aktuell',sel:['#wb_rang']},   // seit 17.8.4 der Rang-Knopf auf dem Klemmbrett, bis 17.8.3 die Rangliste im Büro   // seit 16.3.5 der Rang im Büro, das Rang-Fenster im Klemmbrett entfällt
  'z2-07':{tab:'gut',sub:'berg',sel:['[data-a="lesen"]','[data-a="bInfo"][data-id^="feld_"]']},
  'z2-08':{tab:'gut',sub:'keller',karte:()=>fuWeinKarte(),sel:['.bzeile[data-a="buchDetail"]','.wkband']},
  // Paket B: Rang-Neuheiten. Beim Befördern leuchtet der Knopf des Managers im Arbeitsamt.
  // Seit 17.9.9.3: der geschenkte Hang, die Karte des einfachen Hangs (bei offener Karte der Knopf Pflanzen).
  'r3-0':{tab:'gut',sub:'berg',sel:()=>{const id=weinberge().find(i=>!istSL(i)&&lageVon(i)==='einfach'); return id?[`#wb_${id} [data-a="pflanzen"]`,`#wb_${id} [data-a="formWahl"]`,`#wb_${id}`]:[]}},
  'r3-1':{tab:'stadt',sub:'amt',sel:[fiSel('auktionen'),fiSel('makler')]},
  'r3-2':{tab:'gut',sub:'berg',sel:['[data-a="bInfo"][data-id^="feld_"]']},
  'r3-3':{tab:'gut',sub:'keller',sel:['[data-a="bInfo"][data-id="k_ausbau"]']},   // seit 16.5.6 das i der Karte Kellerausbau, seit 17.3.5.3 k_ausbau
  'r3-4':{tab:'stadt',sub:'amt',sel:[fiSel('spenden')]},
  'r4-1':{tab:'gut',sub:'leute',karte:'kopf_handel',sel:['[data-a="mgr"][data-id="handel"]','#wb_kopf_handel']},   // seit 17.3.4.1 die Kopf-Fenster im Ort Leute (Einstellungen-Knopf)
  'r4-2':{tab:'stadt',sub:'handel',sel:[fiSel('markt')]},
  'r4-3':{tab:'gut',sub:'keller',sel:['[data-a="bInfo"][data-id="k_sekt"]']},   // seit 16.5.2 das i der Karte Sektkeller
  'r4-4':{tab:'gut',sub:'masch',karte:'ein_maschinen',sel:['[data-a="maschKaufen"]']},   // seit 16.4.6 der Knopf "Maschine kaufen" statt der Kauf-Karten, seit 17.3.4.2 ohne Maschine aufgeklappt in "Noch alles von Hand" (karte nur, wenn es sie gibt)
  'r5-1':{tab:'stadt',sub:'arbeit',sel:[fiSel('lagerarb')]},   // seit 14.7.7 die Kellerleute, wie r7-3 und r10-3
  'r5-2':{tab:'stadt',sub:'amt',sel:[fiSel('wettb')]},
  'r5-3':{tab:'stadt',sub:'amt',sel:[fiSel('fest')]},
  'r5-4':{tab:'gut',sub:'masch',karte:'ein_maschinen',sel:['[data-a="maschKaufen"]']},
  'r6-1':{tab:'gut',sub:'leute',karte:'kopf_weingut',sel:['[data-a="mgr"][data-id="weingut"]','#wb_kopf_weingut']},
  'r6-2':{tab:'gut',sub:'berg',sel:['[data-a="bInfo"][data-id^="feld_"]']},
  'r6-3':{tab:'gut',sub:'masch',karte:'ein_maschinen',sel:['[data-a="maschKaufen"]']},
  'r6-4':{tab:'gut',sub:'leute',karte:'kopf_handel',sel:['[data-a="mgr"][data-id="handel"]','#wb_kopf_handel']},
  'r6-5':{tab:'gut',sub:'keller',karte:'k_sekt',sel:['[data-a="sektAnlage"]','[data-a="bInfo"][data-id="k_sekt"]']},
  'r7-1':{tab:'stadt',sub:'amt',sel:[fiSel('wettb')]},
  'r7-2':{tab:'gut',sub:'masch',karte:'ein_maschinen',sel:['[data-a="maschKaufen"]']},
  'r7-3':{tab:'stadt',sub:'arbeit',sel:[fiSel('lagerarb')]},
  'r8-1':{tab:'stadt',sub:'laeden',sel:[fiSel('regalRein'),fiSel('regal')]},
  'r8-2':{tab:'gut',sub:'masch',karte:'ein_maschinen',sel:['[data-a="maschKaufen"]']},
  'r8-3':{tab:'gut',sub:'leute',karte:'kopf_weingut',sel:['[data-a="mgr"][data-id="weingut"]','#wb_kopf_weingut']},
  'r8-4':{tab:'buero',sub:'erfolge',sel:[fiSel('botschafter')]},
  'r9-1':{tab:'stadt',sub:'amt',sel:[fiSel('fest')]},
  'r9-2':{tab:'gut',sub:'leute',karte:'kopf_handel',sel:['[data-a="mgr"][data-id="handel"]','#wb_kopf_handel']},
  'r9-3':{tab:'stadt',sub:'amt',sel:[fiSel('anreg')]},
  'r10-1':{tab:'stadt',sub:'amt',sel:[fiSel('auktionen')]},
  'p1':{tab:'stadt',sub:'amt',sel:[fiSel('wettb')]},
  'a1':{tab:'stadt',sub:'amt',sel:[fiSel('verband')]},
  'm1':{tab:'buero',sub:'erfolge',sel:[fiSel('urkunden')]},
  'm2':{tab:'stadt',sub:'amt',sel:[fiSel('makler'),fiSel('auktionen')]},
  'm3':{tab:'gut',sub:'keller',karte:()=>fuWeinKarte(),sel:['.bzeile[data-a="buchDetail"]','.wkband']},
  'm4':{tab:'stadt',sub:'amt',sel:[fiSel('wettb')]},
  // Seit 12.8: archiv schlägt im Weinarchiv gleich das Siegelbrett auf.
  // Seit 16.7.3: Das Siegelbrett ist eine Karte in den Erfolgen im Büro, m6 klappt sie auf, damit das Album zu sehen ist.
  'm5':{tab:'buero',sub:'erfolge',sel:[fiSel('brett')]},
  'm6':{tab:'buero',sub:'erfolge',karte:'brett',sel:['.album',fiSel('brett')]},
  'p2':{tab:'stadt',sub:'amt',sel:[fiSel('verband')]},
  'r10-2':{tab:'gut',sub:'leute',karte:'kopf_weingut',sel:['[data-a="mgr"][data-id="weingut"]','#wb_kopf_weingut']},
  'r10-3':{tab:'stadt',sub:'arbeit',sel:[fiSel('lagerarb')]},
  // Seit 17.8.5: Schatzkammer, Gästehaus und Barrique-Keller.
  'r7-4':{tab:'gut',sub:'keller',sel:['[data-a="bInfo"][data-id="k_schatz"]','[data-a="bInfo"][data-id="k_ausbau"]']},
  'r8-5':{tab:'gut',sub:'leute',sel:[fiSel('gaestehaus')]},
  'r9-4':{tab:'gut',sub:'keller',sel:['[data-a="bInfo"][data-id="k_ausbau"]']},
  // Seit 14.7.7: die Figur draußen und Einsatzplan und Chefsache beim Weingut-Manager.
  'l1':{tab:'stadt',sub:'arbeit',sel:[fiSel('helfer')]},
  'l4':{tab:'gut',sub:'leute',karte:'kopf_weingut',sel:['[data-a="mgr"][data-id="weingut"]','#wb_kopf_weingut']},   // seit 16.4.4 die Zeile in "Deine Leute", seit 17.3.4.1 das Kopf-Fenster
  'l5':{tab:'gut',sub:'leute',karte:'kopf_weingut',sel:['[data-a="mgr"][data-id="weingut"]','#wb_kopf_weingut']},
  // Warnungen: sel darf eine Funktion sein, dann leuchtet genau das betroffene Fass.
  'w1':{tab:'stadt',sub:'amt',karte:'anmelden',sel:()=>{const l=S.lots.find(fuKabFrueh); return [l?`[data-a="anmelden"][data-id="${l.id}"]`:'',fiSel('anmelden')]}},
  'w2':{tab:'stadt',sub:'amt',sel:[fiSel('auktionen')]},
  'w3':{tab:'stadt',sub:'handel',sel:[fiSel('markt')]},
  'w4':{tab:'stadt',sub:'amt',karte:'anmelden',sel:()=>{const l=S.lots.find(fuReiht); return [l?`[data-a="anmelden"][data-id="${l.id}"]`:'',fiSel('anmelden')]}},
  'w5':{tab:'gut',sub:'berg',sel:['[data-a="bInfo"][data-id^="feld_"]']},
  'w6':{tab:'gut',sub:'keller',karte:()=>fuWeinKarte(S.lots.find(fuLange)),sel:()=>{const l=S.lots.find(fuLange); return [l?`.bzeile[data-a="buchDetail"][data-id="${l.id}"]`:'','.wkband']}},
  'w7':{tab:'stadt',sub:'bank',sel:[fiSel('kredit')]},
  'w8':{tab:'gut',sub:'keller',sel:['[data-a="bInfo"][data-id="k_faesser"]']},
  'w9':{tab:'gut',sub:'berg',sel:['[data-a="lesen"]','[data-a="bInfo"][data-id^="feld_"]']},
  'h1':{sel:['#sheet .wkk.auf','[data-a="lesen"]']},   // seit 17.9.8 im Lese-Fenster die Karte zum Aufdecken, bis 17.9.7 der Knopf Lesen im Weinberg
  'h2':{tab:'stadt',sub:'amt',sel:[fiSel('auktionen')]},
  'h3':{tab:'stadt',sub:'amt',sel:[fiSel('auktionen')]},
  // Kniffe
  'k02':{tab:'gut',sub:'keller',sel:['[data-a="bInfo"][data-id="k_faesser"]']},
  'k03':{tab:'buero',sub:'erfolge',sel:[fiSel('brett'),'[data-a="buero"][data-id="erfolge"]']},   // seit 16.7.6 die Karte Siegelbrett, das Weinarchiv gibt es nicht mehr
  'k04':{tab:'gut',sub:'berg',sel:['[data-a="lesen"]','[data-a="bInfo"][data-id^="feld_"]']},
  'k05':{tab:'gut',sub:'aktuell',karte:'rang',sel:['[data-a="gebietSb"]','#wb_rang']},   // seit 17.3.3.4 im Rang-Block auf dem Klemmbrett (bis 17.3.3 in der Karte Dein Betrieb)
  'k06':{tab:'gut',sub:'masch',karte:'ein_maschinen',sel:['[data-a="bInfo"][data-id^="masch_"]','[data-a="maschKaufen"]']},
  'k07':{tab:'gut',sub:'leute',karte:'kopf_handel',sel:['[data-a="mgr"][data-id="handel"]','#wb_kopf_handel']},   // seit 16.4.4 die Zeile in "Deine Leute", seit 17.3.4.1 das Kopf-Fenster
  'k08':{tab:'gut',sub:'keller',sel:['[data-a="bInfo"][data-id="k_zuckern"]','[data-a="bInfo"][data-id="k_pruefer"]','#subs [data-id="keller"]']},   // seit 16.5.1 im Keller, seit 16.5.4 das i der Karten
  // Seit 16.7.1 (Bauplan 16.7, Entscheidung 10): Ziele im Büro tragen ihren Bereich (buero), weil das Büro sonst mit den großen Kacheln öffnet.
  'k09':{tab:'buero',sub:'erfolge',sel:[fiSel('rangliste')]},
  'k10':{tab:'buero',sub:'erfolge',sel:[fiSel('urkunden')]},
  'k11':{tab:'buero',sub:'familie',sel:[fiSel('chronik')]},
  'k12':{tab:'gut',sub:'aktuell',sel:['[data-a="vhAuf"]']}   // seit 17.8.4 der Siebenschläfer auf dem Klemmbrett (bis 17.8.3 das Wetter oben)
};
// Je zwei Sätze ein Absatz, damit lange Tipps am Handy lesbar bleiben.
function fuAbsaetze(t){
  const s=t.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ„"])/), P=[];
  for(let i=0;i<s.length;i+=2) P.push(s.slice(i,i+2).join(' '));
  return P.map(p=>`<p>${esc(p)}</p>`).join('');
}
// FU_PAUSE: Nach "Zeig mir, wo" wartet die nächste Blase, bis der Spieler selbst etwas antippt, damit sie den leuchtenden Knopf nicht verdeckt.
// Seit 10.3: FU_WO = bei der Blase wurde "Zeig mir, wo" getippt (gilt als gelesen), FU_ZM = Monat, in dem sie aufging,
// FU_SPAET = abgelegte Kern-Blasen und Warnungen mit ihrem Monat, sie kommen erst im nächsten Monat wieder.
// Seit 12.7: FU_OFFEN = Blase offen, FU_VL = Verlauf beim Öffnen, FU_FILTER = 'alle' oder ein Sprecher, FU_POS = Stelle in der gefilterten Liste (hinten der neueste).
// Seit 17.9.8: FU_IMFEN = die Blase steht über einem offenen Fenster (FU_IM_FEN), dann ohne "Zeig mir, wo" zu einem anderen Ort.
let FU_IMFEN=false, FU_AKT=null, FU_RUHE=0, FU_UHR=null, FU_PAUSE=false, FU_OFFEN=false, FU_WO=false, FU_ZM=-1, FU_SPAET={}, FU_VL=null, FU_FILTER='alle', FU_POS=0;
function fuBlaseZu(){
  ['#fuehrer','#fdunkel'].forEach(q=>{const x=$(q); if(x) x.remove()}); document.querySelectorAll('.fkreis').forEach(x=>x.remove());
  document.body.classList.remove('fuoffen','fuimfen'); FU_OFFEN=false; FU_IMFEN=false; FU_VL=null; fuKopfStell();
}
// Seit 12.6.2 (Maik 20.11.2026): Ein grüner Punkt zeigt den Weg der offenen Blase, erst am Hauptreiter, dann am Unterreiter, am Ziel ist er weg.
// Er sitzt links, damit Rot und Gelb aus "Das steht an" rechts daneben sichtbar bleiben. Gilt auch, solange die Blase als Kopf am Rand wartet.
function fuPunkt(){
  const d=$('#dock'); if(!d) return; d.querySelectorAll('.badge.gruen').forEach(x=>x.remove());
  const z=FU_AKT&&FU_ZEIG[FU_AKT]; if(!z||!z.tab||!SUBS[TAB]) return;
  // Seit 16.3.1: Ziel Klemmbrett über den Reiter #klemm, aus dem Klemmbrett (ohne Zungen) zu anderen Orten im Weingut über den Reiter Weingut.
  const kz=z.tab==='gut'&&z.sub==='aktuell', km=imKlemm();
  const el=kz?(km?null:d.querySelector('#tabs #klemm')):TAB!==z.tab||km?d.querySelector(`#tabs [data-id="${z.tab}"]:not(#klemm)`):z.sub&&SUB!==z.sub?d.querySelector(`#subs [data-id="${z.sub}"]`):null;
  if(el) el.insertAdjacentHTML('beforeend','<span class="badge gruen"></span>');
}
// Seit 12.7.1 (Maik 21.11.2026): Der Kopf in der Statusleiste zeigt den, der zuletzt gesprochen hat, bei offener Blase den Sprecher des Tipps,
// der gerade darin steht. 💬, solange der neue Tipp noch nicht mit "Verstanden" oder "Zeig mir, wo" gelesen ist. Leuchtet, solange die Blase offen ist.
function fuKopfStell(){
  const k=$('#tkopf'); if(!k||!S||!S.fu) return;
  const x=FU_OFFEN&&FU_VL?fuListe()[FU_POS]:null, V=x?null:fuVerlauf();
  const s=x?x.s:V.length?V[V.length-1].s:fuStandSp(), P=FU_SPRECHER[s]||FU_SPRECHER.winzer;
  k.classList.toggle('offen',FU_OFFEN);
  k.style.backgroundImage=P.bild?`url(bilder/${P.bild}.jpg)`:'none';
  k.setAttribute('aria-label',P.name+(FU_OFFEN?': Blase zuklappen':': Tipps öffnen'));
  k.innerHTML=(P.bild?'':P.sym||'📜')+(FU_AKT&&!FU_WO&&!FU_OFFEN?'<b>💬</b>':'');
}
// Bleiben neben dem Kopf weniger als 6 Pixel Luft, wird links der Monat abgekürzt ("Sep. 2068") und rechts der Rang ausgeblendet. Nach jedem render() einmal.
function fuTopMess(){
  const t=$('#top'), k=$('#tkopf'); if(!t||!k) return;
  const w=t.querySelector('.wtr'), g=t.querySelector('.geld'), kr=k.getBoundingClientRect(), rg=g&&g.querySelector('small');
  if(rg){rg.style.display=''; if(g.getBoundingClientRect().left-kr.right<6) rg.style.display='none'}
  const mb=w&&w.querySelector('b'); if(mb&&kr.left-w.getBoundingClientRect().right<6) mb.textContent=mb.textContent.replace(/^(\S{3})\S{2,}/,'$1.');
}
// Öffnet die Blase beim neuesten Eintrag mit "Alle" (Entscheidung 10: "31 von 31", ‹ geht zurück in der Zeit).
function fuOeffne(){
  FU_VL=fuVerlauf(); FU_FILTER='alle'; FU_POS=FU_VL.length-1; FU_OFFEN=true;
  if(!$('#fuehrer')){
    for(let i=1;i<=3;i++){const c=document.createElement('i'); c.className='fkreis k'+i; document.body.appendChild(c)}
    const el=document.createElement('div'); el.id='fuehrer'; el.setAttribute('role','dialog'); document.body.appendChild(el);
  }
  FU_IMFEN=$('#sheet').classList.contains('an'); document.body.classList.add('fuoffen'); document.body.classList.toggle('fuimfen',FU_IMFEN); fuBlase(); fuKopfStell();
}
// Inhalt der Blase für den Eintrag an FU_POS: Leiste mit Gesichtern, Name und Kurzname, Text, Knöpfe und Blättern.
function fuBlase(){
  const el=$('#fuehrer'); if(!el) return;
  const L=fuListe(), x=L[FU_POS];
  let d=$('#fdunkel');
  if(!x){
    const P=FU_SPRECHER[fuStandSp()]; el.setAttribute('aria-label',P.name); if(d) d.remove();
    el.innerHTML=`<div class="fnamen"><div><b class="fname">${P.name}</b><span class="frolle">${P.rolle}</span></div></div>
      <div class="ftext"><p class="fnix">Noch keine Tipps. Sobald etwas ansteht, melde ich mich hier.</p></div><div class="fschatten">▼ weiter unten mehr</div>
      <div class="fknopf"><button class="klein sec" data-a="fuZu">Zuklappen</button></div>`;
    return fuLage();
  }
  const b=FUEHRER[x.id], P=FU_SPRECHER[x.s]||FU_SPRECHER.winzer, text=fuText(fuStufeText(b,x.k),x.c), akt=x.id===FU_AKT;
  // Entscheidung 11: Die Leiste mit den Gesichtern erst ab zwei Sprechern, nur wer schon gesprochen hat.
  const sp=[...new Set(FU_VL.map(v=>v.s))];
  const leiste=sp.length<2?'':`<div class="fleiste"><button class="alle${FU_FILTER==='alle'?' an':''}" data-a="fuFilter" data-id="alle">Alle</button>${sp.map(s=>{const Q=FU_SPRECHER[s]||FU_SPRECHER.winzer;
    return `<button class="gesicht${FU_FILTER===s?' an':''}" data-a="fuFilter" data-id="${s}" aria-label="${Q.name}" title="${Q.name}"${Q.bild?` style="background-image:url(bilder/${Q.bild}.jpg)"`:''}>${Q.bild?'':Q.sym||'📜'}</button>`}).join('')}</div>`;
  el.setAttribute('aria-label',P.name);
  el.innerHTML=`${leiste}<div class="fnamen"><div><b class="fname">${P.name}</b><span class="frolle">${esc(b.n||P.rolle)}</span></div>${akt&&!FU_WO?'<span class="fneu">Neu</span>':''}</div>
    <div class="ftext">${fuAbsaetze(text)}</div><div class="fschatten">▼ weiter unten mehr</div>
    <div class="fknopf">${FU_ZEIG[x.id]&&!(FU_IMFEN&&FU_ZEIG[x.id].tab)?`<button class="klein" data-a="fuWo" data-id="${x.id}">Zeig mir, wo</button>`:''}${akt?`<button class="klein" data-a="fuOk">${x.id==='e1-0a'&&FU_ZEIG[x.id]?'Bleib ruhig da':'Verstanden'}</button>`:'<button class="klein sec" data-a="fuZu">Zuklappen</button>'}</div>
    ${b.b?`<span class="fbuch" data-a="fuBuch" data-id="${b.b}">📖 Mehr im Buch</span>`:''}
    <div class="fblatt"><button data-a="fuBlatt" data-id="-1" aria-label="Älterer Tipp"${FU_POS<=0?' disabled':''}>‹</button><span>${FU_POS+1} von ${L.length}</span><button data-a="fuBlatt" data-id="1" aria-label="Neuerer Tipp"${FU_POS>=L.length-1?' disabled':''}>›</button></div>`;
  // Lange Tipps dunkeln das Spiel dahinter ab wie bisher.
  if(text.length>=FU_LANG){if(!d){d=document.createElement('div'); d.id='fdunkel'; document.body.appendChild(d)}} else if(d) d.remove();
  fuLage();
}
// Lage von Kreisen und Blase unter dem Kopf, der Text darf bis kurz vor den unteren Rand reichen, sonst scrollt er.
function fuLage(){
  const k=$('#tkopf'), el=$('#fuehrer'); if(!k||!el) return;
  const r=k.getBoundingClientRect(), mx=r.left+r.width/2, ky=r.bottom;
  document.querySelectorAll('.fkreis').forEach((c,i)=>{const [w,dx,dy]=[[8,10,4],[12,18,14],[17,10,28]][i]; c.style.left=(mx+dx-w/2)+'px'; c.style.top=(ky+dy)+'px'});
  el.style.top=(ky+50)+'px';
  const t=el.querySelector('.ftext'), sch=el.querySelector('.fschatten'); if(!t) return;
  t.style.maxHeight='none'; const rest=el.offsetHeight-t.offsetHeight; t.style.maxHeight=Math.max(140,innerHeight-(ky+50)-rest-12)+'px';
  const pruef=()=>{sch.style.display=t.scrollHeight>t.clientHeight+4?'':'none'; sch.style.opacity=t.scrollTop+t.clientHeight>=t.scrollHeight-4?0:1};
  t.onscroll=pruef; pruef();
}
addEventListener('resize',()=>{fuTopMess(); if(FU_OFFEN) fuLage()});
// Seit 17.9.8 (Bauplan 17.9.8, Annahme 2 und 7): Art des offenen Fensters von unten, '' ohne Fenster. lese ist das Minispiel "Noch warten?", schnitt das Fenster
// "Schneiden" oder "Anschnitt festlegen", fen jedes andere. Für die Auslöser von h1 und z2-00 (FU_WANN) und die Blasen über dem Fenster (FU_IM_FEN).
function fuFen(){if(typeof document==='undefined') return ''; const s=document.querySelector('#sheet.an'); return !s?'':s.querySelector('.lspiel')?'lese':s.querySelector('.anfen')?'schnitt':'fen'}
// Seit 17.9.8 (Annahme 1): Zum nächsten Rang fehlt nur noch ein Balken (oder keiner), wie die Häkchen am Rang-Knopf (rangHaken, ohne Ansehen, wo der Rang keins braucht).
function fuRangNah(){const H0=rangHaken(); if(!H0) return false; const H=rangOhneAns()?H0.slice(1):H0; return H.filter(x=>!x).length<=1}
function fuehrerZeig(){
  if(!fuBereit()) return fuehrerWeg();
  if(!SUBS[TAB]) return fuehrerWeg();
  // Seit 10.3 (C1): Nur eine offene Blase hält die nächste auf. Ein geparkter Kopf macht Platz, sobald eine andere Blase dran ist.
  // Seit 17.9.8: Über einem offenen Fenster nur Blasen, die zu diesem Fenster gehören (FU_IM_FEN, fuFen), sonst wartet jede Blase, bis es zu ist.
  if(FU_OFFEN||FU_PAUSE||$('#titel').classList.contains('an')||$('#buch').classList.contains('an')||S.pleite||S.pruefer||erbeOffen()) return;
  const fen=$('#sheet').classList.contains('an')?fuFen():''; if(fen&&!Object.values(FU_IM_FEN).includes(fen)) return;
  fuehrerPruef();
  const id=fuNaechste(fen); if(!id) return;
  const w=FU_RUHE-Date.now(); if(w>0){clearTimeout(FU_UHR); FU_UHR=setTimeout(fuehrerZeig,w+20); return}
  if(FU_AKT) fuAblegen();
  // Seit 12.7.2: Der Sprecher wird gemerkt, damit der Verlauf den Tipp später mit demselben Gesicht und Text zeigt.
  const sp=fuSprecher(id); S.fu.sp=S.fu.sp||{}; S.fu.sp[id]={s:sp.s,...(sp.k?{k:sp.k}:{}),...(sp.chef?{c:1}:{})};
  FU_AKT=id; FU_ZM=monatNr(); FU_WO=false; fuZaehl(id);
  fuOeffne();
  fuPunkt(); fx('menue');
}
// Fenster "Spielführer" im Büro (Paket B): drei Stellungen und "Tipps von vorn".
function fuFenster(){
  const f=S.fu||fuNeu(), st=!f.an?'aus':f.nur?'neu':'alle';
  const W=[['alle','💬 Alle Tipps'],['neu','🎓 Nur Neuheiten und Warnungen'],['aus','🔕 Aus']];
  // Seit 16.7.4 (Bauplan 16.7, Entscheidung 6): Karte in den Einstellungen unter Ton, zu die Stellung des Schalters.
  return bKarte('fuehrer','Spielführer',W.map(([k,x])=>`<button class="wahl schalter ${st===k?'an':''}" data-a="fuStell" data-id="${k}">${st===k?'✅':'⬜'} ${x}</button>`).join(''),{
    kopf:kHin(f.an?'gruen':'grau',W.find(w=>w[0]===st)[1]),sym:'💬',links:'Warnungen und Kniffe noch einmal',kn:pk('fuVorn','Tipps von vorn','',{sec:1,aus:!f.an}),buch:'fuehrer',
    i:'Der alte Winzer und, sobald sie da sind, deine zwei Manager und deine Leute draußen und im Keller melden sich in einer Sprechblase: wenn etwas zum ersten Mal ansteht, nach jedem Aufstieg, bei typischen Fehlern und ab dem dritten Jahr ab und zu mit einem Kniff. Der alte Winzer verabschiedet sich nach der ersten Übergabe an dein Kind, danach sprechen nur noch die Manager. Das Gesicht dessen, der zuletzt gesprochen hat, sitzt oben in der Mitte der Leiste, mit 💬, solange ein neuer Tipp ungelesen ist. Ein Tipp darauf öffnet die Blase jederzeit, noch ein Tipp, ein Tipp daneben oder „Zeig mir, wo“ klappt sie zu. Unten in der Blase blätterst du mit ‹ und › durch alle Tipps, die schon dran waren, ab zwei Sprechern zeigen die Gesichter oben in der Blase nur die Tipps von einem. „Alle Tipps“ ist für Neulinge, „Nur Neuheiten und Warnungen“ für alle, die das Spiel kennen. Je Spielstufe erzählen die Tipps anders: in den Lehrjahren ohne Zahlen, in den Gesellenjahren mit Zahlen, in der Meisterprüfung nur Einstieg, Neuheiten und Geschichte, knapp mit Zahlen. Mit allen Tipps gibt es » „Weiter, bis was passiert“ in einer neuen Partie erst ab April, wenn die Reben stehen. „Tipps von vorn“ holt Warnungen und Kniffe zurück, in den ersten zwei Jahren auch den Rest des Fahrplans, und leert den Verlauf. Bei „Aus“ verschwindet auch das Gesicht oben.'});
}
function fuLeuchte(z){
  const el=(typeof z.sel==='function'?z.sel():z.sel||[]).filter(Boolean).map(s=>document.querySelector(s)).find(Boolean); if(!el) return;
  if(!el.closest('#top,#dock')) el.scrollIntoView({block:'center',behavior:'smooth'});
  el.classList.remove('fleuchte'); void el.offsetWidth; el.classList.add('fleuchte');
  setTimeout(()=>el.classList.remove('fleuchte'),4200);
}

// Seit 17.3.1 (Annahme 5): Die Zungen des Reiters, ein Ort ohne Inhalt bekommt keine. Im Büro nur die Bereiche, die es gibt (bueroBer), im Betrieb die Leute erst mit Köpfen oder Leuten.
// Seit 17.3.4.2 (Annahme 1) auch die Maschinen erst mit Inhalt, Leute und Maschinen nach SICHT je Spielstufe.
function zungen(){const L=SUBS[TAB]||[]; if(TAB==='buero'){const BB=bueroBer(); return L.filter(s=>BB.some(b=>b[0]===s[0]))} return TAB==='gut'?L.filter(s=>s[0]==='leute'?SUB==='leute'||leuteHtml():s[0]==='masch'?SUB==='masch'||vMaschinen():true):L}
function render(){
  if(S&&typeof chefNorm==='function') chefNorm();
  if(!S){fuehrerWeg(); FU_PAUSE=false; ortFarbe('gut'); ORT_ALT=null; musikOrt(musikWahl()); $('#app').innerHTML=START==='neu'||![0,1,2].some(i=>roh(i))?vStart():vSlots(); return}
  // Seit 10.1: Ein abgeschlossener Spielstand zeigt nur noch die letzte Ausgabe vom Winzerboten und danach die Chronik.
  if(S.ende&&TAB!=='monat'&&!(TAB==='feier'&&endeFeier())) TAB='ende';
  einPruef(); fuehrerPruef(); fuErlCheck();
  // Seit 10.3: Beim Monatswechsel wird ein Kopf abgelegt (fuAblegen), Kern-Blasen und Warnungen kommen danach wieder. Eine offene Blase kommt ohnehin wieder.
  if(!SUBS[TAB]){if(FU_AKT&&!FU_OFFEN) fuAblegen(); else fuehrerWeg()}
  if(SUBS[TAB]&&!SUBS[TAB].some(s=>s[0]===SUB)&&!imKlemm()&&!amPlatz()&&!amKacheln()) SUB=START_SUB[TAB];
  // Kellerbuch und Aktuelles öffnen sich mit einem eigenen Geräusch.
  ortFarbe(ortArt());   // seit 17.3.1 am Ort (ortArt)
  // Seit 16.1: Im Weinberg liegt das Holzbrett hinter den Karten. Seit 16.3.2 auch hinter dem Klemmbrett (Bild 05).
  document.documentElement.classList.toggle('brett',TAB==='gut'||TAB==='buero'||stadtBrett());   // seit 16.4.2 auch im Betrieb (Bild 22), seit 16.5.2 im Keller (Bild 23), seit 16.5.6 im Lager, seit 16.6.1 auf dem Stadtplatz, seit 17.3.1 alle Orte von Betrieb und Büro
  const ort=SUBS[TAB]?TAB+'/'+SUB:TAB; if(ort!==ORT_ALT){FI_AUF.clear(); if(ORT_ALT&&ort==='gut/aktuell') fx('menue'); ORT_ALT=ort}   // seit 16.7.6 ohne keller/buch
  musikOrt(musikWahl());
  if(ort==='stadt/laeden') S.ladenSeh=S.jahr*12+S.monat;
  const v={monat:vMonat,feier:vFeier,gut:vGut,stadt:vStadt,buero:vBuero,ende:vEnde}[TAB]();
  if(TAB==='ende'){$('#app').innerHTML=v; return}
  if(TAB==='feier'){$('#app').innerHTML=v; feierStart(); return}
  // Seit 16.3.4 steht "Nächster Monat" nicht mehr in der Leiste, sondern unten im Klemmbrett (Fahrplan 16.0, Maik 25.11.2026, 18:49 Uhr, Abweichung vom Grundaufbau).
  // Seit 16.2.2 (Bild 06): Timos Symbole statt 🏡, Fass und 🏛️, dazu der Reiter Klemmbrett. Bis 16.3 öffnet er "Aktuelles" (Maik 25.11.2026, 18:18 Uhr),
  // seine Zahl sind die Einträge in "Das steht an" ohne die grauen Hinweise, rot, sobald einer davon rot ist (Annahme 1 im Bauplan 16.2).
  // Seit 17.3.1 (Leiste B, Maik 30.11.2026): Betrieb, Stadt, Büro und Klemmbrett. Betrieb nimmt das Symbol des Weinguts, das Büro sein Emoji, bis Timo eins malt (Annahme 7).
  const tabs=[['gut','🏡','Betrieb'],['stadt','tab-stadt','Stadt'],['buero','🏆','Büro']], B=badges();   // seit 17.9.7.3 wieder das Haus wie bis 16.2.1 (Maik 03.12.2026: "die Weintrauben sind ja schon belegt für den Weinberg"), bis dahin tab-weingut
  const klemmAn=imKlemm(), KA=aufgaben().filter(a=>!a.ruhig), kn=KA.length, krot=KA.some(a=>a.rot);
  if(TAB==='monat'){$('#app').innerHTML=v; zWehen(); return}
  // Seit 12.7 (Maik 21.11.2026): Gebiet und Ansehen fliegen aus der Statusleiste, rechts steht nur noch der Rang, in der Mitte sitzt der Kopf des Spielführers.
  // Seit 17.3.2.5 (Bauplan 17.3.2, Maik 30.11.2026): Unter dem Monat steht das Wetter nur bei Besonderem (wetterBes), sonst der Monat mit ›, ein Tipp öffnet wetterInfo.
  // Das Rang-Schild rechts (Geld und Rang) führt von überall aufs Klemmbrett (rangSchild) und klappt dort den Rang-Block auf (seit 17.3.3.4).
  const wb=wetterBes();
  $('#app').innerHTML=`<div id="top"><div class="wtr${wb?'':' still'}" data-a="wetterInfo" role="button" aria-label="${MON[S.monat]} ${S.jahr}, Wetter und Vorhersage"><b>${MON[S.monat]} ${S.jahr}</b>${wb?`<small>${wetterText()}</small>`:''}</div>${fuBereit()?'<button id="tkopf" data-a="fuKopf"></button>':''}<div class="geld" data-a="rangSchild" role="button" aria-label="Dein Rang, ${duK()}"><b>${geldKurz(S.geld)}</b><small>${duK()}</small></div></div>
  <main>${v}</main>
  <nav id="dock">${SUBS[TAB]&&!klemmAn?`<div id="subs">${zungen().map(s=>`<button class="${SUB===s[0]?'an':''}" data-a="sub" data-id="${s[0]}"><i>${s[1]}</i><b>${SUB_NAME[s[0]]}</b>${SUB===s[0]?'':badge(B[TAB+'/'+s[0]])}</button>`).join('')}</div>`:''}<div id="tabs">${tabs.map(t=>`<button class="${TAB===t[0]&&!klemmAn?'an':''}" data-a="tab" data-id="${t[0]}">${t[1].startsWith('tab-')?`<img src="bilder/${t[1]}.webp" alt="">`:`<span aria-hidden="true">${t[1]}</span>`}<b>${t[2]}</b>${badge(B[t[0]])}</button>`).join('')}<button id="klemm" class="${klemmAn?'an':''}" data-a="tab" data-id="gut" data-sub="aktuell" aria-label="Klemmbrett, ${kn} Aufgaben"><img src="bilder/tab-klemmbrett.webp" alt="">${kn?`<em class="kzahl${krot?' rot':''}">${kn}</em>`:''}</button></div></nav>`;
  panoStell(); wgStart(); ntafelZeig(); kbUnten();
  fuKopfStell(); fuTopMess(); if(FU_OFFEN) fuLage();
  fuehrerZeig(); fuPunkt();
  mgrVorstellen();
  abfNeu();   // seit 17.3.5.2: das offene Abfüll-Fenster zeigt den neuen Stand
}

/* ================= Dialoge ================= */
// musik: Stück, das läuft, solange das Fenster offen ist. bild: Bild oben in der Meldung.
// Seit 16.8.1 (Bauplan 16.8, Entscheidung 1): Jedes Fenster von unten hat eine Art (art), ohne Angabe 'info'. Alle im Papyrus-Stil, alle von unten.
// 'info': Griffstrich, Wischen nach unten oder Tipp daneben schließt. 'frage': ebenso, beides heißt Abbrechen. 'pflicht': kein Griff, nicht wischbar,
// Hintergrund stark abgedunkelt, ein Tipp daneben tut nichts. zu: was Wischen und Tipp daneben statt closeSheet tun (der neue Manager zählt es als Okay).
// Die Kurzmeldung ist kein Fenster, sie läuft über meldung() und das Schild unten.
let SART='', SZU=null, SUEBER=0;
const SHEET_ARTEN=['info','frage','pflicht'];
function openSheet(h,musik,art,zu){const a=SHEET_ARTEN.includes(art)?art:'info', el=$('#sheet'); SART=a; SZU=zu||null; SUEBER=0; ABF_AUF=false;
  el.innerHTML=`<div>${a!=='pflicht'&&!/class="ipanel"/.test(h)?'<i class="igriff"></i>':''}${h}</div>`; el.className='an '+a; SMUSIK=musik||null; musikOrt(musikWahl());
  // Seit 16.8.4: Die letzte Knopfzeile bleibt unten stehen, wenn der Inhalt rollt (.unten), sofern nichts mehr nach ihr kommt.
  const B=el.querySelectorAll('.btns'), u=B[B.length-1]; if(u&&!u.nextElementSibling) u.classList.add('unten')}
function closeSheet(){const z=SUEBER; ABF_AUF=false; $('#sheet').className='';$('#sheet').innerHTML='';SL=null;SMUSIK=null;SART='';SZU=null;SUEBER=0;musikOrt(musikWahl());setTimeout(fuehrerZeig,0); if(z&&!window.BOT) setTimeout(pflichtWieder,0)}
// Seit 16.8.6 (Bauplan 16.8, Entscheidung 6): Wer eine Rückfrage über einem Pflichtfenster schließt (SUEBER: Bestechen, Neues Spiel bei der Pleite), landet sofort
// wieder im Pflichtfenster, in derselben Reihenfolge wie nach dem Monat (kern.js), nicht erst beim nächsten Tipp. Nur, wenn danach kein anderes Fenster offen ist.
function pflichtWieder(){if(!S||window.BOT||$('#sheet').classList.contains('an')) return; if(S.pleite) zeigePleite(); else if(nfOffen()) zeigeNachfolger(); else if(S.pruefer) zeigePruefer(); else if(erbeOffen()) zeigeErbe()}   // bis 17.4.4.5 dazu das Jahrgangs-Fenster
// Kurzformen für die Rückfrage (seit 16.8.4) und die Pflicht-Entscheidung (seit 16.8.6).
const frageSheet=(h,zu)=>openSheet(h,null,'frage',zu), pflichtSheet=h=>openSheet(h,null,'pflicht');
// Seit 16.8.5: der Knopf mit Wachssiegel am Ende einer Auswahl in zwei Schritten (AKT.wahlSetz, AKT.wahlOk). vor: schon gewählte Angaben, sonst gesperrt bis zur Wahl.
const wahlKnopf=(t,vor)=>`<button class="vb" id="wahlok" data-a="wahlOk"${vor?` data-wahl="${esc(JSON.stringify(vor))}"`:' disabled'}>${t}</button>`;
// Wischen nach unten oder Tipp neben das Fenster, nie beim Pflichtfenster.
function sheetWeg(){if(SART==='pflicht'||!$('#sheet').classList.contains('an')) return; const f=SZU; if(f) f(); else closeSheet()}
// Seit dem Nachtrag zu 14.5.2 (Annahme 34): Nachfrage im Sommer, Lehrjahre mit Rat in Zahlen, Gesellenjahre mit kurzem Hinweis (SOMMER_FRAGE).
// Je Weinberg ein Knopf für die Arbeit, darunter "Weiter ohne".
function zeigeSommerFrage(F){const A=SOMMER_ARBEIT[F[0].art], rat=SOMMER_FRAGE[S.schwer]==='rat', pz=x=>`${Math.round(x*100)} %`;
  const satz=x=>(rat?SOMMER_RAT:SOMMER_HINWEIS).replace('{sorte}',SORTEN[x.id].name).replace('{arbeit}',A.name).replace('{q}',x.q).replace('{vor}',x.vor)
    .replace('{stufe}',STUFEN[x.st].name).replace('{ans}',ANSPRUCH[x.st]).replace('{kosten}',eur(x.kosten)).replace('{menge}',A.menge.replace('{m}',pz(x.art==='laub'?LAUB_MENGE:AUSD_MENGE)));
  frageSheet(`<h3>${esc(A.titel)}?</h3>${F.map(x=>`<p>${esc(satz(x))}</p><div class="mitte"><button class="klein vb" data-a="${x.art==='laub'?'sommerHand':'ausduennen'}" data-id="${x.id}" ${S.geld<x.kosten?'disabled':''}>${esc(A.name)}: ${esc(SORTEN[x.id].name)}</button></div>`).join('')}
    ${rat?`<p class="mut">${esc(SOMMER_FUSS)}</p>`:''}<div class="btns"><button class="sec" data-a="close">Zurück</button><button data-a="sommerOhne">Weiter ohne</button></div>`)}
// Seit 16.8.2 (Bauplan 16.8, Entscheidung 2): Kurze Meldungen ohne Bild werden das Schild unten (schild), lange und solche mit Bild ein Info-Panel
// mit schlichtem Okay ohne Siegel. Wie bis 16.7, als jede Meldung das offene Fenster ersetzte, schließt das Schild ein offenes Fenster, nur ein Pflichtfenster bleibt.
// Seit 16.8.9 (Entscheidung 11.3): "Zu wenig Geld" ist immer eine Kurzmeldung, auch mit Bild, ein längerer Text darf dann zwei Zeilen haben und bleibt länger stehen.
function meldung(t,text,bild){
  MELD_N++;
  const zwg=t==='Zu wenig Geld', passt=schildPasst(t,text);
  if(!zwg&&(bild||!passt)) return openSheet(`${bild?sbild(bild):''}<h3>${esc(t)}</h3><p>${esc(text)}</p><div class="btns"><button class="sec" data-a="close">Okay</button></div>`);
  if($('#sheet').classList.contains('an')&&SART!=='pflicht') closeSheet();
  if(window.BOT) return;
  schild({h:`<div><b>${esc(t)}</b><small>${esc(text)}</small></div>`,ms:passt?3500:5000,art:'kurz',lang:!passt});
}
let SL=null;
function mengeSheet(o){
  SL=o; const st=o.step||1, rs=o.rangeStep||st, max=Math.floor(o.max/rs)*rs;
  // Seit 16.8.4 (Bauplan 16.8, Entscheidung 9): Rückfrage im neuen Stil, Kennungen und Befehle wie bisher. Der Knopf trägt das Wachssiegel, weil er
  // etwas Verbindliches auslöst, nur beim Zwischenschritt (o.vb 0, Kreditbetrag) nicht.
  frageSheet(`${o.bild?sbild(o.bild):''}<h3>${esc(o.titel)}</h3>${o.text?`<p class="mut">${o.text}</p>`:''}<div class="slval" id="slv"></div>
  <input type="range" id="slr" min="${o.min||0}" max="${max}" step="${rs}" data-st="${st}" value="${Math.min(max,o.start==null?max:o.start)}">
  ${o.wahl?`<div class="chips swahl">${o.wahl.map(([w,x])=>`<button class="chip${w===o.w?' an':''}" data-a="slWahl" data-id="${w}">${x}</button>`).join('')}</div>`:''}
  <div class="btns"><button class="klein" data-a="slMinus">− ${(o.zahl||num)(st)}</button><button class="klein" data-a="slPlus">+ ${(o.zahl||num)(st)}</button></div>
  <div class="btns"><button class="sec" data-a="close">Abbrechen</button><button id="slok" ${o.vb===0?'':'class="vb" '}data-a="slOk">${esc(o.okText)}</button></div>`);
  $('#slr').addEventListener('input',slUpd); slUpd(); if(o.ueber) SUEBER=1;
}
function slUpd(){if(!SL)return;const n=+$('#slr').value;$('#slv').innerHTML=SL.info(n);$('#slok').disabled=n<=0}
// Hinweis mit dem direkten Weg zum Arbeitsamt, für alles, was an fehlenden Leuten scheitert. text ist fertiges HTML.
// Seit 16.9.6 (Bauplan 16.9, Fund 3): als Rückfrage (frageSheet) wie in Maiks Liste "Was wohin gehört", Knöpfe unverändert.
function leuteSheet(titel,text){frageSheet(`${sbild('arbeit')}<h3>${esc(titel)}</h3>${text}
  <div class="kv"><span>Angebot Erntehelferinnen</span>${lohnAngebot('helfer')}</div><div class="kv"><span>Angebot Kellerleute</span>${lohnAngebot('lagerarb')}</div>
  <div class="btns"><button class="sec" data-a="close">Zurück</button><button data-a="arbeitsamt">Zum Arbeitsamt</button></div>`)}

/* ================= Aktionen ================= */
const AKT={
  buch(d){BUCH=d.id||''; buchZeig()},
  buchZu(){BUCH=null; buchZeig(); fuehrerZeig()},
  // Version 8.1: Knöpfe der Sprechblase. "Zeig mir, wo" springt zum Ort und lässt dort golden leuchten, aufgeklappt wird nichts.
  // Seit 17.9.8 (Annahme 6): danach neu zeichnen, damit die grüne Zeile auf dem Klemmbrett mit verschwindet. render() holt die nächste Blase (fuehrerZeig).
  fuOk(){fuFertig(); FU_RUHE=Date.now()+350; const y=window.scrollY; render(); window.scrollTo(0,y)},
  fuStell(d){const f=S.fu; f.an=d.id==='aus'?0:1; f.nur=d.id==='neu'?1:0;
    // Seit 10.3 (C21): Wer ab dem dritten Jahr auf "Alle Tipps" stellt, bekommt den Fahrplan der ersten zwei Jahre nicht nachgeliefert.
    if(d.id==='alle'&&monatNr()>=24){FU_PLAN.forEach(id=>{if(!f.ges.includes(id)) f.ges.push(id)}); f.q=f.q.filter(id=>!FU_PLAN.includes(id))}
    if(!f.an){FU_PAUSE=false; fuehrerWeg()} else if(FU_AKT&&!fuErlaubt(FU_AKT)) fuehrerWeg(); save(); const y=window.scrollY; render(); window.scrollTo(0,y)},
  // Seit 12.7.2: "Tipps von vorn" leert auch den Verlauf (vl), was fuAlt als erledigt einträgt, zählt nicht mit.
  fuVorn(){const f=S.fu; if(!f||!f.an) return; const n=fuAlt(); n.an=f.an; n.nur=f.nur; n.geld=f.geld; n.rm=f.rm||{};
    // Seit 12.8: Die Siegel-Blasen sind Anlässe und kommen nicht noch einmal.
    n.h0=f.h0; n.m5m=f.m5m; for(const id of ['m5','m6']) if(f.ges.includes(id)&&!n.ges.includes(id)) n.ges.push(id); n.vl=n.ges.length; n.sp={}; S.fu=n; fuehrerWeg(); FU_PAUSE=false; save(); render();
    meldung('Tipps von vorn','Warnungen und Kniffe kommen wieder, sobald sie passen. In den ersten zwei Jahren kommt auch der Rest des Fahrplans.')},
  // Seit 10.2.1: "Zeig mir, wo" klappt die Blase zum Kopf zusammen, statt sie abzuhaken. Weg ist sie erst mit "Verstanden" oder wenn die Aufgabe erledigt ist.
  // Seit 12.7: "Zeig mir, wo" geht auch bei älteren Tipps aus dem Verlauf. Beim neuen Tipp gilt er damit als gelesen (FU_WO).
  fuWo(d){const id=d&&d.id||FU_AKT, z=FU_ZEIG[id]; if(!z) return; fuBlaseZu(); if(id===FU_AKT) FU_WO=true; FU_PAUSE=true; fuKopfStell(); if(z.tab){geh(z.tab,z.sub); if(z.tab==='buero'&&!z.sub){const m=/data-id="(\w+)"/.exec((z.sel||[])[0]||''); if(m&&BUERO_WO[m[1]]) SUB=BUERO_WO[m[1]]} render();
    // Seit 16.5.2: z.karte klappt die Karte auf, in der der Knopf steht (Keller), offen ist wie beim Tipp nur diese eine.
    // Seit 16.5.5 darf z.karte eine Funktion sein (die Weinkarte im Lager hängt am Wein).
    const ka=typeof z.karte==='function'?z.karte():z.karte;
    if(ka&&document.getElementById('wb_'+ka)){for(const x of [...FI_AUF]) if(x.startsWith('wb:')) FI_AUF.delete(x); FI_AUF.add('wb:'+ka); render()} window.scrollTo(0,0)} setTimeout(()=>fuLeuchte(z),z.tab?120:0)},
  // Seit 12.7 (Maik 20.11.2026): Ein Tipp auf den Kopf in der Statusleiste öffnet die Blase jederzeit, noch ein Tipp klappt sie zu.
  // Wie ein Tipp daneben: Wer zuklappt, bekommt den nächsten Tipp erst mit dem Tipp danach (FU_PAUSE).
  fuKopf(){if(FU_OFFEN){fuBlaseZu(); FU_PAUSE=true} else fuOeffne()},
  // Seit 17.3.3.3: grüne Zeile des Spielführers auf dem Klemmbrett, öffnet die Blase mit dem offenen Tipp oder holt den nächsten aus der Warteschlange.
  fuZeile(){FU_PAUSE=false; if(FU_OFFEN) return; if(FU_AKT) fuOeffne(); else{FU_RUHE=0; fuehrerZeig()}},
  fuZu(){fuBlaseZu(); FU_PAUSE=true},
  // Blättern: ‹ zurück in der Zeit, › stößt beim neuesten an die Wand. Der Kopf oben wechselt das Gesicht (Entscheidung 13).
  fuBlatt(d){const L=fuListe(); FU_POS=clamp(FU_POS+(+d.id),0,L.length-1); fuBlase(); fuKopfStell()},
  // Leiste mit Gesichtern: zeigt nur die Tipps dieses Sprechers, beim neuesten.
  fuFilter(d){FU_FILTER=d.id; FU_POS=fuListe().length-1; fuBlase(); fuKopfStell()},
  fuBuch(d){BUCH=d.id||''; buchZeig()},
  // Seit 17.3.6.1 (Maik 01.12.2026, Entscheidung 6) ist "Dein Stand" (geldInfo, seit 8.0.1) aufgeteilt auf Bank, Rang-Block und Einstellungen, das Fenster und zurBank entfallen.
  // Version 7.6: Wetter oben links als Blatt.
  // Seit 17.3.2.5 (Annahme 7): Tipp aufs Rang-Schild der Kopfzeile führt aufs Klemmbrett, seit 17.3.3.4 klappt es dort den Rang-Block auf.
  // Erst den Ort wechseln (render schließt dabei alle Karten und spielt den Ton des Klemmbretts), dann die Karte öffnen, wie bueroKarte.
  rangSchild(){const da=TAB==='gut'&&SUB==='aktuell'; geh('gut','aktuell'); if(da) fx('menue'); render(); FI_AUF.clear(); fuGeldGesehen(); FI_AUF.add('wb:rang'); render(); window.scrollTo(0,0)},
  // Seit 17.3.3.4: Rang-Knopf auf dem Klemmbrett klappt den Rang-Block auf und zu, wie eine Karte. Er ersetzt "Dein Stand" (geldInfo), deshalb zählt er für e1-06.
  kbRang(){if(!FI_AUF.has('wb:rang')) fuGeldGesehen(); AKT.karte({id:'rang'})},
  gebietSb(){openSheet(gebietPanel())},
  wetterInfo(){fx('menue'); const kv=(a,x)=>`<div class="kv"><span>${a}</span><span>${x}</span></div>`;
    openSheet(`<h3>🌤️ Wetter</h3>${kv('Gebiet',R().name)}${kv('Heute, '+MON[S.monat],wetterText())}${kv('Vorhersage '+MON[(S.monat+1)%12],progText())}<p class="mut" style="margin:10px 0 0">Die Vorhersage stimmt meistens, aber nicht immer.</p><div class="btns"><button class="sec" data-a="close">Okay</button></div>`)},
  fi(d,e){const f=e.target.closest('.fen'), b=f.querySelector('.fi'), x=f.querySelector('.finfo'), auf=x.hidden; x.hidden=!auf; b.classList.toggle('an',auf); b.setAttribute('aria-expanded',auf); if(auf) FI_AUF.add(d.id); else FI_AUF.delete(d.id)},
  // Zugeklappter Teil eines Fensters (Steckbrief im Weinberg): auf und zu ohne neues Zeichnen, offen bleibt er bis zum Ortswechsel.
  klapp(d,e){const b=e.target.closest('button'), x=b.closest('.fen').querySelector('.fklapp'), auf=x.hidden; x.hidden=!auf; b.textContent=auf?d.auf:d.zu; if(auf) FI_AUF.add(d.id+'+'); else FI_AUF.delete(d.id+'+')},
  // Seit 17.3.7.1: Ein Tipp auf ein Gebiet wählt es und klappt seine Karte auf (zu bleibt sie nur, wenn sie schon gewählt und offen war).
  region(d){neuLies();NEU.region=d.id;const y=window.scrollY;if(!FI_AUF.has('wb:g_'+d.id)) return AKT.karte({id:'g_'+d.id});render();window.scrollTo(0,y)},
  neuOpt(d){if(d.k==='schwer'&&d.v===MEISTER_STUFE&&!meisterFrei()) return; neuLies();NEU[d.k]=d.v;const y=window.scrollY;render();window.scrollTo(0,y)},
  // Seit 7.9: Namen im Büro nachtragen (alte Spielstände oder leer gelassen).
  bAnrede(d,e){for(const b of e.target.closest('.zwei').children) b.classList.toggle('an',b.dataset.v===d.v)},
  namenJa(){const i=($('#bnI').value||'').trim().slice(0,30), g=($('#bnG').value||'').trim(), a=document.querySelector('#bnA .an'); if(!i) return meldung('Dein Name fehlt','Trag oben deinen Namen ein, dann speichere noch einmal.'); S.ich=i; if(g&&g!==S.name) S.name=g.slice(0,NAME_MAX); S.anrede=a&&a.dataset.v==='w'?'w':'m'; save(); render()},
  start(){neuLies();neuesSpiel();window.scrollTo(0,0)},
  // Seit 17.8.3 (Bauplan 17.8.3, Annahme 2): Hast du die Spitzenlage ersteigert, zeigt die Meldung Timos knorrigen Rebstock (feier-grandcru), das berühmte Stück Land.
  auktion(){
    const a=S.auktion; if(!a) return;
    // Angekündigt: nur der Hinweis, geboten wird erst nächsten Monat.
    if(a.phase===0) return openSheet(`${sbild(a.spitze?'spitzenlage':'auktion')}<h3>🔨 Auktion im ${MON[(S.monat+1)%12]}</h3><p>${losText(a)} ${WO[S.region]} kommen nächsten Monat unter den Hammer. ${losLage(a).satz} Startgebot ${eur(a.start)}, geboten wird in Schritten von ${eur(a.schritt)}.</p>
      <p class="mut">${S.rang<R_AUKTION?`Mitbieten darfst du ab dem Rang ${RAENGE[R_AUKTION].name}.`:aukDeckel(a)?`${AUK_ZU_GROSS} ${aukDeckel(a)}`:`${aukZeichen(a,a.start)?aukZeichen(a,a.start)+' ':''}Mitgehen kannst du bis Konto plus freier Kreditrahmen, gerade sind das ${eur(Math.max(0,aukLimit()))}.`}</p><div class="btns"><button class="sec" data-a="close">Okay</button></div>`);
    if(S.rang<R_AUKTION) return;
    if(a.ende) return openSheet(`${sbild(a.spitze?(a.ende==='du'?'feier-grandcru':'spitzenlage'):'auktion')}<h3>🔨 Auktion beendet</h3><p>${esc(a.text)}</p><div class="btns"><button class="sec" data-a="close">Okay</button></div>`);
    // Seit 11.5 (Teil B): Passt das Los nicht unter den Deckel, gibt es nur die Erklärung. Die anderen machen es zum Monatswechsel unter sich aus.
    if(aukDeckel(a)) return openSheet(`${sbild('auktion')}<h3>🔨 Auktion: ${losText(a)} ${WO[S.region]}</h3><p>${AUK_ZU_GROSS} ${aukDeckel(a)}</p><p class="mut">${a.fuehrer?'Höchstgebot':'Startgebot'} ${eur(a.gebot)}${a.fuehrer?' von '+esc(a.fuehrer):''}.</p><div class="btns"><button class="sec" data-a="close">Okay</button></div>`);
    const x=aukNaechstes(), lim=aukLimit();
    frageSheet(`${sbild(a.spitze?'spitzenlage':'auktion')}<h3>🔨 Auktion: ${losText(a)} ${WO[S.region]}</h3>
      <p class="mut">${losLage(a).satz} Im Saal sitzen außer dir ${a.bieter.length} Bieter. Wie weit sie gehen, verrät keiner.</p>
      <div class="gebot"><span class="mut">${a.fuehrer?'Höchstgebot':'Startgebot'}</span><b>${eur(a.gebot)}</b><span>${a.fuehrer?'von '+esc(a.fuehrer):'noch kein Gebot'}</span></div>
      ${a.text?`<p>${esc(a.text)}</p>`:''}
      ${aukZeichen(a,x)?`<p>${aukZeichen(a,x)}</p>`:''}
      <p class="mut">Du kannst bis ${eur(Math.max(0,lim))} mitgehen (Konto plus freier Kreditrahmen).</p>
      <div class="mitte"><button class="leise" data-a="aukRaus">Aussteigen</button></div>
      <div class="btns"><button class="sec" data-a="close">Später</button><button class="vb" data-a="bieten" ${aukPreis(x,a)>lim?'disabled':''}>Bieten: ${eur(x)}</button></div>`);
  },
  bieten(){
    const a=S.auktion; if(!a||a.ende||a.phase===0||S.rang<R_AUKTION||aukDeckel(a)) return;
    // Seit 14.4.5: Über der Schwelle zahlst du beim Zuschlag das Gebot mal Aufschlag (aukPreis), geboten wird im Saal für alle gleich.
    const x=aukNaechstes(), px=aukPreis(x,a); if(px>aukLimit()) return;
    const K=a.bieter.filter(b=>b.limit>=x+a.schritt);
    if(K.length){
      const b=K[rint(0,K.length-1)], sprung=Math.random()<.2&&b.limit>=x+2*a.schritt?2:1;
      a.gebot=x+sprung*a.schritt; a.fuehrer=b.name; a.text=`Du bietest ${eur(x)}. ${b.name} geht sofort drüber.`;
    }else{
      a.gebot=x; a.fuehrer='du'; a.ende='du'; S.geld-=px; a.preisDu=px; landDazu(a.lage||'einfach',a.ha); if(a.lage==='sued') aukGlueck(); fx('hammer',3);
      a.text=`Zum Ersten, zum Zweiten, zum Dritten! ${losText(a)} gehören dir für ${eur(px)}. +${ruhm(2*(3+Math.min(a.ha,7)))} Ansehen. Dein Weingut hat jetzt ${S.ha}\u00a0Hektar.`;
      // Seit 14.4.4: Die Spitzenlage ist ein eigener Weinberg (slKauf), fertig bepflanzt.
      if(a.spitze){S.spitze=1; slKauf(); a.text+=` Die Spitzenlage gehört dir: +${ruhm(SPITZE_ANS)} Ansehen. Sie steht fertig bepflanzt als eigener Weinberg da, dort ist es ${KLIMA_WORT.spitzenlage} als am einfachen Hang.`}
      if(S.geld<0) a.text+=` Dein Konto steht jetzt im Minus, das kostet 1 % Zinsen im Monat. Ein Kredit bei der Bank kostet nur ${Math.round(ZINS*100)} % im Jahr.`;
    }
    save();render();AKT.auktion();
  },
  aukRaus(){const a=S.auktion; if(!a||a.ende||a.phase===0) return; aukOhneDich(); if(S.fu&&a.ende!=='niemand'&&S.fu.auk==null) S.fu.auk=monatNr(); if(a.ende!=='niemand') fx('hammer',3); a.text='Du steigst aus. '+a.text; save();render();AKT.auktion()},
  wettbewerb(){
    const w=S.wett; if(!w||w.fertig) return;
    const land=w.typ==='land', e=w.ein, ls=S.rang>=wettRang()?S.lots.filter(wettFaehig).sort((a,b)=>juryGrund(b,!land)-juryGrund(a,!land)):[]; // seit 14.5.7 nach den Punkten der Jury
    const welt=w.typ==='welt';
    wettSheet(`${sbild(welt?'weltweinschau':'praemierung')}<h3>${welt?'🌍':'🏅'} ${WETTNAME[w.typ]} ${S.jahr}</h3>
      ${e?`<p>Eingereicht: <b>${esc(e.name)}</b>. Das Ergebnis steht im nächsten Winzerboten. Bis zum Monatsende kannst du noch tauschen.</p>`:''}
      <p class="mut">${land?`Zugelassen sind angemeldete Prädikatsweine vom Jahrgang ${S.jahr-1}. Du reichst einen Wein ein, er bleibt dir erhalten.`:welt?`Neun Weingüter aus aller Welt sind zu Gast auf dem Dorfplatz. Zugelassen sind verkaufsreife Prädikatsweine und Sekte aus der Flasche, auch gereifte und schon prämierte. Derselbe Wein darf jedes Jahr wieder antreten, Medaille und Punkte bekommt er aber nur beim ersten Mal. Platz 1 macht dich ${anr('zum Ehrenpräsidenten','zur Ehrenpräsidentin')}.`:'Alle Winzer treten gegeneinander an. Zugelassen sind verkaufsreife Prädikatsweine und Sekte aus der Flasche, auch gereifte und schon prämierte. Aufs Treppchen kommt jeder Wein hier nur einmal.'}</p>
      ${S.rang<wettRang()?`<div class="card mut">Mitmachen darfst du ab dem Rang ${RAENGE[wettRang()].name}.</div>`:ls.length?ls.map(l=>`<button class="wahl ${e&&e.id===l.id?'an':''}" data-a="wahlSetz" data-ziel="wettJa" data-id="${l.id}"><b>${dot(l.sorte)}${esc(lotName(l))}</b><br><span class="mut">${juryText(l,!land)}</span></button>`).join(''):`<div class="card mut">Du hast gerade keinen zugelassenen Wein.${land?' Meldest du diesen Monat noch einen Prädikatswein vom letzten Jahrgang an, kannst du teilnehmen.':''}</div>`}
      <div class="btns"><button class="sec" data-a="close">${e||!ls.length?'Schließen':'Später'}</button>${ls.length?wahlKnopf('Einreichen'):''}</div>`,'frage');
  },
  // Seit 13.6.3: Anmeldung zur Weltweinschau, nur im Januar, nur Weine der Klasse, die dran ist. Die Punkte stehen beim Anmelden fest.
  schau(){
    const s=S.schau; if(!s) return; const K=KRONEN[s.kl], e=s.ein, an=schauAnm(), ls=an?S.lots.filter(l=>schauFaehig(l)).sort((a,b)=>schauPunkte(b)-schauPunkte(a)):[];
    wettSheet(`${sbild('weltweinschau')}<h3>${K.sym} ${WETTNAME.welt} ${S.jahr}: ${K.name}</h3>
      ${e?`<p>Angemeldet: <b>${esc(e.name)}</b>. Die Schau ist im ${MON[WELT_MONAT]}, das Ergebnis steht im Winzerboten danach.${an?' Bis zum Monatsende kannst du noch tauschen.':''}</p>`:''}
      <p class="mut">${kroneText(K)} Zugelassen sind verkaufsreife Weine aus der Flasche, nicht gepanscht und lange genug gelagert, auch gereifte und schon prämierte. Es zählen die Punkte. Als Favorit gilt ${esc(s.feld.find(x=>x.fav).name)}.</p>
      ${kroneFehlt(s.kl).length?`<div class="card rot">${esc(kroneFehltText(s.kl))}</div>`:''}
      ${!an?'':ls.length?ls.map(l=>`<button class="wahl ${e&&e.id===l.id?'an':''}" data-a="wahlSetz" data-ziel="schauJa" data-id="${l.id}"><b>${dot(l.sorte)}${esc(lotName(l))}</b><br><span class="mut">${juryText(l,1)}</span></button>`).join(''):kroneFehlt(s.kl).length?'':`<div class="card mut">Du hast gerade keinen zugelassenen Wein für die ${K.name}.</div>`}
      <div class="btns"><button class="sec" data-a="close">${e||!ls.length?'Schließen':'Später'}</button>${an&&ls.length?wahlKnopf('Anmelden'):''}</div>`,'frage');
  },
  schauJa(d){
    const l=lot(d.id); if(!schauEinreichen(l)) return; fx('korken'); save(); render();
    wettSheet(`${sbild('weltweinschau')}<h3>🌍 Angemeldet</h3><p>${esc(S.schau.ein.name)} tritt im ${MON[WELT_MONAT]} bei der Weltweinschau um die ${KRONEN[S.schau.kl].name} an.</p><div class="btns"><button class="sec" data-a="close">Okay</button></div>`);
  },
  // Einreichen: Die Punkte stehen jetzt fest, gewertet wird beim Monatswechsel.
  wettJa(d){
    const l=lot(d.id), w=S.wett; if(!w||w.fertig||S.rang<wettRang()||!wettFaehig(l)) return;
    fx('korken'); w.ein={id:l.id,name:lotName(l),p:wettPunkte(l),sorte:l.sorte,stufe:l.stufe,sekt:l.sekt?1:0}; save(); render();
    wettSheet(`${sbild(w.typ==='welt'?'weltweinschau':'praemierung')}<h3>🏅 Eingereicht</h3><p>${esc(w.ein.name)} steht bei der Jury ${w.typ==='land'?'der Landesprämierung':w.typ==='welt'?'der Weltweinschau':'des Bundeswettbewerbs'}. Probiert wird diesen Monat, das Ergebnis steht im nächsten Winzerboten.</p><div class="btns"><button class="sec" data-a="close">Okay</button></div>`);
  },
  ladenAngebot(d){
    const r=d.id, la=S.laeden[r], ls=S.lots.filter(l=>ladenPasst(l,r)).sort((a,b)=>ladenPreis(b,r)-ladenPreis(a,r));
    frageSheet(`${sbild('laden')}<h3>Weinhandlung ${WO[r]}</h3><p class="mut">Sucht nur <b>${wunschName(la.wunsch)}</b> und nimmt noch ${num(la.rest)} Flaschen. Zum Vergleich steht der beste Preis im Großhandel dabei.</p>${ls.length?'':`<div class="card mut">Gerade hast du ${WUNSCH[la.wunsch]?`keinen ${WUNSCH[la.wunsch]}`:'keinen passenden Wein'} für diese Weinhandlung.</div>`}
      ${ls.map(l=>`<button class="wahl" data-a="ladenVerkauf" data-id="${l.id}" data-r="${r}"><b>${dot(l.sorte)}${esc(lotName(l))}</b><br><span class="mut">${num(l.liter)} Flaschen · hier ${eur2(ladenPreis(l,r))} · Großhandel ${eur2(wege(l)[0].p)}</span></button>`).join('')}
      <div class="btns"><button class="sec" data-a="close">${ls.length?'Später':'Schließen'}</button></div>`);
  },
  ladenVerkauf(d){
    const l=lot(d.id), la=S.laeden[d.r], p=ladenPreis(l,d.r), max=Math.min(l.liter,la.rest);
    mengeSheet({titel:`${lotName(l)} an die Weinhandlung`,bild:'laden',text:`${eur2(p)} je Flasche, höchstens ${num(la.rest)} Flaschen. Die Weinhandlung zahlt immer voll, der Großhandel merkt davon nichts.`,max,rangeStep:1,step:max>200?10:1,start:max,okText:'Verkaufen',
      info:n=>`<b>${num(n)} Flaschen</b>bringt dir ${eur(erloes(n*p))}${rufTxt()}`,
      ok:n=>{kassiere(erloes(n*p));kompVerkauf(l,n);la.rest-=n;l.liter-=n;if(l.liter<=0)S.lots=S.lots.filter(x=>x!==l)}});
  },
  // Seit 16.2.2: Aus dem Klemmbrett (Aktuelles) führt der Reiter Weingut zum Start des Weinguts, er springt dort nicht nur nach oben.
  // Seit 16.6.1 (Bauplan 16.6, Entscheidung 1): Der Reiter Stadt landet auf dem Stadtplatz, nicht im Rathaus.
  tab(d,e){if(d.id===TAB&&!d.sub&&!imKlemm()&&window.scrollY>20){window.scrollTo({top:0,behavior:'smooth'});return} geh(d.id,d.sub||(d.id==='stadt'?'platz':''));render();window.scrollTo(0,0)},
  infoWeiter(){
    const el=$('#info'); if(!el||el.classList.contains('aus')) return;
    el.classList.add('aus');
    // Seit 7.2 kommt nach einem Aufstieg erst die Feier, dann Aktuelles.
    // Seit 7.7 beginnt jede Feier mit der Bild-Bühne.
    // Seit 9.0 kommt bei einem Aufstieg vorher die Szene "Dein Weingut wächst" (FSTUFE -1).
    // Seit 10.2 kommt auch vor der Chronik eine Feier: die Übergabe am Küchentisch.
    setTimeout(()=>{if(S.ende&&!endeFeier()) TAB='ende'; else if(S.feier){TAB='feier'; FSTUFE=wgAuf(S.feier)?-1:0} else geh('gut','aktuell'); render();window.scrollTo(0,0);schnitt()},matchMedia('(prefers-reduced-motion:reduce)').matches?0:450);
  },
  wachsAlle(){feierStopp(); const el=$('#feier'); if(el) el.classList.add('neu')},
  feierBuehne(){feierStopp(); FSTUFE=0; render(); schnitt()},
  feierAlle(){const el=$('#feier'), k=$('#feier .fkarte'); if(!el||!k) return; el.classList.add('alle'); k.scrollTop=k.scrollHeight},
  feierWeiter(){feierStopp(); FSTUFE=1; render(); schnitt()},
  weltWeiter(){feierStopp(); FSTUFE++; render(); schnitt()},
  // Version 9.0: Stufe im Fenster "Mein Weingut" wählen, ohne das Büro neu zu zeichnen.
  wgSt(d){wgSicht().st=+d.st; wgZeig()},
  // Nach dem Anstoßen geht es zu Aktuelles, nach dem Kaufvertrag zur ersten Ausgabe vom Winzerboten.
  feierEnde(){
    const el=$('#feier'); if(!el||el.classList.contains('aus')) return;
    const start=S.feier&&S.feier.start, sp=S.feier&&S.feier.spende, w=S.feier&&S.feier.welt, amt=w==='brief';
    // Seit 10.2.1: Nach dem Kaufvertrag erst die Szene vom Hof im Sommer zum Startmonat, dann der Winzerbote.
    if(start&&FSTUFE!==-1){feierStopp(); FSTUFE=-1; render(); window.scrollTo(0,0); schnitt(); return}
    feierStopp(); if(!start&&w!=='ende') fx('korken'); S.feier=null; const nach=!start&&!sp&&!amt&&w!=='ende'&&feierNach(); save(); el.classList.add('aus');
    // Seit 10.2: Nach dem Brief geht es ins Rathaus, nach der Übergabe zur Chronik. Seit 13.6.3 wird vor der Schau angemeldet, danach geht es zu Aktuelles.
    setTimeout(()=>{if(nach){TAB='feier'; FSTUFE=wgAuf(S.feier)?-1:0} else if(start) TAB='monat'; else if(w==='ende') TAB='ende'; else if(sp||amt) geh('stadt','amt'); else geh('gut','aktuell'); render();window.scrollTo(0,0);schnitt()},matchMedia('(prefers-reduced-motion:reduce)').matches?0:450);
  },
  urkunde(d){
    const e=(S.ehrungen||[])[+d.n]; if(!e) return; const i=urkRang(e);
    openSheet(`<h2>🎖️ ${esc(e.w&&RAENGE[i].w||RAENGE[i].name)}</h2>${urkHtml(i,e.m||0,e.j||S.jahr,'gross','n' in e?e:{n:'',w:0})}${e.x?`<div class="mut" style="margin:10px 0">${esc(e.x)}</div>`:''}<div class="btns"><button class="sec" data-a="close">Schließen</button></div>`,'auf');
  },
  // Version 8.2: Spenden im Rathaus, die Ehrungen dafür im Büro, Bank und Holzbogen zum Ansehen.
  spenden(){
    const s=spOffen(); if(!s) return; const D=SPENDEN[s], st=D.b/SP_TEIL, rest=D.b-spBezahlt(), max=Math.min(rest,Math.floor(Math.max(0,S.geld)/st)*st);
    if(max<=0) return meldung('Zu wenig Geld',`Die kleinste Rate sind ${eur(Math.min(st,rest))}. So viel ist gerade nicht auf deinem Konto.`,'amt');
    const t=steuerSchau();
    mengeSheet({titel:`Spende für ${D.z}`,bild:'amt',text:`Noch offen sind ${eur(rest)} von ${eur(D.b)}. Den Dank des Dorfs gibt es, sobald alles gezahlt ist. Steigst du vorher auf, verfällt der Rest.`,max,step:st,okText:'Spenden',
      info:n=>`<b>${eur(n)}</b>${n>=rest?'Damit ist die Spende voll.':`Danach sind noch ${eur(rest-n)} offen.`}<br><small>${spSteuerText(t,n)}</small>`,
      ok:n=>spZahle(n)});
  },
  // Version 10.1: Stiftung fürs Dorf (Raten wie bei den Spenden) und die freiwillige Übergabe im Fenster "Weinbauverband".
  stiften(){
    const s=stOffen(); if(!s) return; const D=SPENDEN[s], b=stPreis(s), st=b/SP_TEIL, rest=b-stBezahlt(), max=Math.min(rest,Math.floor(Math.max(0,S.geld)/st)*st);
    if(max<=0) return meldung('Zu wenig Geld',`Die kleinste Rate sind ${eur(Math.min(st,rest))}. So viel ist gerade nicht auf deinem Konto.`,'amt');
    const t=steuerSchau();
    mengeSheet({titel:`Stiftung: ${D.kurz}`,bild:'amt',text:`Die Stiftung holt die Spende für ${D.z} nach. Noch offen sind ${eur(rest)} von ${eur(b)}. Ansehen und Ehrung gibt es, sobald alles gezahlt ist.`,max,step:st,okText:'Einzahlen',
      info:n=>`<b>${eur(n)}</b>${n>=rest?'Damit ist die Stufe voll.':`Danach sind noch ${eur(rest-n)} offen.`}<br><small>${spSteuerText(t,n)}</small>`,
      ok:n=>stZahle(n)});
  },
  // Seit 13.6.4 gibt es keine freiwillige Übergabe mehr: Wer aufhören will, startet eine neue Partie (Maik 21.11.2026, Entscheidung 2).
  // Seit 11.7 (A24): Nachfolger wählen. Bei der freiwilligen Übergabe geht es danach gleich an den Küchentisch, zum Jahreswechsel erst mit dem Knopf im Winzerboten.
  nfArt(d){if(!nfOffen()) return; S.ende.nf.art=d.id==='s'?'s':'t'; zeigeNachfolger()},
  nfJa(){if(!nfOffen()) return; const n=(($('#nfname')||{}).value||'').trim().slice(0,20)||nfVorschlag(); nfBenennen(n); closeSheet(); save();
    if(S.ende.wie==='frei'){TAB='feier'; FSTUFE=0} render(); window.scrollTo(0,0); if(TAB==='feier') schnitt()},
  spEhre(d){
    const s=+d.n, e=(S.spenden||[]).find(x=>x.s===s); if(!e) return; const D=SPENDEN[s];
    openSheet(`<h2>🤝 ${esc(spKurz(s,e))}</h2>${spEhrHtml(s,'gross',e)}<p class="mut" style="margin:10px 0">${e.st?`Nachgeholt von der Stiftung im ${MON[e.m]} ${e.j}, für ${esc(D.z)}.${s===8?' Der Holzbogen kam mit.':''}`:`Gespendet für ${esc(D.z)} im ${MON[e.m]} ${e.j}. ${esc(D.lohn)}.`}</p>${s===8?spBogenHtml():s===7&&!e.st?`<div class="spbogen" style="background-image:url(bilder/${bankBild()}.jpg)"></div>${spBankTafel()}`:''}<div class="btns"><button class="sec" data-a="close">Schließen</button></div>`);
  },
  spBank(){openSheet(`<h3>🪑 Die Bank am Wanderweg</h3><div class="spbogen" style="background-image:url(bilder/${bankBild()}.jpg)"></div>${spBankTafel()}<p class="mut">Über der Spitzenlage, mit Blick über den Fluss ins Tal.</p><div class="btns"><button class="sec" data-a="close">Schließen</button></div>`)},
  spBogen(){openSheet(`<h3>🪵 Der Holzbogen</h3>${spBogenHtml()}<div class="btns"><button class="sec" data-a="close">Schließen</button></div>`)},
  // Seit 17.3.1: Keller und Lager sind ein Ort (Kellerei), "Zum Lager" rollt zum Teil, der bis 16.9 das Lager war.
  abfFenster(){if(einZu('abfuellen')) return; openSheet(abfFenster()); ABF_AUF=true},   // seit 17.3.5.2 aus der Karte Fässer, ein Fenster für von Hand und mit der Anlage
  // Seit 17.3.5.4: Ordnung je Wein weiterschalten (Behalten, Verkaufen, Reifen), seit 17.6.3.4 eine Regel für Managerin und Daueraufträge (mgrDarf). Behalten löscht den Eintrag wieder.
  ordnung(d){const l=lot(d.id); if(!l||l.status!=='flasche') return; const n={b:'v',v:'r',r:'b'}[l.ord||'b']; if(n==='b') delete l.ord; else l.ord=n; save(); const y=window.scrollY; render(); window.scrollTo(0,y)},
  // Seit 17.3.5.4: Angemeldet wird nur im Rathaus (Fenster-Plan, Prüfung), Kellerei und Kellerbuch springen zur Karte "Wein anmelden" und lassen den Wein leuchten.
  zumAnmelden(d){closeSheet(); geh('stadt','amt'); render(); FI_AUF.clear(); FI_AUF.add('wb:anmelden'); render(); const el=$('#wb_anmelden'); if(el) el.scrollIntoView({block:'start'});
    setTimeout(()=>fuLeuchte({sel:[d&&d.id?`[data-a="anmelden"][data-id="${d.id}"]`:'[data-a="anmelden"]']}),120)},
  zumGh(){closeSheet(); geh('stadt','handel'); render(); window.scrollTo(0,0)},   // seit 17.3.5.4 aus dem Kellerbuch
  zuBuch(){const el=document.getElementById('wb_wl_alle'); if(el) el.scrollIntoView({block:'start',behavior:'smooth'})},   // seit 17.3.5.1 aus der Karte Flaschen (bis dahin zuLager)
  sub(d){SUB=TAB==='stadt'&&d.id===SUB?'platz':d.id; render();window.scrollTo(0,0)},   // seit 17.9.7.3 bleibt ein zweiter Tipp im Büro im Bereich (keine Kacheln mehr)   // seit 16.6.1: zweiter Tipp auf die aktive Zunge der Stadt führt auf den Platz, seit 17.3.1 im Büro auf die großen Kacheln
  // Seit 11.2: Bereich im Büro wählen und die ganze Rangliste als Fenster von unten.
  buero(d){if(TAB==='buero'&&SUB===d.id) return; const gross=amKacheln(); geh('buero',d.id); FI_AUF.clear(); render(); if(gross) window.scrollTo(0,0)},   // seit 16.7.1 auch aus den großen Kacheln, seit 17.3.1 über geh
  rangliste(){openSheet(`<h3>Rangliste</h3><p class="mut">${GEGNER_AKT[aktNr()-1]}</p>${weltForm()?`<p class="mut">${weltFormZeile()}</p>`:''}<p class="mut">${RANGL_I}</p>${ranglisteHtml()}<div class="btns"><button class="sec" data-a="close">Okay</button></div>`)},
  arbeitsamt(){closeSheet();geh('stadt','arbeit');render();window.scrollTo(0,0)},
  // Seit 11.1 öffnet der Knopf im Kellerbuch das Weinkompendium. Der Name der Aktion bleibt, die Sprechblasen zeigen darauf.
  weinQual(){archivGeh('brett')},
  // Ein Tipp aufs Schild schiebt es weg, beim Siegel und beim Ruf schlägt er wie bisher das Siegelbrett auf (seit 16.8.2 über die Schlange).
  kompAuf(d){const kurz=d&&d.art==='kurz'; schildWeg(); if(S&&!kurz) kompAuf(d&&d.id)},
  kompKap(d){if(!KOMP_KAP.some(k=>k[0]===d.id)||KOMP_AKT===d.id) return; KOMP_AKT=d.id; render()},
  archivGeh(d){archivGeh(d.id)},
  kompEintrag(d){if(S&&KOMP[d.id]) kompAuf(d.id)},
  // Ein Wein aus dem Kellerbuch mit allen Angaben und den Knöpfen, die gerade passen.
  buchDetail(d){
    const l=lot(d.id); if(!l||l.status==='trauben') return;
    const fl=l.status==='flasche', L=l.stufe?lager(l):null, p=preis(l), W=wege(l), kn=[];
    if(!fl&&!l.stufe) kn.push(`<button data-a="zumAnmelden" data-id="${l.id}">Im Rathaus anmelden</button>`);   // seit 17.3.6.2 der Sprung ins Rathaus wie an Fässern und Kellerbuch (Anmelden nur im Rathaus)
    if(!fl&&l.stufe) kn.push(`<button data-a="abfuellen" data-id="${l.id}">Abfüllen (${num(l.liter)} Flaschen)</button>`);
    if(fl&&ladenFrei()) kn.push(l.regal?`<button data-a="regalRaus" data-id="${l.id}">Aus dem Regal nehmen</button>`:p?`<button data-a="regal" data-id="${l.id}">Ins Regal stellen</button>`:'');
    if(W.length&&!l.regal) kn.push(`<button data-a="verkaufen" data-id="${l.id}">Verkaufen ${W[0].flag} ${eur2(W[0].p)}</button>`);
    openSheet(`${sbild('kellerbuch')}${etikettHtml(l)}<h3>${dot(l.sorte)}${esc(lotName(l))}</h3>${l.stufe?'':'<div class="mut">Noch nicht angemeldet</div>'}${l.pansch?'<div class="rot">🤫 gepanscht</div>':''}${l.regal?'<div class="mut">🏪 Steht im Regal deiner Weinhandlung</div>':''}${medHtml(l)}${kompLotZeile(l)}
    <div class="kv"><span>Menge</span><span>${num(l.liter)} ${fl?'Flaschen':'l'}</span></div>
    <div class="kv"><span>Lagerort</span><span>${fl?'Flasche':'Fass'}</span></div>
    <div class="kv"><span>Lagert seit</span><span>${fl?l.flMonate:l.fassMonate} Monaten</span></div>
    <div class="kv"><span>Noch haltbar</span><span>${fl?(L.max===Infinity?'unbegrenzt':(L.max-l.flMonate)+' Monate'):(8-l.fassMonate)+' Monate im Fass'}</span></div>
    ${fl?`<div class="bar g"><i style="width:${L.max===Infinity?Math.min(100,l.flMonate/(L.min*3)*100):l.flMonate/L.max*100}%"></i></div>`:''}
    <div class="kv"><span>Öchsle bei der Lese</span><span>${l.oe}°</span></div>
    <div class="kv"><span>Qualität</span><span>${l.qp}</span></div>
    ${l.medP?`<div class="kv"><span>Medaillen</span><span>+${l.medP} Punkte · ${pz(l.medP*PUNKT_PREIS)} mehr Preis</span></div>`:''}
    ${l.sektP?`<div class="kv"><span>Hefelager</span><span>${l.sektP>0?'+':'−'}${Math.abs(l.sektP)} Punkte · ${pz(Math.abs(l.sektP)*PUNKT_PREIS)} ${l.sektP>0?'mehr':'weniger'} Preis</span></div>`:''}
    ${jhWein(l)?`<div class="kv"><span>Jahrhundertwein</span><span>${pz(JH_PREIS)} mehr Preis</span></div>`:''}
    <div class="kv"><span>Preis je Flasche</span><span>${p?eur2(p):fl?`reif in ${L.min-l.flMonate} Monaten`:'noch im Fass'}</span></div>
    ${p?`<div class="kv"><span>Gesamtwert</span><span>${eur(p*l.liter)}</span></div>`:''}
    ${kn.length?`<div class="btns">${kn.join('')}</div>`:''}<div class="btns"><button class="sec" data-a="close">Schließen</button></div>`);
  },
  // Version 7.8: Musik schaltet reihum an, kurz, aus. Beim Umschalten auf kurz kommt gleich eine Hörprobe.
  ton(d){if(d.id==='musik') TON.musik={an:'kurz',kurz:'aus',aus:'an'}[TON.musik]||'kurz'; else TON[d.id]=!TON[d.id];try{localStorage.setItem(TON_KEY,JSON.stringify(TON))}catch(e){}tonAn();musikStell(d.id==='musik');const y=window.scrollY;render();window.scrollTo(0,y)},
  /* ---- Spielstände ---- */
  menue(){if(S)save();closeSheet();S=null;START=null;render();window.scrollTo(0,0)},
  slotLaden(d){const o=lies(+d.id);if(!o)return;SLOT=+d.id;nimm(o);geh('gut');save();render();window.scrollTo(0,0)},
  slotNeu(d){SLOT=+d.id;START='neu';NEU=neuStart();for(const x of [...FI_AUF]) if(x.startsWith('wb:')) FI_AUF.delete(x);FI_AUF.add('wb:neu_namen');render();window.scrollTo(0,0)},   // seit 17.3.7.1 mit offenen Namen
  slotWegFrage(d){
    const o=lies(+d.id); if(!o) return;
    frageSheet(`<h3>Spielstand ${+d.id+1} löschen?</h3><p>${esc(o.name)}, ${esc(MON[o.monat]||'')} ${esc(o.jahr)}. Das lässt sich nicht rückgängig machen. Sichere ihn vorher als Datei, wenn du ihn behalten willst.</p><div class="btns"><button class="sec" data-a="close">Abbrechen</button><button class="warn" data-a="slotWeg" data-id="${+d.id}">Ja, löschen</button></div>`);
  },
  slotWeg(d){closeSheet();try{localStorage.removeItem(KEYS[+d.id])}catch(e){}render()},
  slotSichern(d){
    if(S&&+d.id===SLOT) save(); // seit 8.3, damit die Spielzeit bis jetzt mitgeht
    const o=lies(+d.id); if(!o) return;
    const a=document.createElement('a'), url=URL.createObjectURL(new Blob([JSON.stringify({...o,album:kompAlbumLies(),...(meisterFrei()?{meister:1}:{})})],{type:'application/json'}));
    a.href=url; a.download=`Öchsle ${String(o.name).replace(/[^\wäöüÄÖÜß -]/g,'').trim()||'Spielstand'} ${o.jahr}-${String(o.monat+1).padStart(2,'0')}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),5000);
  },
  slotDatei(d){ZIEL=+d.id;const f=$('#datei');f.value='';f.click()},
  close(){closeSheet()},
  // Seit 16.8.5 (Bauplan 16.8, Entscheidung 5): Auswahl in zwei Schritten. Ein Tipp auf eine Zeile wählt nur (hervorgehoben), erst der Knopf mit dem
  // Wachssiegel (#wahlok aus wahlKnopf) ruft den bisherigen Befehl (data-ziel) mit den Angaben der Zeile. Die Befehle selbst bleiben, wie sie sind.
  wahlSetz(d,e){const b=e&&e.target.closest('[data-a="wahlSetz"]'), ok=$('#wahlok'); if(!b||!ok||b.disabled) return;
    document.querySelectorAll('#sheet [data-a="wahlSetz"]').forEach(x=>x.classList.toggle('an',x===b)); ok.dataset.wahl=JSON.stringify(Object.assign({},b.dataset)); if(b.dataset.knopf) ok.textContent=b.dataset.knopf; ok.disabled=false},
  wahlOk(){const ok=$('#wahlok'); if(!ok||!ok.dataset.wahl) return; const d=JSON.parse(ok.dataset.wahl), f=AKT[d.ziel]; delete d.a; delete d.ziel; delete d.knopf; if(f) f(d)},
  // Seit 16.1: Sorten-Karte auf- und zuklappen, offen ist immer nur eine, die offene noch einmal antippen klappt sie zu (Entscheidung 3).
  karte(d){if(!S) neuLies();   // seit 17.3.7.1: vor der Partie die Namen sichern, bevor die Karte sie neu zeichnet
    const k='wb:'+d.id, auf=FI_AUF.has(k); for(const x of [...FI_AUF]) if(x.startsWith('wb:')) FI_AUF.delete(x); if(!auf) FI_AUF.add(k);
    render(); const el=$('#wb_'+d.id); if(el&&!auf){const r=el.getBoundingClientRect(), top=($('#top')||{}).offsetHeight||0; if(r.top<top+8||r.top>innerHeight*.45) window.scrollBy(0,r.top-top-14)}},
  bInfo(d){openSheet(wbPanel(d.id))},
  // Seit 17.3.2.2 (Bauplan 17.3.2, Annahme 4): Tipp aufs Bild einer Karte zeigt es groß über allem, ein Tipp oder Wischen schließt (vollbildZu).
  vollbild(d){const v=$('#vollbild'); if(!v) return; v.querySelector('img').src=d.bild; v.querySelector('p').textContent=d.titel||''; v.hidden=false; void v.offsetWidth; v.classList.add('an')},
  vollbildZu(){const v=$('#vollbild'); if(!v||v.hidden) return; v.classList.remove('an'); v.hidden=true; v.querySelector('img').removeAttribute('src')},
  // Seit 16.7.5: die graue Aufgabe "Trag deinen Namen ein" im Klemmbrett führt in die Familie und klappt die Karte "Deine Namen" auf.
  namenGeh(){bueroKarte('familie','namen')},
  maschKaufen(){frageSheet(maschKaufFenster())},
  // Seit 16.5.2: Sprung aus der Karte "Wein abfüllen" zum Knopf "Maschine kaufen" im Betrieb, gekauft wird nur dort (Entscheidung 1.4).
  abfZumKauf(){closeSheet(); geh('gut','masch'); render(); if($('#wb_ein_maschinen')){FI_AUF.add('wb:ein_maschinen'); render()} setTimeout(()=>fuLeuchte({sel:['[data-a="maschKaufen"]']}),120)},   // seit 16.4.6, das Fenster mit allen Maschinen (Annahme 4)
  bMehr(d){const L=wbMehrListe(d.id); if(!L.length) return; openSheet(`<h3>${dot(d.id)}${wbT(WB_TEXT.mehrKopf,{sorte:esc(SORTEN[d.id].name)})}</h3><div class="wbmehr">${L.join('')}</div><div class="btns"><button class="sec" data-a="close">Zurück</button></div>`)},
  // Knöpfe aus "Mehr" rufen die bisherigen Befehle. Nach einem Schalter im Einsatzplan kommt "Mehr" wieder, sofern kein Hinweis offen ist.
  mehrTu(d){const x=d.x, id=d.id, m0=MELD_N; if(!['formAendern','roden','einsatz','schneider','planSetz','anschnittWahl'].includes(x)) return; closeSheet(); AKT[x](Object.assign({},d));
    if((x==='schneider'||x==='planSetz')&&!$('#sheet').classList.contains('an')&&MELD_N===m0) AKT.bMehr({id})},
  slMinus(){const r=$('#slr');r.value=Math.max(+r.min,+r.value-(+r.dataset.st));slUpd()},
  slPlus(){const r=$('#slr');r.value=Math.min(+r.max,+r.value+(+r.dataset.st));slUpd()},
  slOk(){const n=+$('#slr').value,f=SL.ok,w=SL.w;closeSheet();f(n,w);save();render()},
  // Seit 12.1: Wahl im Mengen-Fenster (o.wahl, o.w), zum Beispiel 9 oder 24 Monate Hefelager beim Sekt.
  slWahl(d){if(!SL) return; SL.w=+d.id; document.querySelectorAll('[data-a="slWahl"]').forEach(b=>b.classList.toggle('an',+b.dataset.id===SL.w)); slUpd()},
  neuFrage(){frageSheet(`<h3>Neues Spiel beginnen?</h3><p>Spielstand ${SLOT+1} wird dabei gelöscht. Für ein zweites Spiel nimm unter „Spielstände“ einen freien Platz.</p><div class="btns"><button class="sec" data-a="close">Abbrechen</button><button class="warn" data-a="neuJa">Ja, neu anfangen</button></div>`)},
  // Seit 11.7 (A29): Nach der Pleite löscht "Neues Spiel" den Stand erst nach einer Nachfrage, "Zurück" holt das Pleite-Fenster wieder.
  pleiteNeu(){if(!S||!S.pleite) return; frageSheet(`<h3>Neues Spiel beginnen?</h3><p>Spielstand ${SLOT+1} mit ${esc(S.name)} wird dabei gelöscht, auch seine Chronik. Behalten kannst du ihn, wenn du unter „Spielstände“ einen freien Platz nimmst.</p><div class="btns"><button class="sec" data-a="pleiteZurueck">Zurück</button><button class="warn" data-a="neuJa">Ja, neu anfangen</button></div>`); SUEBER=1},
  pleiteZurueck(){if(S&&S.pleite) zeigePleite()},
  neuJa(){closeSheet();try{localStorage.removeItem(KEYS[SLOT])}catch(e){}S=null;NEU=neuStart();START='neu';render();window.scrollTo(0,0)},
  /* ---- Titelbild und Geschichte ---- */
  titelWeiter(){titelZu(); if(!S){const i=[0,1,2].find(i=>lies(i)); return i==null?AKT.titelNeu():AKT.slotLaden({id:i})} geh('gut');render();window.scrollTo(0,0)},
  // Neues Spiel kommt auf den ersten freien Platz. Sind alle belegt, zeigt die Liste der Spielstände, wo man Platz schafft.
  titelNeu(){
    titelZu(); if(S)save(); S=null; START=null;
    // Erst ein ganz leerer Platz, sonst einer mit einem alten Spielstand aus der Zeit vor 7.0.
    const i=[0,1,2].find(i=>!roh(i))??[0,1,2].find(i=>!lies(i));
    if(i==null){render();window.scrollTo(0,0);return meldung('Alle Plätze belegt','Alle drei Spielstände sind belegt. Lösch einen, am besten nachdem du ihn als Datei gesichert hast, dann ist Platz für ein neues Spiel.')}
    AKT.slotNeu({id:i});
  },
  // Seit 11.0: Ideen-Knopf im Büro. Der Entwurf bleibt auf dem Gerät liegen, bis die Idee rausgegangen ist.
  idee(){
    let alt=''; try{alt=localStorage.getItem(IDEE_KEY)||''}catch(e){}
    frageSheet(`<h3>💡 Deine Idee</h3><p class="mut">Tipp ins Feld und schreib los. Mit dem Mikrofon 🎤 deiner Tastatur kannst du auch einfach sprechen.</p>
      <textarea id="ideeT" maxlength="${IDEE_MAX}" placeholder="Was fehlt dir, was stört dich, was wäre schön?">${esc(alt)}</textarea>
      <p class="mut" style="margin-top:8px">Danach wählst du Maik aus deinen Kontakten. Das Spiel selbst verschickt nichts.</p>
      <div class="btns"><button data-a="ideeWa">WhatsApp</button>${navigator.share?'<button data-a="ideeTeilen">Teilen</button>':''}</div>
      <div class="btns"><button class="sec" data-a="close">Zurück</button></div>`);
    $('#ideeT').addEventListener('input',e=>{try{localStorage.setItem(IDEE_KEY,e.target.value)}catch(x){}});
  },
  ideeWa(){const t=ideeText(); if(!t) return; ideeFertig(); window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank')},
  ideeTeilen(){const t=ideeText(); if(!t) return; navigator.share({text:t}).then(ideeFertig).catch(()=>{})},
  ausblick(){openSheet(`<h3>Was geplant ist</h3><p class="mut">Daran wird gearbeitet. Reihenfolge und Umfang können sich noch ändern.</p>${ausblickHtml()}<div class="btns"><button class="sec" data-a="close">Okay</button></div>`)},
  titelChronik(){zeigeChronik()},
  titelChronikZu(){const c=document.querySelector('#titel .tchron'); if(c) c.remove()},
  // Seit 12.9: klappt eine Etappe in der Chronik auf oder zu, die vorher offene klappt zu.
  titelEtappe(d,e){const z=e.target.closest('.tchz1'); if(!z) return; const auf=!z.classList.contains('auf');
    for(const x of z.parentNode.parentNode.querySelectorAll('.tchz1.auf')) x.classList.remove('auf'); if(auf) z.classList.add('auf')},
  titelLaden(){titelZu(); if(S)save(); S=null; START=null; render(); window.scrollTo(0,0)},
  weiter(){
    if(S.ende) return;
    if(S.pleite) return zeigePleite();
    managerArbeit();
    // Leute-Regel: Ohne genug Erntehelfer und Lagerarbeiter geht es nicht in den nächsten Monat.
    const fl=fehlText(), fe=leuteFehlen();
    if(fl) return leuteSheet('⚠️ Zu wenig Leute',`<p>${fl}. Vorher geht es nicht in den nächsten Monat.</p>
      ${fe.helfer?`<p class="mut">${helferRegel()}. Du hast ${rbn(rebenGesamt())} Reben, deine Leute reichen für ${rbn(helferReben())}. ${S.monat<=2?`Statt einzustellen, kannst du bis März auch Reben roden${maschFrei('klein')&&!S.maschinen.some(x=>x.typ==='klein')?' oder eine Erntemaschine kaufen':''}.`:''}${maschOhneFahrer().length||S.maschinen.some(m=>m.zustand<MASCH_ROT)?` Eine Maschine zählt nur im Einsatz, also mit Fahrerin und ab ${MASCH_ROT}\u00a0% Zustand.`:''}</p>`:''}
      ${fe.lagerarb?`<p class="mut">${lagerRegel(flSperre())}. Du hast ${num(S.fassraum)}\u00a0l Fassraum und ${num(S.flaschen)} leere Flaschen.</p>`:''}
      <p class="mut">Einstellen geht auch ohne Geld, dein Konto rutscht dann ins Minus.</p>`);
    // Seit dem Nachtrag zu 14.5.2 (Annahme 34): Nachfrage zum Laubschnitt und zum Ausdünnen, nur wenn die Arbeit die nächste Weinstufe bringt.
    const sf=sommerFrage(); if(sf.length) return zeigeSommerFrage(sf);
    const v=verfallListe(), t=S.monat===11?steuerSchau():null, st=!!(t&&t.steuer>0);
    if(v.length||st) frageSheet(`<h3>⚠️ Letzte Warnung</h3>${v.length?`<p>Wenn du jetzt weiterblätterst, geht das verloren:</p><ul class="kl">${v.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${st?`<p>💶 Zum Jahreswechsel zahlst du rund ${eur(t.steuer)} Steuer auf rund ${eur(t.gew)} Gewinn. Was du jetzt noch kaufst, senkt die Steuer.</p>`:''}<div class="btns"><button ${v.length?'':'class="sec" '}data-a="close">Zurück</button><button ${v.length?'class="leise" ':''}data-a="weiterJa">${v.length?'Trotzdem weiter':'Weiter'}</button></div>`);
    else monatWeiter();
  },
  weiterJa(){closeSheet();monatWeiter()},
  // Schritt G 7.0: Übergabe an die nächste Generation. Ohne Eingabe gilt der Vorschlag.
  erbeArt(d){if(!erbeOffen()) return; S.erbe.art=d.id==='s'?'s':'t'; zeigeErbe()},
  erbeJa(){if(!erbeOffen()) return; const n=(($('#erbname')||{}).value||'').trim().slice(0,20)||erbeVorschlag(); erbeBenennen(n); closeSheet(); save(); render(); window.scrollTo(0,0)},
  async weiterBis(){
    if(fuSperre()) return AKT.weiter();
    closeSheet(); const L=[];
    for(let n=0;n<SPRUNG_MAX;n++){
      if(S.ende) return;
      if(S.pleite) return zeigePleite();
      managerArbeit();
      if(fehlText()||sommerFrage().length||verfallListe().length||(S.monat===11&&steuerSchau().steuer>0)){if(n) break; return AKT.weiter()}
      const m0=MELD_N, f0=fuStand(); SPRUNG=L.slice(); monatWeiter();
      if(S.pleite||S.ende||S.pruefer||erbeOffen()||$('#sheet').classList.contains('an')||MELD_N!==m0) return;
      const top=TOP.slice().sort((a,b)=>b.p-a.p)[0];
      // Seit 17.3.3.3 (Maik 30.11.2026, Antwort 5A, Annahme 5): hält auch, wenn der Spielführer einen neuen Tipp hat. Nur der Sprung endet früher, die Monate laufen gleich.
      if(sprungHalt().length||fuHalt()) break;
      if(fuNeuerTipp(f0)){const y=window.scrollY; render(); window.scrollTo(0,y); break}   // neu zeichnen, damit Blase und grüne Zeile gleich da sind
      L.push(`⏩ ${MON[S.monat]}: ${top?top.t:'ein ruhiger Monat'}`);
      await new Promise(r=>setTimeout(r,120));
    }
  },
  // Version 7.0 (Schritt D): Manager. mgr öffnet das Fenster, mgrStufe stellt ein oder befördert um eine Stufe, mgrAn schaltet eine Aufgabe.
  mgr(d){MGR_OFFEN=d.id; MGR_NEU=0; openSheet(mgrFenster(d.id))},
  // Seit 11.5 (Teil C1): Einstellen und Befördern gibt es nicht mehr (mgrKommen). mgrDa schließt die Vorstellung, der nächste Manager aus S.mgrNeu folgt beim Zeichnen.
  mgrDa(){if(S.mgrNeu) S.mgrNeu.shift(); MGR_NEU=0; MGR_OFFEN=null; closeSheet(); save(); const y=window.scrollY; render(); window.scrollTo(0,y)},
  mgrAn(d){
    const e=mgrAufgabe(d.id); if(!e||!aufgabeDa(d.id)) return;
    const m=S.manager[e.bereich]; m.an=m.an||{}; m.an[d.id]=m.an[d.id]?0:1;
    save(); const y=window.scrollY; render(); window.scrollTo(0,y);
    mgrWieder();
  },
  mgrPuffer(d){
    const m=(S.manager||{})[d.b]; if(!m) return; m.puffer=+d.id; save(); const y=window.scrollY; render(); window.scrollTo(0,y);
    mgrWieder();
  },
  dauerRes(d){
    S.dauer=S.dauer||{}; S.dauer.reserve=+d.id; save(); const y=window.scrollY; render(); window.scrollTo(0,y);
    mgrWieder();
  },
  makler(){
    const g=maklerGrund(); if(g) return meldung('Der Makler hat nichts für dich',g);
    if(S.geld<MAKLER_PREIS) return meldung('Zu wenig Geld',`Ein Hektar kostet beim Makler ${eur(MAKLER_PREIS)}. Einen Kredit gibt es bei der Bank.`);
    frageSheet(`<h3>🏠 Einen Hektar kaufen?</h3><p>Der Makler hat einen Weinberg mit 1\u00a0Hektar ${WO[S.region]} für ${eur(MAKLER_PREIS)}.</p><p class="mut">Für den Aufstieg zählt er erst, wenn er bepflanzt ist. Gepflanzt wird von Januar bis März.</p>${weinberge().filter(id=>!istSL(id)&&lageVon(id)==='einfach'&&rueckfallAb(id)!=null&&platzFuer(id)+HA_REBEN>=rueckfallAb(id)).map(id=>`<p class="mut">⚠️ ${rueckfallSatz(id)}.</p>`).join('')}<div class="btns"><button class="sec" data-a="close">Lieber nicht</button><button class="vb" data-a="maklerJa">Kaufen</button></div>`);
  },
  maklerJa(){
    if(maklerGrund()||S.geld<MAKLER_PREIS) return;
    S.geld-=MAKLER_PREIS; landDazu('einfach',1); S.maklerN=maklerDiesJahr()+1; S.maklerJahr=S.jahr; fx('stempel'); closeSheet(); save(); render();
    meldung('Der Vertrag ist unterschrieben',`Dir gehört jetzt 1 Hektar mehr, zusammen ${S.ha} Hektar.${S.monat<=2?' Du kannst ihn gleich bepflanzen.':' Bepflanzen kannst du ihn ab Januar.'}${maklerGrund()?'':' Der Makler hat dieses Jahr noch mehr für dich.'}`);
  },
  kellerAus(){
    const K=S.keller||0, pr=KELLER_PREISE[K];
    if(pr==null||!kellerFrei(K)) return;
    if(S.geld<pr) return meldung('Zu wenig Geld',`Die nächste Stufe kostet ${eur(pr)}.`,'fassgang');
    frageSheet(`${sbild('fassgang')}<h3>🏗️ Keller ausbauen?</h3><p>Stufe ${K+1} von ${KELLER_PREISE.length}, ${KELLER_NAMEN[K]}, kostet ${eur(pr)}.</p><p class="mut">${KELLER17_TEXT.stufe[K]}. Danach dürfen Prädikatsweine und Eiswein ${K+1} ${K?'Monate':'Monat'} früher aus dem Keller, und jeder Wein gewinnt beim Reifen schneller an Wert.</p><div class="btns"><button class="sec" data-a="close">Lieber nicht</button><button class="vb" data-a="kellerAusJa">Ausbauen</button></div>`);
  },
  kellerAusJa(){
    const K=S.keller||0, pr=KELLER_PREISE[K];
    if(pr==null||!kellerFrei(K)||S.geld<pr) return;
    zahle(pr); S.keller=K+1; fx('stempel'); closeSheet(); save(); render();
    meldung('Der Keller ist ausgebaut',`Stufe ${S.keller} von ${KELLER_PREISE.length}, ${KELLER_NAMEN[S.keller-1]}, ist fertig. ${KELLER17_TEXT.stufe[S.keller-1]}. Prädikatsweine und Eiswein sind jetzt ${S.keller} ${S.keller===1?'Monat':'Monate'} früher verkaufsreif.`,'fassgang');
  },
  hoffest(){
    const art=festArt(), F=FESTE[art];
    if(!art||S.festJahr===S.jahr||S.monat<5||S.monat>7) return;
    if(S.geld<F.preis) return meldung('Zu wenig Geld',`Das ${F.name} kostet ${eur(F.preis)}.`,'hoffest');
    const wa=wetterAnz(), a=Math.round(festAns(F)*(wa&&HOFFEST_WETTER[wa]||1));   // seit 17.5.2 mit dem gezeigten Wetter (Annahme 13), im August sonst Kartenwetter, seit 17.7.8 ohne DIFF.ans
    frageSheet(`${sbild('hoffest')}<h3>🎉 ${F.name} feiern?</h3><p>${F.kurz}. Das kostet ${eur(F.preis)}.</p><p class="mut">Gefeiert wird Ende ${MON[S.monat]}, das Wetter: ${wa?WETTER[wa].join(' '):LESE_SPIEL.wetterVor}. Damit bringt das Fest rund ${a} Ansehen.</p><div class="btns"><button class="sec" data-a="close">Lieber nicht</button><button class="vb" data-a="hoffestJa">Feiern</button></div>`);
  },
  hoffestJa(){
    const art=festArt(); if(!art||S.festJahr===S.jahr||S.geld<FESTE[art].preis) return;
    zahle(FESTE[art].preis); S.festJahr=S.jahr; S.fest={w:S.wetter,art}; fx('stempel'); closeSheet(); save(); render();
    meldung('Die Einladungen sind raus','Das Fest steigt Ende des Monats. Wie es war, steht im nächsten Winzerboten.','hoffest');
  },
  // Seit 17.5.1 (Annahme 8 im Bauplan 17.5.1): Fenster von unten zum Siebenschläfer. Oben ein Wetterbild, das nichts verrät (immer herbst), der Spruch der Bauernregel,
  // dann je eine Zeile Wetterfrosch und Wetterwarte: im Juli mit Preis und Siegel-Knopf, gekauft mit ihrer Ansage, ab August nur, was sie gesagt haben.
  // Kein Wort zu Trefferquoten (Maiks Entscheidung 3).
  vhAuf(){
    if(!vhZeile()) return; jgSetzen(); const U=SIEBEN_UI, K=vhKauf(), juli=vhKaufZeit();
    const quelle=q=>{const Q=VH_QUELLEN[q], p=vhPreis(q), gr=vhGrund(q);
      const text=K[q]?`<em>${esc(Q.satz.replace('{name}',vhName(S.jg[q])))}</em>`:juli?esc(Q.fragen):`<span class="mut">${U.nicht}</span>`;
      return `<div class="vhq"><p><b>${Q.sym} ${Q.name}</b><br>${text}</p>${juli&&!K[q]?pk('vhJa',U.fragen,eur(p),{id:q,vb:1,arm:!!gr,klein:gr||''}):''}</div>`};
    frageSheet(`${sbild(U.bild)}<h3>☀️ ${U.titel}</h3><p><b>${U.bauer}</b>: „${esc(SIEBEN_TEXT[S.jg.bauer].spruch)}“</p>${S.monat>SIEBEN_MONAT&&(K.frosch||K.warte)?`<p class="mut">${U.herbst}</p>`:''}${quelle('frosch')}${quelle('warte')}<p class="mut">${juli?U.kauf:U.vorbei}</p><div class="btns"><button class="sec" data-a="close">Schließen</button></div>`);
  },
  vhJa(d){
    const q=d.id; if(!VH_QUELLEN[q]) return; const gr=vhGrund(q);
    if(gr) return meldung(gr,`${VH_QUELLEN[q].name}: ${eur(vhPreis(q))}.`,'herbst');
    if(!vhKaufen(q)) return; fx('stempel'); save(); render(); AKT.vhAuf();
  },
  anreg(d){
    const g=S.gegner[+d.id]; if(!g||S.rang<R_KONTROLLE||S.anregJahr===S.jahr) return;
    frageSheet(`${sbild('kontrolle')}<h3>🔍 Prüfer zu ${esc(g.name)} schicken?</h3><p>Du gibst dem Prüfer einen Hinweis auf ${esc(g.name)} ${WO[g.region]}. Er kommt im Lauf des Monats, das Ergebnis steht im nächsten Winzerboten.</p><p class="mut">Gepanschter Wein: ${esc(g.name)} verliert ${ANREG_ANS} Ansehen und zahlt Strafe. Nichts gefunden: Du verlierst ${ANREG_FEHL} Ansehen.</p><div class="btns"><button class="sec" data-a="close">Lieber nicht</button><button class="vb" data-a="anregJa" data-id="${g.id}">Prüfer schicken</button></div>`);
  },
  anregJa(d){
    const g=S.gegner[+d.id]; if(!g||S.rang<R_KONTROLLE||S.anregJahr===S.jahr) return;
    g.angeregt=1; S.anregJahr=S.jahr; fx('stempel'); closeSheet(); save(); render();
    meldung('Der Hinweis ist raus','Der Prüfer kümmert sich darum. Das Ergebnis steht im nächsten Winzerboten.','kontrolle');
  },
  // Eigene Weinhandlung: Ins Regal stellen teilt den Wein wie beim Sekt, aus dem Regal nehmen legt ihn zurück ins Lager.
  regal(d){
    const l=lot(d.id), p=l&&preis(l); if(!l||l.regal||!p||!ladenFrei()) return;
    mengeSheet({titel:`${lotName(l)} ins Regal`,bild:'weinhandlung',text:`Deine Weinhandlung verkauft jeden Monat von selbst, das Teuerste zuerst, bis ${eur(ladenEigen())} Listenwert. Sie bringt ${eur2(p*LADEN_EIGEN_F)} je Flasche statt ${eur2(p)}. Was im Regal steht, fehlt im Großhandel.`,max:l.liter,rangeStep:1,step:l.liter>2000?100:l.liter>200?10:1,start:Math.min(l.liter,Math.ceil(ladenEigen()/p)),okText:'Ins Regal',
      info:n=>`<b>${num(n)} Flaschen</b>bringt im Regal rund ${eur(n*p*LADEN_EIGEN_F)}`,
      ok:n=>{fx('korken'); regalStellen(l,n)}});
  },
  // Seit 17.6.5.3 (Maiks Entscheidung 4, Annahme 4): Einlagern mit gewählter Menge Flaschen (mengeSheet wie das Regal), vorgewählt die Hälfte, der Rest bleibt im Kellerbuch.
  schatzEin(d){const l=lot(d.id); if(!schatzDarf(l)) return; const T=KELLER17_TEXT.schatz, K=KELLER17;
    mengeSheet({titel:wbT(T.mengeTitel,{name:lotName(l)}),bild:'schatzkammer',text:wbT(T.mengeText,{jahre:K.SCHATZ_JAHRE,je:Math.round(K.SCHATZ_JE_JAHR*100),jg:l.jahrgang}),
      min:1,max:l.liter,rangeStep:1,step:l.liter>2000?100:l.liter>200?10:1,start:Math.max(1,Math.round(l.liter/2)),okText:T.mengeOk,
      info:n=>wbT(T.mengeInfo,{n:num(n),rest:num(l.liter-n)}),
      ok:n=>{fx('korken'); schatzEin(l,n)}})},
  schatzHolen(d){const l=lot(d.id); if(!inSchatzkammer(l)) return; schatzHolen(l); fx('korken'); save(); render();
    {const p=Math.round((schatzPreisF(l)-1)*100); meldung(KELLER17_TEXT.schatz.titel,wbT(p>0?KELLER17_TEXT.schatz.geholt:KELLER17_TEXT.schatz.geholt0,{name:lotName(l),n:num(l.liter),p}),'schatzkammer')}},
  regalRaus(d){const l=lot(d.id); if(!l) return; l.regal=false; weinZusammen(l); closeSheet(); save(); render()},
  // Seit 14.7.4 je Weinberg (d.id).
  duengen(d){
    const id=d&&d.id; if(!id||!duengOffen(id)) return; const k=duengKosten(id);
    if(S.geld<k) return meldung('Zu wenig Geld',`Düngen kostet ${eur(k)}.`);
    duenge(id);fx('stempel');save();render();
  },
  // Seit 13.2.4: Rebschnitt von Hand, je Sorte einmal von Januar bis April.
  // Seit 17.6.1 (Bauplan 17.6.1 Annahme 4): Geld und Chef-Grenze prüft das Spiel wie bisher, dann öffnet das Fenster "Schneiden" mit dem Anschnitt (anschnittSheet).
  // Geschnitten wird erst mit dem Siegel-Knopf (schneidenJa). Bis 17.6.1 schnitt der Knopf sofort.
  schneiden(d){if(schnittPruef(d.id)) anschnittSheet(d.id,'chef')},
  schneidenJa(d){closeSheet(); if(!schnittPruef(d.id)) return; const k=schnittKosten(d.id), an=ANSCHNITT.wahl[d.an]?d.an:anWahl(S.felder[d.id]);
    schneide(d.id,'chef',an);fx('schere');save();render();
    meldung('Geschnitten',`Der ${SORTEN[d.id].name} ist für dieses Jahr geschnitten, für ${eur(k)}. Zum Jahreswechsel bringt das Entwicklungspunkte.${wbT(ANSCHNITT_TEXT.geschnitten,{an:ANSCHNITT_TEXT.kurz[an]})}`);
  },
  // Seit 17.6.1 (Annahme 4): Anschnitt am Weinberg der Erntehelfer aus "Mehr", von Januar bis April, ohne Siegel und ohne Kosten. Danach kommt "Mehr" wieder.
  anschnittWahl(d){const f=S.felder[d.id]; if(!f||!f.reben||S.monat>SCHNITT_BIS) return; anschnittSheet(d.id,'helfer')},
  anschnittJa(d){const f=S.felder[d.id]; closeSheet(); if(!f||!ANSCHNITT.wahl[d.an]||S.monat>SCHNITT_BIS) return; f.an=d.an; anSetz(f); save(); render(); AKT.bMehr({id:d.id})},
  // Seit 14.2.3: Rebschnitt je Weinberg abgeben oder selbst machen, Düngen für das ganze Weingut.
  // Seit 14.4.3 (Chef-Grenze): "Selbst schneiden" teilt den Chef diesem Weinberg zu, der bisherige geht mit einem Hinweis an die Leute. Hat der Chef diesen Winter
  // schon geschnitten, kommt der neue erst im nächsten Winter dran. In den Lehrjahren teilt das Spiel selbst zu.
  // Seit 14.7.4 (Annahme 9): Rebschnitt und Düngen zusammen, der Chef-Weinberg. Der Hinweis nennt den abgegebenen Weinberg.
  // Aus dem Einsatzplan aufgerufen, kommt das Sheet danach wieder, wenn es keinen Hinweis gibt. Das Düngen fürs ganze Gut (duengWer) ist weg.
  schneider(d){const f=S.felder[d.id]; if(!f||!helferKann(1)||chefStill()) return; const y=window.scrollY, sh=einsatzAuf();
    if(f.schneider==='helfer'){const weg=chefZuteilen(d.id), voll=chefSchnitte()>=CHEF_SCHNITT_MAX&&schnittOffen(d.id); save(); render(); window.scrollTo(0,y);
      if(weg.length||voll) meldung('Neuer Chef-Weinberg',`${weg.length?EINSATZ_TEXT.weg.replace('{sorte}',`Den ${weg.map(x=>SORTEN[x].name).join(' und ')}`).replace('{wer}',leuteStName('helfer',leuteSt('helfer')))+' ':''}${EINSATZ_TEXT.neuChef.replace('{sorte}',SORTEN[d.id].name)}${voll?' Schneiden kannst du ihn erst im nächsten Winter, diesen hast du schon geschnitten.':''}`);
      else if(sh) openSheet(einsatzSheet()); else mgrWieder(); return}
    f.schneider='helfer'; save(); render(); window.scrollTo(0,y); if(sh) openSheet(einsatzSheet()); else mgrWieder()},
  // Seit 14.7.4: Schalter des Einsatzplans (art 'schnitt', 'laub' oder 'ausd', w 'chef' oder 'auto'). Automatik nur, wenn die Stufe der Leute die Arbeit kann.
  planSetz(d){const f=S.felder[d.id]; if(!f||!f.reben) return; const w=d.w==='auto'?'auto':'chef';
    if(d.art==='schnitt'){if((w==='auto')!==helferSchneidet(d.id)) AKT.schneider({id:d.id}); return}
    if(!['laub','ausd'].includes(d.art)||(w==='auto'&&!planAutoKann(d.art))) return;
    const y=window.scrollY, sh=einsatzAuf(); (f.plan=f.plan||{})[d.art]=w; save(); render(); window.scrollTo(0,y); if(sh) openSheet(einsatzSheet()); else mgrWieder()},
  einsatz(){if(!planBeiMgr()) return; MGR_OFFEN=null; openSheet(einsatzSheet())},
  // Seit 14.7.5: Chefsache je Arbeit (w 'chef' oder 'auto') und die Vorwahl der Hefezeit. Automatik nur, wenn die Stufe sie kann (csKann).
  csSetz(d){if(!CS_ARBEIT.includes(d.id)||(d.w==='auto'&&!csKann(d.id))) return; csSetzen(d.id,d.w==='auto'?'auto':'chef');
    save(); const y=window.scrollY; render(); window.scrollTo(0,y); mgrWieder()},
  sektWahl(d){S.sektWahl=+d.h===HEFE_LANG?HEFE_LANG:SEKT_REIFE; save(); const y=window.scrollY; render(); window.scrollTo(0,y); mgrWieder()},
  // Seit 14.2.4: Wahl der Erziehungsform beim ersten Pflanzen, als halbhohes Fenster. Seit 14.5.3 (Annahme 11) je Spielstufe: In den Lehrjahren ist die
  // empfohlene Form vorausgewählt (d.sel, änderbar), der alte Winzer nennt Empfehlung, Wahl fürs Leben und Maschinen-Regel. In den Gesellenjahren nennt das
  // Fenster Wahl fürs Leben und Maschinen-Regel mit dem Rat, ohne Vorauswahl. In der Meisterprüfung nur die Steckbriefe, beides steht im Weinkompendium.
  formWahl(d){const id=d.id, rl=rolleK(id), lehr=S.schwer==='einfach', rat=S.schwer!=='schwer', weiter=d.weiter==='pflanzAuftrag'?'pflanzAuftrag':'pflanzen', F=formenFuer(id);
    const sel=lehr?(F.includes(d.sel)?d.sel:F.includes(FORM_PASST[rl])?FORM_PASST[rl]:F[0]):null;
    // Seit 16.8.5 (Entscheidung 5): die Formen als Zeilen, gepflanzt wird erst mit dem Knopf mit Wachssiegel. In den Lehrjahren ist die empfohlene Form vorgewählt.
    const knopf=fm=>`<button class="wahl${fm===sel?' an':''}" data-a="wahlSetz" data-ziel="formNimm" data-id="${id}" data-form="${fm}" data-weiter="${weiter}" data-knopf="Pflanzen am ${FORMEN[fm].name}"><b>${FORMEN[fm].name}</b></button>`;
    frageSheet(`<h3>${esc(SORTEN[id].name)}: Erziehungsform</h3>${rat?`<p class="mut">${FORM_WAHL_SATZ} ${FORM_MASCH_SATZ}</p><p>👴 ${FORM_RAT[rl]||''}</p>`:''}${lehr?`<p class="mut">${FORM_VORAUS}</p>`:''}
      ${F.map(fm=>`<div class="kv"><span><b>${FORMEN[fm].name}</b>${rat&&fm===FORM_PASST[rl]?' 👴':''}</span><span>${formSteck(id,fm)}</span></div>${rat&&fm==='pfahl'?`<div class="mut">${FORM_PFAHL_HAND}</div>`:''}<div class="mitte">${knopf(fm)}</div>`).join('')}
      <div class="btns"><button class="sec" data-a="close">Abbrechen</button>${wahlKnopf(sel?`Pflanzen am ${FORMEN[sel].name}`:'Pflanzen',sel?{ziel:'formNimm',id,form:sel,weiter}:null)}</div>`)},
  formNimm(d){const f=S.felder[d.id]; if(!f||f.reben||!formenFuer(d.id).includes(d.form)) return; f.form=d.form; closeSheet(); AKT[d.weiter==='pflanzAuftrag'?'pflanzAuftrag':'pflanzen']({id:d.id})},
  // Seit 14.2.4: Umstellen mit Sicherheitsabfrage (Annahme 12), nur von Januar bis April, seit 14.5.3 in allen Spielstufen.
  formAendern(d){if(istSL(d.id)) return; const id=d.id, alt=formVon(id), andere=formenFuer(id).filter(x=>x!==alt);
    if(andere.length===1) return AKT.formUmFrage({id,form:andere[0]});
    frageSheet(`<h3>${esc(SORTEN[id].name)}: Form ändern</h3><p class="mut">Jetzt am ${FORMEN[alt].name}. ${FORM_WAHL_SATZ}</p>
      ${andere.map(fm=>`<div class="kv"><span><b>${FORMEN[fm].name}</b></span><span>${formSteck(id,fm)}</span></div><div class="mitte"><button data-a="formUmFrage" data-id="${id}" data-form="${fm}">${FORMEN[fm].name}</button></div>`).join('')}
      <div class="btns"><button class="sec" data-a="close">Abbrechen</button></div>`)},
  // Seit 14.5.3 (Bauplan 14.5, Unteretappe 3): Die Abfrage nennt in allen Spielstufen die drei Verluste in Zahlen: alle Entwicklungspunkte, die Jahre mit
  // halber Ernte bis zum Rebstock und die Weinstufen, deren Anspruch (ANSPRUCH) der Weinberg danach nicht mehr erreicht.
  formUmFrage(d){const id=d.id, f=S.felder[id], k=formUmKosten(id,d.form), qa=qualWb(id), qn=qualTeile(id,{ep:0,pflSt:0,form:d.form,laub:0}).q,
      weg=Object.keys(STUFEN).filter(st=>ANSPRUCH[st]<=qa&&ANSPRUCH[st]>qn).map(st=>STUFEN[st].name);
    frageSheet(`<h3>Auf ${FORMEN[d.form].name} umstellen?</h3><p>Der ${esc(SORTEN[id].name)} fängt mit der Erziehung von vorn an. Du verlierst:</p>
      <ol><li>alle ${epT(f.ep||0)} Entwicklungspunkte, die Stufe fällt von ${PFLEGE_STUFEN[f.pflSt||0]} auf ${PFLEGE_STUFEN[0]},</li><li>${EP_REBSTOCK_JAHRE} Jahre lang ${Math.round(STUFE_MENGE[0]*100)} % Ernte, bis der Rebstock wieder steht,</li>
      <li>${weg.length?`diese Weinstufen, deren Qualität der Weinberg dann nicht mehr schafft: ${weg.join(', ')}`:'keine Weinstufe, die Qualität reicht weiter'} (Qualität ${qa} jetzt, ${qn} danach).</li></ol><p class="mut">Die Reben bleiben stehen.</p><p class="mut">Das Umstellen kostet einen Rebschnitt der neuen Form, ${eur(k)}, und zählt als Rebschnitt ${S.jahr}. ${formSteck(id,d.form)}.</p>
      <div class="btns"><button class="sec" data-a="close">Abbrechen</button><button class="vb" data-a="formUm" data-id="${id}" data-form="${d.form}" ${S.geld<k?'disabled':''}>Umstellen</button></div>`)},
  formUm(d){const id=d.id, f=S.felder[id]; if(!f||!f.reben||S.schwer==='einfach'||S.monat>SCHNITT_BIS||!formenFuer(id).includes(d.form)||d.form===formVon(id)) return closeSheet();
    const k=formUmKosten(id,d.form); if(S.geld<k) return meldung('Zu wenig Geld',`Das Umstellen kostet ${eur(k)}.`);
    formUmstellen(id,d.form); fx('schere'); save(); render(); meldung('Umgestellt',`Der ${SORTEN[id].name} steht jetzt am ${FORMEN[d.form].name} und fängt als ${PFLEGE_STUFEN[0]} von vorn an.`)},
  // Seit 14.2.4: Laubschnitt von Hand im Juni (Annahme 18).
  sommerHand(d){const id=d.id; if(!laubHandOffen(id)) return; const k=laubHandKosten(id); if(S.geld<k) return meldung('Zu wenig Geld',`Der Laubschnitt von Hand kostet ${eur(k)}.`);
    const a=laubHand(id); fx('schere'); save(); render(); meldung('Laubschnitt',`Der ${SORTEN[id].name} ist für ${eur(k)} von Hand geschnitten: Die Lese ${S.jahr} bekommt ${LAUB_QP} Punkte Qualität und ${Math.round(LAUB_MENGE*100)} % mehr Menge${a?`, dazu +${a} Ansehen`:''}.`)},
  // Seit dem Nachtrag zu 14.5.2 (Annahmen 31 bis 34): Ausdünnen von Hand im August, ab dem Gutsherrn.
  ausduennen(d){const id=d.id; if(!ausdOffen(id)) return; const k=ausdKosten(id); if(S.geld<k) return meldung('Zu wenig Geld',`Das Ausdünnen kostet ${eur(k)}.`);
    ausduennen(id); fx('schere'); save(); render();
    meldung('Ausdünnen',AUSD_MELDUNG.replace('{sorte}',SORTEN[id].name).replace('{kosten}',eur(k)).replace('{jahr}',S.jahr).replace('{qp}',AUSD_QP).replace('{m}',`${Math.round(AUSD_MENGE*100)} %`))},
  // Nachfrage im Sommer (Annahme 34): "Weiter ohne" fragt in diesem Monat nicht mehr und blättert weiter wie sonst.
  sommerOhne(){S.sommerGefragt=monatNr(); closeSheet(); AKT.weiter()},
  pflanzen(d){
    if(!sorteFrei(d.id)) return meldung('Noch nicht',`${SORTEN[d.id].name} kannst du ab dem Rang ${RAENGE[sorteAb(d.id)].name} pflanzen.`);
    if(sektSorte(d.id)&&!S.sektkeller) return meldung('Erst der Sektkeller',`Die ${ROLLEN.sekt.name} macht nur Sekt. Kauf erst den Sektkeller im Keller.`);
    // Seit 13.4.9: Die Spitzen-Sorte nur auf freiem Südhang. Seit dem Nachtrag zu 14.5 (jede Lage eine Sorte) jede Sorte nur auf freiem Land ihrer Lage (platzFuer).
    if(!istSL(d.id)&&platzFuer(d.id)<10) return meldung(`Kein Platz: ${LAGEN[lageVon(d.id)].kurz}`,lageKeinSatz(d.id));
    if(istSL(d.id)&&slPlatz()<10) return meldung('Kein Platz',`Auf deiner ${SL_NAME} stehen alle Reben, nachgepflanzt wird nur, was eingegangen ist.`);
    const so=SORTEN[d.id], pr=rebenPreis(d.id), frei=platzFuer(d.id), kap=helferReben()-rebenGesamt(), max=Math.min(frei,kap,Math.floor(S.geld/pr/10)*10);
    if(frei>=10&&kap<10) return leuteSheet('Zu wenige Erntehelferinnen',`<p>${helferRegel()}. Deine Leute reichen für ${rbn(helferReben())} Reben, gepflanzt sind ${rbn(rebenGesamt())}.</p><p class="mut">Stell erst beim Arbeitsamt ein${maschFrei('klein')&&!S.maschinen.some(x=>x.typ==='klein')?` oder kauf eine Erntemaschine, mit ${MASCH.klein.fahrer} Fahrerin deckt sie ${MASCH_HELFER} Hektar ab`:''}.</p>`);
    if(max<10) return meldung('Geht gerade nicht',`Dir fehlt das Geld für ${rbn(10)} Reben.`);
    mengeSheet({titel:`${so.name} pflanzen`,text:`${eur2(pr/STOCK_F)} je Rebe${pr!==so.preis?`, üblich sind ${eur2(so.preis/STOCK_F)}`:''}. Neue Reben übernehmen die Pflegestufe der Sorte, verdünnen aber ihre Punkte.${rueckfallAb(d.id)!=null?' ⚠️ '+rueckfallSatz(d.id)+'.':''} Deine Erntehelferinnen reichen noch für ${rbn(kap)} Reben${kap<frei?', für mehr musst du erst einstellen':''}.${istSL(d.id)?'':' '+lageNurSatz(d.id)}`,max,step:10,start:Math.min(max,1000),okText:'Pflanzen',zahl:rbn,
      info:n=>`<b>${rbn(n)} Reben</b>kostet ${eur(n*pr)}${rueckfallAb(d.id)!=null&&n>=rueckfallAb(d.id)?` · ⚠️ dann droht zum Jahreswechsel ${PFLEGE_STUFEN[stufeNach(d.id,n)]}`:''}`,   // seit 15.6.5
      ok:n=>{fx('stempel');zahle(Math.round(n*pr*100)/100);const f=S.felder[d.id];rebenDazu(d.id,n);if(S.verlust&&S.verlust[d.id])S.verlust[d.id]=Math.max(0,S.verlust[d.id]-n)}});
  },
  // Seit 13.5.3: Ab Erntehelfer Stufe 3 gibt der Spieler nur noch den Auftrag, Sorte und Menge. Gepflanzt wird beim Weiterblättern bis März.
  pflanzAuftrag(d){
    if(!sorteFrei(d.id)) return meldung('Noch nicht',`${SORTEN[d.id].name} kannst du ab dem Rang ${RAENGE[sorteAb(d.id)].name} pflanzen.`);
    if(sektSorte(d.id)&&!S.sektkeller) return meldung('Erst der Sektkeller',`Die ${ROLLEN.sekt.name} macht nur Sekt. Kauf erst den Sektkeller im Keller.`);
    const f=S.felder[d.id], andere=R().sorten.filter(x=>x!==d.id&&lageVon(x)===lageVon(d.id)&&pflanzMitA(x)).reduce((a,x)=>a+pflanzSoll(x),0), v=(S.verlust||{})[d.id]||0, max=Math.max(0,(istSL(d.id)?slPlatz():platzFuer(d.id)-andere)-v); // seit dem Nachtrag zu 14.5 nur die eigene Lage
    // Seit 13.5.8 (Entscheidung 11): Der Platz eingegangener Reben anderer Sorten ohne Auftrag zählt mit, der Auftrag bekommt ihn zuerst.
    const fremd=R().sorten.filter(x=>x!==d.id&&!pflanzMitA(x)).reduce((a,x)=>a+((S.verlust||{})[x]||0),0);
    if(max<10&&!f.auftrag&&!v&&!istSL(d.id)) return meldung(`Kein Platz: ${LAGEN[lageVon(d.id)].kurz}`,lageKeinSatz(d.id));
    if(max<10&&!f.auftrag) return meldung('Kein Platz',`Auf deinem Land ist kein Platz mehr frei${v?`, deine Erntehelferinnen pflanzen nur die ${rbn(v)} eingegangenen Reben nach`:''}.`);
    mengeSheet({titel:`Auftrag: ${SORTEN[d.id].name}`,text:`Deine Erntehelferinnen pflanzen bis März, ${mgrSt('weingut')?`die Reben kauft ${mgrG('weingut').dein} ${MGR_BEREICHE.weingut.name} so günstig wie möglich`:'die Reben kaufen sie gleich zum Preis des Monats'}.${v?` Die ${rbn(v)} eingegangenen Reben pflanzen sie sowieso nach.`:''}${fremd>=10?` Dein Auftrag bekommt den Platz eingegangener Reben anderer Sorten zuerst, ohne Auftrag pflanzen sie dort die alte Sorte nach.`:''}`,
      max,step:10,start:Math.min(max,f.auftrag||1000),okText:'Auftrag geben',zahl:rbn,
      info:n=>`<b>${rbn(n)} Reben</b>${String(Math.round(n/HA_REBEN*10)/10).replace('.',',')}\u00a0Hektar, heute ${eur(n*rebenPreis(d.id))}`,
      ok:n=>{fx('stempel');f.auftrag=n}});
  },
  roden(d){
    const f=S.felder[d.id]; if(!f||istSL(d.id)) return; // seit 14.4.4: die Spitzenlage wird nicht gerodet
    mengeSheet({titel:`${SORTEN[d.id].name} roden`,text:`Roden kostet ${eur2(.5/STOCK_F)} je Rebe. ${istSL(d.id)?'Die Fläche wird frei.':LAGE_SATZ.roden.replace('{lage}',LAGEN[lageVon(d.id)].name)}`,max:f.reben,step:10,start:0,okText:'Roden',zahl:rbn,
      info:n=>`<b>${rbn(n)} Reben</b>kostet ${eur(n*.5)}`,
      ok:n=>{zahle(n*.5);f.reben-=n;if(!f.reben) delete f.form}});
  },
  // Seit 17.4.3 (Bauplan 17.4.3, 17.4.3.5, Entwurf lese.html Variante A, Fenster-Plan "Neue Fenster aus Konzept 17" Nr. 7): Lese-Fenster von unten.
  // Bis 17.5.2 deckte der Tipp auf Lesen die restlichen Wochen des Monats auf (leseAufdecken, Annahme 1), das Fenster zeigte die vier Wochen und die Weinstil-Wahl in zwei
  // Schritten (Zeile wählen, dann "Lesen" mit Siegel), höchstens Weinstil und Tafelwein (Annahme 3), bei der Sekt-Sorte Sekt je Hefelager (Annahme 12).
  // Je Spielstufe (Annahme 13): Lehrjahre Weinname mit Sternen, Liter und Satz des alten Winzers, Gesellenjahre dazu "noch X Grad bis …", Meisterprüfung
  // alle Zahlen ohne Rat und ohne Vorauswahl. Bis 17.4.2 wählte man hier die Leseart mit Rückfrage (leseFrage), die Sekt-Sorte nur das Hefelager (sektLeseJa).
  // Seit 17.5.2 (Bauplan 17.5.2 Annahmen 1 bis 8, Entwurf lese.html Variante A, Fenster-Plan Nr. 3): Der Tipp auf Lesen öffnet erst das Minispiel "Noch warten?"
  // (leseSpielSheet) und deckt nichts mehr auf. "Noch eine Woche warten" (leseWarten) deckt eine Woche für alle Weinberge auf, "Jetzt lesen" (leseJetzt) führt
  // in die Weinstil-Wahl unten, "Zurück" von dort ins Minispiel. Gelesen wird erst mit "Lesen" am Siegel (leseJa) zum Stand der aufgedeckten Wochen.
  lesen(d){
    const id=d.id, f=S.felder[id], so=SORTEN[id]; if(!f||!so) return;
    if(sektSorte(id)&&!S.sektkeller) return meldung('Ohne Sektkeller kein Sekt',`Die ${ROLLEN.sekt.name} liest du erst, wenn du einen Sektkeller hast.`);
    if(truppFrei()<=0) return truppUnterwegs();
    leseSpielSheet(id)},
  // Annahme 2: eine Woche weiter über die Wochen-Funktion (leseWoche, kern.js), aufgedeckt bleibt aufgedeckt. still (Test-Spieler, Prüfskript) zeichnet nichts.
  leseWarten(d){const k=leseWoche(); if(d.still) return k; save(); const t=TAB,s=SUB,y=window.scrollY; render(); TAB=t; SUB=s; window.scrollTo(0,y); leseSpielSheet(d.id); return k},
  // Die Weinstil-Wahl aus 17.4.3 zum Stand der aufgedeckten Wochen, ohne aufzudecken.
  leseJetzt(d){
    const id=d.id, f=S.felder[id], so=SORTEN[id]; if(!f||!so) return;
    const L=S.schwer==='einfach', M=S.schwer==='schwer', Z=leseZeilen(id);
    let h=`<div class="lesefen"><h3>${so.name} lesen</h3><p class="lmon">${LAGEN[lageVon(id)]?LAGEN[lageVon(id)].kurz+' · ':''}${MON[S.monat]} ${S.jahr}${M&&Z?` · ${Z.oe}° Öchsle · ${num1(Z.sa)} g/l Säure`:''}</p>`;
    if(!Z) return leseSpielSheet(id);
    // Seit 17.5.5 (Bauplan 17.5.5 Annahme 4, Maiks Entscheidung 4): Eine Zeile, deren Liter nicht in den freien Fassraum passen, ist grau mit "Es fehlen … l Fassraum",
    // darunter ein leiser Sprung "Zum Fassraum" (zumFassraum), die aufgedeckten Wochen bleiben. Kauft der Weingut-Manager den Fassraum, sagt die Zeile das und bleibt frei.
    // Ist die vorausgewählte Zeile grau, ist die nächste freie vorausgewählt, sonst keine.
    // Seit 17.6.3.3 (Bauplan 17.6.3 Annahme 7): Jede Zeile nennt den Erlös der Lese (leseWert, Preis aus Teil 2, ein Liter je Flasche wie beim Abfüllen), auch gesperrte,
    // in allen Spielstufen. Vorausgewählt ist die Zeile mit mehr Erlös, in der Meisterprüfung keine, "Lesen" bleibt dort grau, bis eine Zeile gewählt ist (wahlKnopf).
    const FZ=z=>leseFass(z.liter,Z.id,z.stil), zu=z=>{const F=FZ(z); return !!F&&!F.mgr}, vz0=Z.zeilen[Z.vor], vz=zu(vz0)?Z.zeilen.find(z=>!zu(z))||vz0:vz0, KM=MGR_BEREICHE.weingut.name;
    const fzT=F=>F?wbT(F.mgr?TAKT_TEXT.mgr:F.grund==='geld'?TAKT_TEXT.mgrGeld:F.grund==='leute'?TAKT_TEXT.mgrLeute:TAKT_TEXT.fehlt,{l:num(F.mgr?F.n:F.fehlt),mgr:KM}):'';
    const an=M||zu(vz)?null:vz.stil, vw=kellerMacht('sekt'), H=[[SEKT_REIFE,`${SEKT_REIFE} Monate auf der Hefe`],[HEFE_LANG,`${HEFE_LANG} Monate auf der Hefe, +${HEFE_LANG_P} % Preis und Jury-Punkte`]].filter(([x])=>!vw||x===sektVorwahl());
    h+=`<div class="lwname">${stilName(vz.stil)} ${sterneH(vz.sterne)}${M?`<span class="tr">${vz.rt} %</span>`:''}${Z.frost&&vz.stil==='eis'?'<small>nur in dieser Woche</small>':''}</div>`;
    if(!L&&!M){const n=leseNoch(id,Z.oe); if(n) h+=`<p class="lzeile">${n}</p>`}
    if(Z.roh!==Z.zeilen[0].stil&&Z.roh!=='tafel') h+=`<p class="lzeile">Für ${stilName(Z.roh)} reicht dein Rang noch nicht, das geht ab dem Rang ${rangN(stufeFreiAb(Z.roh))}.</p>`;
    h+=`<p class="mut" style="margin:8px 0">Welcher Wein soll es werden?</p>`;
    const zeile=(z,hf,ht)=>{const sg=z.stil==='tafel'?'qba':z.stil==='sekt'?null:z.stil, istAn=an===z.stil&&(!hf||hf===H[0][0]), F=FZ(z), g=zu(z);
      return `<button class="wahl stil${istAn?' an':''}" data-a="wahlSetz" data-ziel="leseJa" data-id="${id}" data-stil="${z.stil}"${hf?` data-h="${hf}"`:''} ${z.liter<=0||g?'disabled':''}>${sg?`<img src="bilder/siegel-${sg}.webp" alt="">`:'<span class="sgl">🍾</span>'}<div><span class="sn">${stilName(z.stil)}</span><span class="sw">${LESE_TRAUBEN[z.la]}${ht?', '+ht:''}</span><span class="sl">${num(z.liter)} ${z.stil==='sekt'?'Flaschen':'l'} ${sterneH(z.sterne)}${M?` ${z.rt} %`:''}<span class="se"> · Erlös rund ${eur(z.wert)}</span></span>${F?`<span class="sl lfass${g?' rot':''}">${fzT(F)}</span>`:''}</div></button>`};
    h+=Z.zeilen.map(z=>z.stil==='sekt'?H.map(([x,ht])=>zeile(z,x,ht)).join(''):zeile(z)).join('');
    if(Z.zeilen.some(zu)) h+=`<div class="btns lleise"><button class="leise" data-a="zumFassraum">${TAKT_TEXT.sprung}</button></div>`;
    if(!M) h+=`<div class="tipp"><i>💬</i><span>${leseRat(Z)}</span></div>`;
    if(leseFaktor(id)<1) h+=`<p class="rot">Deine Ernteleistung reicht nur für ${Math.floor(leseFaktor(id)*100)}\u00a0%. Den Rest liest keiner, er ist verloren.</p>`;
    if(handFeld(f)) h+=`<p class="hilfe" style="margin:8px 0 0">${handText(f,'')}</p>`;
    h+=`<p class="mut" style="margin:8px 0 0">Jeden Weinberg liest du einmal im Jahr, ganz. Die Trauben kelterst du noch diesen Monat.${taktAn()?' '+TAKT_TEXT.hinweis:''}${Z.zeilen.some(z=>z.stil==='sekt')?` Den Sekt legst du danach in den Sektkeller${vw?', das machen deine Kellerleute':''}, Flasche, Korken und Agraffe kosten ${eur(Math.round(Z.zeilen[0].liter*sektKosten()))}.`:''}</p>`;
    const vor=an?{ziel:'leseJa',id,stil:an,...(an==='sekt'?{h:H[0][0]}:{})}:null;
    lesefenZeig(h+`${mib('lese')}<div class="btns unten"><button class="leise" data-a="lesen" data-id="${id}">${LESE_SPIEL.zurueck}</button>${wahlKnopf('Lesen',vor)}</div></div>`);
  },
  // Version 4.4: danach im Weinberg bleiben und neu zeichnen, damit der Lesen-Knopf sofort verschwindet. Seit 17.4.3 mit dem Weinstil (und beim Sekt dem Hefelager).
  // Seit 17.5.2 zum Stand der aufgedeckten Wochen (lese mit jetzt, Annahme 3).
  leseJa(d){closeSheet(); const t=TAB,s=SUB,y=window.scrollY, l=lese(d.id,d.stil,d.h?+d.h:undefined,true); TAB=t; SUB=s; save(); render(); window.scrollTo(0,y);
    if(l&&l.sekt) meldung('Sekt-Trauben im Keller',`${num(l.liter)} Flaschen ${lotName(l)} warten im Keller. ${gaert(l)?wbT(kellerMacht('sekt')?TAKT_TEXT.sektKm:TAKT_TEXT.sekt,{mon:gaerMon(l)}):kellerMacht('sekt')?'Deine Kellerleute legen sie beim Weiterblättern in den Sektkeller.':'Leg sie noch diesen Monat im Keller in den Sektkeller, sonst verderben sie.'} Nach ${lager(l).min} Monaten auf der Hefe wird abgefüllt.`,'sektkeller')},
  // Seit 13.5.8: die zwei Handgriffe beim Sekt, bis Lagerarbeiter Stufe 3.
  sektUmlagern(d){const l=lot(d.id); if(!sektUmlagern(l)) return; save(); render(); meldung('Sekt auf der Hefe',`${num(l.liter)} Flaschen ${lotName(l)} liegen jetzt im Sektkeller, abfüllen kannst du ${inMonaten(lager(l).min)}.${l.ans?wbT(ANSEHEN17_TEXT.meldung,{ans:l.ans,teile:ansTeileText(ansWein(l,'sekt'),'sekt')}):''}`,'sektkeller')},   // seit 17.6.4.2 nach ANSEHEN17
  sektAbfuellen(d){const l=lot(d.id); if(!l||!sektFertig(l)) return; sektAbfuellen(l); save(); render()},
  /* ---- Hintertür: Panschen ---- */
  zuckern(d){
    const l=lot(d.id), k=d.k, zu=k==='zucker'; if(!l||l.status!=='trauben'||!hinterOffen()) return;
    const hat=l[k]||0, bis=zu?zuckerBis(l):ZUCKER_MAX-hat; if(bis<1) return;   // seit 13.7.8: Zucker nur bis zum Deckel des Weinbergs
    const neu=n=>zu?{oe:zuckerOe(l,n),liter:l.liter}:{oe:Math.round(l.oe/(1+n/100)),liter:Math.round(l.liter*(1+n/100))};
    mengeSheet({titel:zu?'Most zuckern':'Most wässern',text:zu?`Zucker hebt die Öchsle um den gewählten Anteil, höchstens bis zum Deckel des Weinbergs (${deckel(l.sorte)}°).`:'Wasser streckt die Menge um den gewählten Anteil, die Öchsle sinken entsprechend.',min:1,max:bis,step:1,start:Math.min(5,bis),okText:zu?'Zuckern':'Wässern',wag:1,
      info:n=>{const x=neu(n);return `<b>${n}\u00a0%</b>danach ${num(x.liter)}\u00a0l mit ${x.oe}° Öchsle<br><span class="${hat+n>ZUCKER_ERLAUBT?'rot':'mut'}">${hat+n>ZUCKER_ERLAUBT?'Über '+ZUCKER_ERLAUBT+' %: Das ist Panscherei.':'Als Tafelwein noch erlaubt.'}</span>${hat+n>ZUCKER_ERLAUBT&&KONTR_ZEIGE[S.schwer]==='warnung'?`<br><span class="mut">${kontrWarn()}</span>`:''}`},
      ok:n=>{if(zu) return zuckerDazu(l,n); const x=neu(n);l.oe=x.oe;l.liter=x.liter;l[k]=hat+n}});   // seit dem Nachtrag zu 14.7.1 merkt sich zuckerDazu die Öchsle davor
  },
  /* ---- Weinkontrolle ---- */
  pruefJa(){if(!S.pruefer) return; const t=pruefEnde(0); save();render(); meldung('🔍 Erwischt',t,'kontrolle')},
  pruefBestechen(){
    if(!S.pruefer) return;
    const max=Math.floor(Math.min(BESTECH_MAX,S.geld)/1000)*1000; if(max<BESTECH_MIN) return;
    mengeSheet({ueber:1,titel:'Prüfer bestechen',text:`Je dicker der Umschlag, desto eher nimmt er ihn. Lehnt er ab, behältst du dein Geld, aber er prüft erst recht${strafeAns(BESTECH_NEIN_ANS)>strafeAns()?` und es kostet ${BESTECH_NEIN_ANS} Ansehen extra`:''}.`,min:BESTECH_MIN,max,step:1000,start:Math.min(max,20000),okText:'Umschlag rüberschieben',bild:'kontrolle',wag:1,
      info:n=>`<b>${eur(n)}</b>Er nimmt mit ${Math.round(bestechChance(n)*100)}\u00a0% an`,
      ok:n=>{
        if(Math.random()<bestechChance(n)){zahle(n); kontrNeu(); S.pruefer=0; meldung('🔍 Glück gehabt','Der Prüfer steckt den Umschlag ein, blättert kurz durchs Kellerbuch und findet nichts.','kontrolle')}
        else{meldung('🔍 Erwischt','Der Prüfer schiebt den Umschlag zurück und schaut jetzt ganz genau hin. '+pruefEnde(BESTECH_NEIN_ANS),'kontrolle')}
      }});
  },
  /* ---- Version 10.0: Stimmen kaufen im Wahlkampf, höchstens KAUF_MAX je Wahl, nur mit Geld auf dem Konto. Auch ein aufgeflogener Kauf zählt mit ---- */
  stimmKauf(){
    const A=S.amt; if(!amtKampf()||A.kauf>=KAUF_MAX) return;
    if(S.geld<KAUF_PREIS) return meldung('Zu wenig Geld',`Stimmen kosten ${eur(KAUF_PREIS)}. So viel liegt gerade nicht auf deinem Konto, und einen Kredit gibt es dafür nicht.`,'wahl');
    const frei=KAUF_MAX-A.kauf;
    frageSheet(`${sbild('wahl')}<h3>🗳️ Stimmen kaufen</h3><p>Ein paar dicke Umschläge an den richtigen Tischen, und der Verband sieht dich gleich freundlicher. Ein Präsident spielt keine schmutzigen Spiele. Offiziell. Das kostet ${eur(KAUF_PREIS)} und hebt die Stimmung um ${KAUF_PLUS}.</p>
      <p class="mut">Mit ${pz(KAUF_SKANDAL)} fliegt es auf. Dann ist das Geld weg, die Stimmung fällt um ${KAUF_STRAFE} und der Winzerbote bringt den Skandal. ${frei===1?'Das ist dein letzter Kauf vor dieser Wahl.':`Vor dieser Wahl gehen noch ${frei} Käufe.`}</p>
      <div class="btns"><button class="sec" data-a="close">Lieber nicht</button><button class="vb" data-a="stimmKaufJa">Umschläge verteilen</button></div>`);
  },
  stimmKaufJa(){
    const A=S.amt; if(!amtKampf()||A.kauf>=KAUF_MAX||S.geld<KAUF_PREIS) return;
    closeSheet(); A.kauf++; zahle(KAUF_PREIS);
    if(Math.random()<KAUF_SKANDAL){
      stimmung(-KAUF_STRAFE); A.skandal=1; save();render();
      meldung('🗳️ Aufgeflogen',`Ein Umschlag ist am falschen Tisch gelandet. Die ${eur(KAUF_PREIS)} sind weg, und die Stimmung fällt um ${KAUF_STRAFE} auf ${stimmZ()}. Im nächsten Winzerboten steht der Skandal.`,'wahl');
    }else{
      stimmung(KAUF_PLUS); save();render();
      meldung('🗳️ Es hat geklappt',`Die Umschläge sind angekommen. An ein paar Tischen im Verband redet man plötzlich freundlicher über dich. Die Stimmung steigt um ${KAUF_PLUS} auf ${stimmZ()}.`,'wahl');
    }
  },
  // Tipp ins Bild öffnet den Ort des Motivs.
  bild(d,e){const s=panoTipp(e); if(s&&s!==SUB){SUB=s;render()}},
  keltern(d){
    const l=lot(d.id), frei=raumFuer(l);   // seit 17.6.5.2 mit Tank
    if(frei<=0) return meldung('Kein Fassraum frei','Kauf erst Fassraum dazu, sonst kannst du nicht keltern.','fassgang');
    if(l.liter>frei) return frageSheet(`${sbild('fassgang')}<h3>Fassraum reicht nicht</h3><p>Frei sind ${num(frei)}\u00a0l, du hast ${num(l.liter)}\u00a0l Trauben. Wenn du jetzt kelterst, gehen ${num(l.liter-frei)}\u00a0l verloren.</p><div class="btns"><button data-a="close">Erst Fassraum kaufen</button><button class="leise" data-a="kelternJa" data-id="${l.id}">Trotzdem keltern</button></div>`);
    AKT.kelternJa(d);
  },
  kelternJa(d){const l=lot(d.id);closeSheet();l.liter=Math.min(l.liter,raumFuer(l));l.status='fass';l.fassMonate=0;save();render()},
  kaufFass(){
    const kap=fassKap()-S.fassraum, max=Math.min(20000,kap,Math.floor(S.geld/fassPreis()/500)*500);
    if(kap<500) return leuteSheet('Zu wenige Kellerleute',`<p>${lagerRegel()}. Betreut werden so ${num(fassKap())}\u00a0l, du hast schon ${num(S.fassraum)}\u00a0l.</p><p class="mut">Für mehr Fassraum stell erst beim Arbeitsamt ein.</p>`);
    if(max<500) return meldung('Zu wenig Geld',`500 l Fassraum kosten ${eur(500*fassPreis())}.`);
    mengeSheet({titel:'Fassraum kaufen',bild:'fassgang',text:`${eur2(fassPreis())} je Liter Fassraum. Betreut werden noch ${num(kap)}\u00a0l mehr.`,max,step:500,start:Math.min(max,2000),okText:'Kaufen',
      info:n=>`<b>${num(n)}\u00a0l</b>kostet ${eur(n*fassPreis())}`,ok:n=>{fx('stempel');zahle(n*fassPreis());S.fassraum+=n}});
  },
  kaufFlaschen(){
    const kap=flKap()-S.flaschen, max=Math.min(30000,kap,Math.floor(S.geld/flaschePreis()/100)*100);
    if(kap<100) return leuteSheet('Zu wenige Kellerleute',`<p>${lagerRegel(flJeLager())}. Betreut werden so ${num(flKap())} leere Flaschen, du hast schon ${num(S.flaschen)}.</p><p class="mut">Für mehr Flaschen stell erst beim Arbeitsamt ein, oder füll erst Wein ab.</p>`);
    if(max<100) return meldung('Zu wenig Geld',`100 Flaschen kosten ${eur(100*flaschePreis())}.`);
    mengeSheet({titel:'Leere Flaschen kaufen',text:`${eur2(flaschePreis())} je Flasche (1 Liter). Betreut werden noch ${num(kap)} mehr.`,max,step:100,start:Math.min(max,2000),okText:'Kaufen',
      info:n=>`<b>${num(n)} Flaschen</b>kostet ${eur(n*flaschePreis())}`,ok:n=>{fx('stempel');zahle(n*flaschePreis());S.flaschen+=n}});
  },
  anmelden(d){
    const l=lot(d.id); if(!l) return;
    const M=mani(l);
    // Seit 17.6.2.2 (Bauplan 17.6.2, Annahme 1): Oben der Weinprüfer (prueferBox), darunter die Stufen bis zur besten, die er bestätigt, die beste als Vorschlag.
    // Stufen über der besten gibt es nicht mehr zur Auswahl, was dazu fehlt, sagt der Weinprüfer. Darunter der Hinweis auf Stufen, die nur am Januar scheitern,
    // zugeklappt, was gerade nur an der Anmeldung scheitert (Gebühr, Monat im Fass). Die Gärzeit nennt nur der Weinprüfer, den Federweißer nach seinem Monat keiner mehr.
    // Die Zeile "° über der Schwelle, Preis +" ist seit 17.6.2.2 weg, weil der Öchsle-Bonus in 17.6.3 wegfällt (Maiks Entscheidung zu Frage 1), Platz für den Weinprüfer.
    const A=[...REIHE].reverse().concat('feder').filter(st=>rolleDarf(l.sorte,st)&&!pruefeQualitaet(st,l).length).map(st=>({st,g:pruefeAnmeldung(l,st)}));
    const jan=a=>a.g.length&&S.jahr===l.jahrgang&&a.g.every(x=>/Januar/.test(x));
    const ok=A.filter(a=>!a.g.length), spaeter=A.filter(jan), nein=A.filter(a=>a.g.length&&!jan(a)&&!(gaert(l)&&a.st!=='feder')&&!(a.st==='feder'&&l.fassMonate>1)), top=ok.length?ok[0].st:null;
    const zeile=({st,g})=>{const s=STUFEN[st],ill=M&&!maniLegal(l,st);
      // Seit 17.6.4.4 (Annahme 10): Der Vorschlag nennt das Ansehen nach ANSEHEN17 samt Boni, Spielstufe und Mosel (ruhmWert), solange es für Jahrgang und Stufe offen ist.
      const aW=st===top&&!M?ansWein(l,st):null, aZ=aW&&ansNeu(l,st)?` · ${aW.n?wbT(ANSEHEN17_TEXT.fenster,{ans:ruhmWert(aW.n,'Weine')}):st==='feder'?ANSEHEN17_TEXT.fensterFeder:ANSEHEN17_TEXT.fensterKein}`:'';
      return `<div class="stufe"><div class="row"><b>${g.length?'✗':'✓'} ${s.name}${st===top&&!M?` <small class="mut">${PRUEFER_TEXT.vorschlag}${aZ}</small>`:''}</b>${g.length?'':`<button class="klein ${st===top?'vb':'sec'}${ill?' wag':''}" data-a="anmeldeJa" data-id="${l.id}" data-st="${st}">${ill?`🤫 Unter der Hand (${eur(s.geb+schmier(l,st))})`:`Wein anmelden${s.geb?' ('+eur(s.geb)+')':''}`}</button>`}</div>${g.length?`<div class="mut">${g.map(esc).join(' · ')}</div>`:''}</div>`};
    // Gepanschter Most geht am Weinprüfer vorbei (unter der Hand, Entscheidungen 53 und 59).
    // Unter dem Vorschlag zugeklappt "Andere Stufen": die niedrigeren als eine Knopfzeile und was gerade nicht geht, damit das Fenster bei 375 x 760 nicht rollt.
    // Gepanschter Most wie bisher je Stufe eine Zeile.
    const tiefer=M?[]:ok.slice(1), knoepfe=tiefer.map(({st})=>`<button class="klein sec" data-a="anmeldeJa" data-id="${l.id}" data-st="${st}">${STUFEN[st].name}${STUFEN[st].geb?' ('+eur(STUFEN[st].geb)+')':''}</button>`).join('');
    const zeilen=(M?'':prueferBox(l))+(!ok.length?'<div class="mut">Gerade geht keine Stufe.</div>':M?ok.map(zeile).join(''):zeile(ok[0]))
      +(spaeter.length?`<div class="hilfe" style="margin:10px 0">📅 Ab Januar möglich: <b>${spaeter.map(a=>STUFEN[a.st].name).join(', ')}</b>.${ok.length?' Meldest du jetzt an, verschenkst du die bessere Stufe.':''}</div>`:'')
      +(tiefer.length+nein.length?`<details class="stz"><summary>${PRUEFER_TEXT.andere} (${tiefer.length+nein.length})</summary>${knoepfe?`<div class="stufe tiefer"><span class="mut">${PRUEFER_TEXT.tiefer}</span>${knoepfe}</div>`:''}${nein.map(zeile).join('')}</details>`:'');
    // Seit 17.6.2.2 ohne Leseart und Edelfäulnis in der Kopfzeile, den Weinstil der Lese nennt der Weinprüfer.
    frageSheet(`${spaeter.length?sbild('amt').replace('class="sbild"','class="sbild flach"'):sbild('amt')}<h3>${esc(lotName(l))} anmelden</h3><p class="mut">${num(l.liter)}\u00a0l · ${l.oe}° Öchsle · ${l.fassMonate} ${l.fassMonate===1?'Monat':'Monate'} im Fass</p>${M?`<p class="hilfe" style="margin:0 0 10px">🤫 Dieser Most ist ${maniText(l)}. Erlaubt ist das nur beim Tafelwein bis ${ZUCKER_ERLAUBT}\u00a0%. Alles andere geht nur unter der Hand gegen Schmiergeld, und der Wein gilt dann als gepanscht.</p>`:''}${zeilen}${mib('keller')}<div class="btns"><button class="sec" data-a="close">Schließen</button></div>`);
  },
  anmeldeJa(d){
    const l=lot(d.id), st=d.st, s=STUFEN[st]; if(!l||!s) return;
    // Seit 17.6.2.1 (Annahme 4): ohne Wagnis und Presse, angemeldet wird nur, was der Weinprüfer bestätigt (pruefeAnmeldung).
    if(pruefeAnmeldung(l,st).length) return;
    // Gepanschter Most: nur unter der Hand, mit Schmiergeld und ohne Ansehen. Seit 14.5.5 bringt jeder gezuckerte oder gewässerte Wein kein Ansehen (ohneAns),
    // auch der erlaubte Tafelwein (Entscheidungen 53 und 59), und bekommt nur, was seine Qualität sicher hergibt (dritter Schlüssel in pruefeQualitaet).
    const ill=mani(l)&&!maniLegal(l,st), sg=ill?schmier(l,st):0, ohneAns=mani(l);
    if(ill&&S.geld<s.geb+sg) return meldung('Zu wenig Geld',`Der Beamte will ${eur(sg)} Schmiergeld${s.geb?`, dazu kommt die Gebühr von ${eur(s.geb)}`:''}.`);
    zahle(s.geb+sg); if(ill) l.pansch=true;
    // Seit 17.4.3 hängen die Kellerhelfer am ersten angemeldeten Wein ab Tafelwein als Jungwinzer (kellerWein, Tat wein1, Annahme 11 im Bauplan 17.6.2).
    l.stufe=st; const kw=kellerWein(l,st);
    // Seit 14.5.2 (Annahme 1): Die Qualität hat der Wein seit der Lese (l.qp), die Anmeldung rechnet nichts mehr.
    // Ansehen gibt es je Sorte, Jahrgang und Stufe nur einmal, auch wenn die Lese auf mehrere Fässer verteilt ist. S.ansGeb merkt sich das (ansGutschrift).
    // Seit 17.6.4.2 (Annahmen 1 bis 3 und 10): nach ANSEHEN17.wein mit Boni, die Meldung nennt die Teile. JH_ANS und S.jhAns sind weg, das Siegel verdoppelt.
    // In den Lehrjahren sagt ein Satz einmal je Partie (S.ans0), dass die kleinen Weine kein Ansehen bringen.
    const A=ANSEHEN17_TEXT, G=ohneAns?{W:ansWein(l,st),erst:true,ans:0}:ansGutschrift(l,st);
    const aT=G.ans?wbT(A.meldung,{ans:G.ans,teile:ansTeileText(G.W,st)}):!G.W.n?(S.schwer==='einfach'&&!S.ans0&&!ohneAns?(S.ans0=1,A.lehr):''):ohneAns?(ill?'':PANSCH_OHNE_ANS):!G.erst?A.schon:'';
    closeSheet();save();render();fx('stempel');
    meldung('Angemeldet',`${lotName(l)} steht jetzt mit Qualität ${l.qp} im Kellerbuch.`+(ill?` Der Beamte hat ${eur(sg)} eingesteckt. Bis der Wein verkauft ist, darf ihn kein Prüfer finden.`:'')+aT+(st==='feder'?' Federweißer muss noch diesen Monat in die Flasche.':' Jetzt darf er abgefüllt werden.')+kw,'kellerbuch');
  },
  abfuellen(d){
    const l=lot(d.id); closeSheet();
    if(!l||!l.stufe) return;
    const n=abfFl(l);
    if(S.flaschen<n) return meldung('Zu wenige Flaschen',`Abgefüllt wird immer das ganze Fass. Du brauchst ${num(n)} Flaschen${n>l.liter?' (mit der Abfüllanlage)':''} und hast ${num(S.flaschen)}. Es fehlen ${num(n-S.flaschen)}.`);
    fuelleAb(l);fx('korken');save();render();
  },
  // Seit 17.5.4.3 (Annahme 3): Gästehaus bauen wie den Sektkeller, Rückfrage mit Siegel, gebaut über gaestehausBauen (kern.js).
  gaestehaus(){const K=TRUPP_TEXT.karte, P=eur(GAESTEHAUS_PREIS); if(S.gaestehaus||!frei('gaestehaus')) return;
    if(S.geld<GAESTEHAUS_PREIS) return meldung('Zu wenig Geld',wbT(K.geld,{preis:P}),'nah-gaestezimmer');
    frageSheet(`${sbild('nah-gaestezimmer')}<h3>${esc(K.frage)}</h3><p>${esc(wbT(K.frageText,{preis:P}))}</p><p class="mut">${esc(K.frageKlein)}</p><div class="btns"><button class="sec" data-a="close">${esc(K.nein)}</button><button class="vb" data-a="gaestehausJa">${esc(K.bauen)}</button></div>`)},
  // Sprung aus dem Hinweis "Lesetrupps unterwegs" (truppUnterwegs): Fenster zu, Ort Leute, Karte Gästehaus aufgeklappt und sichtbar.
  // Seit 17.5.5 (Annahme 4): aus der Weinstil-Wahl in die Kellerei, Karte Fässer aufgeklappt mit "Fässer kaufen". Die aufgedeckten Wochen bleiben (S.woche).
  zumFassraum(){closeSheet(); geh('gut','keller'); render(); FI_AUF.clear(); FI_AUF.add('wb:k_faesser'); render(); const k=$('#wb_k_faesser [data-a="kaufFass"]')||$('#wb_k_faesser'); if(k) k.scrollIntoView({block:'center'})},
  zumGaestehaus(){closeSheet(); geh('gut','leute'); render(); FI_AUF.clear(); FI_AUF.add('wb:gaestehaus'); render(); const k=$('#wb_gaestehaus'); if(k) k.scrollIntoView({block:'center'})},   // wie zumAnmelden
  gaestehausJa(){if(!gaestehausBauen()) return; fx('stempel'); closeSheet(); save(); render(); meldung(TRUPP_TEXT.karte.fertig,TRUPP_TEXT.karte.fertigText,'nah-gaestezimmer')},
  sektKeller(){
    if(!sektRang()||S.sektkeller) return;
    if(S.geld<SEKTKELLER_PREIS) return meldung('Zu wenig Geld',`Der Sektkeller kostet ${eur(SEKTKELLER_PREIS)}.`,'fassgang');
    frageSheet(`${sbild('sektkeller')}<h3>🍾 Sektkeller kaufen?</h3><p>Ein Gewölbe mit Rüttelpulten für deinen Sekt, einmal ${eur(SEKTKELLER_PREIS)}.</p><p class="mut">Danach wird die Lese deiner Sekt-Sorte hier zu Sekt. Sektflasche, Korken und Agraffe kosten ${eur2(sektKosten())} je Flasche.</p><div class="btns"><button class="sec" data-a="close">Lieber nicht</button><button class="vb" data-a="sektKellerJa">Kaufen</button></div>`);
  },
  sektKellerJa(){
    if(!sektRang()||S.sektkeller||S.geld<SEKTKELLER_PREIS) return;
    zahle(SEKTKELLER_PREIS); S.sektkeller=1; fx('stempel'); closeSheet();
    boteMerk(`${S.name} baut einen Sektkeller`,'Unter dem Weingut ist ein Gewölbe mit Rüttelpulten entstanden. Dort liegt der Sekt bald auf der Hefe, und jede Flasche wird gedreht, bis die Hefe im Hals sitzt.','sektkeller');
    save(); render();
    meldung('Der Sektkeller ist fertig',`Ab jetzt wird die Lese deiner ${ROLLEN.sekt.name} hier zu Sekt.`,'sektkeller');
  },
  sektAnlage(){
    if(!S.sektkeller||S.sektAnlage||!frei('sekt_anlage')) return;
    if(S.geld<SEKT_ANLAGE_PREIS) return meldung('Zu wenig Geld',`Die ${SEKT_ANLAGE_NAME} kostet ${eur(SEKT_ANLAGE_PREIS)}.`,'fassgang');
    frageSheet(`${sbild('fassgang')}<h3>🍾 Sektkeller ausbauen?</h3><p>Die ${SEKT_ANLAGE_NAME} kostet einmal ${eur(SEKT_ANLAGE_PREIS)}.</p><p class="mut">Degorgieren und Verkorken laufen dann nicht mehr von Hand. Jede Flasche Sekt kostet die Hälfte, ${eur2(Math.round(SEKT_KOSTEN*SEKT_ANLAGE_F*100)/100)} statt ${eur2(SEKT_KOSTEN)}. Sie braucht keine Leute und keine Wartung.</p><div class="btns"><button class="sec" data-a="close">Lieber nicht</button><button class="vb" data-a="sektAnlageJa">Ausbauen</button></div>`);
  },
  sektAnlageJa(){
    if(!S.sektkeller||S.sektAnlage||!frei('sekt_anlage')||S.geld<SEKT_ANLAGE_PREIS) return;
    zahle(SEKT_ANLAGE_PREIS); S.sektAnlage=1; fx('stempel'); closeSheet(); save(); render();
    meldung('Die Anlage läuft',`Mit der ${SEKT_ANLAGE_NAME} kostet jede Flasche Sekt nur noch ${eur2(sektKosten())}.`,'fassgang');
  },
  kredit(){
    if(S.kredit) return;
    if(rahmen()<5000) return meldung('Kein Kredit','Die Bank vergibt Kredite erst ab 5.000 €, dein Rahmen reicht dafür noch nicht.','bank');
    mengeSheet({titel:'Kredit aufnehmen',bild:'bank',text:`Dein Kreditrahmen: ${eur(rahmen())}. Mindestens 5.000 €.`,min:5000,max:rahmen(),step:1000,start:Math.min(10000,rahmen()),okText:'Weiter',vb:0,
      info:n=>`<b>${eur(n)}</b>Die Laufzeit wählst du im nächsten Schritt`,
      ok:n=>{
        if(n<5000) return meldung('Zu wenig','Die Bank vergibt Kredite erst ab 5.000 €.');
        frageSheet(`${sbild('bank')}<h3>Laufzeit für ${eur(n)}</h3>${[12,24,36,48].map(m=>`<button class="wahl" data-a="wahlSetz" data-ziel="kreditJa" data-n="${n}" data-m="${m}"><b>${m} Monate</b><br><span class="mut">erste Rate ${eur(n/m+n*ZINS/12)}, Zinsen gesamt rund ${eur(n*ZINS/12*(m+1)/2)}</span></button>`).join('')}<div class="btns"><button class="sec" data-a="close">Abbrechen</button>${wahlKnopf('Kredit aufnehmen')}</div>`);
      }});
  },
  kreditJa(d){const n=+d.n,m=+d.m;closeSheet();if(S.kredit)return;S.kredit={rest:n,tilgung:Math.ceil(n/m)};S.geld+=n;fx('kasse');save();render()},
  tilgen(){const k=S.kredit;if(!k)return;if(S.geld<k.rest)return meldung('Zu wenig Geld',`Zum Ablösen brauchst du ${eur(k.rest)} auf dem Konto.`,'bank');S.geld-=k.rest;S.kredit=null;fx('stempel');save();render()},
  helfer(d){
    const k=d.id, a=S.loehne[k];
    // Niemand darf festhängen: Fehlen Leute dieser Art, geht Einstellen auch ohne Geld, das Konto rutscht dann ins Minus.
    if(+d.n>0){if(S.geld<VERMITTLUNG&&!leuteFehlen()[k]) return meldung('Zu wenig Geld',`Die Vermittlung kostet ${eur(VERMITTLUNG)}.`);zahle(VERMITTLUNG);S[k]++;a.push(S.angebot[k]);a.sort((x,y)=>x-y);fx('stempel')}
    else if(S[k]>0){S[k]--;a.pop()}
    save();render();
  },
  maschKauf(d){
    const id=d&&MASCH[d.id]?d.id:'klein', T=MASCH[id];
    if(S.monat>2||!maschFrei(id)) return;
    if(maschEins(id)&&S.maschinen.some(x=>x.typ===id)) return meldung('Schon da',`${T.f?'Eine':'Einen'} ${T.name} hast du schon, ${T.bonus?'ein zweiter Bonus kommt nicht dazu':`${T.f?'eine zweite':'einen zweiten'} gibt es nicht`}.`);
    if(S.geld<T.preis) return meldung('Zu wenig Geld',`${T.f?'Eine':'Ein'} ${T.name} kostet ${eur(T.preis)}.`);
    // Seit 12.2: Meldung mit Timos Bild, beim ersten Gerät der Art dazu ein Artikel im nächsten Winzerboten.
    const MB=S.maschBote=S.maschBote||{}, erst=!MB[id]&&!S.maschinen.some(x=>x.typ===id);
    zahle(T.preis);S.maschinen.push({typ:id,zustand:100});fx('stempel');
    if(erst){MB[id]=1; boteMerk(`Neue${T.f?'':'r'} ${T.name} bei ${S.name}`,MASCH_BOTE[id],'masch-'+id)}
    save();render();
    meldung(`${T.f?'Die':'Der'} ${T.name} ist da`,`${MASCH_KAUF[id]} ${T.f?'Sie':'Er'} braucht ${T.leute==='helfer'?(T.fahrer===1?'eine Erntehelferin am Steuer':`${T.fahrer} Erntehelferinnen am Steuer`):(T.fahrer===1?'einen Kellermenschen':`${T.fahrer} Kellerleute`)}.`,'masch-'+id);
  },
  abfAusbau(){
    const ma=S.maschinen.find(x=>x.typ==='abfuell'&&abfStufe(x)<2); if(!ma||S.monat>2||!frei('masch_abfuell2')) return;
    if(S.geld<ABF_PREIS2) return meldung('Zu wenig Geld',`Der Ausbau kostet ${eur(ABF_PREIS2)}.`);
    zahle(ABF_PREIS2); ma.stufe=2; fx('stempel'); save(); render();
    meldung('Die Abfüllanlage ist ausgebaut',`Stufe 2: ${Math.round(ABF_PLUS2*100)} % mehr Flaschen aus jedem Fass, ein Kellermensch betreut jetzt ${num(ABF_FLASCHEN2)} leere Flaschen.`,'masch-abfuell');
  },
  maschVerkauf(d){if(S.monat>2)return;const ma=S.maschinen[+d.id];if(!ma)return;kassiere(Math.round(mTyp(ma).preis*.5*ma.zustand/100));S.maschinen.splice(+d.id,1);save();render()},
  maschWarten(d){
    const ma=S.maschinen[+d.id], W=mTyp(ma).wart, max=Math.min(100-ma.zustand,Math.floor(S.geld/W));
    if(max<1) return meldung('Geht gerade nicht','Dir fehlt das Geld für die Wartung.');
    const T=mTyp(ma), er=maschEr(ma);
    mengeSheet({titel:`${T.name} warten`,text:`${eur(W)} je Prozentpunkt. Steht ${er} ${T.ernte?'vor der ersten Lese des Jahres':'vor dem Einsatz'} bei ${PFLEGE[0][0]} % oder mehr, nutzt ${er} sich weniger ab, unter ${PFLEGE[1][0]} % mehr. Unter ${MASCH_ROT} % fällt ${er} aus${T.bonus?', dann fehlt der Bonus':''}.`,max,rangeStep:1,step:5,start:max,okText:'Warten',
      info:n=>`<b>auf ${ma.zustand+n}\u00a0%</b>kostet ${eur(n*W)}`,ok:n=>{fx('stempel');zahle(n*W);ma.zustand+=n}});
  },
  verkaufen(d){
    const l=lot(d.id), w=wege(l)[0]; if(!w||l.regal) return; const p=w.p, fw=federHandel(l);
    mengeSheet({titel:`${lotName(l)} verkaufen`,text:`${w.flag} ${w.name}: ${eur2(p)} je Flasche. ${fw?'Federweißer kauft der Weinhändler in jeder Menge zum vollen Preis, am Budget des Großhandels vorbei. Schnelles Geld für den Notfall, aber reich wird damit keiner. Er hält nur 3 Monate.':marktRest()?`Zum vollen Preis kauft der Großhandel diesen Monat noch für ${eur(marktRest())}, danach sinkt er.`:'Der Markt ist diesen Monat satt, der Preis ist gedrückt. Nächsten Monat zahlt der Großhandel wieder voll.'}${fw?'':' Was du behältst, reift weiter.'}`,max:l.liter,rangeStep:1,step:l.liter>2000?100:l.liter>200?10:1,start:fw?l.liter:Math.min(l.liter,Math.floor(marktRest()/p)||l.liter),okText:'Verkaufen',
      info:n=>{const f=fw?1:marktF(n*p);return `<b>${num(n)} Flaschen</b>bringt dir ${eur(erloes(Math.round(n*p*f)))}${rufTxt()}${f<.995?`<br>📉 im Schnitt ${eur2(p*f)} je Flasche, der Markt ist satt`:''}`},
      ok:n=>{if(!fw&&S.fu&&marktF(n*p)<.995) S.fu.w3=monatNr(); kassiere(erloes(Math.round(n*p*(fw?1:marktF(n*p)))));kompVerkauf(l,n);if(!fw)S.absatz=(S.absatz||0)+n*p;l.liter-=n;if(l.liter<=0)S.lots=S.lots.filter(x=>x!==l)}});
  }
};
function zeigeTitel(){
  // Seit 8.5.1 zwei Knöpfe: Weiterspielen (nur mit Spielstand) und Neues Spiel. Andere Spielstände lädt man im Büro. Ohne Spielstand steht klein "Aus Datei laden" darunter,
  // damit eine gesicherte Datei auch auf einem neuen Gerät ankommt. Darunter die Namen in zwei Blöcken und klein die Technik mit der Nennung, die ElevenLabs im Gratis-Tarif verlangt.
  const t=$('#titel'), hat=[0,1,2].some(lies), alt=!hat&&[0,1,2].some(liesAlt); t.className='an'; delete t.dataset.a;
  // Seit 8.4 (Maik 18.11.2026): Titel mit Gradzeichen und höher, damit mehr vom Torbogen zu sehen ist. Keine Spielanleitung mehr hier (die liegt im Büro),
  // die Namen stehen unten über der Version, Timo als Chef-Tester. Seit 10.4 (Maik 19.11.2026) nennt die Technik auch die Bild-KI, Claude bleibt vorn.
  t.innerHTML=`<h1>150° Öchsle</h1><div class="unter">Vom kahlen Hang in den Festsaal des Weinbauverbands</div><div class="fuss">
    ${alt?'<div class="version alt">Dein Spielstand stammt aus einer älteren Version und läuft hier nicht weiter. Mit „Neues Spiel“ fängst du neu an.</div>':''}
    <div class="tkn">${hat?'<button data-a="titelWeiter">Weiterspielen</button>':''}<button ${hat?'class="sec" ':''}data-a="titelNeu">Neues Spiel</button>${hat?'':'<button class="tdatei" data-a="titelLaden">Gesicherten Spielstand aus Datei laden</button>'}</div>
    <div class="nenn">${TITEL_NAMEN.map(([r,v,n])=>`<div class="blk">${r.map(z=>`<span class="rz">${z}</span>`).join('')}<span class="nz">${v} ${n}</span></div>`).join('')}</div>
    <div class="tech"><span>Programmiert mit Claude (Anthropic)</span><br><span>Bilder: GPT Image (OpenAI)</span> · <span>Musik: Treblo</span><br><span>Geräusche: ElevenLabs (elevenlabs.io)</span> · <button class="tver${neuHinweis(hat)?' neu':''}" data-a="titelChronik">Version ${VERSION}<i>✨ Neu</i></button></div></div>`;
  titelBuendig(t); if(document.fonts) document.fonts.ready.then(()=>titelBuendig(t));
}
function ausblickHtml(){return `<div class="ausbl">${AUSBLICK.map(([t,x])=>`<div><b>${t}</b>${esc(x)}</div>`).join('')}</div>`}
function ideeText(){
  const f=$('#ideeT'), t=f?f.value.trim().slice(0,IDEE_MAX):'';
  if(!t){if(f){f.placeholder='Schreib oder sprich erst deine Idee hier hinein.'; f.focus()} return ''}
  return `💡 Idee für 150° Öchsle (Version ${VERSION}):\n${t}`;
}
const wnPunkte=p=>p&&p.length?`<ul>${p.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
function wasNeuHtml(){return WAS_NEU.map(b=>`<div class="wnb"><div class="wnk"><b>${b.k}</b>${b.d?`<small>${b.d}</small>`:''}</div>${wnPunkte(b.p)}${b.v.map(([z,n,t,d,p])=>`<div class="tchz1${p&&p.length?'" data-a="titelEtappe':' kurz'}"><b>${z?z+' ':''}${n}</b><strong>${esc(t)}</strong><small>${d?d.slice(0,6):''}${p&&p.length?'<i class="wnz"></i>':''}</small>${wnPunkte(p)}</div>`).join('')}</div>`).join('')}
function zeigeChronik(){
  const t=$('#titel'); if(!t||t.querySelector('.tchron')) return;
  t.insertAdjacentHTML('beforeend',`<div class="tchron"><div class="tchz" data-a="titelChronikZu"></div><div class="card tchk">
    <div class="tchl"><h3>Was geplant ist</h3>${ausblickHtml()}<h3>Was ist neu</h3>${wasNeuHtml()}</div>
    <div class="btns"><button class="sec" data-a="titelChronikZu">Okay</button></div></div></div>`);
}
// Bringt in jedem Block die Rollenzeilen per Buchstabenabstand und den Namen per Wortabstand (nur zwischen Vor- und Nachname) auf dieselbe Breite.
function titelBuendig(t){
  const breit=e=>e.getBoundingClientRect().width;
  for(const x of t.querySelectorAll('.nenn .blk')){
    const rz=[...x.querySelectorAll('.rz')], nz=x.querySelector('.nz');
    rz.forEach(z=>{z.style.letterSpacing='0px'; z.style.marginRight='0px'}); nz.style.wordSpacing='0px';
    const W=Math.max(breit(nz),...rz.map(breit)); if(!W) continue;
    for(const z of rz){const n=z.textContent.length; for(let i=0;i<4;i++){const ls=parseFloat(z.style.letterSpacing)||0, neu=ls+(W-(breit(z)-ls))/(n-1); z.style.letterSpacing=neu+'px'; z.style.marginRight=(-neu)+'px'}}
    for(let i=0;i<3;i++){const ws=parseFloat(nz.style.wordSpacing)||0; nz.style.wordSpacing=(ws+(W-breit(nz)))+'px'}
  }
  // Seit 10.4 (Maik 19.11.2026): Die Knöpfe sind genau so breit wie der Namensblock, vom M bei Maik bis zum t bei Timo Dienst.
  const bl=[...t.querySelectorAll('.nenn .blk')], kn=t.querySelector('.tkn');
  if(bl.length&&kn){const w=bl[bl.length-1].getBoundingClientRect().right-bl[0].getBoundingClientRect().left; if(w>0) kn.style.maxWidth=Math.round(w)+'px'}
}
function titelZu(){const t=$('#titel'); t.className=''; t.innerHTML=''; delete t.dataset.a}

/* ================= Tippen und Wischen ================= */
// Wischen über das Bild wechselt zum Ort daneben, an den Enden ist Schluss. Am Laptop geht es auch mit gedrückter Maus und mit den Pfeiltasten.
let WISCH=null, WISCH_ZEIT=0;
document.addEventListener('pointerdown',e=>{WISCH=e.target.closest('.pano')?{x:e.clientX,y:e.clientY}:null});
document.addEventListener('pointercancel',()=>{WISCH=null});
// Seit 16.1.4: Das Info-Panel folgt dem Finger nach unten und schließt ab 70 Pixeln, solange es ganz oben steht (sonst scrollt es nur).
// Seit 16.8.1 gilt das für jedes Fenster von unten außer dem Pflichtfenster, nicht auf Schiebereglern und Eingabefeldern. Schließen über sheetWeg().
let IP_W=null;
const ipStart=(x,y,el)=>{const box=el&&el.closest&&el.closest('#sheet>div'); IP_W=box&&SART&&SART!=='pflicht'&&!el.closest('input,textarea,select')&&box.scrollTop<=0?{x,y,box}:null};
const ipZug=y=>{if(IP_W){const dy=y-IP_W.y; IP_W.box.style.transform=dy>0?`translateY(${dy}px)`:''}};
const ipEnde=(x,y)=>{const W=IP_W; IP_W=null; if(!W) return; W.box.style.transform=''; const dy=y-W.y; if(dy>70&&dy>Math.abs(x-W.x)){WISCH_ZEIT=Date.now(); sheetWeg()}};
document.addEventListener('touchstart',e=>{const t=e.touches[0]; ipStart(t.clientX,t.clientY,e.target)},{passive:true});
document.addEventListener('touchmove',e=>{if(IP_W) ipZug(e.touches[0].clientY)},{passive:true});
document.addEventListener('touchend',e=>{if(IP_W){const t=e.changedTouches[0]; ipEnde(t.clientX,t.clientY)}},{passive:true});
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse') ipStart(e.clientX,e.clientY,e.target)});
document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&e.buttons&&IP_W) ipZug(e.clientY)});
document.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&IP_W) ipEnde(e.clientX,e.clientY)});
document.addEventListener('pointerup',e=>{
  if(!WISCH) return; const dx=e.clientX-WISCH.x, dy=e.clientY-WISCH.y; WISCH=null;
  if(Math.abs(dx)<40||Math.abs(dx)<Math.abs(dy)*1.5) return;
  WISCH_ZEIT=Date.now(); FU_PAUSE=false; tonAn(); subNachbar(dx<0?1:-1);
});
// Seit 17.3.2.2: Wischen in jede Richtung schließt das Vollbild, Escape auch, die Pfeiltasten wechseln dann nicht den Ort.
let VB_W=null;
document.addEventListener('touchstart',e=>{VB_W=e.target.closest('#vollbild')?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
document.addEventListener('touchend',e=>{if(!VB_W) return; const t=e.changedTouches[0], d=Math.hypot(t.clientX-VB_W.x,t.clientY-VB_W.y); VB_W=null; if(d>40){WISCH_ZEIT=Date.now(); AKT.vollbildZu()}},{passive:true});
document.addEventListener('keydown',e=>{
  const vb=$('#vollbild'); if(vb&&!vb.hidden){if(e.key==='Escape'||e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault(); AKT.vollbildZu()} return}
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight') return;
  if($('#sheet').classList.contains('an')||$('#titel').classList.contains('an')||$('#buch').classList.contains('an')||/INPUT|TEXTAREA/.test(e.target.tagName)) return;
  subNachbar(e.key==='ArrowLeft'?-1:1);
});
document.addEventListener('click',e=>{
  // Seit 10.2.1: Ein Tipp neben die Sprechblase klappt sie zum Kopf zusammen, der Tipp selbst wirkt trotzdem (Maik 19.11.2026).
  // Seit 10.3: Der Tipp, der die Blase wegklappt, holt nicht gleich die nächste, die kommt erst mit dem Tipp danach.
  // Seit 12.7: gilt für jede offene Blase, auch beim Blättern im Verlauf. Der Kopf oben klappt selbst auf und zu.
  const park=!!(FU_OFFEN&&!e.target.closest('#fuehrer,#tkopf,#titel')); if(park) fuBlaseZu();
  // Nach einem Wischen zählt das Loslassen nicht als Tipp.
  const b=e.target.closest('[data-a]'); if(!b||b.disabled||Date.now()-WISCH_ZEIT<350) return;
  tonAn(); if(AC&&AC.state==='suspended') AC.resume();
  const a=b.dataset.a, vorn=/^titel/.test(a);
  if(!vorn&&S&&S.pleite&&!['neuJa','pleiteNeu','pleiteZurueck','tab','sub','close','weiter','menue','ton','infoWeiter','feierAlle','feierWeiter','wachsAlle','feierBuehne','feierEnde','buch','buchZu'].includes(a)) return;
  // Seit 10.1: Nach dem Ende gehen nur noch Chronik, neues Spiel, Spielstände, Ton und Buch, seit 10.2 auch die Feier am Küchentisch.
  // Seit 11.7: Solange der Nachfolger fehlt, geht nur das Wählen (dazu Ton, Spielstände und Buch).
  if(!vorn&&nfOffen()&&!['nfJa','nfArt','ton','menue','buch','buchZu'].includes(a)) return zeigeNachfolger();
  if(!vorn&&S&&S.ende&&!['menue','close','ton','infoWeiter','feierEnde','feierAlle','buch','buchZu','neuFrage','neuJa','idee','ideeWa','ideeTeilen','ausblick','nfJa','nfArt'].includes(a)) return;
  // Solange der Weinprüfer wartet, geht nichts anderes.
  if(!vorn&&S&&S.pruefer&&!['pruefJa','pruefBestechen','slMinus','slPlus','slOk','slWahl','close','ton','menue','buch','buchZu'].includes(a)) return zeigePruefer();
  // Schritt G 7.0: Solange die Übergabe offen ist, geht nur das Übergeben.
  if(!vorn&&erbeOffen()&&!['erbeJa','erbeArt','ton','menue','buch','buchZu'].includes(a)) return zeigeErbe();
  if(a!=='fuWo') FU_PAUSE=park;
  const f=AKT[a]; if(f){f(b.dataset,e); fx('klick')}
  if(!FU_OFFEN&&!FU_PAUSE) setTimeout(fuehrerZeig,0);
});
$('#datei').addEventListener('change',e=>{const f=e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>dateiLaden(String(r.result),ZIEL); r.readAsText(f)});
// Seit 16.8.1: Ein Tipp neben das Fenster zählt nur, wenn auch der Finger dort aufgesetzt hat. So schließt ein Schieberegler, den man
// über den Rand hinauszieht, das Fenster nicht mehr (bis 16.7 sperrte SL den Tipp daneben ganz).
let SHEET_AB=0;
$('#sheet').addEventListener('pointerdown',e=>{SHEET_AB=e.target.id==='sheet'});
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet'&&SHEET_AB) sheetWeg(); SHEET_AB=0});
load(); meisterAbgleich(); render(); zeigeTitel();
// Als App: Der Helfer sw.js legt alle Dateien aufs Gerät, danach läuft das Spiel ohne Netz und holt sich neue Fassungen von selbst.
// Am Laptop (localhost) bleibt er aus, damit beim Bauen nichts Altes hängen bleibt. Zum Testen dort: ?app an die Adresse hängen.
if('serviceWorker' in navigator&&(location.protocol==='https:'||/[?&]app\b/.test(location.search))) navigator.serviceWorker.register('sw.js').catch(()=>{});
// Bittet den Browser, die Spielstände nicht von selbst wegzuräumen.
if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{});
