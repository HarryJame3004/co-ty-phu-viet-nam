function ensureAudio(){
  audio??=new(window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  return audio;
}

function sfx(kind){
  if(muted)return;
  try{
    let ctx=ensureAudio();
    let o=ctx.createOscillator(),g=ctx.createGain();
    o.connect(g);g.connect(ctx.destination);o.type='triangle';
    o.frequency.value=kind==='buy'?660:kind==='win'?880:kind==='quiz_ok'?780:kind==='quiz_fail'?160:kind==='jail'?190:kind==='step'?330:kind==='cash'?520:kind==='bonus'?932:220;
    g.gain.setValueAtTime(.045,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.14);
    o.start();o.stop(ctx.currentTime+.14);
  }catch{}
}

// === Nhạc nền tùy chọn: thả file vào game/music/ (tet.mp3/.ogg/.wav/.m4a) rồi build lại ===
// Chưa có file nhạc thì MUSIC_TRACK rỗng và không hiện nút phát nhạc.
// Hiệu ứng âm thanh game (sfx: xúc xắc, mua đất, quiz...) ở trên giữ nguyên.
let bgMusicEl=null,bgMusicOn=false;
function initBgMusic(){
  if(typeof MUSIC_TRACK==='undefined'||!MUSIC_TRACK)return;
  let soundBtn=document.querySelector('#soundBtn');
  if(!soundBtn||document.querySelector('#bgMusicBtn'))return;
  let b=document.createElement('button');
  b.className='sound';b.id='bgMusicBtn';b.setAttribute('aria-pressed','false');
  b.textContent='🎵 Nhạc nền: Tắt';
  b.onclick=()=>{
    bgMusicEl??=Object.assign(new Audio(MUSIC_TRACK),{loop:true,volume:.36});
    bgMusicOn=!bgMusicOn;
    if(bgMusicOn)bgMusicEl.play().catch(()=>{bgMusicOn=false;b.textContent='🎵 Nhạc nền: Tắt';b.setAttribute('aria-pressed','false')});
    else bgMusicEl.pause();
    b.textContent=bgMusicOn?'🎵 Nhạc nền: Bật':'🎵 Nhạc nền: Tắt';
    b.setAttribute('aria-pressed',bgMusicOn?'true':'false');
  };
  soundBtn.before(b);
}
initBgMusic();

// === Hiệu ứng pháo giấy & lì xì (CSS/JS thuần) ===
function launchConfetti(kind='fest'){
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  let old=document.querySelector('.confetti-layer');
  if(old)old.remove();
  let layer=el('div','confetti-layer');
  let palette=kind==='tet'
    ?['#dc2626','#facc15','#fb7185','#f97316','#fde047']
    :['#e11d48','#facc15','#22c55e','#0ea5e9','#a855f7','#f97316'];
  for(let i=0;i<36;i++){
    let p=el('span',i%6===0?'confetti-item lixi':'confetti-item');
    p.style.left=(Math.random()*98)+'%';
    p.style.background=i%6===0?'#dc2626':palette[i%palette.length];
    p.style.setProperty('--dx',((Math.random()-.5)*160)+'px');
    p.style.setProperty('--rot',(Math.random()*540-270)+'deg');
    p.style.animationDelay=(Math.random()*.35)+'s';
    p.style.animationDuration=(1.4+Math.random()*.9)+'s';
    if(i%6===0)p.textContent='🧧';
    layer.append(p);
  }
  document.body.append(layer);
  setTimeout(()=>layer.remove(),2500);
}

function triggerConfettiEvent(kind='fest',winnerId=null){
  if(winnerId===null||winnerId===myId)launchConfetti(kind);
  if(game){
    game.confettiSeq=(game.confettiSeq||0)+1;
    game.confettiKind=kind;
    game.confettiWinnerId=winnerId;
    lastConfettiSeq=game.confettiSeq;
  }
}

function moneyEffect(t){let e=el('div','money-pop',esc(t));document.body.append(e);setTimeout(()=>e.remove(),1200)}
function stampBuy(){let e=el('div','stamp','ĐÃ MUA');document.body.append(e);setTimeout(()=>e.remove(),700)}

// === Minh họa SVG gốc vẽ bằng path/hình khối cho từng thẻ Cơ hội / Khí vận ===
function cardIllustrationSvg(art='gift',type='chance'){
  let bg=type==='chance'?'#ffe4e6':type==='nhanpham'?'#e8edf8':'#fef3c7';
  let stroke='#18181b';
  const scenes={
    redbook:`<rect x="34" y="18" width="92" height="74" rx="8" fill="#dc2626" stroke="${stroke}" stroke-width="3"/><rect x="44" y="28" width="72" height="54" rx="4" fill="#fef2f2" stroke="#fca5a5" stroke-width="2"/><polygon points="80,36 86,48 99,50 89,58 92,71 80,64 68,71 71,58 61,50 74,48" fill="#facc15" stroke="#b45309" stroke-width="1.5"/>`,
    broker:`<path d="M22 76 L58 46 L94 76 Z" fill="#f97316" stroke="${stroke}" stroke-width="3"/><rect x="32" y="72" width="52" height="26" fill="#fffbeb" stroke="${stroke}" stroke-width="3"/><circle cx="116" cy="52" r="22" fill="#22c55e" stroke="${stroke}" stroke-width="3"/><path d="M107 52 L114 60 L127 44" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    traffic:`<rect x="66" y="12" width="28" height="72" rx="8" fill="#1e293b" stroke="${stroke}" stroke-width="3"/><circle cx="80" cy="30" r="8" fill="#ef4444"/><circle cx="80" cy="48" r="8" fill="#facc15"/><circle cx="80" cy="66" r="8" fill="#22c55e"/><rect x="24" y="80" width="44" height="20" rx="6" fill="#0ea5e9" stroke="${stroke}" stroke-width="2.5"/><rect x="92" y="80" width="44" height="20" rx="6" fill="#f43f5e" stroke="${stroke}" stroke-width="2.5"/>`,
    rain:`<path d="M36 52 a18 18 0 0 1 32-8 a22 22 0 0 1 40 4 a15 15 0 0 1 4 28 H38 a14 14 0 0 1 -2-24z" fill="#94a3b8" stroke="${stroke}" stroke-width="3"/><path d="M46 82 L40 98 M68 82 L62 98 M90 82 L84 98 M112 82 L106 98" stroke="#0284c7" stroke-width="4" stroke-linecap="round"/>`,
    lottery:`<rect x="22" y="30" width="116" height="52" rx="8" fill="#fde047" stroke="${stroke}" stroke-width="3"/><circle cx="22" cy="56" r="9" fill="${bg}"/><circle cx="138" cy="56" r="9" fill="${bg}"/><rect x="36" y="42" width="88" height="28" rx="4" fill="#fffbeb" stroke="#ca8a04" stroke-width="2" stroke-dasharray="4 3"/><polygon points="80,46 83,53 90,54 85,59 86,66 80,62 74,66 75,59 70,54 77,53" fill="#dc2626"/>`,
    shield:`<path d="M80 14 L126 30 V58 C126 84 102 98 80 106 C58 98 34 84 34 58 V30 Z" fill="#38bdf8" stroke="${stroke}" stroke-width="3"/><path d="M80 26 L112 37 V58 C112 76 96 88 80 94 C64 88 48 76 48 58 V37 Z" fill="#e0f2fe"/><path d="M66 58 L76 68 L96 46" fill="none" stroke="#16a34a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
    storm:`<path d="M36 46 a18 18 0 0 1 32-8 a22 22 0 0 1 40 4 a15 15 0 0 1 4 24 H38 a14 14 0 0 1 -2-20z" fill="#475569" stroke="${stroke}" stroke-width="3"/><polygon points="84,60 66,84 82,84 72,106 102,76 84,76" fill="#facc15" stroke="${stroke}" stroke-width="2"/>`,
    specialty:`<path d="M32 54 H128 L118 94 H42 Z" fill="#d97706" stroke="${stroke}" stroke-width="3"/><circle cx="62" cy="46" r="14" fill="#22c55e" stroke="${stroke}" stroke-width="2.5"/><circle cx="88" cy="42" r="16" fill="#ef4444" stroke="${stroke}" stroke-width="2.5"/><circle cx="106" cy="50" r="12" fill="#facc15" stroke="${stroke}" stroke-width="2.5"/>`,
    lost:`<circle cx="80" cy="58" r="38" fill="#fef08a" stroke="${stroke}" stroke-width="3"/><circle cx="80" cy="58" r="28" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/><polygon points="80,34 88,58 80,52 72,58" fill="#ef4444"/><polygon points="80,82 88,58 80,64 72,58" fill="#0284c7"/>`,
    noble:`<polygon points="80,14 96,44 130,48 105,72 112,104 80,88 48,104 55,72 30,48 64,44" fill="#facc15" stroke="${stroke}" stroke-width="3"/><circle cx="80" cy="60" r="14" fill="#ef4444" stroke="${stroke}" stroke-width="2"/>`,
    hospital:`<rect x="34" y="22" width="92" height="76" rx="12" fill="#ffffff" stroke="${stroke}" stroke-width="3"/><rect x="70" y="34" width="20" height="52" rx="4" fill="#ef4444"/><rect x="54" y="50" width="52" height="20" rx="4" fill="#ef4444"/>`,
    milktea:`<path d="M56 36 H104 L96 98 H64 Z" fill="#fef3c7" stroke="${stroke}" stroke-width="3"/><rect x="50" y="30" width="60" height="10" rx="4" fill="#f472b6" stroke="${stroke}" stroke-width="2.5"/><line x1="88" y1="12" x2="80" y2="66" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/><circle cx="70" cy="84" r="5" fill="#18181b"/><circle cx="82" cy="88" r="5" fill="#18181b"/><circle cx="90" cy="80" r="5" fill="#18181b"/>`,
    crash:`<circle cx="48" cy="78" r="18" fill="none" stroke="${stroke}" stroke-width="4"/><circle cx="112" cy="78" r="18" fill="none" stroke="${stroke}" stroke-width="4"/><path d="M48 78 L72 48 H98 L112 78 M72 48 L84 78 H48" fill="none" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/><polygon points="104,22 116,38 96,42" fill="#facc15" stroke="${stroke}" stroke-width="2"/>`,
    phone:`<rect x="54" y="16" width="52" height="84" rx="10" fill="#1e293b" stroke="${stroke}" stroke-width="3"/><rect x="61" y="24" width="38" height="62" rx="4" fill="#bae6fd"/><path d="M64 32 L84 52 L72 64 L94 80" fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>`,
    wallet:`<rect x="30" y="32" width="100" height="62" rx="10" fill="#92400e" stroke="${stroke}" stroke-width="3"/><rect x="92" y="50" width="42" height="24" rx="6" fill="#d97706" stroke="${stroke}" stroke-width="2.5"/><circle cx="106" cy="62" r="4" fill="#fef08a"/><line x1="40" y1="26" x2="120" y2="96" stroke="#ef4444" stroke-width="5" stroke-linecap="round"/>`,
    sun:`<circle cx="80" cy="58" r="24" fill="#facc15" stroke="#ea580c" stroke-width="3"/><path d="M80 14 V26 M80 90 V102 M36 58 H48 M112 58 H124 M48 26 L56 34 M104 82 L112 90 M112 26 L104 34 M56 82 L48 90" stroke="#ea580c" stroke-width="5" stroke-linecap="round"/>`,
    flood:`<path d="M18 76 Q38 62 58 76 T98 76 T142 76 V104 H18 Z" fill="#0ea5e9" stroke="${stroke}" stroke-width="3"/><rect x="52" y="42" width="56" height="30" rx="8" fill="#ef4444" stroke="${stroke}" stroke-width="3"/><rect x="64" y="30" width="32" height="16" rx="4" fill="#bae6fd" stroke="${stroke}" stroke-width="2.5"/>`,
    elevator:`<rect x="38" y="18" width="84" height="84" rx="8" fill="#cbd5e1" stroke="${stroke}" stroke-width="3"/><rect x="48" y="28" width="30" height="64" fill="#e2e8f0" stroke="${stroke}" stroke-width="2"/><rect x="82" y="28" width="30" height="64" fill="#e2e8f0" stroke="${stroke}" stroke-width="2"/><polygon points="72,46 88,46 80,34" fill="#ef4444"/><polygon points="72,68 88,68 80,80" fill="#0284c7"/>`,
    gas:`<rect x="44" y="26" width="56" height="72" rx="8" fill="#ef4444" stroke="${stroke}" stroke-width="3"/><rect x="54" y="36" width="36" height="22" rx="4" fill="#fef08a" stroke="${stroke}" stroke-width="2"/><path d="M100 44 H116 V82 A8 8 0 0 1 100 82" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>`,
    dog:`<ellipse cx="84" cy="68" rx="34" ry="20" fill="#d97706" stroke="${stroke}" stroke-width="3"/><circle cx="114" cy="46" r="16" fill="#d97706" stroke="${stroke}" stroke-width="3"/><polygon points="104,34 110,18 118,34" fill="#92400e" stroke="${stroke}" stroke-width="2"/><circle cx="120" cy="44" r="3" fill="#18181b"/><path d="M52 64 L34 48 M62 84 V100 M102 84 V100" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>`,
    momfood:`<rect x="36" y="36" width="88" height="60" rx="8" fill="#f59e0b" stroke="${stroke}" stroke-width="3"/><line x1="36" y1="62" x2="124" y2="62" stroke="${stroke}" stroke-width="3"/><path d="M62 36 V24 H98 V36" fill="none" stroke="${stroke}" stroke-width="3"/><circle cx="80" cy="49" r="7" fill="#dc2626"/>`,
    salary:`<rect x="26" y="36" width="108" height="50" rx="8" fill="#4ade80" stroke="#14532d" stroke-width="3"/><rect x="34" y="44" width="92" height="34" rx="4" fill="#bbf7d0" stroke="#15803d" stroke-width="2"/><circle cx="80" cy="61" r="12" fill="#facc15" stroke="#15803d" stroke-width="2"/>`,
    electric:`<circle cx="80" cy="58" r="36" fill="#fef08a" stroke="${stroke}" stroke-width="3"/><polygon points="86,26 62,62 80,62 72,92 100,54 82,54" fill="#eab308" stroke="${stroke}" stroke-width="2.5"/>`,
    wifi:`<circle cx="80" cy="86" r="8" fill="#0284c7"/><path d="M58 68 A30 30 0 0 1 102 68 M42 52 A52 52 0 0 1 118 52 M26 36 A74 74 0 0 1 134 36" fill="none" stroke="#0284c7" stroke-width="5" stroke-linecap="round"/><line x1="36" y1="26" x2="124" y2="92" stroke="#ef4444" stroke-width="5" stroke-linecap="round"/>`,
    karaoke:`<circle cx="96" cy="36" r="16" fill="#cbd5e1" stroke="${stroke}" stroke-width="3"/><rect x="52" y="48" width="44" height="18" rx="6" transform="rotate(-40 74 57)" fill="#ec4899" stroke="${stroke}" stroke-width="3"/><path d="M122 24 V56 M122 24 L138 20 V48" fill="none" stroke="#0284c7" stroke-width="3.5" stroke-linecap="round"/>`,
    swap_land:`<rect x="22" y="38" width="46" height="46" rx="8" fill="#4ade80" stroke="${stroke}" stroke-width="3"/><rect x="92" y="38" width="46" height="46" rx="8" fill="#38bdf8" stroke="${stroke}" stroke-width="3"/><path d="M62 30 H98 L90 22 M98 88 H62 L70 96" fill="none" stroke="#dc2626" stroke-width="4" stroke-linecap="round"/>`,
    swap_cash:`<circle cx="52" cy="58" r="24" fill="#facc15" stroke="${stroke}" stroke-width="3"/><circle cx="108" cy="58" r="24" fill="#4ade80" stroke="${stroke}" stroke-width="3"/><path d="M44 26 H114 L104 18 M116 90 H46 L56 98" fill="none" stroke="#0284c7" stroke-width="4" stroke-linecap="round"/>`,
    swap_abcd:`<rect x="24" y="22" width="50" height="32" rx="6" fill="#fb7185" stroke="${stroke}" stroke-width="2.5"/><rect x="86" y="22" width="50" height="32" rx="6" fill="#38bdf8" stroke="${stroke}" stroke-width="2.5"/><rect x="24" y="62" width="50" height="32" rx="6" fill="#4ade80" stroke="${stroke}" stroke-width="2.5"/><rect x="86" y="62" width="50" height="32" rx="6" fill="#facc15" stroke="${stroke}" stroke-width="2.5"/>`,
    quiz:`<circle cx="80" cy="56" r="36" fill="#a855f7" stroke="${stroke}" stroke-width="3"/><path d="M66 44 C66 32 94 32 94 46 C94 56 80 58 80 68" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/><circle cx="80" cy="80" r="4" fill="#ffffff"/>`,
    duel:`<line x1="36" y1="92" x2="120" y2="24" stroke="#ef4444" stroke-width="6" stroke-linecap="round"/><line x1="124" y1="92" x2="40" y2="24" stroke="#0284c7" stroke-width="6" stroke-linecap="round"/><circle cx="80" cy="58" r="12" fill="#facc15" stroke="${stroke}" stroke-width="3"/>`,
    rps:`<circle cx="48" cy="60" r="20" fill="#fb7185" stroke="${stroke}" stroke-width="3"/><rect x="74" y="36" width="26" height="44" rx="8" fill="#38bdf8" stroke="${stroke}" stroke-width="3"/><polygon points="116,32 138,78 106,78" fill="#facc15" stroke="${stroke}" stroke-width="3"/>`,
    jail:`<rect x="34" y="20" width="92" height="76" rx="8" fill="#fed7aa" stroke="${stroke}" stroke-width="3"/><line x1="54" y1="20" x2="54" y2="96" stroke="#1e293b" stroke-width="5"/><line x1="72" y1="20" x2="72" y2="96" stroke="#1e293b" stroke-width="5"/><line x1="90" y1="20" x2="90" y2="96" stroke="#1e293b" stroke-width="5"/><line x1="108" y1="20" x2="108" y2="96" stroke="#1e293b" stroke-width="5"/>`,
    jail_free:`<circle cx="52" cy="58" r="18" fill="#facc15" stroke="${stroke}" stroke-width="3"/><circle cx="52" cy="58" r="7" fill="${bg}"/><path d="M70 58 H126 V74 M108 58 V70" fill="none" stroke="#ca8a04" stroke-width="6" stroke-linecap="round"/>`,
    station:`<rect x="26" y="30" width="108" height="52" rx="10" fill="#0284c7" stroke="${stroke}" stroke-width="3"/><rect x="38" y="40" width="38" height="22" rx="4" fill="#bae6fd"/><rect x="84" y="40" width="38" height="22" rx="4" fill="#bae6fd"/><circle cx="48" cy="86" r="10" fill="#1e293b"/><circle cx="112" cy="86" r="10" fill="#1e293b"/>`,
    park:`<rect x="74" y="64" width="12" height="34" fill="#92400e" stroke="${stroke}" stroke-width="2"/><circle cx="80" cy="46" r="28" fill="#22c55e" stroke="${stroke}" stroke-width="3"/><circle cx="58" cy="56" r="18" fill="#4ade80" stroke="${stroke}" stroke-width="2.5"/><circle cx="102" cy="56" r="18" fill="#4ade80" stroke="${stroke}" stroke-width="2.5"/>`,
    home:`<polygon points="80,18 24,58 136,58" fill="#ef4444" stroke="${stroke}" stroke-width="3"/><rect x="38" y="58" width="84" height="42" fill="#fffbeb" stroke="${stroke}" stroke-width="3"/><rect x="70" y="70" width="20" height="30" fill="#f59e0b" stroke="${stroke}" stroke-width="2"/>`,
    festival:`<polygon points="80,22 46,96 114,96" fill="#ec4899" stroke="${stroke}" stroke-width="3"/><circle cx="42" cy="34" r="7" fill="#facc15"/><circle cx="118" cy="32" r="8" fill="#38bdf8"/><circle cx="126" cy="64" r="6" fill="#4ade80"/><circle cx="34" cy="66" r="6" fill="#fb7185"/>`,
    tax:`<rect x="38" y="24" width="84" height="72" rx="8" fill="#ffffff" stroke="${stroke}" stroke-width="3"/><line x1="52" y1="44" x2="108" y2="44" stroke="#64748b" stroke-width="4"/><line x1="52" y1="60" x2="108" y2="60" stroke="#64748b" stroke-width="4"/><circle cx="96" cy="76" r="14" fill="#ef4444" stroke="${stroke}" stroke-width="2"/>`,
    gift:`<rect x="38" y="42" width="84" height="56" rx="8" fill="#fb7185" stroke="${stroke}" stroke-width="3"/><rect x="32" y="34" width="96" height="16" rx="4" fill="#f43f5e" stroke="${stroke}" stroke-width="3"/><rect x="73" y="34" width="14" height="64" fill="#facc15"/><circle cx="68" cy="24" r="10" fill="none" stroke="#eab308" stroke-width="4"/><circle cx="92" cy="24" r="10" fill="none" stroke="#eab308" stroke-width="4"/>`
  };
  return `<svg class="card-svg-art" viewBox="0 0 160 112" aria-hidden="true"><rect width="160" height="112" rx="14" fill="${bg}" stroke="#18181b" stroke-width="2.5"/>${scenes[art]||scenes.gift}</svg>`;
}

let cardNoticeTimer;
function showCardNotice(reveal){
  let notice=$('#cardNotice');
  if(!notice){
    notice=el('aside','card-notice');
    notice.id='cardNotice';
    notice.setAttribute('role','status');
    document.body.append(notice);
  }
  notice.replaceChildren(el('strong','',esc(reveal.playerName)+' · '+esc(reveal.title)),el('span','',esc(reveal.txt)));
  clearTimeout(cardNoticeTimer);
  cardNoticeTimer=setTimeout(()=>notice.remove(),5000);
}

function cardFlip(title,txt,art='gift',drawerName=''){
  let old=document.querySelector('.card-flip-modal');
  if(old){if(typeof old.dismissCard==='function')old.dismissCard();else old.remove()}
  const type=title==='CƠ HỘI'?'chance':title==='NHÂN PHẨM'?'nhanpham':'luck';
  let e=el('div','modal card-flip-modal');
  e.style.zIndex=35;
  e.innerHTML=`<div class="dialog card-flip-dialog ${type}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="card-flip-badge">${esc(title)}${drawerName?` · ${esc(drawerName)}`:''}</div>
    ${cardIllustrationSvg(art,type)}
    <p class="card-flip-text">${esc(txt)}</p>
    <button type="button" class="primary card-flip-ok">Đã rõ</button>
  </div>`;
  return new Promise(resolve=>{
    let timer;
    const close=()=>{clearTimeout(timer);e.remove();renderPendingPopup();resolve()};
    e.dismissCard=close;
    e.querySelector('.card-flip-ok').onclick=close;
    e.addEventListener('click',ev=>{if(ev.target===e)close()});
    document.body.append(e);
    const dialog=e.querySelector('.card-flip-dialog');
    if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
      dialog.animate?.([
        {transform:'perspective(700px) rotateY(-88deg) scale(.94)',opacity:.15},
        {transform:'perspective(700px) rotateY(0deg) scale(1)',opacity:1}
      ],{duration:390,easing:'ease-out'});
    }
    timer=setTimeout(close,game?.pending?1800:3400);
  });
}

function placeBoardToast(){
  const note=$('#toast'), board=$('#board'), title=board?.querySelector('.center-title');
  if(!note||note.classList.contains('hidden'))return;
  const anchor=title?.getBoundingClientRect();
  if($('#game')?.classList.contains('hidden')||!anchor?.width){
    note.classList.remove('toast-on-board');
    return;
  }
  const frame=board.getBoundingClientRect(), view=$('#boardViewport')?.getBoundingClientRect();
  const left=Math.max(0,frame.left,(view?.width?view.left:0)), right=Math.min(innerWidth,frame.right,(view?.width?view.right:innerWidth));
  const width=Math.max(100,Math.min(470,right-left-20));
  const center=(left+right)/2;
  note.classList.add('toast-on-board');
  note.style.setProperty('--toast-width',width+'px');
  note.style.setProperty('--toast-left',center+'px');
  const h=note.getBoundingClientRect().height;
  note.style.setProperty('--toast-top',Math.round(Math.max(4,Math.min(anchor.top-h-8,innerHeight-h-8)))+'px');
}
let boardToastFrame=0;
function queueBoardToast(){
  if(boardToastFrame||$('#toast')?.classList.contains('hidden'))return;
  boardToastFrame=requestAnimationFrame(()=>{boardToastFrame=0;placeBoardToast();});
}
window.addEventListener('resize',queueBoardToast);
document.addEventListener('scroll',queueBoardToast,{capture:true,passive:true});
function toast(t){
  let a=$('#toast');a.textContent=t;a.classList.remove('hidden');placeBoardToast();queueBoardToast();
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>a.classList.add('hidden'),2600);
}
// Keep full history locally; only the newest 90 lines ride along with regular room state.
let historyMatch='',historyLines=new Map(),historyRevision=0,paintedHistory='';
function matchHistory(){
  if(historyMatch!==game.historyId){historyMatch=game.historyId;historyLines=new Map();historyRevision++;paintedHistory='';}
  return historyLines;
}
function rememberHistory(seq,entries){
  const history=matchHistory();
  entries.forEach((line,i)=>{
    const id=seq+i;
    if(typeof line==='string'&&Number.isSafeInteger(id)&&id>0&&!history.has(id)){
      history.set(id,line);historyRevision++;
    }
  });
}
function sendRoomHistory(to){
  if(!game?.historyId)return;
  const entries=[...matchHistory().entries()].sort((a,b)=>a[0]-b[0]);
  for(let i=0;i<entries.length;i+=60){
    const chunk=entries.slice(i,i+60);
    sendNet({type:'match_history',historyId:game.historyId,to,seq:chunk[0][0],entries:chunk.map(x=>x[1])});
  }
}
function log(t){
  if(!game)return;
  game.log??=[];
  game.log.unshift(t);game.log=game.log.slice(0,90);
  if(game.historyId){game.historySeq=(game.historySeq||0)+1;rememberHistory(game.historySeq,[t]);}
  renderLog();
}
function chargeCash(p,amount,why){
  if(!amount)return;
  p.cash-=amount;
  const text='−'+formatMoney(amount)+' · '+why;
  p.lastDebit={text,at:Date.now()};
  log('💸 '+p.name+': '+text);
}
let debitUiTimer=null;
function renderDebitUi(p){
  const badge=$('#myDebit'),debit=p?.lastDebit;
  if(!badge)return;
  clearTimeout(debitUiTimer);
  let age=debit?Math.max(0,Date.now()-debit.at):Infinity;
  badge.hidden=age>=9000;
  if(!badge.hidden){badge.textContent=debit.text;debitUiTimer=setTimeout(()=>{badge.hidden=true;},9000-age)}
}
function renderLog(){
  const n=$('#log');
  if(!n||!game)return;
  if(game.historyId&&game.historySeq&&game.log?.length)
    rememberHistory(game.historySeq-game.log.length+1,[...game.log].reverse());
  if(!n.closest('.tab-open'))return;
  const lines=game.historyId?[...matchHistory()].sort((a,b)=>b[0]-a[0]).map(x=>x[1]):game.log||[];
  const key=game.historyId?game.historyId+':'+historyRevision:JSON.stringify(lines);
  if(paintedHistory===key)return;
  paintedHistory=key;
  const readingOlder=n.scrollTop>18,oldHeight=n.scrollHeight;
  n.innerHTML=lines.length?lines.map(x=>`<div${x.startsWith('💸 ')?' class="history-debit"':''}>${esc(x)}</div>`).join(''):'<p class="small">Chưa có sự kiện trong ván.</p>';
  if(readingOlder)n.scrollTop+=n.scrollHeight-oldHeight;
}
function esc(x){return String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
