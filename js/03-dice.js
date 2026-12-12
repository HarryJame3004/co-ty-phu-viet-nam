// Xúc xắc chỉ trình chiếu hai giá trị đã chốt bởi engine.
let lastDiceSeqShown=null;
const DICE_FACE_ROT={1:[0,0],2:[-90,0],3:[0,-90],4:[0,90],5:[90,0],6:[0,180]};
const DICE_PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const DICE_STAGE_MS=1880;
let diceStageTimer=null;

function diceFaceHtml(n,cls){
  let cells='';
  for(let i=0;i<9;i++)cells+=`<i class="${DICE_PIPS[n].includes(i)?'pip':''}"></i>`;
  return `<div class="die-face ${cls}" data-face="${n}">${cells}</div>`;
}
function diceCubeHtml(value,index){
  const [rx,ry]=DICE_FACE_ROT[value];
  // Mặt đối diện cộng lại = 7; xoay chính xác mặt thật ra trước.
  return `<div class="die3d die3d-${index+1}" style="--result-x:${rx}deg;--result-y:${ry}deg"><div class="die-cube tumbling">`
    +diceFaceHtml(1,'f-front')+diceFaceHtml(6,'f-back')
    +diceFaceHtml(3,'f-right')+diceFaceHtml(4,'f-left')
    +diceFaceHtml(2,'f-top')+diceFaceHtml(5,'f-bottom')
    +'</div></div>';
}

function clearDiceStage(){
  clearTimeout(diceStageTimer);
  diceStageTimer=null;
  const stage=$('#diceStage');
  if(!stage)return;
  stage.classList.add('hidden');
  stage.replaceChildren();
}
function showDiceRoll(a,b){
  if(![a,b].every(n=>Number.isInteger(n)&&n>=1&&n<=6))return;
  const stage=$('#diceStage');
  if(!stage)return;
  clearTimeout(diceStageTimer);
  stage.innerHTML=`<div class="dice-stage-inner"><div class="dice-landing" aria-hidden="true"></div><div class="dice-stage-cubes">${diceCubeHtml(a,0)}${diceCubeHtml(b,1)}</div><div class="dice-sum"><span>${a} + ${b}</span><span>=</span><strong>${a+b}</strong></div></div>`;
  stage.classList.remove('hidden');
  diceStageTimer=setTimeout(clearDiceStage,DICE_STAGE_MS);
}

// Không phát lại một lần đổ cũ khi mới vào phòng giữa ván.
function maybeShowDice(){
  if(!game)return;
  const seq=game.diceSeq||0;
  if(lastDiceSeqShown===null||seq<lastDiceSeqShown){
    lastDiceSeqShown=seq;
    clearDiceStage();
    return;
  }
  if(seq>lastDiceSeqShown){
    lastDiceSeqShown=seq;
    if(game.dice)showDiceRoll(game.dice[0],game.dice[1]);
  }
}
