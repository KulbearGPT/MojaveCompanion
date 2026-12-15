import { createHash } from 'node:crypto';
import { readFileSync,writeFileSync } from 'node:fs';
const assets=['index.html','icon.svg','icon-192.png','icon-512.png','mojave.webp','manifest.webmanifest','cover.png','lucide-license.txt'];
const hash=createHash('sha256');
for(const asset of assets)hash.update(readFileSync('dist/'+asset));
const worker=readFileSync('scripts/worker.js','utf8');
hash.update(worker);
writeFileSync('dist/sw.js',worker.replace('__ASSETS__',JSON.stringify(assets)).replace('__HASH__',hash.digest('hex').slice(0,16)));
writeFileSync('dist/.nojekyll','');
