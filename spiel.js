{
/* ---------- Grundlagen ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],app=$('#app'),dlg=$('#dlg');
const bild=(n,c='')=>`<img class="i ${c}" src="${n}.webp" alt="" draggable="false">`;
const T={r:{n:'Team Rot',i:'rot'},b:{n:'Team Blau',i:'blau'},n:{n:'Falsche Fährte',i:'spur'},x:{n:'Phantom',i:'phantom'}},gegen={r:'b',b:'r'};
const ABC='abcdefghjkmnpqrstuvwxyz23456789';
const VORSCHAU=(()=>{try{return self!==top||/claude/.test(location.hostname)}catch{return true}})(); // in Claude: kein QR, kein Live-Abgleich
const lies=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},merk=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
const zufall=n=>[...crypto.getRandomValues(new Uint32Array(n))].map(x=>ABC[x%ABC.length]).join('');
const wuerfel=s=>{let h=1779033703^s.length;for(const c of s){h=Math.imul(h^c.charCodeAt(0),3432918353);h=h<<13|h>>>19}
  return()=>{h=h+0x6d2b79f5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const misch=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* Der Code hat 7 Zeichen: Die ersten 4 legen die Reihenfolge der Wörter fest (keine Wiederholung am Abend),
   alle 7 zusammen mit der Runde die Farben. So kennen iPad und Handys dieselbe Karte, auch ohne Netz. */
const rundeAus=(code,r)=>{const je=Math.floor(WORTE.length/25),k=Math.floor((r-1)/je),p=(r-1)%je;
  const w=misch(WORTE,wuerfel('w'+code.slice(0,4)+k)).slice(p*25,p*25+25),z=wuerfel('k'+code+r);z();
  const f=z()<.5?'r':'b';return{w,f,k:misch([...f.repeat(9)+gegen[f].repeat(8)+'n'.repeat(7)+'x'],z).join('')}};
let wach=null;const wachBleiben=async()=>{try{if(!wach||wach.released)wach=await navigator.wakeLock?.request('screen')}catch{}};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')wachBleiben()});
document.addEventListener('pointerdown',wachBleiben,{passive:true});

/* ---------- Karten ---------- */
const mess=document.createElement('canvas').getContext('2d');
const breite=w=>{mess.font='700 100px Zilla';return mess.measureText(w).width/100};
const karte=(w,i,tag='button')=>`<${tag} class="karte" data-i="${i}"><span class="f">${bild('spur')}<span class="t">Nochmal tippen</span><span class="g" aria-hidden="true">${w}</span><span class="w">${w}</span></span></${tag}>`;
/* Fünf mal fünf Asservatenkarten, jede liegt ein bisschen schief */
const legen=(feld,worte,dop)=>{const B=feld.clientWidth,H=feld.clientHeight;if(!B||!H)return;
  const klein=B<500,g=klein?6:12,b=(B-4*g)/5,h=Math.min((H-6-4*g)/5,b*(klein?1.05:.95)),oben=Math.max(0,(H-6-5*h-4*g)/2);
  feld.classList.toggle('hoch',b/h<1.3);const d=klein?7:Math.min(20,h*.17),loch=klein?0:d*.62,platz=b-(klein?8:d*3.1),max=Math.min(h*(dop?.36:.4),klein?19:50);
  $$('.karte',feld).forEach((e,i)=>{const s=i%5,z=Math.floor(i/5),gr=Math.min(max,platz/breite(worte[i])),schief=klein?0:((i*7+3)%5-2)*.35;
    e.style.cssText=`left:${s*(b+g)}px;top:${oben+z*(h+g)}px;width:${b}px;height:${h}px;--d:${d}px;--loch:${loch}px;--schief:${schief}deg;--klein:${Math.min(gr,h*.21)}px`;
    $('.w',e).style.fontSize=gr+'px';const g2=$('.g',e);if(g2)g2.style.fontSize=gr*.6+'px'})};
let beimDrehen=null;const ro=new ResizeObserver(()=>beimDrehen?.());ro.observe(document.documentElement);

/* ---------- Ton ---------- */
let ac;const ton=()=>{if(!S?.o.ton)return null;try{ac??=new(self.AudioContext||self.webkitAudioContext)();if(ac.state!=='running')ac.resume();return ac}catch{return null}};
const pling=(f,t0,l=.22,typ='triangle',v=.22)=>{const a=ton();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=typ;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(a.destination);o.start(t);o.stop(t+l+.02)};
const grusel=()=>{pling(1500,0,.03,'square',.12);[[110,.15],[116.5,.15],[82.4,.8],[87.3,.8],[55,1.5]].forEach(([f,t])=>pling(f,t,1.5,'sawtooth',.16))};
const klang={gut:()=>{pling(660,0);pling(990,.09,.3)},n:()=>pling(180,0,.28,'sine',.4),falsch:()=>{pling(392,0,.2);pling(277,.13,.34)},x:grusel,sieg:(t0=.35)=>[392,523,622,784].forEach((f,i)=>pling(f,t0+i*.13,.45)),tipp:()=>pling(520,0,.06,'sine',.1)};

/* ---------- Spielstand auf dem iPad ---------- */
let S=null,wahl=-1,frisch=-1,gesehen={r:0,b:0},zeigeVerbinden=false;
const neueRunde=()=>{const{w,f,k}=rundeAus(S.code,S.r);Object.assign(S,{w,f,k,auf:'0'.repeat(25),dran:f,zahl:null,treffer:0,sieg:null,grund:'',info:`${T[f].n} beginnt und sucht 9 Wörter.`,alt:[]});wahl=frisch=-1};
const neuesSpiel=()=>{S={v:1,code:zufall(7),r:1,punkte:{r:0,b:0},o:S?.o||{dop:true,ton:true},laeuft:false};neueRunde()};
const rest=t=>[...S.k].filter((c,i)=>c===t&&S.auf[i]==='0').length;
const sichern=()=>{merk('pw-brett',S);senden()};
const senden=()=>S&&Raum.send({t:'s',r:S.r,w:S.w.join(' '),k:S.k,a:S.auf,d:S.dran,z:S.sieg,o:S.zahl,h:S.treffer,s:S.laeuft?1:0});
const altMerken=()=>{const{auf,dran,zahl,treffer,sieg,grund,info}=S;S.alt=[...S.alt.slice(-30),{auf,dran,zahl,treffer,sieg,grund,info,punkte:{...S.punkte}}]};
const gewonnen=(t,grund,t0)=>{S.sieg=t;S.punkte[t]++;S.grund=grund;klang.sieg(t0)};
const wechsel=info=>{S.dran=gegen[S.dran];S.zahl=null;S.treffer=0;S.info=info};
const aufdecken=i=>{if(S.sieg||S.auf[i]==='1')return;altMerken();const c=S.k[i],t=S.dran,g=gegen[t],wort=S.w[i];S.auf=S.auf.slice(0,i)+'1'+S.auf.slice(i+1);wahl=-1;frisch=i;
  if(c==='x'){klang.x();gewonnen(g,`${T[t].n} ist bei „${wort}“ dem Phantom in die Falle gegangen.`,2.5)}
  else if(c===t){klang.gut();S.treffer++;if(!rest(t))gewonnen(t,`${T[t].n} hat alle eigenen Wörter gefunden.`);
    else if(typeof S.zahl==='number'&&S.treffer>S.zahl)wechsel(`„${wort}“ war richtig, alle Versuche sind verbraucht.`);else S.info=`„${wort}“ war richtig. Weiter raten oder Zug beenden.`}
  else if(c===g){klang.falsch();if(!rest(g))gewonnen(g,`${T[t].n} hat das letzte Wort von ${T[g].n} aufgedeckt.`);else wechsel(`„${wort}“ gehört ${T[g].n}.`)}
  else{klang.n();wechsel(`„${wort}“ war eine falsche Fährte.`)}
  sichern();brettMalen();if(c==='x')dunkel(i)};
/* Das Phantom: Die Lampe geht aus, zwei Augen kommen näher, dann wird es wieder hell */
const dunkel=i=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const r=$(`.karte[data-i="${i}"]`).getBoundingClientRect(),e=document.createElement('div');e.className='dunkel';e.innerHTML='<img src="phantom.webp" alt="">';document.body.append(e);
  const a=$('img',e),g=Math.min(innerWidth,innerHeight)*.92,x=r.x+r.width/2-g/2,y=r.y+r.height/2-g/2,m=`translate(${innerWidth/2-g/2}px,${innerHeight-g}px)`,v=`translate(${x}px,${y}px)`;a.style.width=a.style.height=g+'px';
  a.animate([{transform:v+' scale(.18)',opacity:0,filter:'brightness(.25)'},{transform:v+' scale(.24)',opacity:1,filter:'brightness(.25)',offset:.22},{transform:m+' scale(1)',opacity:1,filter:'brightness(.8)',offset:.7},{transform:m+' scale(1.05)',opacity:1,filter:'brightness(1.1)',offset:.88},{transform:m+' scale(1.08)',opacity:0,filter:'brightness(0)'}],{duration:2500,easing:'ease-in-out',fill:'both'});
  e.animate([{opacity:0},{opacity:1,offset:.03},{opacity:.4,offset:.06},{opacity:1,offset:.1},{opacity:1,offset:.88},{opacity:0}],{duration:2700,fill:'both'}).onfinish=()=>e.remove()};

/* ---------- Netz: iPad ---------- */
const verbunden=t=>Date.now()-gesehen[t]<26000;
const hostNetz=()=>{gesehen={r:0,b:0};if(VORSCHAU)return;Raum.start(S.code,true,m=>{if(m?.t==='hi'&&(m.w==='r'||m.w==='b')){gesehen[m.w]=Date.now();senden();standMalen()}},up=>{if(up)senden();standMalen()})};
setInterval(()=>{if(S)standMalen()},5000);
const standMalen=()=>['r','b'].forEach(t=>{const e=$('#stand-'+t);if(e){const v=verbunden(t);e.classList.toggle('an',v);e.textContent=v?'Handy verbunden':'Wartet auf ein Handy'}
  const m=$('#mini-'+t);if(m)m.textContent=VORSCHAU||verbunden(t)?'':', Handy fehlt'});

/* ---------- Ansichten: iPad ---------- */
const adresse=t=>location.href.split('#')[0].replace(/index\.html$/,'')+`#${t}-${S.code}-${S.r}`;
const codeText=()=>(S.code.slice(0,4)+' '+S.code.slice(4)).toUpperCase();
const SPIEL=VORSCHAU?'https://frickelkopf.github.io/phantomwort/':location.href.split('#')[0].replace(/index\.html$/,'');
const qr=t=>{const q=qrcode(0,'M');q.addData(t?adresse(t):SPIEL);q.make();return q.createSvgTag({cellSize:4,margin:0,scalable:true})};
const startMalen=()=>{beimDrehen=null;const wieder=S.laeuft;
  app.innerHTML=`<section id="start">${bild('phantom','schemen')}<div class="titel gross">${bild('rot')}<div><h1><img src="titel.webp" alt="Phantomwort" width="1370" height="290" draggable="false"></h1><p>${wieder?'Beide Tippgeber scannen ihren Code, dann geht es weiter.':'Zwei Detekteien, 25 Hinweise, und hinter einem lauert das Phantom. Das iPad liegt in der Mitte, die beiden Tippgeber nehmen ihr Handy.'}</p></div>${bild('blau')}</div>
  <div class="paare">${['r','b'].map(t=>`<div class="paar ${t}">${VORSCHAU?bild(T[t].i,'qrbild'):`<div class="qr" role="img" aria-label="QR-Code für den Tippgeber für ${T[t].n}">${qr(t)}</div>`}<div><h2>Tippgeber für ${T[t].n}</h2><p>${VORSCHAU?'Spiel auf dem Handy öffnen, Code eingeben und „'+T[t].n+'“ wählen.':'Mit der Handykamera scannen. Nur dieses Handy zeigt die Farben.'}</p>${VORSCHAU?'':`<span class="stand" id="stand-${t}"></span>`}</div></div>`).join('')}</div>
  <p>Code zum Eintippen: <span class="dick code">${codeText()}</span></p>
  <div class="unten"><button class="knopf" id="los">${wieder?'Weiterspielen':'Spiel starten'}</button><button class="text" id="regeln">So geht’s</button>${wieder?'':'<button class="text" id="alsHandy">Dieses Gerät ist das Handy</button>'}</div><div class="oeffnen"><div class="qr" role="img" aria-label="QR-Code zum Öffnen des Spiels">${qr()}</div><p><b>Spiel öffnen</b>Scannen und auf einem anderen Gerät starten, z. B. auf dem iPad.</p></div></section>`;
  $('#los').onclick=()=>{ton();S.laeuft=true;zeigeVerbinden=false;sichern();brettAufbauen()};$('#regeln').onclick=regeln;if($('#alsHandy'))$('#alsHandy').onclick=()=>eingabe();standMalen()};
const brettAufbauen=()=>{app.innerHTML=`<section id="spiel"><header class="kopf"><div class="team r">${bild('rot')}<div><strong id="rr"></strong><span id="pr"></span></div></div><div class="mitte" aria-live="polite"></div><div class="team b">${bild('blau')}<div><strong id="rb"></strong><span id="pb"></span></div></div></header><div class="brett"></div></section>`;
  const f=$('.brett');f.innerHTML=S.w.map((w,i)=>karte(w,i)).join('');
  f.onclick=e=>{const b=e.target.closest('.karte');if(!b){if(wahl>=0){wahl=-1;brettMalen()}return}const i=+b.dataset.i;if(S.sieg||S.auf[i]==='1')return;if(wahl===i)aufdecken(i);else{wahl=i;klang.tipp();brettMalen()}};
  beimDrehen=()=>legen(f,S.w,S.o.dop);document.fonts.load('700 20px Zilla').finally(()=>beimDrehen?.());beimDrehen();brettMalen()};
const brettMalen=()=>{const feld=$('.brett');if(!feld)return;feld.classList.toggle('doppelt',S.o.dop);
  $$('.karte',feld).forEach((e,i)=>{const auf=S.auf[i]==='1',c=S.k[i],zeig=!auf&&!!S.sieg;e.className='karte'+(auf||zeig?` auf ${c}`:'')+(zeig?' zeig':'')+(i===wahl?' an':'')+(i===frisch?' neu':'');if(auf)$('.i',e).src=`${T[c].i}.webp`;$('.g',e).hidden=!S.o.dop;
    e.setAttribute('aria-label',S.w[i]+(auf?', '+T[c].n:i===wahl?', nochmal tippen zum Aufdecken':''))});frisch=-1;
  for(const t of['r','b']){$('#r'+t).textContent=rest(t);const p=S.punkte[t];$('#p'+t).innerHTML=`${T[t].n}${p?`, ${p} ${p>1?'Siege':'Sieg'}`:''}`}
  const k=$('.kopf'),m=$('.mitte');k.className='kopf '+(S.sieg||S.dran);
  const kn=`<button class="rund" id="undo" aria-label="Letzten Schritt zurücknehmen" ${S.alt.length?'':'disabled'}><svg viewBox="0 0 24 24"><path d="M8 5L3.500 9.500 8 14M4 9.500h10a5.500 5.500 0 010 11H9"/></svg></button><button class="rund" id="menu" aria-label="Menü"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>`;
  if(S.sieg)m.innerHTML=`<div class="reihe"><div class="sag"><h2>${T[S.sieg].n} gewinnt!</h2><p>${S.grund}</p></div>${kn}</div><div class="reihe"><button class="knopf hell" id="weiter">Nächste Runde</button><button class="knopf hell" id="tausch">Tippgeber wechseln</button></div>`;
  else{const z=S.zahl,noch=typeof z==='number'?z+1-S.treffer:0;
    m.innerHTML=`<div class="reihe"><div class="sag"><h2>${T[S.dran].n} ist dran</h2><p>${S.info}</p></div>${kn}</div><div class="reihe"><div class="zahlen">${z==null?`<span>Zahl zum Tipp</span>${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-z="${n}">${n}</button>`).join('')}<button data-z="u" aria-label="Unbegrenzt">∞</button>`:`<span class="noch">${z==='u'?'Beliebig viele Versuche':`Tipp für ${z}, noch ${noch} ${noch>1?'Versuche':'Versuch'}`}</span><button class="neu" data-z="">Zahl ändern</button>`}</div><button class="knopf hell" id="ende">Zug beenden</button></div>`;
    $$('[data-z]',m).forEach(b=>b.onclick=()=>{const v=b.dataset.z;altMerken();S.zahl=v===''?null:v==='u'?'u':+v;if(typeof S.zahl==='number'&&S.treffer>S.zahl)S.zahl=S.treffer;klang.tipp();sichern();brettMalen()});
    $('#ende').onclick=()=>{altMerken();wahl=-1;wechsel(`${T[S.dran].n} hat den Zug beendet.`);sichern();brettMalen()}}
  $('#undo').onclick=()=>{const a=S.alt.pop();if(!a)return;Object.assign(S,a);wahl=-1;sichern();brettMalen()};$('#menu').onclick=menue;
  if($('#weiter'))$('#weiter').onclick=()=>{S.r++;neueRunde();sichern();brettAufbauen()};if($('#tausch'))$('#tausch').onclick=()=>{S.r++;neuerCode()}};
/* Neuer Code: alte Handys verlieren ihre Karte, die Wörter laufen ohne Wiederholung weiter */
const neuerCode=async()=>{try{await Raum.send({t:'aus'})}catch{}await new Promise(r=>setTimeout(r,250));S.code=S.code.slice(0,4)+zufall(3);neueRunde();hostNetz();sichern();startMalen()};

/* ---------- Fenster ---------- */
const fenster=h=>{$('.dl').innerHTML=h;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$$('.zu',dlg).forEach(b=>b.onclick=()=>dlg.close())};
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const menue=()=>{fenster(`<h2>Menü</h2><button class="z" id="m1">Gleiche Tippgeber neu verbinden <span>QR-Codes</span></button><button class="z" id="m2">Jedes Wort auch auf dem Kopf zeigen <span>${S.o.dop?'An':'Aus'}</span></button><button class="z" id="m3">Ton <span>${S.o.ton?'An':'Aus'}</span></button><button class="z" id="m4">Regeln <span>Ansehen</span></button><button class="z" id="m5">Neue Wörter, diese Runde verwerfen <span>Neu legen</span></button><button class="z" id="m6">Neues Spiel, Siege auf null <span>Zurücksetzen</span></button><button class="knopf zu">Schließen</button>`);
  $('#m1').onclick=()=>{dlg.close();startMalen()};$('#m2').onclick=()=>{S.o.dop=!S.o.dop;sichern();brettMalen();beimDrehen?.();menue()};$('#m3').onclick=()=>{S.o.ton=!S.o.ton;sichern();klang.gut();menue()};$('#m4').onclick=regeln;
  $('#m5').onclick=()=>sicher('Diese Runde verwerfen?','Es kommen 25 neue Wörter und neue Farben. Die Handys ziehen von selbst nach.','Neue Wörter legen',()=>{S.r++;neueRunde();sichern();brettAufbauen()});
  $('#m6').onclick=()=>sicher('Neues Spiel anfangen?','Die Siege gehen auf null, und beide Handys müssen neu scannen.','Neues Spiel',async()=>{try{await Raum.send({t:'aus'})}catch{}await new Promise(r=>setTimeout(r,250));neuesSpiel();hostNetz();sichern();startMalen()})};
const sicher=(h,p,ja,f)=>{fenster(`<h2>${h}</h2><p>${p}</p><button class="knopf" id="ja">${ja}</button><button class="knopf hell zu">Abbrechen</button>`);$('#ja').onclick=()=>{dlg.close();f()}};
const regeln=()=>fenster(`<h2>So geht’s</h2><div class="muster"><div class="mr">${bild('rot')}Team Rot</div><div class="mb">${bild('blau')}Team Blau</div><div style="background-color:#777b80">${bild('spur')}Falsche Fährte</div><div style="background-color:#1b1720">${bild('phantom')}Phantom</div></div>
<ol><li>Bildet zwei Teams. Je eine Person ist Tippgeber und verbindet ihr Handy.</li><li>Der Tippgeber sagt genau ein Wort und eine Zahl, zum Beispiel „Garten, 3“. Die Zahl sagt, zu wie vielen Wörtern der Tipp passt.</li><li>Tippt die Zahl auf dem iPad an, dann zählt es die Versuche mit. Erlaubt ist einer mehr als die Zahl.</li><li>Das Team berät und tippt ein Wort an. Der zweite Tipp auf dasselbe Wort deckt es auf.</li><li>Eigene Farbe: weiterraten oder Zug beenden. Falsche Fährte oder die andere Farbe: Das andere Team ist dran.</li><li>Wer das Phantom aufdeckt, verliert sofort. Sonst gewinnt das Team, dessen Wörter zuerst alle offen sind.</li></ol>
<h3>Für Tippgeber</h3><ul><li>Kein Wort nennen, das offen auf dem Brett liegt, auch keinen Teil davon.</li><li>Nichts dazu sagen und keine Miene verziehen.</li><li>Die Tipps wechseln sich ab. Das Team mit 9 Wörtern fängt an, das andere hat 8.</li></ul><button class="knopf zu">Schließen</button>`);

/* ---------- Handy ---------- */
let H=null,offen=false,ansicht=lies('pw-ansicht')||'karte',letzte=0,takt=0;
const hallo=()=>H&&Raum.send({t:'hi',w:H.t});
const eingabe=(f='')=>{beimDrehen=null;app.innerHTML=`<section id="start"><div class="titel">${bild('phantom')}<div><h1><img src="titel.webp" alt="Phantomwort" width="1370" height="290" draggable="false"></h1><p>Tippgeber: Code vom iPad eingeben und Team antippen.</p></div></div><div class="eingabe"><label for="cd"><b>Code</b></label><input id="cd" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD EFG"><p class="fehler" ${f?'':'hidden'}>${f}</p><div class="wahl"><button class="knopf kn-r" data-t="r">Team Rot</button><button class="knopf kn-b" data-t="b">Team Blau</button></div></div><button class="text" id="brettsein">Dieses Gerät ist das Spielbrett</button></section>`;
  $$('[data-t]').forEach(b=>b.onclick=()=>{const c=$('#cd').value.toLowerCase().replace(/[^a-z0-9]/g,'');if(c.length!==7||[...c].some(x=>!ABC.includes(x)))return void(($('.fehler').hidden=false),$('.fehler').textContent='Der Code hat 7 Zeichen und steht auf dem iPad unter den beiden Feldern.');handyStart(b.dataset.t,c,1)});
  $('#brettsein').onclick=()=>brettStart(true)};
const handyStart=(t,code,r)=>{const m=lies('pw-handy');if(m?.code===code&&m.r>r)r=m.r;H={t,code,r,auf:'0'.repeat(25),dran:null,sieg:null,live:false,aus:false,...rundeAus(code,r)};offen=false;letzte=0;S=null;merk('pw-handy',{t,code,r});
  clearInterval(takt);if(!VORSCHAU){Raum.start(code,false,vomBrett,up=>{if(up)hallo();else handyLive()});takt=setInterval(()=>{hallo();handyLive()},9000)}handyMalen()};
const vomBrett=m=>{if(!H)return;if(m?.t==='aus'){H.aus=true;merk('pw-handy',null);Raum.stop();clearInterval(takt);return handyMalen()}
  if(m?.t!=='s'||typeof m.w!=='string'||!/^[rbnx]{25}$/.test(m.k)||!/^[01]{25}$/.test(m.a))return;const w=m.w.split(' ');if(w.length!==25||w.some(x=>!/^[\p{L}-]{1,20}$/u.test(x)))return;letzte=Date.now();
  const neu=JSON.stringify([m.r,m.w,m.k,m.a,m.d,m.z,m.o,m.h,m.s]);if(H.stand===neu&&H.live)return;const wechselt=+m.r!==H.r;H={...H,stand:neu,live:true,r:+m.r||1,w,k:m.k,auf:m.a,dran:m.d==='b'?'b':'r',sieg:m.z==='r'||m.z==='b'?m.z:null,zahl:m.o,treffer:m.h,laeuft:!!m.s};merk('pw-handy',{t:H.t,code:H.code,r:H.r});if(wechselt)try{navigator.vibrate?.(60)}catch{}handyMalen()};
const handyLive=()=>{if(!H||H.aus)return;const l=Date.now()-letzte<28000&&Raum.up;if(l!==H.live){H.live=l;handyMalen()}};
const handyMalen=()=>{beimDrehen=null;const t=H.t,g=gegen[t];
  if(H.aus){app.innerHTML=`<section class="deck x">${bild('phantom')}<h1>Diese Karte gilt nicht mehr</h1><p>Auf dem iPad steht ein neuer QR-Code. Scanne ihn mit der Kamera, wenn du wieder Tippgeber bist.</p><button class="knopf hell" id="neu">Code eintippen</button></section>`;$('#neu').onclick=()=>{H=null;history.replaceState(null,'',location.pathname);eingabe()};return}
  if(!offen){app.innerHTML=`<section class="deck ${t}">${bild(T[t].i)}<h1>Tippgeber für ${T[t].n.replace(" ","\u00a0")}</h1><p>Die nächste Seite zeigt alle Farben. Halte das Handy so, dass nur du sie siehst.</p><button class="knopf hell" id="auf">Karte zeigen</button><button class="text" id="tt">Ich gehöre zu ${T[g].n}</button></section>`;$('#auf').onclick=()=>{offen=true;handyMalen()};$('#tt').onclick=()=>{H.t=g;try{history.replaceState(null,'',`#${g}-${H.code}-${H.r}`)}catch{}merk('pw-handy',{t:g,code:H.code,r:H.r});hallo();handyMalen()};return}
  const zu=i=>H.auf[i]==='0',n=c=>[...H.k].filter((x,i)=>x===c&&zu(i)).length;
  const lage=H.sieg?(H.sieg===t?'Gewonnen! ':'Verloren. ')+'Gleich kommt die nächste Runde.':!H.live?`Runde ${H.r}`:H.dran===t?'Ihr seid dran':`${T[g].n} ist dran`;
  const scroll=$('.feld')?.scrollTop||0;
  app.innerHTML=`<section id="handy"><header class="hk ${t}">${bild(T[t].i)}<div><h1>${T[t].n}</h1><p>${lage}</p></div><strong aria-label="Noch ${n(t)} Wörter">${n(t)}</strong></header><nav class="tabs"><button data-a="karte" aria-pressed="${ansicht==='karte'}">Wie auf dem Brett</button><button data-a="liste" aria-pressed="${ansicht==='liste'}">Nach Farben</button></nav><div class="feld"></div>
  <footer class="hf">${H.live?`<span>Verbunden, Runde ${H.r}</span>`:`<div class="rd"><button data-r="-1" aria-label="Runde zurück">−</button><span>Runde ${H.r}</span><button data-r="1" aria-label="Runde vor">+</button></div>`}<button class="knopf" id="verdeck">Verdecken</button></footer></section>`;
  const f=$('.feld');
  if(ansicht==='karte'){f.style.overflow='visible';f.innerHTML=H.w.map((w,i)=>karte(w,i,'div')).join('');$$('.karte',f).forEach((e,i)=>{e.classList.add(H.k[i]);if(!zu(i))e.classList.add('weg');$('.g',e).remove();$('.t',e).remove();$('.i',e).remove();e.setAttribute('aria-label',`${H.w[i]}: ${T[H.k[i]].n}`)});beimDrehen=()=>legen(f,H.w,false);document.fonts.load('700 20px Zilla').finally(()=>beimDrehen?.());beimDrehen()}
  else{f.innerHTML='<div class="gruppen">'+[[t,'Eure Wörter',''],['x','Das Phantom, bloß nicht treffen',''],[g,'Wörter von '+T[g].n,'g'],['n','Falsche Fährten','']].map(([c,h,k])=>`<section class="gruppe ${c} ${k}"><h2>${h}</h2><ul>${H.w.map((w,i)=>[w,i]).filter(([,i])=>H.k[i]===c).sort((a,b)=>H.auf[a[1]]-H.auf[b[1]]).map(([w,i])=>`<li class="${zu(i)?'':'weg'}">${w}</li>`).join('')}</ul></section>`).join('')+'</div>';f.scrollTop=scroll}
  $$('[data-a]').forEach(b=>b.onclick=()=>{ansicht=b.dataset.a;merk('pw-ansicht',ansicht);handyMalen()});$('#verdeck').onclick=()=>{offen=false;handyMalen()};
  $$('[data-r]').forEach(b=>b.onclick=()=>{const r=Math.max(1,H.r+ +b.dataset.r);Object.assign(H,{r,auf:'0'.repeat(25),sieg:null,...rundeAus(H.code,r)});merk('pw-handy',{t:H.t,code:H.code,r});handyMalen()})};

/* ---------- Los ---------- */
const brettStart=neu=>{H=null;clearInterval(takt);const m=lies('pw-brett');if(m?.v===1&&m.w?.length===25)S=m;else neuesSpiel();hostNetz();sichern();S.laeuft&&!neu?brettAufbauen():startMalen()};
const start=()=>{const h=location.hash.match(/^#([rb])-([a-z0-9]{7})(?:-(\d{1,4}))?$/);if(h)return handyStart(h[1],h[2],Math.max(1,+h[3]||1));
  Math.min(screen.width,screen.height)<600&&!lies('pw-brett')?eingabe():brettStart()};
addEventListener('hashchange',start);
['rot','blau','spur','phantom','karte-r','karte-b','karte-n','karte-x'].forEach(n=>{new Image().src=`${n}.webp`});
if(VORSCHAU)document.documentElement.classList.add('vorschau');
start();
}
