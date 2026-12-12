// Xúc xắc 3D xoay giữa bàn: 2 cục cube CSS 3D tung lên, xoay tumble rồi
// đáp đúng mặt kết quả thật (a, b) do engine quyết định. Chỉ là hiệu ứng
// hiển thị — không đổi luật, không chặn lượt (overlay pointer-events:none).
let lastDiceSeqShown=null;
const DICE_FACE_ROT={1:[0,0],2:[-90,0],3:[0,-90],4:[0,90],5:[90,0],6:[0,180]};
const DICE_PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};

function diceFaceHtml(n,cls){
  let cells='';
  for(let i=0;i<9;i++)cells+=`<i class="${DICE_PIPS[n].includes(i)?'pip':''}"></i>`;
  return `<div class="die-face ${cls}">${cells}</div>`;
}
function diceCubeHtml(){
  // Mặt đối diện cộng lại = 7 như xúc xắc thật: trước1/sau6, trên2/dưới5, phải3/trái4
  return `<div class="die3d"><div class="die-cube">`
    +diceFaceHtml(1,'f-front')+diceFaceHtml(6,'f-back')
    +diceFaceHtml(3,'f-right')+diceFaceHtml(4,'f-left')
    +diceFaceHtml(2,'f-top')+diceFaceHtml(5,'f-bottom')
    +`</div></div>`;
}

function showDiceRoll(a,b){
  let stage=$('#diceStage');
  if(!stage)return;
  stage.innerHTML=`<div class="dice-stage-inner">${diceCubeHtml()}${diceCubeHtml()}<div class="dice-sum">${a} + ${b} = ${a+b}</div></div>`;
  stage.classList.remove('hidden');
  let cubes=stage.querySelectorAll('.die-cube');
  [a,b].forEach((val,idx)=>{
    let cube=cubes[idx];
    if(!cube)return;
    let [rx,ry]=DICE_FACE_ROT[val]||[0,0];
    cube.style.setProperty('--end-x',(rx+1080)+'deg');
    cube.style.setProperty('--end-y',(ry+(idx?1080:-1080))+'deg');
    cube.style.setProperty('--drop',(idx?-46:46)+'px');
    cube.classList.add('tumbling');
  });
  let sum=stage.querySelector('.dice-sum');
  if(sum)sum.animate([
    {opacity:0,transform:'translateX(-50%) translateY(14px) scale(.7)'},
    {opacity:0,transform:'translateX(-50%) translateY(14px) scale(.7)',offset:.72},
    {opacity:1,transform:'translateX(-50%) translateY(0) scale(1.15)',offset:.9},
    {opacity:1,transform:'translateX(-50%) translateY(0) scale(1)'}
  ],{duration:1800,easing:'ease-out',fill:'forwards'});
  clearTimeout(showDiceRoll._t);
  showDiceRoll._t=setTimeout(()=>{
    stage.animate([{opacity:1},{opacity:0}],{duration:260,easing:'ease-in'})
      .onfinish=()=>{stage.classList.add('hidden');stage.innerHTML='';};
  },2200);
}

// Gọi từ render(): chỉ animate khi có lượt đổ mới (diceSeq tăng).
// Lần đầu thấy state (vào phòng giữa ván) thì ghi mốc, không animate lại.
function maybeShowDice(){
  if(!game)return;
  let seq=game.diceSeq||0;
  if(lastDiceSeqShown===null){lastDiceSeqShown=seq;return;}
  if(seq>lastDiceSeqShown){
    lastDiceSeqShown=seq;
    if(game.dice)showDiceRoll(game.dice[0],game.dice[1]);
  }
}
