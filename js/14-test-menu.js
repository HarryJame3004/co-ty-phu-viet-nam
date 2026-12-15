/* Test fixtures are available only in started local games against a bot. */
(function(){
  let panel=null,keyBuf='',lastKey=0,running=false;
  const fixtures=new WeakSet();
  const localBot=()=>!!game?.started&&!online&&!room&&!game.roomCode&&!practiceStart&&
    !$('#game').classList.contains('hidden')&&game.players.some(p=>p.isBot)&&game.players.filter(p=>p.human).length===1;
  const tiles=(kind='property')=>activeBoard().flatMap((d,i)=>d[1]===kind?[i]:[]);
  const find=(kind)=>{const i=tiles(kind)[0];if(i==null)throw Error('Bàn này không có ô phù hợp.');return i;};
  const asset=(i)=>usesLots()?lotsAt(i)[1]:i;
  function grant(i,pi){
    game.owners[i]=pi;game.players[pi].properties.push(i);
  }
  function setup(){
    const {name,piece}=game.players.find(p=>p.human),speed=game.speed,mode=game.boardMode;
    selectedBoardMode=mode;
    closeModal();
    newGame(1,speed,name,piece);
    fixtures.add(game);
    clearTimeout(startingCashTimer);startingCashTimer=null;
    game.startingCash=null;game.phase='roll';game.settings.auction=true;
    for(const p of game.players)p.cash=5000;
  }
  function place(i){
    game.players[0].pos=i;game.phase='rolling';
    return land(0);
  }
  function grantSet(){
    if(usesLots()){
      const i=find('property');lotsAt(i).forEach(id=>grant(id,0));return i;
    }
    const i=tiles().find(i=>colorSetMembers(activeBoard()[i][3]).length>=3);
    if(i==null)throw Error('Bàn này không có bộ 3 ô tương thích.');
    colorSetMembers(activeBoard()[i][3]).forEach(id=>grant(id,0));
    return i;
  }
  const groups=[
    ['Đất & giao dịch',[
      ['Mua đất trống',()=>place(find('property'))],
      ['Trả tiền thuê',()=>{const i=find('property');(usesLots()?lotsAt(i):[i]).forEach(id=>grant(id,1));return place(i);}],
      ['Xây nhà / khách sạn',()=>{showTileDetail(grantSet());}],
      ['Cầm cố / chuộc',()=>{grant(asset(find('property')),0);document.querySelector('.side-tabs button[data-tab="assets"]')?.click();}],
      ['Trao đổi với Bot',()=>{const [a,b]=tiles();grant(asset(a),0);grant(asset(b),1);openTradeForm(1,asset(b));}],
      ['Đấu giá đất trống',()=>{const i=find('property');game.players[0].pos=i;startAuction(asset(i));}],
      ['Bán / cầm đất trả nợ',()=>{grant(asset(find('property')),0);game.players[0].cash=-20;game.phase='done';}],
      ['Phá sản khi hết cách trả nợ',()=>{game.players[0].cash=-20;game.phase='done';}],
    ]],
    ['Câu hỏi & thẻ',[
      ['Thử thách trí tuệ',()=>startQuiz(0)],
      ['Rung chuông vàng',()=>startSpeedQuiz({player:0,single:true,returnPhase:'done'})],
      ['Thách đấu trí tuệ với Bot',()=>startQuizDuel(0)],
      ['Oẳn tù tì với Bot',()=>startRps(0)],
      ['Đổi ABCD',()=>startSwap('abcd')],
      ['Thẻ Cơ hội',()=>drawCard('chance',0)],
      ['Thẻ Khí vận',()=>drawCard('luck',0)],
      ['Thẻ Nhân phẩm',()=>drawCard('nhanpham',0)],
    ]],
    ['Mini game mới',[
      ['Rung chuông cuối lượt',()=>startSpeedQuiz({player:0,single:false,returnPhase:'done'})],
      ['Cao hay thấp?',()=>startNeighborhoodFun('high',0)],
      ['Xếp hàng lên phà',()=>startNeighborhoodFun('ferry',0)],
      ['Tìm đồng xu',()=>startNeighborhoodFun('cup',0)],
    ]],
    ['Ô đặc biệt',[
      ['Vé số',()=>place(find('lottery'))],
      ['Quay Lì xì',()=>startLixi(0)],
      ['Đi tù',()=>place(find('gotojail'))],
      ['Nộp thuế',()=>place(find('tax'))],
      ['Du lịch',()=>place(find('travel'))],
      ['Quay vốn cả bàn',()=>beginStartingCash()],
    ]],
  ];
  function canRun(){
    return !running&&localBot()&&!['card','rolling'].includes(game.phase);
  }
  function sync(){
    if(panel&&!localBot())panel.hidden=true;
    if(!panel||panel.hidden)return;
    const enabled=canRun();
    panel.querySelectorAll('[data-test-case]').forEach(b=>b.disabled=!enabled);
    panel.querySelector('[data-test-status]').textContent=enabled?'Mỗi nút tạo tình huống mới, thay ván Bot đang chơi.':'Chờ xử lý xong thao tác đang chạy.';
  }
  function untouched(){
    return game.round===0&&game.turn===0&&!game.diceSeq&&!game.pending&&!game.auction&&!game.trade&&
      game.winner===null&&['starting_cash','roll'].includes(game.phase)&&
      game.players.every(p=>!p.pos&&!p.out&&!p.properties.length&&p.cash===(game.startingCash?.status==='done'?game.startingCash.amount:0));
  }
  async function run(f){
    if(!canRun())return;
    if(!fixtures.has(game)&&!untouched()&&
      !window.confirm('Mở bài TEST sẽ kết thúc ván Bot hiện tại và thay bằng ván thử. Bạn muốn tiếp tục?'))return;
    running=true;sync();
    try{
      setup();render();
      await f();
      if(localBot())render();
    }catch(err){
      if(localBot())toast('Không mở được bài thử: '+(err?.message||'lỗi không xác định'));
    }finally{running=false;sync();}
  }
  function open(){
    if(!localBot()){toast('Vào Chơi thử với Bot, bắt đầu ván rồi gõ phím t-e-s-t ngoài ô nhập.');return;}
    if(!panel){
      panel=el('aside','test-local-panel');
      panel.id='localTestMenu';panel.setAttribute('aria-label','Menu TEST cục bộ');
      panel.style.cssText='position:fixed;z-index:35;inset:auto auto 12px 12px;width:min(320px,calc(100vw - 24px));max-height:min(70dvh,580px);overflow:auto;overscroll-behavior:contain;padding:10px;border:1px solid #cbaf67;border-radius:14px;background:#fff9e6;color:#162e29;box-shadow:0 5px 20px #0005;';
      panel.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>TEST · Ván Bot cục bộ</b><div style="display:flex;gap:4px"><button type="button" data-test-collapse aria-expanded="true">Thu gọn</button><button type="button" data-test-close aria-label="Đóng menu TEST">✕</button></div></div><p data-test-status style="font-size:12px;margin:4px 0 6px"></p>';
      panel.querySelector('[data-test-close]').onclick=()=>panel.hidden=true;
      panel.querySelector('[data-test-collapse]').onclick=event=>{
        const control=event.currentTarget, folded=control.getAttribute('aria-expanded')==='true';
        control.setAttribute('aria-expanded',String(!folded));
        control.textContent=folded?'Mở danh sách':'Thu gọn';
        panel.querySelectorAll('[data-test-status],section').forEach(node=>node.hidden=folded);
      };
      for(const [label,items] of groups){
        const section=el('section');section.setAttribute('aria-label',label);
        const title=el('h3','',label);title.style.cssText='font-size:13px;margin:8px 0 4px';section.append(title);
        const list=el('div');list.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px';
        for(const [name,f] of items){
          const b=el('button','',name);b.type='button';b.dataset.testCase='';b.style.cssText='font-size:12px;min-height:36px;padding:4px 5px';b.onclick=()=>run(f);list.append(b);
        }
        section.append(list);panel.append(section);
      }
      document.body.append(panel);
    }
    panel.hidden=false;sync();
  }
  const oldRender=render;
  render=function(){oldRender();sync();};
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.target?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')||!/^[a-z]$/i.test(e.key)){keyBuf='';return;}
    const now=Date.now();if(now-lastKey>2500)keyBuf='';
    lastKey=now;keyBuf=(keyBuf+e.key.toLowerCase()).slice(-4);
    if(keyBuf==='test'){keyBuf='';open();}
  },true);
})();
