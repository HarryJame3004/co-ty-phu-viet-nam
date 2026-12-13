/* LUCKY: chỉ chạy trong ván cục bộ một người và máy. Không lưu hoặc gửi qua mạng. */
const luckyPractice = new WeakSet();
let luckyKeySequence = '';
let luckyLastKeyAt = 0;
let luckyFeedback = null;
let luckyFeedbackTimer = null;
function luckyLocalBot(p) {
  return !online && p?.id!==myId && (p?.human===false || (p?.isBot===true && p?.human!==true));
}
function canUseLucky(g) {
  return !!g?.started && !online && !g.roomCode && g.winner === null && g.phase!=='defeat' &&
    g.players.some(p=>p.id===myId && p.human===true && !p.out) &&
    g.players.every(p=>p.id===myId || luckyLocalBot(p));
}
function showLuckyFeedback() {
  clearTimeout(luckyFeedbackTimer);
  luckyFeedback?.remove();
  const box=document.createElement('div');
  luckyFeedback=box;
  box.setAttribute('role','status');
  box.setAttribute('aria-live','polite');
  box.textContent='Bạn đã kích hoạt mã may mắn';
  box.style.cssText='position:fixed;inset:auto;top:50%;left:50%;transform:translate(-50%,-50%);margin:0;z-index:2147483647;width:max-content;max-width:88vw;box-sizing:border-box;padding:14px 20px;border:2px solid #f7ca70;border-radius:16px;background:#133b29;color:#fff6de;font:700 16px/1.4 system-ui;text-align:center;box-shadow:0 8px 28px #0007;pointer-events:none';
  if(typeof box.showPopover==='function'){
    box.setAttribute('popover','manual');
    document.body.append(box);
    try{box.showPopover();}catch{box.removeAttribute('popover');(document.querySelector('dialog[open]')||document.body).append(box);}
  }else{
    const dialog=document.querySelector('dialog[open]');
    (dialog||document.body).append(box);
    dialog?.addEventListener('close',()=>{if(luckyFeedback===box)document.body.append(box);},{once:true});
  }
  luckyFeedbackTimer=setTimeout(()=>{if(luckyFeedback===box){box.remove();luckyFeedback=null;}},2600);
}
function activateLucky(code) {
  if(String(code).trim().toLowerCase()!=='lucky' || !canUseLucky(game)) return false;
  luckyPractice.add(game);
  showLuckyFeedback();
  return true;
}
function luckyBias(p) {
  if(!canUseLucky(game) || !luckyPractice.has(game) || !game.players.includes(p) || p.out) return 0;
  return p.id===myId ? 1 : luckyLocalBot(p) ? -1 : 0;
}
function luckyPracticeDice(p, bias, rng=Math.random) {
  const board=activeBoard(), mine=game.players.indexOf(p);
  let best=bias>0?-Infinity:Infinity, options=[];
  for(let a=1;a<=6;a++) for(let b=1;b<=6;b++){
    const steps=a+b, target=(p.pos+steps)%board.length, tile=board[target], own=game.owners[target];
    let score=(p.pos+steps>=board.length?35:0);
    switch(tile[1]){
      case 'gotojail':score-=140;break;
      case 'tax':score-=85;break;
      case 'vacation':score-=35;break;
      case 'chance':case 'luck':score+=bias>0?40:-38;break;
      case 'property':case 'station':case 'company':
        if(usesLots()&&tile[1]==='property'){
          const assets=lotsAt(target);
          if(!p.noBuyTurn&&assets.some(id=>game.owners[id]===null&&p.cash>=landValue(id)))score+=58;
          if(!p.rentShield)score-=assets.reduce((sum,id)=>game.owners[id]!=null&&game.owners[id]!==mine&&!game.mortgaged[id]?sum+(65+Math.min(45,rentFor(id,steps)))/3:sum,0);
          break;
        }
        if(own===null && !p.noBuyTurn && p.cash>=tile[2]) score+=58;
        else if(own!==null && own!==mine && !game.mortgaged[target] && !p.rentShield) score-=65+Math.min(45,rentFor(target,steps));
        break;
    }
    const double=a===b;
    if(p.jail) score=double?score+200:-150;
    else if(double) score+=game.doubles>=2?-240:15;
    if((bias>0&&score>best)||(bias<0&&score<best)){best=score;options=[];}
    if(score===best) options.push([a,b]);
  }
  return options[Math.floor(rng()*options.length)];
}
function luckyPracticeCard(deck,type,bias,rng=Math.random) {
  const good=new Set(type==='chance'?['redbook','shield','specialty','noble','salary','momfood','gift','home']:['lottery','gift','redbook','shield','jail_free','festival']);
  const bad=new Set(type==='chance'?['lost','traffic','phone','wallet','crash','jail']:['storm','hospital','milktea','sun','flood','elevator','gas','electric','wifi','karaoke','tax','park','jail']);
  const selected=bias>0?good:bad;
  const options=deck.flatMap((c,i)=>selected.has(c[2])?[i]:[]);
  return options.length?options[Math.floor(rng()*options.length)]:null;
}
document.addEventListener('keydown',e=>{
  if(!canUseLucky(game)){luckyKeySequence='';return;}
  if(e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||
     e.target?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')||
     !/^[a-z]$/i.test(e.key)) {luckyKeySequence='';return;}
  const now=Date.now();
  if(now-luckyLastKeyAt>2500) luckyKeySequence='';
  luckyLastKeyAt=now;
  luckyKeySequence=(luckyKeySequence+e.key.toLowerCase()).slice(-5);
  if(luckyKeySequence==='lucky') {luckyKeySequence='';activateLucky('lucky');}
},true);
