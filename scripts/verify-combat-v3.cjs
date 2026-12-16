const fs=require('fs'),path=require('path');
const root=process.argv[2]||path.resolve(__dirname,'..');
const js=['13-skill-rules-v2.js','13-skill-runtime-v2.js','13-skill-state-v2.js'].map(f=>fs.readFileSync(path.join(root,'js',f),'utf8')).join('\n');
const battle=fs.readFileSync(path.join(root,'js','13-clash-v3.js'),'utf8');
const run=new Function(js+battle+`
const board=Array.from({length:12},(_,i)=>['Ô '+i,i===0?'start':'property',100,'color']);
let game,choice,fx=[];
function activeBoard(){return board;}
function skillV2Info(p){return tsv3SkillInfo({number:p.n,name:'test',benefit:'',drawback:''},game.characterSkills);}
function skillV2Rule(p){return tsv3SkillRule(p.n);}
function skillV2Ready(p){return !!p.n;}
function skillV2Authority(g){return g===game;}
function skillV2Spend(g,p){p.signature=(p.signature||0)+1;return true;}
function skillV2Report(){}
async function skillV2Choose(g,p,o){return o.choices.find(x=>x.id===choice)||null;}
function emitCombatFx(g,p){fx.push(p);}
function startingCashWaiting(){return false;}
function turnClockExpired(){return false;}
function chargeCash(p,n){p.cash-=n;}
function formatMoney(m){return m+'M';}
function toast(){}
function log(){}
function render(){}
function persist(){}
function check(f,m){if(!f)throw Error(m);}
function fixture(){
 const a={id:'a',name:'A',pos:3,cash:100,jail:0}, b={id:'b',name:'B',pos:6,cash:100,jail:0};
 game={characterSkills:3,started:true,winner:null,round:4,turn:0,phase:'done',players:[a,b],owners:Array(12).fill(null),houses:Array(12).fill(0),mortgaged:Array(12).fill(false)};
 game.owners[2]=1;game.houses[2]=3;game.owners[4]=1;game.houses[4]=2;
 return {a,b,g:game};
}
return (async()=>{
 for(const num of Object.keys(TSV3_REACTIONS)){
   const {a,b,g}=fixture();
   b.n=+num;
   const r=tsv3SkillRule(+num),types=TSV3_REACTIONS[num][1];
   const kind=types[0],off=+num===22?-1:1;
   g.owners[6]=1;g.houses[6]=2;
   let attack={sourceId:a.id,targetId:b.id,houses:[2],kind,offset:off,afterSettlement:true};
   if(+num===21)attack.houses=[2,4];
   check(tsv2DefenseChoices(g,b,r,attack).length>0,'not reachable '+num);
   check(r.on==='attack','not reactive '+num);
   check(tsv3SkillInfo({number:+num,name:'Legacy'},2).name==='Legacy','v2 changed '+num);
 }
 {
   const {a,b,g}=fixture();g.round=3;check(!tsv3AttackQuote(g,a).length,'early paid attack');
   g.round=4;g.houses[4]=5;g.characterSkills=2;check(!tsv3AttackQuote(g,a).length,'legacy paid attack');g.characterSkills=3;
   check(tsv3AttackQuote(g,a).length===1,'built house targeting');
   a.cash=81;check(!tsv3AttackQuote(g,a).length,'minimum reserve');
   a.cash=100;choice='house-2';await tsv3RequestPaidAttack(a.id);
   check(a.cash===88&&b.cash===100,'only attacker debited');
   check(tsv2Locks(g,b,['buildLock'],2,true).length===1,'one targeted block');
   check(a.skillClash.attack===4,'rearm excludes current plus 3 turns');
   check(!tsv3AttackQuote(g,a).length,'repeat payment in same turn');
 }
 {
   const {a,b,g}=fixture();choice='paid';
   let r=await tsv3Attack(g,a,{attack:'buildLock',when:'nextOwnTurn',targetId:b.id,houses:[2]},{});
   check(!r.landed&&a.cash===100&&b.cash===82,'guard charges only defender and blocks');
   check(b.skillClash.guard===3,'guard personal turns');
   r=await tsv3Attack(g,a,{attack:'buildLock',when:'nextOwnTurn',targetId:b.id,houses:[4]},{});
   check(r.landed&&b.cash===82,'second block unavailable in cooldown');
 }
 {
   const {a,b,g}=fixture();g.houses[2]=5;choice='paid';fx=[];
   const r=await tsv3Attack(g,a,{attack:'downgrade',ruleNumber:13,random:true,targetId:b.id,houses:[2]},{});
   check(r.landed&&b.cash===100&&g.houses[2]===1&&g.owners[2]===1,'paid only cannot block rocket');
   check(fx.map(e=>e.kind).join()==='rocket,hit'&&fx[0].house===2,'targeted fx');
 }
 {
   const {a,b,g}=fixture();g.houses[2]=5;b.n=3;choice='sig:self';fx=[];
   const r=await tsv3Attack(g,a,{attack:'downgrade',ruleNumber:13,random:true,targetId:b.id,houses:[2]},{});
   check(!r.landed&&b.signature===1&&g.houses[2]===5,'signature interrupt protects hotel');
   check(tsv2Locks(g,a,['forwardLock'],null,true).length===1,'actual counter-attack');
   check(fx.map(e=>e.kind).join()==='rocket,reflect','counter fx');
 }
 console.log('PASS: 15 active reactions, preserved v2, paid attack contract, reserve, exact cooldown, no opponent debits, paid vs signature defense, rocket target and FX');
})();
`);
run().catch(e=>{console.error(e);process.exitCode=1});
