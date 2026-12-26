'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const src=fs.readFileSync(process.argv[2]||'dist/rally.js','utf8'),a=src.indexOf('function packObjectsPC('),b=src.indexOf('function* objectSteps(',a);
const env={Float32Array,Uint16Array,Uint32Array};vm.runInNewContext(src.slice(a,b)+';this.api={packObjectsPC,uploadObjectsPC,makeMesh};',env);
const api=env.api,hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function fakeGL(){
 const buf=new Set,vaos=new Set,meta=new Map;let vao=null,arr=null,alloc=0,max=0,sub=0;const gl={ARRAY_BUFFER:34962,ELEMENT_ARRAY_BUFFER:34963,STATIC_DRAW:35044,FLOAT:5126,createBuffer(){const a={};buf.add(a);return a},createVertexArray(){const a={elem:null,attrs:new Map()};vaos.add(a);return a},bindVertexArray(b){vao=b;assert(vaos.has(vao))},bindBuffer(t,b){assert(buf.has(b));if(t===34962)arr=b;else vao.elem=b},bufferData(t,dat){let b=t===34962?arr:vao.elem;assert(buf.has(b));b.bytes=typeof dat==='number'?Buffer.alloc(dat):Buffer.from(Buffer.from(dat.buffer,dat.byteOffset,dat.byteLength));alloc++},bufferSubData(t,o,x){let b=t===34962?arr:vao.elem;assert(buf.has(b));assert(o+x.byteLength<=b.bytes.length);Buffer.from(x.buffer,x.byteOffset,x.byteLength).copy(b.bytes,o);max=Math.max(max,x.byteLength);sub++},enableVertexAttribArray(i){},vertexAttribPointer(i,l,t,n,stride,o){assert(arr);vao.attrs.set(i,[l,t,n,stride,o,arr])},deleteBuffer(b){assert(buf.delete(b))},deleteVertexArray(v){assert(vaos.delete(v))}};
 const scramble=()=>{vao={elem:{},attrs:new Map()};arr={};};return {gl,scramble,buf,vaos,report:()=>({alloc,sub,max})};
}
const results=[];for(const n of [0,1,1500,16384,16385,18000]){const verts=n*4;const data=Array.from({length:verts*13},(_,i)=>(i%10017-5008)*0.01321398271);
 const old=fakeGL(),g=fakeGL();const expected=api.makeMesh(old.gl,data),pack=api.packObjectsPC(data);const gen=api.uploadObjectsPC(g.gl,pack,true);let it,steps=0;
 do{it=gen.next();if(!it.done){steps++;g.scramble()}}while(!it.done);const actual=it.value;
 if(!n){assert.equal(actual,null);assert.equal(expected,null);continue}
 for(const k of ['vertices','count','indexType','bytes','quads'])assert.equal(actual[k],expected[k]);
 assert.deepEqual([...actual.bounds],[...expected.bounds]);assert.deepEqual([...expected.vao.attrs.keys()],[...actual.vao.attrs.keys()]);
 for(const [idx,attr] of actual.vao.attrs){assert.equal(attr[5],actual.vbo);assert.deepEqual(attr.slice(0,5),expected.vao.attrs.get(idx).slice(0,5));}
 assert.equal(actual.vao.elem,actual.ibo);assert.equal(hash(actual.vbo.bytes),hash(expected.vbo.bytes));assert.equal(hash(actual.ibo.bytes),hash(expected.ibo.bytes));assert(g.report().max<=524288);
 // Abort at every possible yield: release partial VAO/VBO/IBO, do not delete committed handles.
 for(let stop=1;stop<=steps;stop++){const z=fakeGL(),partial=api.uploadObjectsPC(z.gl,pack,true);for(let st=0;st<stop;st++){assert.equal(partial.next().done,false);z.scramble()}partial.return();assert.equal(z.buf.size,0);assert.equal(z.vaos.size,0)}
 results.push({quads:n,vertices:verts,indexType:actual.indexType,bytes:actual.bytes,yields:steps,...g.report(),sha256:[hash(actual.vbo.bytes),hash(actual.ibo.bytes)]});}
console.log(JSON.stringify({checks:'Sync makeMesh vs incremental worker GPU upload under intervening VAO rebind; identical buffer bytes, VAO formats, bounds, both index widths, 0 bytes retained on forced cancellation at every yield.',results},null,2));
