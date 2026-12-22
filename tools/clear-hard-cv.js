// Chooses how sure the difficulty model must be before savings mode calls a task clearly hard (difficulty.js
// CLEAR_RULE, CLEAR_MODEL). Reads the cross-validated predictions that tools/train-difficulty.js writes, never a held-out set.
// Run: node tools/train-difficulty.js && node tools/clear-hard-cv.js
const E=require('path').join(__dirname,'..')+'/';
const os=require('os');
const D=require(E+'src/difficulty.js');
const {expand}=require(E+'eval/expand.js');
const P=require(os.tmpdir()+'/aideal-cv-difficulty.json');
delete globalThis.AIdeal.DIFFICULTY_MODEL;
const rows=P.map(p=>{const r=D.difficultyOf(expand(p.text),p.type);return {...p,rule:r.level,pts:r.points}});
const predHard=r=>{const p=r.probs;const ruleHard=r.rule==='hard'&&p[0]<0.6;return ruleHard||p[2]>=0.35};
const hardRows=rows.filter(predHard);
console.log('predicted hard',hardRows.length,'of which truly hard',hardRows.filter(r=>r.level==='hard').length,'medium',hardRows.filter(r=>r.level==='medium').length,'simple',hardRows.filter(r=>r.level==='simple').length);
for(const X of [0.4,0.45,0.5,0.55,0.6]){for(const ruleNeed of ['ruleOrX','ruleAndModel']){
 const clear=r=>{const p=r.probs;const top=p[2]>=p[0]&&p[2]>=p[1];const ruleHard=r.rule==='hard'&&p[0]<0.6;
  return ruleNeed==='ruleOrX'?(ruleHard&&p[2]>=0.3)||(p[2]>=X&&top):(ruleHard&&p[2]>=0.2)||(p[2]>=X&&top)};
 const c=hardRows.filter(clear);const hardTotal=rows.filter(r=>r.level==='hard').length;
 console.log(X,ruleNeed,'clear',c.length,'hard kept',c.filter(r=>r.level==='hard').length+'/'+hardTotal,'non-hard on deep',c.filter(r=>r.level!=='hard').length,'(was',hardRows.filter(r=>r.level!=='hard').length+')');}}
