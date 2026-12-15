import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const html=readFileSync('dist/index.html','utf8').split('<script')[0];
const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'Duplicate ID');
for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]),'Broken anchor '+m[1]);
for(const [key,n] of Object.entries({task:172,slot:23,book:81,ach:75,zcrew:8,zglobe:7})){
  assert.equal(ids.filter(id=>new RegExp('^'+key+'[0-9]+$').test(id)).length,n,key);
}
assert.equal((html.match(/<section /g)||[]).length,36);
assert(!html.includes('undefined'));
assert(!/C:\\Users|file:\/\/|localhost|127\.0\.0\.1/i.test(html));
assert(!/(src|href)="\//.test(html),'Site must support a subpath');
for(const file of ['sw.js','cover.png','manifest.webmanifest','mojave.webp','icon.svg','icon-192.png','icon-512.png'])assert(existsSync('dist/'+file));
console.log('Verified chapters, progress IDs, internal links and offline assets.');
