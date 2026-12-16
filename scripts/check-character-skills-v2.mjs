import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const files=['00-characters','13-skill-catalog-v2','13-skill-rules-v2'];
const {catalog,rules,roster}=vm.runInNewContext(files.map(x=>
  fs.readFileSync(new URL('../js/'+x+'.js',import.meta.url),'utf8')
).join('\n')+'\n({catalog:TYPHOON_SKILLS_V2,rules:TYPHOON_SKILL_RULES_V2,roster:CHARACTER_CATALOG})');
const active=roster.filter(c=>!['chi-ban-hang','em-hoc-sinh'].includes(c.id));
assert.equal(active.length,67);
assert.equal(Object.keys(catalog).length,67);
assert.equal(Object.keys(rules).length,67);
const used=new Set();
for(const char of active){
  const d=catalog[char.id],r=rules[d?.number];
  assert.ok(r?.effect?.kind,char.id+' has no implementation rule');
  assert.ok(!used.has(d.number));used.add(d.number);
  for(const k of ['name','role','activate','benefit','drawback'])assert.ok(d[k],char.id+' is missing '+k);
  assert.ok(char.id==='vladimir-putin'?d.cooldown===0:d.cooldown>=3&&d.cooldown<=6);
  assert.ok(![r.effect,...(r.cost||[])].some(op=>['cash','money','fee','refund','transferCash'].includes(op.kind)));
}
const putin=rules[catalog['vladimir-putin'].number];
assert.equal(putin.on,'jail');
assert.equal(putin.filter.rentAtLeast,2);
assert.equal(putin.effect.preferLevel,5);
assert.equal(putin.effect.level,1);
assert.equal(putin.effect.random,true);
console.log('67 character skills: complete catalog, rules and cooldowns; no cash operations.');
