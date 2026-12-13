/* LUCKY: chỉ chạy trong ván thử cục bộ. Không gửi hay nhận lệnh mạng. */
const luckyPractice = new WeakSet();
let luckyKeySequence = '';
let luckyLastKeyAt = 0;
function canUseLucky(g) {
  return !!g?.started && !online && g.testMode === true && g.winner === null &&
    g.players.some(p=>p.id===myId && p.human && !p.out) &&
    g.players.every(p=>p.id===myId || p.isBot===true);
}
function activateLucky(code) {
  if(String(code).trim().toLowerCase()!=='lucky' || !canUseLucky(game)) return false;
  if(!luckyPractice.has(game)){
    luckyPractice.add(game);
    toast('Bạn đã kích hoạt mã may mắn');
  }
  return true;
}
function luckyBias(p) {
  if(!canUseLucky(game) || !luckyPractice.has(game)) return 0;
  return p.id===myId ? 1 : p.isBot===true ? -1 : 0;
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
  if(e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||
     e.target?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')||
     !/^[a-z]$/i.test(e.key)) {luckyKeySequence='';return;}
  const now=Date.now();
  if(now-luckyLastKeyAt>2500) luckyKeySequence='';
  luckyLastKeyAt=now;
  luckyKeySequence=(luckyKeySequence+e.key.toLowerCase()).slice(-5);
  if(luckyKeySequence==='lucky') {luckyKeySequence='';activateLucky('lucky');}
});
