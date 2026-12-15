import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html = fs.readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  .map(match => match[1].trim()).filter(Boolean);
assert.ok(scripts.length, 'Aucun script intégré trouvé.');
for (const [i, source] of scripts.entries()) new vm.Script(source, { filename: 'index.html:inline-script-' + (i + 1) });

const refs = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)].map(m => m[1])
  .filter(v => v && !v.includes('\${') && !/^(?:https?:|data:|#|javascript:|\/\/)/i.test(v));
const missing = refs.filter(v => !fs.existsSync(v.split(/[?#]/)[0]));
assert.deepEqual(missing, [], 'Ressources locales absentes : ' + missing.join(', '));

const getFunction = (name, endMarker) => {
  const starts = [html.indexOf('function ' + name + '('), html.indexOf('const ' + name + '='), html.indexOf('const ' + name + ' =')].filter(x => x >= 0);
  const start = starts.length ? Math.min(...starts) : -1;
  assert.notEqual(start, -1, 'Fonction ' + name + ' absente');
  const end = html.indexOf(endMarker, start + 10);
  assert.notEqual(end, -1, 'Fin de fonction ' + name + ' introuvable');
  return html.slice(start, end);
};
const importCode = getFunction('importBackup', 'arm');
assert.match(importCode, /JSON\.parse/);
assert.match(importCode, /okDate/);
assert.match(importCode, /skipped/);
assert.match(importCode, /R\.seances\[k\]/);
assert.match(importCode, /Aucune nouvelle donnée à importer/);

const programAdvice = getFunction('fProgramCoachAdvice', 'function progTarget');
assert.match(programAdvice, /record\.sessions\.length<3/);
assert.match(programAdvice, /scores\.every/);
assert.match(programAdvice, /lastChange<=-\.04&&priorChange<=-\.04/);
assert.match(programAdvice, /Résultats stables sur trois séances/);
assert.match(programAdvice, /pas des changements automatiques/);
assert.match(html, /fProgramCoachAdvice\(p\)/);
const generator = getFunction('coPlan', 'function coBesoins');
assert.match(generator, /sessionStyle!=='mixte'/);
assert.match(generator, /previousSeed/);
assert.match(generator, /const main=old\.exos\[0\]/);
assert.match(generator, /additions=fresh\.filter/);
assert.match(generator, /old\.nom!==day\.nom/);
assert.match(html, /Les mouvements principaux sont conservés/);
assert.match(html, /premier mouvement de chaque journée reste identique/);
assert.match(html, /coPlan\(Object\.assign\(\{\},c0,\{sessionStyle:R\.reg\.sessionStyle\|\|'mixte'\}\)\)/);
assert.match(html, /coPlan\(Object\.assign\(\{\},R\.reg\.coach,\{sessionStyle:R\.reg\.sessionStyle\|\|'mixte'\}\)\)/);
const coach = getFunction('fSessionCoach', 'const fOn=');
assert.match(coach, /rpe/);
assert.match(coach, /done\/all/);
assert.match(coach, /lastExerciseIndex/);
assert.match(coach, /nextExerciseIndex>lastExerciseIndex/);
assert.match(coach, /key='transition'/);
assert.match(coach, /nextExercise\.nom/);
assert.match(coach, /fSay\('muscu'/);
const restCue = getFunction('fRestCue', 'const fOn=');
assert.match(restCue, /cur\.exos/);
assert.match(restCue, /fCoachPick/);
assert.match(restCue, /cur\.id/);
assert.match(restCue, /next&&next\.nom/);
const coachPickerMatch = html.match(/function fCoachPick\(key,choices\)\{[\s\S]*?\n\}/);
assert.ok(coachPickerMatch, 'Fonction fCoachPick absente');
const coachPicker = coachPickerMatch[0];
assert.match(coachPicker, /history\.length-1/);
assert.match(coachPicker, /startsWith\(prefix\)/);
assert.match(coachPicker, /saveReg\(\)/);
assert.match(restCue, /Replace-toi tranquillement|Quand tu es prêt|C'est reparti/);
assert.match(html, /fRestCue\(\)\|\|'Repos terminé/);

const sportCoach = getFunction('fSport', 'function fCelebre');
assert.match(sportCoach, /F_SPORT/);
assert.match(sportCoach, /fCoachPick/);
for (const sport of ['course','velo','natation','crossfit']) assert.ok(html.includes(sport + ':['), 'Sport absent : ' + sport);
const flexMain = getFunction('spMain', 'function renderSouplesse');
assert.match(flexMain, /flexLines/);
assert.match(flexMain, /fCoachPick/);
assert.match(flexMain, /amplitude confortable/);

const finishCoach = getFunction('fCelebre', 'function fGalerie');
assert.match(finishCoach, /fCoachPick/);
assert.match(finishCoach, /récupération adaptée/);
assert.doesNotMatch(finishCoach, /Bravo !|Beau volume de travail/);

const spIds = getFunction('spIds', 'spItems');
assert.match(spIds, /p\.mur!==true/);
assert.match(spIds, /noGear/);
assert.match(spIds, /p\.zones/);
assert.match(spIds, /p\.mode/);
assert.match(spIds, /if\(!varied\)return base/);
assert.doesNotMatch(spIds, /return base\.length\?base:\[/);
assert.match(flexMain, /noMatch=!ids\.length/);
assert.match(flexMain, /Adapter mes réglages/);
assert.match(html, /data-act="sp-mode"/);
assert.match(html, /Routine évolutive/);
assert.match(html, /Séances variées/);
assert.match(html, /Laisse FERRO choisir/);
assert.match(html, /data-act="sp-mur"/);
assert.match(html, /J'ai un mur et de l'espace/);
assert.match(html, /Sans mur \/ espace limité/);
const spItems = getFunction('spItems', 'const spMin=');
assert.match(spItems, /Math\.min\(4/);
assert.match(spItems, /warmZones/);
assert.match(spItems, /!z\.includes\(warmZones\[id\]\)/);
assert.match(spItems, /Récupération/);
assert.match(spItems, /Retour au calme/);
const flexRender = getFunction('spMain', 'function renderSouplesse');
assert.match(flexRender, /warmCount/);
assert.match(flexRender, /Échauffement \(\$\{warmCount\} mouvements adaptés\)/);
assert.match(spItems, /Récupération/);
assert.match(spItems, /Retour au calme/);
const exerciseCatalog = html.slice(html.indexOf('const SP_EX={'), html.indexOf('/* t:'));
assert.match(exerciseCatalog, /'chat-vache':\['Chat-vache','Colonne','r','8 reps',0,[^\n]*'dos'/);
assert.match(exerciseCatalog, /'open-book':\['Ouverture thoracique','Haut du dos','r','6 par côté',1,[^\n]*'dos'/);
assert.match(spItems, /warm\.filter/);
assert.match(spItems, /'chat-vache':'dos'/);

assert.match(html, /assets\/ferro-morph-rond\.svg/);
assert.match(html, /ferro-morph-mince\.svg/);
assert.match(html, /function saveLocal/);
assert.match(html, /localStorage\.setItem\('ferro-v2-data'/);
assert.match(html, /navigator\.serviceWorker\.register/);
assert.match(html, /backup:/);
const trend = getFunction('fTrainingTrend', 'function fSessionCoach');
assert.match(trend, /realSessions\(\)/);
assert.match(trend, /actAll\(\)/);
assert.match(trend, /previous\.size<3\|\|recent\.size<2/);
assert.match(trend, /recent\.size>=previous\.size\*1\.35/);
assert.match(trend, /recent\.size<=previous\.size\*\.65/);
assert.match(coach, /historyInsight&&historyInsight\.type==='down'/);
assert.match(coach, /historyInsight&&historyInsight\.type==='up'/);

const insightSource = getFunction('fExerciseInsight', 'function fTrainingTrend');
const evaluateInsight = (previousValues, currentValue, metric='load', previousMetric=metric) => {
  const sessions = previousValues.map((value,i)=>({
    id:'old-'+i,
    date:'2026-12-'+String(10+i).padStart(2,'0'),
    sets:[{kg:previousMetric==='load'?value:0,reps:previousMetric==='load'?5:value}]
  }));
  const currentSets = [
    {done:true,kg:metric==='load'?currentValue:0,reps:metric==='load'?5:currentValue},
    {done:true,kg:metric==='load'?currentValue:0,reps:metric==='load'?5:currentValue}
  ];
  const context = {
    cur:{id:'current',date:'2026-12-15',exos:[{nom:'Bench',series:currentSets}]},
    index:()=>({ex:{Bench:{sessions}}}),
    key:value=>value,
    isDone:set=>set.done===true,
    e1rm:(kg,reps)=>kg*(1+reps/30)
  };
  return vm.runInNewContext('('+insightSource+')',context)();
};
assert.equal(evaluateInsight([100],105)?.type,'progress','Une amélioration comparable doit être reconnue.');
assert.equal(evaluateInsight([100],90)?.type,'variation','Une séance isolée en baisse ne doit pas être qualifiée de tendance.');
assert.equal(evaluateInsight([110,105],100)?.type,'trend','Deux baisses comparables successives doivent déclencher un repère de tendance.');
assert.equal(evaluateInsight([100],101)?.type,'stable','Une variation faible doit rester stable.');
assert.equal(evaluateInsight([10],100,'reps','load'),null,'Un changement de métrique ne doit pas être comparé à tort.');
assert.ok(insightSource.includes('repeatedDrop'));
assert.ok(insightSource.includes('current.metric!==last.metric'));
assert.ok(insightSource.includes('change<=-.05'));
assert.ok(insightSource.includes('current.value<last.value*.97'));

const coachContext = {R:{reg:{ferroCoachHistory:[]}},saveReg:()=>{coachContext.saved=(coachContext.saved||0)+1}};
const pickCoach = vm.runInNewContext('('+coachPicker+')',coachContext);
const firstLine = pickCoach('session-1|2|middle',['Phrase A','Phrase B','Phrase C']);
assert.equal(pickCoach('session-1|2|middle',['Phrase A','Phrase B','Phrase C']),firstLine,'Le coach doit conserver la phrase choisie pour un même état.');
assert.equal(coachContext.R.reg.ferroCoachHistory.length,1,'Un même état ne doit pas créer plusieurs entrées.');
for(let i=0;i<30;i++)pickCoach('session-'+i+'|'+i+'|early',['A','B','C']);
assert.equal(coachContext.R.reg.ferroCoachHistory.length,24,'L’historique du coach doit rester borné.');
assert.ok(coachContext.saved>=1,'Les choix du coach doivent être sauvegardés.');



const importHandler = html.match(/else if\(t\.id==='r-import'\)\{[\s\S]*?\n\s*\}/);
assert.ok(importHandler, 'Gestionnaire de sauvegarde absent');
assert.match(importHandler[0], /f\.size>20\*1024\*1024/);
assert.match(importHandler[0], /Fichier trop volumineux/);
assert.match(importHandler[0], /Tes données actuelles n'ont pas été modifiées/);
const localSave = getFunction('saveLocal', 'function loadLocal');
assert.match(localSave, /QuotaExceededError/);
assert.match(localSave, /Stockage plein/);
assert.match(localSave, /Aucune séance n'a été supprimée/);
assert.match(localSave, /localStorage\.setItem\('ferro-v2-data',JSON\.stringify\(R\)\)/);
assert.match(localSave, /exporte une sauvegarde FERRO/);
const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));
assert.equal(manifest.name, "Ferro – Suivi d'entraînement");
assert.equal(manifest.short_name, 'Ferro');
assert.equal(manifest.display, 'standalone');
assert.equal(manifest.start_url, './');
assert.equal(manifest.scope, './');
assert.ok(manifest.icons.some(x => x.sizes === '192x192' && x.purpose === 'any'));
assert.ok(manifest.icons.some(x => x.sizes === '512x512' && x.purpose === 'any'));
assert.ok(manifest.icons.some(x => x.sizes === '512x512' && x.purpose === 'maskable'));
assert.doesNotMatch(html, /carnet-de-fonte|ferro-v1/i, 'La V2 ne doit pas réutiliser les identifiants de stockage de la V1.');
assert.match(html, /<link rel="manifest" href="manifest\.webmanifest">/);
assert.match(html, /navigator\.serviceWorker\.register\('\.\/sw\.js'\)/);
for (const icon of manifest.icons) {
  assert.ok(fs.existsSync(icon.src), 'Icône PWA absente : ' + icon.src);
}
const serviceWorker = fs.readFileSync('sw.js', 'utf8');
assert.match(serviceWorker, /const CACHE='ferro-v2-cache-v[0-9]+'/);
assert.match(serviceWorker, /k\.filter\(x=>x\.startsWith\('ferro-v2-cache-'\)&&x!==CACHE\)/);
assert.match(serviceWorker, /caches\.open\(CACHE\)/);
assert.match(serviceWorker, /r\.method!=='GET'/);
assert.match(serviceWorker, /if\(!mine&&!font\)return/);
const precache = serviceWorker.match(/const APP=\[(.*?)\];/s);
assert.ok(precache, 'Liste de pré-cache absente.');
for (const asset of [...precache[1].matchAll(/["']([^"']+)["']/g)].map(x => x[1])) {
  const localPath = asset === './' ? 'index.html' : asset.replace(/^\.\//, '');
  assert.ok(fs.existsSync(localPath), 'Ressource hors-ligne absente : ' + asset);
}
assert.match(serviceWorker, /caches\.match\('\.\/index\.html'\)/);
console.log('FERRO V2 : ' + scripts.length + ' script(s) JS valides, ' + refs.length + ' références locales contrôlées ; sauvegardes, coach, souplesse, silhouettes et PWA vérifiés.');
