import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html = fs.readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)]
  .map(match => match[1].trim())
  .filter(Boolean);
assert.ok(scripts.length, 'Aucun script intégré trouvé.');
for (const [index, source] of scripts.entries()) {
  new vm.Script(source, { filename: `index.html:inline-script-${index + 1}` });
}

const refs = [...html.matchAll(/(?:src|href)=[\"']([^\"']+)[\"']/gi)]
  .map(match => match[1])
  .filter(value => value && !value.includes('${') && !/^(?:https?:|data:|#|javascript:|\\/\\/)/i.test(value));
const missing = refs.filter(value => !fs.existsSync(value.split(/[?#]/)[0]));
assert.deepEqual(missing, [], `Ressources locales absentes : ${missing.join(', ')}`);

const getFunction = (name, endMarker) => {
  // Accepte les fonctions classiques et les fonctions fléchées déclarées avec const.
  const starts = [
    html.indexOf(`function ${name}(`),
    html.indexOf(`const ${name}=`),
    html.indexOf(`const ${name} =`)
  ].filter(position => position >= 0);
  const start = starts.length ? Math.min(...starts) : -1;
  assert.notEqual(start, -1, `Fonction ${name} absente`);
  const end = html.indexOf(endMarker, start + 10);
  assert.notEqual(end, -1, `Fin de fonction ${name} introuvable`);
  return html.slice(start, end);
};
const importCode = getFunction('importBackup', 'arm');
assert.match(importCode, /JSON\\.parse/);
assert.match(importCode, /okDate/);
assert.match(importCode, /skipped/);
assert.match(importCode, /R\\.seances\\[k\\]/);
assert.match(importCode, /Aucune nouvelle donnée à importer/);

const coach = getFunction('fSessionCoach', 'const fOn=');
assert.match(coach, /rpe/);
assert.match(coach, /done\\/all/);
assert.match(coach, /fSay\\('muscu'/);

const restCue = getFunction('fRestCue', 'const fOn=');
assert.match(restCue, /cur\\.exos/);
assert.match(restCue, /fCoachPick/);
assert.match(restCue, /Replace-toi tranquillement|Quand tu es prêt|C'est reparti/);
assert.match(html, /fRestCue\\(\\)\\|\\|'Repos terminé/);

const sportCoach = getFunction('fSport', 'function fCelebre');
assert.match(sportCoach, /F_SPORT/);
assert.match(sportCoach, /fCoachPick/);
for (const sport of ['course','velo','natation','crossfit']) assert.match(html, new RegExp(sport+':\\\\['));
const flexMain = getFunction('spMain', 'function renderSouplesse');
assert.match(flexMain, /flexLines/);
assert.match(flexMain, /fCoachPick/);
assert.match(flexMain, /amplitude confortable/);

const finishCoach = getFunction('fCelebre', 'function fGalerie');
assert.match(finishCoach, /fCoachPick/);
assert.match(finishCoach, /récupération adaptée/);
assert.doesNotMatch(finishCoach, /Bravo !|Beau volume de travail/);

const spIds = getFunction('spIds', 'spItems');
assert.match(spIds, /p\\.mur!==true/);
assert.match(spIds, /noGear/);
assert.match(spIds, /p\\.zones/);
assert.match(spIds, /p\\.mode/);
assert.match(spIds, /mode/);

const spItems = getFunction('spItems', 'const spMin=');
assert.match(spItems, /Math\\.min\\(4/);
assert.match(spItems, /Récupération/);
assert.match(spItems, /Retour au calme/);

assert.match(html, /assets\\/ferro-morph-rond\\.svg/);
assert.match(html, /ferro-morph-mince\\.svg/);
assert.match(html, /function saveLocal/);
assert.match(html, /localStorage\\.setItem\\('carnet-de-fonte'/);
assert.match(html, /navigator\\.serviceWorker\\.register/);
assert.match(html, /backup:/);

console.log(`FERRO V2 : ${scripts.length} script(s) JS valides, ${refs.length} références locales contrôlées ; sauvegardes, coach, souplesse, silhouettes et PWA vérifiés.`);
