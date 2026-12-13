import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  .map(match => match[1].trim())
  .filter(Boolean);

if (!scripts.length) throw new Error('Aucun script intégré trouvé dans index.html.');

for (const [index, source] of scripts.entries()) {
  new vm.Script(source, { filename: `index.html:inline-script-${index + 1}` });
}

const refs = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)]
  .map(match => match[1])
  .filter(value => value && !value.includes('${') && !/^(?:https?:|data:|#|javascript:|\/\/)/i.test(value));
const missing = refs.filter(value => !fs.existsSync(value.split(/[?#]/)[0]));
if (missing.length) throw new Error(`Ressources locales absentes : ${missing.join(', ')}`);

console.log(`FERRO V2 : ${scripts.length} script(s) JavaScript analysé(s), ${refs.length} référence(s) locale(s) vérifiée(s).`);
