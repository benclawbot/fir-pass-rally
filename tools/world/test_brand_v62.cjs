'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('dist/index.html','utf8'),runtime=fs.readFileSync('dist/rally.js','utf8'),manifest=JSON.parse(fs.readFileSync('dist/manifest.webmanifest','utf8')),sw=fs.readFileSync('dist/sw.js','utf8');
const boot=html.match(/<div id="boot">.*?<\/section><\/div>/s)[0];assert(boot.includes('<h1>Rally World</h1>')&&!/Fir Pass/i.test(boot));assert(html.includes('<title>Rally World'));
assert.equal(manifest.short_name,'Rally World');assert(!sw.includes('Fir Pass Rally'));
assert(runtime.includes('async function Gl(){let selectedStage=RallyStage.active();Ui("#boot h1").textContent="Rally World"'));
assert(runtime.includes('name:"Fir Pass"'));console.log('PASS Rally World title on first paint, load, and install; actual individual Fir Pass stage preserved.');
