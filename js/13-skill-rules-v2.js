// Approved no-money skills. Index matches TYPHOON_SKILLS_V2[number] in the character catalog.
// Filters describe the initiating event; targets describe legal choices before confirmation.
// Only the host may resolve a target or effect. All board changes go through validated runtime operations.
const TYPHOON_SKILL_RULES_V2 = (() => {
  const B = 'buildLock', S = 'shieldLock', M = 'moveLock', T = 'tradeLock', X = 'bonusLock';
  const D = 'downgrade', P = 'push', F = 'forwardLock', W = 'reroute';
  const E = (kind, data = {}) => ({kind,...data});
  const R = (on, effect, {filter, target, cost} = {}) => ({on,effect,...(filter?{filter}:{}),...(target?{target}:{}),...(cost?{cost}: {})});
  const next = (kind, data = {}) => E('lock',{lock:kind,when:'nextOwnTurn',...data});
  const now = (kind, data = {}) => E('lock',{lock:kind,when:'thisOwnTurn',...data});
  const untilNext = (kind, data = {}) => E('lock',{lock:kind,when:'untilNextOwnStart',...data});
  const attack = (kind,data = {}) => E('attack',{attack:kind,...data});
  const shield = (blocks,data = {}) => E('shield',{blocks,expires:'nextOwnStart',...data});
  const block = () => E('block');
  const dropBonus = () => E('dropBonus');
  const stop = () => E('endTurn');
  const own = (data = {}) => ({kind:'ownHouse',min:1,...data});
  const enemy = (data = {}) => ({kind:'enemyHouse',min:1,...data});
  const player = (data = {}) => ({kind:'opponent',...data});
  const react = (kinds, effect, cost, filter = {}, target) => R('attack',effect,{filter:{attacks:kinds,...filter},target,cost});
  const route = (offsets, cost = [],filter = {}, effect = {}) => R('beforeLand',E('redirect',effect),{
    filter:{regularRoll:true,landing:'land',...filter},target:{kind:'route',offsets},cost
  });
  const remove = (locks) => E('clearLock',{locks});
  const forbidBuy = () => E('forbidBuyDestination');
  return Object.freeze({
     1:react([M,T,X,F],block(),[next(X)],{attackTarget:'player',unapplied:true,locksOnly:true}),
     2:react([P],block(),[next(M)],{afterSettlement:true}),
     3:R('turnEnd',shield([D],{blockBuild:true}),{target:own({unmortgaged:true})}),
     4:R('bonus',attack(X,{when:'thisOwnTurn'}),{filter:{enemyEvent:true,settled:true,bonus:true},target:{kind:'eventPlayer'},cost:[next(X)]}),
     5:R('turnEnd',shield([P,B,D],{includeOwnerPawn:true,voluntaryMoveLock:true}),{target:own({position:'self'})}),
     6:route([1],[dropBonus()]),
     7:react([P],block(),[next(M)]),
     8:R('turnEnd',attack(B,{when:'nextOwnTurn'}),{target:enemy({max:4,count:[1,2],adjacent:true,sameSide:true,sameOwner:true}),cost:[next(B)]}),
     9:route([-1,1],[forbidBuy()],{allOffsets:true}),
    10:R('afterLand',attack(P,{offset:-1}),{filter:{settled:true,bonus:true,regularRoll:true},target:player({within:2,sameSide:true,validOffset:-1,notJailed:true}),cost:[dropBonus()]}),
    11:react([P],E('reversePush'),[dropBonus()],{offset:-1,oppositeStepValid:true}),
    12:R('build',shield([B,D],{buildLockWhen:'thisOwnTurn'}),{filter:{minLevel:1,maxLevel:3},target:{kind:'eventHouse'}}),
    13:R('jail',attack(D,{level:1,random:true,preferLevel:5}),{filter:{rentAtLeast:2,jailed:true},target:enemy({min:2,unmortgaged:true,random:true,preferLevel:5}),cost:[stop()]}),
    14:R('travel',E('travelChoice',{count:2,ignorePush:true}),{target:{kind:'emptyTravelLand',minimum:2,randomCount:2}}),
    15:react([T],block(),[next('tradeLimit',{limit:1})]),
    16:R('buy',attack(S,{when:'untilSourceNextStart'}),{target:enemy({sameSideAs:'eventHouse'}),cost:[untilNext(S,{scope:'eventHouse'})]}),
    17:R('turnAction',remove([B,S]),{filter:{notBuiltThisTurn:true},target:{kind:'ownPropertyLock',locks:[B,S]},cost:[now(B)]}),
    18:route([-1],[dropBonus(),next(M)],{total:[9,12]}),
    19:R('afterLand',attack(P,{offset:1}),{filter:{settled:true,regularRoll:true},target:player({relative:1,validOffset:1,sameSide:true,notJailed:true}),cost:[next(M)]}),
    20:R('startCross',shield([D]),{filter:{regularRoll:true},target:own({min:2}),cost:[dropBonus()]}),
    21:R('turnEnd',shield([D],{shared:true,blockBuild:true}),{target:own({count:2,sameColor:true,sameSide:true})}),
    22:R('turnEnd',E('decoyShield',{blocks:[B],expires:'nextOwnStart'}),{target:own({count:2,sameSide:true,orderedSecret:true})}),
    23:route([-1],[forbidBuy()]),
    24:R('turnEnd',attack(S,{when:'nextOwnTurn'}),{target:{kind:'opposedMatchingHouses',match:'level',min:1},cost:[next(S,{scope:'ownPairHouse'})]}),
    25:route([1],[],{total:[5,8],doubles:false}),
    26:react([B,S],E('removeAttackTarget'),[next(X)],{propertyCountMin:2},{kind:'attackHouse'}),
    27:react([P],E('reversePush'),[next(X)],{offset:1,oppositeStepValid:true}),
    28:R('afterLand',attack(B,{when:'nextOwnTurn'}),{filter:{settled:true,opponentLandingHouse:true,minLevel:2,maxLevel:4},target:{kind:'eventHouse'},cost:[next(B)]}),
    29:react([P,B],block(),[next(M)],{ownHouseCountMax:1,propertyCountMax:1}),
    30:R('turnStart',shield([P],{includeBothPawns:true,shared:true,blockRedirectForSelf:true}),{target:player({consent:true})}),
    31:R('turnEnd',E('secretBoxes',{choices:2,results:['shield','selfBuildLock'],expires:'nextOwnStart'}),{target:{kind:'guestAndOwnHouses',count:2,consent:true,guestOwnsHouse:true}}),
    32:R('turnEnd',remove([B,S]),{target:{kind:'ownPropertyLock',locks:[B,S],minLevel:2},cost:[next(B,{scope:'targetHouse'})]}),
    33:R('turnStart',E('swapLock',{oneOf:[B,M]}),{filter:{oneActiveOwnLockOf:[B,M]},target:{kind:'self'}}),
    34:react([P],E('reversePush'),[next(X)],{stepCount:1,oppositeStepValid:true}),
    35:route([-1],[forbidBuy()]),
    36:R('jail',E('escapeJail'),{filter:{jailed:true},target:{kind:'self'},cost:[stop()]}),
    37:react([B,S,D],E('redirectAttack'),[],{chosenAttack:true,propertyCountMax:1,notSkill:13},own({matchAttackHouseLevel:true,sameSideAs:'attackHouse',excludeAttackHouses:true})),
    38:R('turnAction',shield([B],{buildLockWhen:'thisOwnTurn'}),{target:own({position:'self'})}),
    39:R('reroute',attack(W,{restoreBaseDestination:true}),{filter:{enemyEvent:true,beforeMovement:true,voluntary:true},target:{kind:'eventPlayer'},cost:[next(M)]}),
    40:R('turnEnd',shield([D],{shared:true,blockBuild:true}),{target:{kind:'ownAndGuestHouse',consent:true}}),
    41:react([B],block(),[next(M)],{minLevel:1,maxLevel:2,propertyCountMax:1}),
    42:R('beforeLand',E('secretMatch',{mode:'direction',choices:[-1,1]}),{filter:{regularRoll:true,landing:'land',validOffsets:[-1,1]},target:player({consent:true})}),
    43:route([1],[dropBonus()],{total:[8,12]}),
    44:react([P],block(),[next(M)],{offset:-1,pawnOnLand:true}),
    45:R('beforeRoll',E('armOddRoute',{offset:1,expires:'thisRoll'}),{filter:{mainRoll:true,notJailed:true},target:{kind:'self'}}),
    46:R('turnEnd',shield([D],{blockBuild:true}),{target:own({min:2,max:5,unmortgaged:true})}),
    47:route([-2],[dropBonus(),forbidBuy()],{validOffsets:[-1,-2]}),
    48:R('afterLand',attack(M,{when:'nextOwnTurn',voluntaryOnly:true}),{filter:{settled:true,bonus:true},target:player(),cost:[dropBonus(),stop()]}),
    49:R('build',shield([B],{buildLockWhen:'thisOwnTurn',noMoreShields:true}),{filter:{minLevel:2,maxLevel:4},target:{kind:'eventHouse'}}),
    50:route([1],[dropBonus()],{}, {ignorePush:'thisOwnTurn'}),
    51:react([D],block(),[next(B,{scope:'attackHouse'})],{propertyCountMax:1}),
    52:react([M,F],block(),[next(X)],{unapplied:true}),
    53:react([B],block(),[next(M)],{propertyCountMax:1}),
    54:route([1,2],[dropBonus()],{allOffsets:true}),
    55:R('turnAction',E('transferLock',{locks:[B,S],keepExpiration:true}),{target:{kind:'ownPropertyLockAndHouse',locks:[B,S],matchPropertyKind:true}}),
    56:R('trade',attack(T,{when:'nextOwnTurn',allowReceive:true,allowDebtRescue:true}),{target:player(),cost:[next(T,{allowReceive:true,allowDebtRescue:true})]}),
    57:R('turnAction',E('tradeException',{once:true,expires:'thisOwnTurn'}),{filter:{activeLock:T},target:player({consent:true})}),
    58:R('turnAction',E('clearAndGuard',{locks:[B],shield:[B],expires:'nextOwnStart'}),{target:{kind:'ownPropertyLock',locks:[B]}}),
    59:R('turnStart',remove([M]),{filter:{activeLock:M},target:{kind:'self'},cost:[now(X)]}),
    60:route([-1],[dropBonus(),forbidBuy()]),
    61:R('turnEnd',shield([B],{shared:true,blockBuild:true}),{target:{kind:'ownAndGuestHouse',consent:true}}),
    62:react([P],block(),[next(M)],{pawnOnOwnLand:true}),
    63:R('startCross',attack(F,{when:'nextOwnTurn',voluntaryOnly:true}),{filter:{regularRoll:true,bonus:true},target:player(),cost:[dropBonus()]}),
    64:R('turnStart',remove([M,T]),{filter:{activeAnyLock:[M,T]},target:{kind:'ownPawnLock',locks:[M,T]},cost:[E('clearOwnBuff',{count:1}),now(X)]}),
    65:R('beforeLand',E('secretMatch',{mode:'baseSide',choices:['base','side'],required:'side'}),{filter:{regularRoll:true,landing:'land'},target:{kind:'guestAndRoute',offsets:[-1,1],consent:true}}),
    66:route([-1,-2],[now(B),dropBonus()],{targetOwned:true}),
    67:R('turnStart',shield([X],{guestPawnOnly:true,expires:'afterGuestNextOwnTurn'}),{target:player({consent:true}),cost:[next(X)]})
  });
})();
