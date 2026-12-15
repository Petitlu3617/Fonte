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
assert.ok(/const CACHE='ferro-v\d+-ferro-coach-backup'/.test(fs.readFileSync('sw.js','utf8')), 'Cache PWA versionné.');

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


function makeInsightCase(currentSets, previousSessions) {
  const state={cur:{id:'current',date:'2026-12-15',exos:[{nom:'Développé couché',series:currentSets}]},sessions:previousSessions};
  const fn=vm.runInNewContext('('+insight+')',{
    get cur(){return state.cur},
    index:()=>({ex:{'développé couché':{sessions:state.sessions}}}),
    key:s=>s.toLowerCase(),
    isDone:x=>x.done===true,
    e1rm:(kg,reps)=>kg*(1+reps/30)
  });
  return fn();
}
const loaded=(kg,reps)=>({done:true,kg,reps});
const bodyweight=reps=>({done:true,kg:0,reps});
const session=(id,date,sets)=>({id,date,ts:0,sets});
assert.equal(makeInsightCase([loaded(55,8),loaded(55,8)],[session('p1','2026-12-10',[loaded(50,8),loaded(50,8)])]).type,'progress','Une hausse comparable doit être reconnue.');
assert.equal(makeInsightCase([loaded(50,8),loaded(50,8)],[session('p1','2026-12-10',[loaded(50,8),loaded(50,8)])]).type,'stable','Une performance quasi identique doit être stable.');
assert.equal(makeInsightCase([loaded(44,8),loaded(44,8)],[session('p1','2026-12-10',[loaded(50,8),loaded(50,8)])]).type,'variation','Une baisse isolée doit être contextualisée.');
assert.equal(makeInsightCase([bodyweight(8),bodyweight(8)],[session('p1','2026-12-10',[bodyweight(10),bodyweight(10)])]).type,'variation','Les répétitions au poids du corps doivent être comparées entre elles.');
assert.equal(makeInsightCase([bodyweight(8),bodyweight(8)],[session('p1','2026-12-10',[loaded(20,8),loaded(20,8)])]),null,'Un changement de métrique doit bloquer la comparaison.');
assert.equal(makeInsightCase([loaded(50,8),loaded(50,8)],[session('p0','2026-12-08',[loaded(55,8),loaded(55,8)]),session('p1','2026-12-10',[loaded(52,8),loaded(52,8)])]).type,'trend','Une baisse répétée doit être distinguée d’un accident isolé.');
assert.equal(makeInsightCase([loaded(50,8),loaded(50,8)],[]),null,'Sans historique, aucun diagnostic ne doit être produit.');
assert.equal(makeInsightCase([loaded(50,8)],[session('p1','2026-12-10',[loaded(50,8)])]),null,'Une seule série validée ne suffit pas.');
console.log('Comparaisons de performances : 8 scénarios comportementaux réussis.');

const restCue=between('function fRestCue(){','const fOn=');
function makeCoachCase({exos,enabled=true,open=true,insightValue=null}) {
  const state={cur:{id:'coach-test',ouverte:open,exos},insight:insightValue};
  const fn=vm.runInNewContext('('+coach+')',{
    get cur(){return state.cur},
    fOn:()=>enabled,
    isDone:x=>x.done===true,
    fExerciseInsight:()=>state.insight,
    fCoachPick:(key,choices)=>choices[0],
    fSay:(pose,line)=>line,
    esc:x=>x
  });
  return fn();
}
const pending={done:false}, completed={done:true};
const startLine=makeCoachCase({exos:[{nom:'Squat',series:[pending,pending]}]});
assert.ok(startLine.includes('bien s\'installer'),'Le coach doit accueillir le début de séance.');
assert.equal(makeCoachCase({exos:[{nom:'Squat',series:[pending]}],enabled:false}),'','Le coach doit respecter la désactivation.');
assert.equal(makeCoachCase({exos:[{nom:'Squat',series:[pending]}],open:false}),'','Le coach ne doit pas intervenir sur une séance fermée.');
const hardLine=makeCoachCase({exos:[{nom:'Squat',series:[{done:true,rpe:9},{done:false}]}]});
assert.ok(hardLine.includes('demandé beaucoup'),'Un RPE élevé doit déclencher un conseil de récupération.');
const fatigueLine=makeCoachCase({exos:[{nom:'Squat',series:[{done:true,rpe:9},{done:true,rpe:9},{done:true,rpe:9},{done:false}]}],insightValue:{type:'progress',name:'Squat'}});
assert.ok(fatigueLine.includes('effort est élevé'),'La fatigue répétée doit primer sur un message de progression.');
const progressLine=makeCoachCase({exos:[{nom:'Squat',series:[completed,pending]}],insightValue:{type:'progress',name:'Squat'}});
assert.ok(progressLine.includes('Tu progresses sur Squat'),'Le coach doit valoriser une progression mesurée.');
const transitionLine=makeCoachCase({exos:[{nom:'Squat',series:[completed]},{nom:'Développé militaire',series:[pending]}]});
assert.ok(transitionLine.includes('On passe à Développé militaire'),'Le coach doit annoncer le prochain exercice.');
const finishLine=makeCoachCase({exos:[{nom:'Squat',series:[completed,completed]}]});
assert.ok(finishLine.includes('C\'est terminé pour aujourd\'hui'),'Le coach doit annoncer la fin de séance.');
const quietLine=makeCoachCase({exos:[{nom:'Squat',series:[completed,completed,pending,pending]}]});
assert.equal(quietLine,'','Le coach doit savoir garder le silence entre deux interventions.');
function makeRestCueCase(exos) {
  const state={cur:{id:'rest-test',ouverte:true,exos}};
  const fn=vm.runInNewContext('('+restCue+')',{
    get cur(){return state.cur},
    fOn:()=>true,
    isDone:x=>x.done===true,
    fCoachPick:(key,choices)=>choices[0],
    esc:x=>x
  });
  return fn();
}
assert.ok(makeRestCueCase([{nom:'Squat',series:[completed]},{nom:'Développé militaire',series:[pending]}]).includes('Développé militaire'),'Le message de fin de repos doit nommer le prochain exercice.');
assert.ok(makeRestCueCase([{nom:'Squat',series:[completed]}]).includes('Toutes les séries sont faites'),'Le repos ne doit pas relancer une série après la fin.');
console.log('Coach kangourou : 10 scénarios comportementaux réussis.');

const planUi=between('function renderNuls(){','/* ---------- Guide ---------- */');
assert.ok(planUi.includes("R.reg.sessionStyle==='repeat'"),'Le rendu du programme doit tenir compte du choix répétitif.');
assert.ok(planUi.includes("R.reg.sessionStyle==='varied'"),'Les conseils doivent distinguer les séances variées.');
assert.ok(planUi.includes("R.reg.sessionStyle==='repeat'?'':'<button"),'Le bouton de nouvelle proposition doit être masqué en mode répétitif.');
assert.ok(planUi.includes('Tu as choisi de garder les mêmes séances'),'Le mode répétitif doit expliquer la progression sans renouvellement automatique.');
assert.ok(planUi.includes('Tu préfères varier les séances'),'Le mode varié doit expliquer comment renouveler les exercices.');
console.log('Préférences de séances : 5 contrôles de cohérence réussis.');



const generator=between('const CO_POOLS={','function coBesoins(');
const gen=vm.runInNewContext(`(()=>{${generator};return {coPlan,coOk,CO_BAR,CO_POOLS}})()`,{na:s=>s.toLowerCase()});
assert.equal(gen.coOk(['Tractions','sp'],{mats:'b',niv:'int'}),true,'Une barre de traction seule doit autoriser les tractions.');
assert.equal(gen.coOk(['Tirage vertical','s'],{mats:'b',niv:'int'}),false,'Une barre de traction ne doit pas autoriser les machines de salle.');
assert.equal(gen.coOk(['Développé kettlebell','k'],{mats:'sk',niv:'int'}),true,'Le matériel combiné salle + kettlebell doit autoriser les exercices kettlebell.');
assert.equal(gen.coOk(['Développé militaire','s'],{mats:'sk',niv:'int'}),true,'Le matériel combiné salle + kettlebell doit autoriser les exercices de salle.');
let generatedProfiles=0;
for(const niv of ['deb','int','conf'])for(const jours of ['2','3','4','5','6'])for(const but of ['gain','perte'])for(const mats of ['s','h','e','k','b','p','sh','ek']){
  const cfg={seed:12345,niv,jours,but,mats};
  const plan=gen.coPlan(cfg);
  assert.equal(plan.length,+jours,'Le nombre de séances doit respecter la fréquence choisie.');
  assert.ok(plan.every(p=>p.exos.length>0),'Chaque séance générée doit contenir au moins un exercice.');
  assert.ok(plan.every(p=>p.exos.length<=(niv==='deb'?5:niv==='int'?6:7)),'Le volume doit respecter le niveau.');
  for(const p of plan){
    const names=p.exos.map(e=>e.nom);
    assert.equal(new Set(names).size,names.length,'Un exercice ne doit pas être dupliqué dans une même séance.');
    for(const e of p.exos){const source=(gen.CO_POOLS[e.slot]||[]).find(x=>x[0]===e.nom);assert.ok(source,'Exercice absent du catalogue : '+e.nom+' / '+e.slot);assert.ok(gen.coOk(source,cfg),'Exercice incompatible avec le matériel : '+e.nom+' / '+mats);}
  }
  assert.deepEqual(gen.coPlan(cfg),plan,'Une même graine doit produire un programme reproductible.');
  generatedProfiles++;
}
console.log('Générateur : '+generatedProfiles+' profils vérifiés, dont les contraintes de matériel et de fréquence.');

console.log('FERRO V2 : '+scripts.length+' scripts JS valides, '+refs.length+' ressources locales présentes, garde-fous du coach et des sauvegardes vérifiés.');
