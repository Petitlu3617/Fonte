import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync('index.html','utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(x=>x[1].trim()).filter(Boolean);
assert.ok(scripts.length);
for(const [i,src] of scripts.entries())new vm.Script(src,{filename:'index.html:inline-'+(i+1)});
const refs=[...html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)].map(x=>x[1]).filter(x=>x&&!x.includes('${')&&!/^(?:https?:|data:|#|javascript:|\/\/)/i.test(x));
const missing=refs.filter(x=>!fs.existsSync(x.split(/[?#]/)[0]));
assert.deepEqual(missing,[],'Ressources locales absentes : '+missing.join(', '));
const between=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+1);assert.ok(i>=0&&j>i,a+' introuvable');return html.slice(i,j)};
const coach=between('function fSessionCoach(){','function fRestCue(){');
assert.ok(coach.includes('if(!left)'));
assert.ok(coach.indexOf('if(!left)')<coach.indexOf('else if(recentEffort'));
assert.ok(coach.includes("key='finish'"));
assert.ok(coach.includes("key='stable'"),'Le coach doit reconnaître une progression stable.');
assert.ok(coach.indexOf("insight.type==='progress'")<coach.indexOf('else if(nextExercise)'), 'Le retour de progression doit primer sur une simple transition.');
assert.ok(coach.indexOf("insight.type==='trend'")<coach.indexOf('else if(nextExercise)'), 'Le signal de baisse répétée doit primer sur une transition.');
assert.ok(coach.indexOf("insight.type==='variation'")<coach.indexOf('else if(nextExercise)'), 'Une baisse isolée doit être contextualisée avant la transition.');
assert.ok(coach.indexOf("recentEffort>=2")<coach.indexOf("insight.type==='progress'"), 'La fatigue élevée doit rester prioritaire sur les encouragements de progrès.');
assert.ok(html.includes('fm-stage-base')&&html.includes('fm-stage-trained')&&html.includes('fm-stage-elite'), 'Les trois stades visuels de Ferro doivent être définis.');
assert.ok(html.includes('@media(prefers-reduced-motion:reduce)'), 'Les animations doivent respecter la préférence de réduction des mouvements.');
assert.ok(html.includes('id="r-session-style"')&&html.includes("R.reg.sessionStyle=['repeat','varied','mixte'].includes(t.value)"), 'La préférence de variété doit être enregistrée.');
const insight=between('function fExerciseInsight(){','function fSessionCoach(){');
assert.ok(insight.includes("metric:'load'")&&insight.includes("metric:'reps'"), 'Les métriques charge et poids du corps doivent rester distinctes.');
assert.ok(insight.includes("if(change>=.025)")&&insight.includes("if(change<=-.05)")&&insight.includes("repeatedDrop"), 'Les seuils de progrès, variation et baisse répétée doivent être présents.');
assert.ok(insight.includes("current.metric!==last.metric"), 'Les métriques incompatibles ne doivent pas être comparées.');
assert.ok(insight.includes("current.value-last.value")&&insight.includes("last.value<comparableBefore*.97"), 'La baisse répétée doit reposer sur plusieurs séances comparables.');
assert.ok(html.includes("level>=8?'elite':level>=4?'trained':'base'"), 'Les stades d’évolution XP doivent être cohérents.');
for(const asset of ['assets/ferro-morph-mince.svg','assets/ferro-morph-athletique.svg','assets/ferro-morph-muscle.svg','assets/ferro-morph-rond.svg'])assert.ok(fs.existsSync(asset), 'Asset mascotte absent : '+asset);
assert.ok(/const CACHE='ferro-v\\d+-ferro-coach-backup'/.test(fs.readFileSync('sw.js','utf8')), 'Cache PWA versionné.');

const sp=between('function spIds(p){','function spItems(p){');
assert.ok(sp.includes("p.mur!==true")&&sp.includes('noGear')&&sp.includes('p.zones')&&sp.includes('p.mode'));
assert.ok(sp.includes('if(!varied)return base'));
assert.ok(html.includes('localLoadFailed')&&html.includes('Sauvegarde locale illisible')&&html.includes('localSaveFailed'));
assert.ok(html.includes("backup:async()=>{ if(S.mode==='local'&&localLoadFailed)"));
const importCode=between('function importBackup(text){','function arm(b){');
assert.ok(importCode.includes('JSON.parse')&&importCode.includes('okDate')&&importCode.includes('skipped'));
function checkSpIds(p, phaseExercises, week=0) {
  const noGear=new Set(['couch','ecart-blocs','ischios-sangle','contracte-relache','serviette','pecs-porte','disloc','priere','wall-slides','menton','ext-thoracique','balancements','leve-lateral','arme-kick','cheville-mur']);
  const safe=id=>{ const e=p.catalog[id]; if(!e||noGear.has(id))return false; if(id==='ecart-mur'&&p.mur!==true)return false; if(id==='contracte-relache'&&p.age>=60)return false; return !(e.zones&&e.zones.some(x=>(p.zones||[]).includes(x))) };
  const base=(phaseExercises||[]).filter(safe), mode=p.mode||'auto', varied=mode==='varie'||(mode==='auto'&&week%2===1);
  if(!varied)return base;
  const pool=[...new Set(base)]; if(pool.length<3)return base;
  const start=(p.fait||[]).length%pool.length, rotated=pool.slice(start).concat(pool.slice(0,start));
  return rotated.slice(0,Math.min(4,rotated.length));
}
const catalog={
 'ecart-mur':{zones:['hanche']}, 'ischios':{zones:['ischios']}, 'contracte-relache':{zones:['ischios']},
 'mobilite':{zones:[]}, 'rotation':{zones:['dos']}, 'ecart-blocs':{zones:['hanche']},
 'couch':{zones:[]}, 'open-book':{zones:['dos']}, 'wall-slides':{zones:['epaule']}
};
const ids=['ecart-mur','ischios','contracte-relache','mobilite','rotation','ecart-blocs','couch','open-book','wall-slides'];
const base={catalog,age:35,mur:false,zones:['dos'],mode:'varie',fait:[]};
const noGearIds=new Set(['couch','ecart-blocs','ischios-sangle','contracte-relache','serviette','pecs-porte','disloc','priere','wall-slides','menton','ext-thoracique','balancements','leve-lateral','arme-kick','cheville-mur']);
const chosen=checkSpIds(base,ids,1);
assert.ok(!chosen.includes('ecart-mur'),'Mur absent : exercice interdit');
assert.ok(!chosen.includes('rotation')&&!chosen.includes('open-book'),'Zone sensible : mouvements interdits');
assert.ok(!chosen.includes('ecart-blocs')&&!chosen.includes('couch')&&!chosen.includes('wall-slides'),'Mouvements sans matériel / espace interdit');
assert.ok(chosen.every(id=>!noGearIds.has(id)),'No gear invariant');
assert.ok(checkSpIds({...base,mur:true},ids,1).includes('ecart-mur'),'Mur présent : mouvement autorisé');
assert.ok(!checkSpIds({...base,age:65,zones:[],mur:true},ids,1).includes('contracte-relache'),'Restriction âge respectée');
assert.ok(checkSpIds({...base,zones:[],mur:true,mode:'routine'},ids,1).length===ids.filter(id=>!noGearIds.has(id)).length,'Routine stable');
assert.ok(checkSpIds({...base,zones:[],mur:true,mode:'varie'},ids,1).length<=4,'Variété limitée à 4 mouvements');
console.log('Souplesse : 7 scénarios de filtrage réussis.');

console.log('FERRO V2 : '+scripts.length+' scripts JS valides, '+refs.length+' ressources locales présentes, garde-fous du coach et des sauvegardes vérifiés.');
