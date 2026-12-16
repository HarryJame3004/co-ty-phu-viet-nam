const SPEED_QUIZ_REWARD=100,SPEED_QUIZ_PENALTY=30;
let quizQuestionSeq=0;
function quizQuestionId(){return Date.now().toString(36)+'-'+(++quizQuestionSeq).toString(36);}
function quizIdentity(pi){
  const p=game.players[pi];
  return {name:p.name,character:p.charId?getCharacter(p.charId).name:''};
}
function quizResponder(q){
  if(q.kind==='quiz_duel'&&q.stage==='answer')return q.target;
  if(q.kind==='quiz'||q.kind==='speed_quiz'&&(q.singleResponder??online))return q.player;
  return null;
}
function canAnswerQuiz(q,pi){
  const responder=quizResponder(q);
  return Number.isInteger(pi)&&pi>=0&&!!game.players[pi]&&!game.players[pi].out&&
    (responder===null||pi===responder)&&!(q.locked||[]).includes(pi);
}
function quizRoleMessage(q,pi){
  const responder=quizResponder(q);
  if(responder===null)return (q.locked||[]).includes(pi)?'Bạn đã gửi đáp án.':'';
  const label=quizIdentity(responder);
  return `Người trả lời: <b>${esc(label.character||label.name)}</b>. ${pi===responder?'Đến lượt bạn chọn đáp án.':'Bạn chỉ xem, không thể chọn đáp án.'}`;
}
function quizAttempt(pi,q,choice,ok,timedOut=false,cashDelta=0,skipped=false){
  return {...quizIdentity(pi),showChoiceLetter:!q.format||q.format==='abcd',choice:timedOut?null:q.opts[choice],choiceIndex:timedOut?null:choice,ok,timedOut,cashDelta,skipped};
}
function publishQuizResult(q,secret,answers,reason=''){
  game.quizPublicResult={id:q.questionId,kind:q.kind,question:q.q,photoKey:q.photoKey,correct:secret.correctText,answers,reason,until:Date.now()+8000};
}
function quizAnswerLines(answers){
  return answers.map(a=>{
    const effect=a.skipped?'Mất 1 lượt':Number.isFinite(a.cashDelta)&&a.cashDelta
      ?(a.cashDelta>0?'Thưởng +':'Phạt −')+formatMoney(Math.abs(a.cashDelta)):'';
    return `<div class="quiz-answer-row ${a.ok?'quiz-correct':'quiz-wrong'}"><b>${esc(a.character||a.name)}</b>: ${a.timedOut?'⏰ Hết giờ':`${a.ok?'✅ Đúng':'❌ Sai'} · Chọn: ${a.showChoiceLetter!==false&&Number.isInteger(a.choiceIndex)?String.fromCharCode(65+a.choiceIndex)+'. ':''}${esc(a.choice)}`}${effect?`<strong class="quiz-effect">${effect}</strong>`:''}</div>`;
  }).join('');
}
let dismissedQuizResult=null,quizResultClock=null,quizResultTimer=null;
function currentQuizResult(card,q){
  const r=game?.started&&game.quizPublicResult;
  return !card&&r&&r.id!==dismissedQuizResult&&r.until>Date.now()
    &&(!q||q.kind==='debt_sale'||q.kind==='debt_loan')?r:null;
}
function closeQuizResult(id){
  dismissedQuizResult=id;
  renderPendingPopup();
}
function quizResultUI(r){
  return `<div class="quiz-result"><b>${esc(r.question)}</b>
    ${quizPhotoHtml(r.photoKey,true)}${quizAnswerLines(r.answers||[])}${r.reason?`<div>${esc(r.reason)}</div>`:''}
    <div><b>Đáp án đúng:</b> ${esc(r.correct)}</div>
    <button id="closeQuizResult" type="button" class="primary">Tiếp tục</button></div>`;
}
let speedQuizSubmission=null,speedQuizSubmissionTimer=null;
window.submitQuizChoice=(action,choice,questionId)=>{
  const q=game?.pending;
  const me=game?.players.findIndex(p=>p.id===myId);
  if(!q||(q.questionId??null)!==questionId||!canAnswerQuiz(q,me))return;
  if(!Number.isInteger(choice)||choice<0||choice>=q.opts.length)return;
  if(action==='speed_answer'&&q.kind==='speed_quiz'){
    if(speedQuizSubmission?.questionId===questionId||Date.now()>=q.endsAt)return;
    speedQuizSubmission={questionId,choice};
    renderPendingPopup();
    clearTimeout(speedQuizSubmissionTimer);
    speedQuizSubmissionTimer=setTimeout(()=>{
      if(game?.pending?.questionId!==questionId||speedQuizSubmission?.questionId!==questionId)return;
      speedQuizSubmission=null;renderPendingPopup();
    },3000);
  }
  submitPending(action,questionId===null?{choice}:{choice,questionId});
};
function quizChoiceName(q,i){
  return !q.format||q.format==='abcd'?String.fromCharCode(65+i):q.opts[i];
}
function quizOptionButtons(q,action,disabled){
  const id=/^[a-z0-9]+-[a-z0-9]+$/.test(q.questionId||'')?"'"+q.questionId+"'":'null';
  return q.opts.map((opt,i)=>`<button type="button" data-choice="${i}" class="quiz-opt" ${disabled?'disabled':''} onclick="window.submitQuizChoice('${action}',${i},${id})">${!q.format||q.format==='abcd'?'<b>'+quizChoiceName(q,i)+'.</b> ':''}${esc(opt)}</button>`).join('');
}

function renderSpeedQuizStatus(q,content){
  const pi=game.players.findIndex(p=>p.id===myId), single=quizResponder(q)!==null;
  const mine=(q.attempts||[]).find(a=>a.playerId===myId);
  const sent=speedQuizSubmission?.questionId===q.questionId?speedQuizSubmission:null;
  const selected=mine?.choiceIndex??sent?.choice??null;
  const disabled=!canAnswerQuiz(q,pi)||!!sent;
  const summary=content.querySelector('.quiz-speed-status');
  const msg=mine?`Bạn chọn ${quizChoiceName(q,mine.choiceIndex)}. Sai, trừ ${formatMoney(SPEED_QUIZ_PENALTY)}; hết quyền trả lời câu này.`
    :sent?`Đã chọn ${quizChoiceName(q,sent.choice)}. Đang chờ xác nhận…`:
    single?(pi===q.player?'Đến lượt bạn chọn đáp án.':'Bạn chỉ xem, không thể chọn đáp án.'):'Bạn có một lần trả lời.';
  if(summary.textContent!==msg)summary.textContent=msg;
  const attempts=content.querySelector('.quiz-speed-attempts');
  const markup=quizAnswerLines(q.attempts||[]);
  if(attempts&&attempts.dataset.markup!==markup){attempts.innerHTML=markup;attempts.dataset.markup=markup;}
  for(const button of content.querySelectorAll('.quiz-opt')){
    const picked=Number(button.dataset.choice)===selected;
    button.disabled=disabled;
    button.classList.toggle('quiz-choice-sent',picked&&!mine);
    button.classList.toggle('quiz-choice-wrong',picked&&!!mine&&!mine.ok);
    button.setAttribute('aria-pressed',String(picked));
  }
}

function clearMiniTimers(){
  if(hostMiniTimeout){clearTimeout(hostMiniTimeout);hostMiniTimeout=null}
  if(miniTimerInterval){clearInterval(miniTimerInterval);miniTimerInterval=null}
}

function quizPromptKey(q){
  return q.key||'text:'+q.q.normalize('NFC').toLocaleLowerCase('vi').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function quizHistory(){
  return new Set(Array.isArray(game?.usedQuizPrompts)?game.usedQuizPrompts:[]);
}
function recordQuizPrompt(key){
  if(game&&key)game.usedQuizPrompts=[...quizHistory(),key];
}
function pickQuizQuestion(subjects=null,round=0,{photos=true}={}){
  const used=quizHistory();
  let pool=subjects?QUIZ_BANK.filter(q=>subjects.includes(q.subject)):QUIZ_BANK;
  pool=pool.filter(q=>typeof q.q==='string'&&Array.isArray(q.opts)&&q.opts.length===4&&q.opts.every(o=>typeof o==='string'&&o.trim())&&Number.isInteger(q.ans)&&q.ans>=0&&q.ans<q.opts.length&&new Set(q.opts.map(o=>o.trim().toLowerCase())).size===q.opts.length&&!used.has(quizPromptKey(q)));
  const rows=photos&&(!subjects||subjects.includes('dia'))?QUIZ_PHOTO_ROWS.filter(row=>!used.has('photo:'+row[0])):[];
  if(rows.length&&(!pool.length||Math.random()<.25)){
    const picked=quizPhotoQuestion(rows[Math.floor(Math.random()*rows.length)]);
    if(picked)return {...picked,key:quizPromptKey(picked)};
  }
  const want=round<6?[1,2]:round<14?[1,2,3]:[2,3];
  const subPool=pool.filter(q=>want.includes(q.diff));
  if(subPool.length)pool=subPool;
  const picked=pool[Math.floor(Math.random()*pool.length)];
  if(!picked)return null;
  // Shuffle answers too; keep the host-only key tied to the answer text.
  const answer=picked.opts[picked.ans],opts=shuffleBell(picked.opts);
  return {...picked,key:quizPromptKey(picked),opts,ans:opts.indexOf(answer)};
}

function scheduleHostMiniTimeout(ms,onTimeout){
  clearTimeout(hostMiniTimeout);
  if(online&&!isHost)return;
  const round=game,pending=game?.pending;
  const timer=setTimeout(()=>{
    if(hostMiniTimeout!==timer)return;
    hostMiniTimeout=null;
    if(game===round&&game?.pending===pending&&pending)onTimeout();
  },ms+120);
  hostMiniTimeout=timer;
}

// Optional decisions are not wagers until submitted. If a player is absent,
// resume the turn without taking money or manufacturing a choice for them.
const OPTIONAL_STAGE_MS=20000;
function armOptionalStage(q){
  q.optionalStage=true;
  q.durationMs=OPTIONAL_STAGE_MS;
  q.endsAt=Date.now()+q.durationMs;
  scheduleHostMiniTimeout(q.durationMs,()=>expireOptionalStage(q));
}
function expireOptionalStage(q){
  if(game?.pending!==q||!q.optionalStage)return;
  clearTimeout(hostMiniTimeout);hostMiniTimeout=null;
  game.pending=null;
  game.phase='done';
  log('⏰ Hết giờ lựa chọn. Bỏ qua thử thách, không đổi tiền hoặc tài sản.');
  checkWinner();render();persist();
}

function startQuiz(pi,opts={}){
  if(!game||game.pending)return;
  let subjList=opts.subjects||Object.keys(SUBJECT_LABELS);
  let picked=pickQuizQuestion(subjList,game.round);
  if(!picked){log('Đã hết câu hỏi mới cho thử thách này. Bỏ qua, không đổi tiền.');return false;}
  recordQuizPrompt(picked.key);
  const questionId=quizQuestionId();
  let durationMs=(picked.photoKey?18:picked.diff===3?15:12)*1000;
  let reward=picked.diff===1?60:picked.diff===2?100:150;
  let penalty=picked.diff===1?30:picked.diff===2?40:50;
  hostQuizSecret={questionId,ans:picked.ans,correctText:picked.opts[picked.ans],reward,penalty,diff:picked.diff};
  game.pending={
    kind:'quiz',questionId,
    player:pi,
    subject:picked.subject,
    subjectLabel:SUBJECT_LABELS[picked.subject]||picked.subject,
    diff:picked.diff,
    grade:picked.grade||(DIFF_LABELS[picked.diff]||''),
    q:picked.q,photoKey:picked.photoKey,
    opts:picked.opts,
    reward,
    penalty,
    reason:opts.reason||'Thử thách kiến thức!',
    endsAt:Date.now()+durationMs,
    durationMs
  };
  game.phase='pending';
  log(`🧠 Mini-game (${game.pending.subjectLabel} · ${game.pending.grade}): ${game.players[pi].name} trả lời trong ${durationMs/1000}s!`);
  scheduleHostMiniTimeout(durationMs,()=>resolveQuizAnswer(pi,-1,true));
  render();persist();
}

function resolveQuizAnswer(pi,choice,timedOut=false){
  if(!game||game.pending?.kind!=='quiz')return;
  let x=game.pending;
  if(pi!==x.player)return;
  const sec=hostQuizSecret;
  if(!sec||sec.questionId!==x.questionId||(!timedOut&&!Number.isInteger(choice))||(!timedOut&&!x.opts[choice]))return;
  clearTimeout(hostMiniTimeout);hostMiniTimeout=null;
  let p=game.players[pi];
  hostQuizSecret=null;
  let ok=!timedOut&&choice===sec.ans;
  publishQuizResult(x,sec,[quizAttempt(pi,x,choice,ok,timedOut,ok?sec.reward:-sec.penalty)]);
  if(ok){
    p.cash+=sec.reward;
    activeCharacterSkill(p,'quiz');
    p.quizWins=(p.quizWins||0)+1;
    let extra=(sec.diff===3);
    log(`✅ ${p.name} trả lời ĐÚNG (${sec.correctText})! Nhận +${formatMoney(sec.reward)}${extra?' + được thêm lượt đổ!':'.'}`);
    toast(`Đúng rồi! +${formatMoney(sec.reward)}`);
    sfx('quiz_ok');
    moneyEffect(`+${formatMoney(sec.reward)}`);
    if(sec.reward>=100)triggerConfettiEvent('fest',p.id);
    game.pending=null;
    game.phase=extra?'roll':'done';
  }else{
    chargeCash(p,sec.penalty,'Trả lời sai thử thách trí tuệ');
    log(`${timedOut?'⏰ Hết giờ':'❌ Trả lời sai'}! Đáp án đúng: "${sec.correctText}". ${p.name} mất ${formatMoney(sec.penalty)}.`);
    toast(timedOut?'Hết giờ!':'Sai mất rồi!');
    sfx('quiz_fail');
    resolveDebt(p);
    checkWinner();
    game.pending=null;
    if(game.phase!=='winner')game.phase='done';
  }
  render();persist();
}

function startQuizDuel(pi){
  if(!game||game.pending)return;
  let aliveOthers=game.players.filter((p,i)=>!p.out&&i!==pi);
  if(!aliveOthers.length){log('🧪 Chơi solo: thách đấu chuyển thành mini-game kiến thức 1 người.');startQuiz(pi,{reason:'Thách đấu solo: tự giải câu hỏi!'});return}
  game.pending={
    kind:'quiz_duel',
    player:pi,
    stage:'pick',
    publicRule:moneyText('Chọn 1 đối thủ giải câu hỏi (Toán/Văn/Hóa/Lý/Sinh/Anh/Đức/Code) trong 15s. Đối thủ đúng: bạn mất 100₫; đối thủ sai: bạn thắng 100₫ hoặc đối thủ mất lượt!')
  };
  game.phase='pending';
  log(`⚔️ Thách đấu chỉ định: ${game.players[pi].name} đang chọn đối thủ.`);
  armOptionalStage(game.pending);
  render();persist();
}

function resolveQuizDuel(choice,timedOut=false){
  if(!game||game.pending?.kind!=='quiz_duel'||game.pending.stage!=='answer')return;
  let x=game.pending;
  const sec=hostQuizSecret;
  if(!sec||sec.questionId!==x.questionId||(!timedOut&&!Number.isInteger(choice))||(!timedOut&&!x.opts[choice]))return;
  clearTimeout(hostMiniTimeout);hostMiniTimeout=null;
  let challenger=game.players[x.player],target=game.players[x.target];
  hostQuizSecret=null;
  let ok=!timedOut&&choice===sec.ans;
  publishQuizResult(x,sec,[quizAttempt(x.target,x,choice,ok,timedOut,ok?100:x.penaltyMode==='skip'?0:-100,!ok&&x.penaltyMode==='skip')]);
  if(ok){
    chargeCash(challenger,100,'Thua thách đấu trí tuệ');
    target.cash+=100;
    target.quizWins=(target.quizWins||0)+1;
    target.duelWins=(target.duelWins||0)+1;
    log(`🛡️ ${target.name} giải ĐÚNG (${sec.correctText})! ${challenger.name} trả ${formatMoney(100)} cho ${target.name}.`);
    sfx('quiz_ok');
    triggerConfettiEvent('fest',target.id);
  }else{
    challenger.duelWins=(challenger.duelWins||0)+1;
    if(x.penaltyMode==='skip'){
      target.skipTurns=(target.skipTurns||0)+1;
      log(`⚔️ ${target.name} ${timedOut?'hết giờ':'trả lời sai'} (đáp án: ${sec.correctText})! ${target.name} bị mất 1 lượt.`);
    }else{
      chargeCash(target,100,'Thua thách đấu trí tuệ');
      challenger.cash+=100;
      log(`⚔️ ${target.name} ${timedOut?'hết giờ':'trả lời sai'} (đáp án: ${sec.correctText})! ${target.name} mất ${formatMoney(100)} cho ${challenger.name}.`);
    }
    sfx('quiz_fail');
  }
  resolveDebt(challenger);resolveDebt(target);
  checkWinner();
  game.pending=null;
  if(game.phase!=='winner')game.phase='done';
  render();persist();
}

// Rotate formats across the room. Correct answers never enter shared pending state.
const BELL_FORMAT_LABELS={abcd:'Đố nhanh ABCD',true_false:'Đúng hay sai?',odd:'Tìm thứ lạc nhóm',sequence:'Điền số còn thiếu',emoji:'Giải mã emoji',photo:'Nhìn ảnh đoán địa danh'};
const BELL_ODD_ROWS=[
  ['trái cây','Cam','Ổi','Chuối','Cà rốt'],['nhạc cụ','Đàn bầu','Sáo','Trống','Cái kéo'],
  ['phương tiện đường bộ','Xe đạp','Xe buýt','Ô tô','Tàu thủy'],['đồ dùng để viết','Bút mực','Bút chì','Bút bi','Thước kẻ'],
  ['con vật có cánh','Chim sẻ','Dơi','Bướm','Cá chép'],['số chẵn','4','12','26','17'],
  ['món thường dùng để uống','Nước dừa','Trà đá','Nước mía','Bánh cuốn'],['đồ vật có thể mang ở chân','Dép','Tất','Giày','Khăn quàng'],
  ['trò chơi có dùng quân cờ','Cờ vua','Cờ tướng','Cờ vây','Nhảy dây'],['thứ đo được thời gian','Đồng hồ cát','Đồng hồ đeo tay','Đồng hồ bấm giờ','Nhiệt kế']
];
const BELL_SEQUENCE_ROWS=[
  ['Cộng 3 mỗi bước: 2 · 5 · 8 · ?',11,10,12],
  ['Bớt 5 mỗi bước: 26 · 21 · 16 · ?',11,10,12],
  ['Gấp đôi mỗi bước: 3 · 6 · 12 · ?',24,18,36],
  ['Cộng 2 mỗi bước: 7 · ? · 11 · 13',9,8,10],
  ['Chia đôi mỗi bước: 64 · 32 · ? · 8',16,12,24],
  ['Lần lượt +1 rồi +3: 2 · 3 · 6 · 7 · ?',10,8,11],
  ['Tăng 10 mỗi bước: 15 · 25 · ? · 45',35,30,40],
  ['Bớt 4 mỗi bước: 30 · 26 · ? · 18',22,20,24]
];
const BELL_EMOJI_ROWS=[
  ['🐘 🗼', 'Voi và tháp','Mèo và tháp','Voi và cầu'],
  ['🍉 🥭 🍌', 'Dưa hấu, xoài, chuối','Dưa hấu, chuối, xoài','Táo, xoài, chuối'],
  ['🎲 🏠 💸', 'Đổ xúc xắc, ghé nhà, trả tiền','Ghé nhà, đổ xúc xắc, trả tiền','Đổ xúc xắc, trả tiền, ghé nhà'],
  ['☀️ 🕶️ 🏖️', 'Nắng, kính râm, bãi biển','Mưa, kính râm, bãi biển','Nắng, ô, bãi biển'],
  ['🚲 🌧️ ☂️', 'Xe đạp, mưa, ô','Xe máy, mưa, ô','Xe đạp, ô, mưa'],
  ['🌽 🔥 🍽️', 'Bắp, lửa, đĩa','Bắp, nước, đĩa','Khoai, lửa, đĩa'],
  ['🐟 🍚 🥢', 'Cá, cơm, đũa','Cá, mì, đũa','Cá, cơm, thìa'],
  ['🎂 🎁 🎈', 'Bánh sinh nhật, quà, bóng bay','Bánh sinh nhật, bóng bay, quà','Bánh mì, quà, bóng bay']
];
function shuffleBell(arr){
  const out=arr.slice();
  for(let i=out.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
function pickSharedBell(){
  const pools={true_false:BELL_TRUE_FALSE_RAW,odd:BELL_ODD_ROWS,sequence:BELL_SEQUENCE_ROWS,emoji:BELL_EMOJI_ROWS,photo:QUIZ_PHOTO_ROWS};
  const used=quizHistory();
  const rowsFor=format=>(pools[format]||[]).map((row,i)=>({row,key:format==='photo'?'photo:'+row[0]:'bell:'+format+':'+i})).filter(x=>!used.has(x.key));
  const eligible=Object.keys(BELL_FORMAT_LABELS).filter(k=>k==='abcd'?QUIZ_BANK.some(q=>!used.has(quizPromptKey(q))):rowsFor(k).length>0);
  let bag=Array.isArray(game.sharedBellBag)?[...new Set(game.sharedBellBag)].filter(k=>eligible.includes(k)):[];
  if(!bag.length){
    bag=shuffleBell(eligible);
    if(bag.length>1&&bag[0]===game.lastSharedBellFormat)[bag[0],bag[1]]=[bag[1],bag[0]];
  }
  const [format,...remaining]=bag;
  if(!format)return null;
  if(format==='abcd'){
    const picked=pickQuizQuestion(null,game.round,{photos:false});
    return picked?{...picked,format,remaining}:null;
  }
  const rows=rowsFor(format);
  const {row,key}=rows[Math.floor(Math.random()*rows.length)];
  if(format==='photo'){
    const picked=quizPhotoQuestion(row);
    return picked?{...picked,format,remaining}:null;
  }
  if(format==='true_false')return {q:row.q,opts:['Đúng','Sai'],ans:row.correct?0:1,format,key,remaining};
  if(format==='sequence'||format==='emoji'){
    const [prompt,answer,...wrong]=row;
    const opts=shuffleBell([answer,...wrong].map(String));
    const q=format==='sequence'?prompt:'Cụm nào đọc đúng các emoji từ trái sang phải? '+prompt;
    return {q,opts,ans:opts.indexOf(String(answer)),format,key,remaining};
  }
  const [group,a,b,c,odd]=row;
  const opts=shuffleBell([a,b,c]).slice(0,2).concat(odd);
  const displayed=shuffleBell(opts);
  return {q:'Lựa chọn nào KHÔNG thuộc nhóm '+group+'?',opts:displayed,ans:displayed.indexOf(odd),format,key,remaining};
}

function startSpeedQuiz({player=game?.turn,single=false,returnPhase=game?.phase}={}){
  if(!game||(online&&!isHost)||game.pending||game.winner!==null||!game.players[player]||game.players[player].out)return false;
  const picked=single?pickQuizQuestion(null,game.round):pickSharedBell();
  if(!picked?.opts?.length)return false;
  recordQuizPrompt(picked.key);
  if(!single){
    game.lastBellRound=game.round;
    game.lastSharedBellFormat=picked.format;
    game.sharedBellBag=picked.remaining;
  }
  const questionId=quizQuestionId();
  let durationMs=picked.photoKey?18000:12000;
  hostQuizSecret={questionId,ans:picked.ans,correctText:picked.opts[picked.ans]};
  game.pending={
    kind:'speed_quiz',questionId,singleResponder:single,
    player,
    subject:picked.subject,
    subjectLabel:picked.format?BELL_FORMAT_LABELS[picked.format]:(SUBJECT_LABELS[picked.subject]||picked.subject),
    format:picked.format||'abcd',
    grade:picked.grade||(DIFF_LABELS[picked.diff]||''),
    q:picked.q,photoKey:picked.photoKey,
    opts:picked.opts,
    locked:[],attempts:[],
    endsAt:Date.now()+durationMs,
    durationMs,
    returnPhase
  };
  game.phase='pending';
  log(`🔔 RUNG CHUÔNG VÀNG (${game.pending.subjectLabel}): ${single?(quizIdentity(player).character||game.players[player].name)+' chuẩn bị trả lời':'Cả bàn đua trả lời'}. Đúng +${formatMoney(SPEED_QUIZ_REWARD)} · Sai −${formatMoney(SPEED_QUIZ_PENALTY)}`);
  scheduleHostMiniTimeout(durationMs,()=>finishSpeedQuizTimeout());
  render();persist();return true;
}

function finishSpeedQuizTimeout(){
  if(!game||game.pending?.kind!=='speed_quiz')return;
  clearTimeout(hostMiniTimeout);hostMiniTimeout=null;
  const x=game.pending,sec=hostQuizSecret;
  if(sec&&sec.questionId===x.questionId)publishQuizResult(x,sec,x.attempts||[],'Hết giờ. Không ai trả lời đúng.');
  hostQuizSecret=null;
  log(`⏰ Rung chuông vàng hết giờ! Không ai trả lời đúng. Đáp án là: "${sec?.correctText||'Không xác định'}".`);
  game.pending=null;
  game.phase=x.returnPhase||'roll';
  render();persist();
}

function startRps(pi){
  if(!game||game.pending)return;
  let aliveOthers=game.players.filter((p,i)=>!p.out&&i!==pi);
  if(!aliveOthers.length){log('🧪 Chơi solo: Oẳn tù tì chuyển thành mini-game kiến thức 1 người.');startQuiz(pi,{reason:'Oẳn tù tì solo: tự giải câu hỏi!'});return}
  hostRpsSecrets=null;
  game.pending={
    kind:'rps',
    player:pi,
    stage:'pick',
    publicRule:moneyText('Oẳn tù tì cược 50–150₫. Hai bên chọn bí mật Búa/Bao/Kéo (chỉ host giữ cho đến khi mở).')
  };
  game.phase='pending';
  log(`✌️ ${game.players[pi].name} mở kèo Oẳn tù tì cược tiền!`);
  armOptionalStage(game.pending);
  render();persist();
}

function resolveRps(timedOut=false){
  if(!game||game.pending?.kind!=='rps'||game.pending.stage!=='play')return;
  let x=game.pending;
  clearTimeout(hostMiniTimeout);hostMiniTimeout=null;
  let a=game.players[x.player],b=game.players[x.target];
  let sec=hostRpsSecrets||{};
  hostRpsSecrets=null;
  let ca=sec.a,cb=sec.b;
  const label={rock:'✊ Búa',paper:'✋ Bao',scissors:'✌️ Kéo'};
  if(!ca&&!cb){
    log('✌️ Oẳn tù tì hủy do cả hai hết giờ chọn.');
  }else if(ca&&!cb){
    chargeCash(b,x.bet,'Thua oẳn tù tì');a.cash+=x.bet;a.duelWins=(a.duelWins||0)+1;
    log(`✌️ ${b.name} hết giờ chọn! ${a.name} thắng ${formatMoney(x.bet)}.`);
  }else if(!ca&&cb){
    chargeCash(a,x.bet,'Thua oẳn tù tì');b.cash+=x.bet;b.duelWins=(b.duelWins||0)+1;
    log(`✌️ ${a.name} hết giờ chọn! ${b.name} thắng ${formatMoney(x.bet)}.`);
  }else if(ca===cb){
    log(`✌️ Oẳn tù tì HÒA: cả hai cùng ra ${label[ca]}. Không ai mất tiền!`);
  }else{
    let aWin=(ca==='rock'&&cb==='scissors')||(ca==='paper'&&cb==='rock')||(ca==='scissors'&&cb==='paper');
    let winP=aWin?a:b,loseP=aWin?b:a;
    chargeCash(loseP,x.bet,'Thua oẳn tù tì');winP.cash+=x.bet;winP.duelWins=(winP.duelWins||0)+1;
    log(`✌️ ${a.name} (${label[ca]}) vs ${b.name} (${label[cb]}): ${winP.name} thắng ${formatMoney(x.bet)}!`);
    sfx('cash');
    if(x.bet>=100)triggerConfettiEvent('fest',winP.id);
  }
  resolveDebt(a);resolveDebt(b);checkWinner();
  game.pending=null;
  if(game.phase!=='winner')game.phase='done';
  render();persist();
}

function hostMinigamePending(q){
  if((online&&!isHost)||!game?.pending)return false;
  let x=game.pending,idx=game.players.findIndex(p=>p.id===q?.id);
  if(idx<0||game.players[idx].out)return true;
  if(['quiz_answer','duel_answer','speed_answer'].includes(q.action)&&q.data?.questionId!==x.questionId)return true;
  const choice=q.data?.choice;
  const validChoice=Number.isInteger(choice)&&choice>=0&&choice<(x.opts?.length||0);
  const expired=Number.isFinite(x.endsAt)&&Date.now()>=x.endsAt;

  if(x.kind==='quiz'&&q.action==='quiz_answer'&&idx===x.player){
    if(expired)resolveQuizAnswer(idx,-1,true);
    else if(validChoice)resolveQuizAnswer(idx,choice,false);
    return true;
  }

  if(x.kind==='quiz_duel'){
    if(x.stage==='pick'&&q.action==='duel_pick'&&idx===x.player){
      if(expired){expireOptionalStage(x);return true}
      let t=Number(q.data?.target);
      if(t===idx||!game.players[t]||game.players[t].out)return true;
      let picked=pickQuizQuestion(['toan','van','hoa','ly','sinh','code','anh','duc'],game.round);
      if(!picked){expireOptionalStage(x);return true;}
      recordQuizPrompt(picked.key);
      let durationMs=picked.photoKey?18000:15000;
      x.questionId=quizQuestionId();
      hostQuizSecret={questionId:x.questionId,ans:picked.ans,correctText:picked.opts[picked.ans]};
      x.target=t;
      x.penaltyMode=q.data?.penalty==='skip'?'skip':'cash';
      x.stage='answer';
      delete x.optionalStage;
      x.subject=picked.subject;
      x.subjectLabel=SUBJECT_LABELS[picked.subject]||picked.subject;
      x.grade=picked.grade||(DIFF_LABELS[picked.diff]||'');
      x.q=picked.q;
      x.photoKey=picked.photoKey;
      x.opts=picked.opts;
      x.endsAt=Date.now()+durationMs;
      x.durationMs=durationMs;
      log(`⚔️ ${game.players[x.player].name} thách đấu ${game.players[t].name} (${x.subjectLabel})!`);
      scheduleHostMiniTimeout(durationMs,()=>resolveQuizDuel(-1,true));
      render();persist();
      return true;
    }
    if(x.stage==='answer'&&q.action==='duel_answer'&&idx===x.target){
      if(expired)resolveQuizDuel(-1,true);
      else if(validChoice)resolveQuizDuel(choice,false);
      return true;
    }
    return true;
  }

  if(x.kind==='speed_quiz'&&q.action==='speed_answer'){
    if(!canAnswerQuiz(x,idx))return true;
    if(expired){finishSpeedQuizTimeout();return true}
    if(!validChoice)return true;
    let sec=hostQuizSecret;
    if(!sec||sec.questionId!==x.questionId)return true;
    const ok=choice===sec.ans;
    x.attempts=x.attempts||[];
    const delta=ok?SPEED_QUIZ_REWARD:-SPEED_QUIZ_PENALTY;
    const p=game.players[idx];
    if(delta<0)chargeCash(p,-delta,'Trả lời sai Rung chuông vàng');else{p.cash+=delta;activeCharacterSkill(p,'quiz');}
    x.attempts.push({...quizAttempt(idx,x,choice,ok,false,delta),playerId:p.id});
    if(ok){
      clearTimeout(hostMiniTimeout);hostMiniTimeout=null;
      hostQuizSecret=null;
      p.quizWins=(p.quizWins||0)+1;
      log(`🔔 ${p.name} bấm đúng nhanh nhất ("${sec.correctText}")! Nhận +${formatMoney(SPEED_QUIZ_REWARD)}.`);
      sfx('quiz_ok');moneyEffect(`+${formatMoney(SPEED_QUIZ_REWARD)}`);
      triggerConfettiEvent('fest',p.id);
      publishQuizResult(x,sec,x.attempts);
      game.pending=null;
      game.phase=x.returnPhase||'roll';
      render();persist();
    }else{
      x.locked=x.locked||[];
      x.locked.push(idx);
      log(`❌ ${p.name} bấm sai trong Rung chuông vàng, mất ${formatMoney(SPEED_QUIZ_PENALTY)}.`);
      resolveDebt(p);
      if(quizResponder(x)!==null||!game.players.some((p,i)=>canAnswerQuiz(x,i))){
        clearTimeout(hostMiniTimeout);hostMiniTimeout=null;
        const ct=sec.correctText;hostQuizSecret=null;
        const reason=quizResponder(x)!==null?'Người được chỉ định trả lời sai.':'Cả phòng đều trả lời sai.';
        publishQuizResult(x,sec,x.attempts,reason);
        log(`🔔 ${reason} Đáp án đúng là "${ct}".`);
        game.pending=null;
        game.phase=x.returnPhase||'roll';
      }
      render();persist();
    }
    return true;
  }

  if(x.kind==='rps'){
    if(x.stage==='pick'&&q.action==='rps_pick'&&idx===x.player){
      if(expired){expireOptionalStage(x);return true}
      let t=Number(q.data?.target),bet=Math.max(50,Math.min(150,Number(q.data?.bet)||50));
      if(t===idx||!game.players[t]||game.players[t].out)return true;
      hostRpsSecrets={a:null,b:null};
      x.target=t;x.bet=bet;x.stage='play';
      delete x.optionalStage;
      x.submitted=[];
      let durationMs=15000;
      x.endsAt=Date.now()+durationMs;x.durationMs=durationMs;
      log(`✌️ ${game.players[x.player].name} vs ${game.players[t].name} cược ${formatMoney(bet)} — chọn bí mật Búa/Bao/Kéo!`);
      scheduleHostMiniTimeout(durationMs,()=>resolveRps(true));
      render();persist();
      return true;
    }
    if(x.stage==='play'&&q.action==='rps_move'&&(idx===x.player||idx===x.target)){
      if(expired){resolveRps(true);return true}
      let mv=q.data?.move;
      if(!['rock','paper','scissors'].includes(mv))return true;
      hostRpsSecrets=hostRpsSecrets||{a:null,b:null};
      if(idx===x.player&&!hostRpsSecrets.a){hostRpsSecrets.a=mv;x.submitted.push(idx)}
      if(idx===x.target&&!hostRpsSecrets.b){hostRpsSecrets.b=mv;x.submitted.push(idx)}
      if(hostRpsSecrets.a&&hostRpsSecrets.b){resolveRps(false);return true}
      render();persist();
      return true;
    }
    return true;
  }

  return false;
}

const CHALLENGE_TITLES={
  quiz:'🧠 Thử thách trí tuệ',quiz_duel:'⚔️ Thách đấu trí tuệ',speed_quiz:'🔔 Rung chuông vàng',
  rps:'✌️ Oẳn tù tì',abcd:'🔒 Swap ABCD',cash:'💱 Swap tiền',
  land:'🪷 Đổi bất động sản',broker:'🤝 Cò đất',lottery:'🎟️ Cửa hàng vé số',lixi:'🧧 Vòng quay Lì xì',debt_sale:'🏠 Bán hoặc cầm cố',debt_loan:'🤝 Vay tiền cứu ván'
};
let challengeMarkup='',challengeStage='';
$('#pendingBox').addEventListener('cancel',e=>{
  e.preventDefault();
  if(quizResultClock)closeQuizResult(quizResultClock);
});

function renderPendingPopup(){
  const dialog=$('#pendingBox'), content=$('#challengeContent'), q=game?.pending;
  const notice=$('#toast');
  renderNeighborhoodNotice();
  const questionTitle=game?.started&&q&&(q.kind!=='lottery'||canUseLotteryPopup(q))&&(q.kind!=='debt_loan'||canUseDebtLoanPopup(q))&&(q.kind==='neighborhood'?(funAllowed(q)&&neighborhoodTitle(q)):CHALLENGE_TITLES[q.kind]);
  // Card reveal comes first, including on guests receiving state while it is still visible.
  const card=document.querySelector('.card-flip-modal');
  if(card&&q?.kind==='lixi'&&q.stage!=='waiting'&&card.dismissCard){card.dismissCard();return;}
  const result=currentQuizResult(card,q);
  const title=result?(result.kind==='speed_quiz'?'🔔 Kết quả Rung chuông vàng':result.kind==='quiz_duel'?'⚔️ Kết quả thách đấu':'🧠 Kết quả câu hỏi'):questionTitle;
  if(quizResultClock!==(result?.id||null)){
    clearTimeout(quizResultTimer);
    quizResultClock=result?.id||null;
    if(result)quizResultTimer=setTimeout(()=>closeQuizResult(result.id),Math.max(0,result.until-Date.now()));
  }
  if(!title||card){
    if(dialog.open)dialog.close();
    if(notice.parentNode===dialog)document.body.append(notice);
    if(challengeMarkup){content.replaceChildren();challengeMarkup='';challengeStage='';syncMiniTimerBar()}
    return;
  }
  const nextStage=result?'result:'+result.id:`${q.kind}:${q.stage||''}:${q.player??''}:${q.target??''}:${q.questionId??''}:${q.endsAt??''}`;
  const isNewStage=nextStage!==challengeStage;
  if(isNewStage) content.replaceChildren(); // Never carry previous round's selection into a new phase.
  const html=result?quizResultUI(result):(q.optionalStage?renderTimerHtml(q):'')+pendingUI();
  const hadFocus=document.activeElement;
  const focusId=!isNewStage&&content.contains(hadFocus)?hadFocus.id:'';
  if(isNewStage||html!==challengeMarkup){
    content.innerHTML=html;
    if(result)$('#closeQuizResult').onclick=()=>closeQuizResult(result.id);
    challengeMarkup=html;
    syncMiniTimerBar();
  }
  const heading=$('#challengeTitle');
  if(heading.textContent!==title)heading.textContent=title;
  challengeStage=nextStage;
  const wasOpen=dialog.open;
  if(!wasOpen){
    closeModal();
    dialog.showModal();
  }
  if(isNewStage||!wasOpen){
    dialog.scrollTop=0;
    heading.focus({preventScroll:true});
  }else if(focusId&&hadFocus!==document.activeElement){
    document.getElementById(focusId)?.focus({preventScroll:true});
  }
  if(notice.parentNode!==dialog)dialog.append(notice);
  if(!result&&q.kind==='lixi')syncLixiAnimation(q,content);
  if(!result&&q.kind==='speed_quiz')renderSpeedQuizStatus(q,content);
}

function renderTimerHtml(q){
  if(!q.endsAt||!q.durationMs)return '';
  // Sync in the same render; keeping content stable preserves focus on updates from the host.
  return `<div class="small">⏱ Còn <b id="miniTimerText"></b></div><div class="mini-timer"><div id="miniTimerBar" class="mini-timer-bar" data-ends="${q.endsAt}" data-dur="${q.durationMs}"></div></div>`;
}

function syncMiniTimerBar(){
  clearInterval(miniTimerInterval);
  miniTimerInterval=null;
  let bar=$('#miniTimerBar');
  if(!bar)return;
  const tick=()=>{
    let b=$('#miniTimerBar'),txt=$('#miniTimerText');
    if(!b){clearInterval(miniTimerInterval);miniTimerInterval=null;return}
    let ends=Number(b.dataset.ends),dur=Number(b.dataset.dur)||12000;
    let left=Math.max(0,ends-Date.now());
    b.style.width=Math.max(0,Math.min(100,(left/dur)*100))+'%';
    if(txt)txt.textContent=Math.ceil(left/1000)+'s';
    if(left<=0){clearInterval(miniTimerInterval);miniTimerInterval=null}
  };
  if(Number(bar.dataset.ends)>Date.now())miniTimerInterval=setInterval(tick,200);
  tick();
}

function minigamePendingUI(q){
  if(!q)return '';
  const myIdx=game.players.findIndex(p=>p.id===myId);
  let others=game.players.map((p,i)=>!p.out&&i!==q.player?`<option value="${i}">${esc(p.name)}</option>`:'').join('');

  if(q.kind==='quiz'){
    let canAns=canAnswerQuiz(q,myIdx);
    let optsHtml=quizOptionButtons(q,'quiz_answer',!canAns);
    return `<div class="minigame-box">
      <div><b>🧠 ${esc(q.reason)}</b> · <span class="badge">${esc(q.subjectLabel)}${q.grade?` · ${esc(q.grade)}`:''}</span></div>
      <div class="small">${quizRoleMessage(q,myIdx)} · Đúng +${formatMoney(q.reward)}${q.diff===3?' + Thêm lượt':''} · Sai -${formatMoney(q.penalty)}</div>
      ${renderTimerHtml(q)}
      <div style="margin:6px 0;font-weight:800">${esc(q.q)}</div>
      ${quizPhotoHtml(q.photoKey)}
      <div class="quiz-opts">${optsHtml}</div>
    </div>`;
  }

  if(q.kind==='quiz_duel'){
    if(q.stage==='pick'){
      let isOwner=myIdx===q.player;
      if(!isOwner)return `<div class="minigame-box"><b>⚔️ ${esc(game.players[q.player].name)} đang chọn đối thủ thách đấu…</b><div class="small">${esc(q.publicRule)}</div></div>`;
      return `<div class="minigame-box">
        <b>⚔️ Thách đấu chỉ định</b>
        <div class="small">${esc(q.publicRule)}</div>
        <div class="formrow"><select id="duelTarget">${others}</select><select id="duelPenalty"><option value="cash">Thua mất ${formatMoney(100)}</option><option value="skip">Thua mất 1 lượt</option></select></div>
        <button type="button" class="primary" onclick="window.miniDuelPick()">Gửi thách đấu!</button>
      </div>`;
    }
    let canAns=canAnswerQuiz(q,myIdx);
    let optsHtml=quizOptionButtons(q,'duel_answer',!canAns);
    return `<div class="minigame-box">
      <div><b>⚔️ Thách đấu: ${esc(game.players[q.player].name)} 🆚 ${esc(game.players[q.target].name)}</b> · <span class="badge">${esc(q.subjectLabel)}${q.grade?` · ${esc(q.grade)}`:''}</span></div>
      <div class="small">${quizRoleMessage(q,myIdx)}</div>
      <div class="small">Trả lời đúng: người thách đấu trả ${formatMoney(100)} cho người trả lời. Sai: ${q.penaltyMode==='skip'?'người trả lời mất một lượt':'người trả lời trả '+formatMoney(100)+' cho người thách đấu'}. Người xem không mất tiền.</div>
      ${renderTimerHtml(q)}
      <div style="margin:6px 0;font-weight:800">${esc(q.q)}</div>
      ${quizPhotoHtml(q.photoKey)}
      <div class="quiz-opts">${optsHtml}</div>
    </div>`;
  }

  if(q.kind==='speed_quiz'){
    const single=quizResponder(q)!==null;
    const optsHtml=quizOptionButtons(q,'speed_answer',false);
    const name=single?quizIdentity(q.player):null;
    const announcement=single?(myIdx===q.player?'Bạn vào ô Rung chuông vàng. Bắt đầu trả lời câu hỏi!':esc(name.character||name.name)+' chuẩn bị trả lời câu hỏi. Bạn chỉ xem.'):'Câu đố bất ngờ cuối lượt! Ai trả lời đúng trước thì thắng.';
    return `<div class="minigame-box">
      <div><b>🔔 Rung chuông vàng${single?' cá nhân':' cả phòng'}!</b> · <span class="badge">${esc(q.subjectLabel)}${q.grade?` · ${esc(q.grade)}`:''}</span></div>
      <p><b>${announcement}</b></p>
      <div class="small">${single?'Đúng':'Đúng đầu tiên'} +${formatMoney(SPEED_QUIZ_REWARD)} · Sai −${formatMoney(SPEED_QUIZ_PENALTY)}</div>
      ${renderTimerHtml(q)}
      <div style="margin:6px 0;font-weight:800">${esc(q.q)}</div>
      ${quizPhotoHtml(q.photoKey)}
      <div class="quiz-opts">${optsHtml}</div>
      <div class="quiz-speed-status small" role="status"></div>
      ${single?'':'<div class="quiz-speed-attempt-scroll"><div class="quiz-speed-attempts" aria-live="polite"></div></div>'}
    </div>`;
  }

  if(q.kind==='rps'){
    if(q.stage==='pick'){
      let isOwner=myIdx===q.player;
      if(!isOwner)return `<div class="minigame-box"><b>✌️ ${esc(game.players[q.player].name)} đang chọn đối thủ Oẳn tù tì…</b></div>`;
      return `<div class="minigame-box">
        <b>✌️ Oẳn tù tì cược tiền</b>
        <div class="small">${esc(q.publicRule)}</div>
        <div class="formrow"><select id="rpsTarget">${others}</select><select id="rpsBet"><option value="50">Cược ${formatMoney(50)}</option><option value="100">Cược ${formatMoney(100)}</option><option value="150">Cược ${formatMoney(150)}</option></select></div>
        <button type="button" class="primary" onclick="window.miniRpsPick()">Mở kèo!</button>
      </div>`;
    }
    let isParticipant=myIdx===q.player||myIdx===q.target;
    let already=(q.submitted||[]).includes(myIdx);
    let canPick=isParticipant&&!already;
    return `<div class="minigame-box">
      <b>✌️ Oẳn tù tì (${formatMoney(q.bet)}): ${esc(game.players[q.player].name)} 🆚 ${esc(game.players[q.target].name)}</b>
      <div class="small">Đã khóa: ${(q.submitted||[]).length}/2 người</div>
      ${renderTimerHtml(q)}
      <div class="formrow">
        <button type="button" ${canPick?'':'disabled'} onclick="window.miniRpsMove('rock')">✊ Búa</button>
        <button type="button" ${canPick?'':'disabled'} onclick="window.miniRpsMove('paper')">✋ Bao</button>
        <button type="button" ${canPick?'':'disabled'} onclick="window.miniRpsMove('scissors')">✌️ Kéo</button>
      </div>
    </div>`;
  }

  return '';
}
