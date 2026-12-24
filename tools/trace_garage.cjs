/* Exercise the actual turntable, including pack/hash validation, view input,
 * transparent index sorting and shadow/paint draw order. Record a GLES stream
 * for replay_garage.py, not a synthetic car image. */
'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const id=process.argv[2]||'works',out=process.argv[3]||'/tmp/fir-garage',angle=Number(process.argv[4]||.83),width=Number(process.argv[5]||900),height=Number(process.argv[6]||380);
const path=process.env.RALLY_TEST_SOURCE||'dist/'+fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]+\.js)"/)[1],src=fs.readFileSync(path,'utf8');
const work=JSON.parse(src.match(/const works=(\{[^}]+\});/)[1]),others=JSON.parse(src.match(/const fleet=\{works,\.\.\.(\{.*?\})\};/)[1]),fleet={works:work,...others};
assert(fleet[id]);const commands=[],buf=[],constants={
 VERTEX_SHADER:0x8b31,FRAGMENT_SHADER:0x8b30,COMPILE_STATUS:0x8b81,LINK_STATUS:0x8b82,
 ARRAY_BUFFER:0x8892,ELEMENT_ARRAY_BUFFER:0x8893,STATIC_DRAW:0x88e4,DYNAMIC_DRAW:0x88e8,FLOAT:0x1406,SHORT:0x1402,UNSIGNED_BYTE:0x1401,UNSIGNED_INT:0x1405,
 TEXTURE0:0x84c0,TEXTURE_2D:0x0de1,TEXTURE_WRAP_S:0x2802,TEXTURE_WRAP_T:0x2803,CLAMP_TO_EDGE:0x812f,TEXTURE_MIN_FILTER:0x2801,TEXTURE_MAG_FILTER:0x2800,LINEAR:0x2601,LINEAR_MIPMAP_LINEAR:0x2703,
 DEPTH_COMPONENT24:0x81a6,DEPTH_COMPONENT:0x1902,TEXTURE_COMPARE_MODE:0x884c,COMPARE_REF_TO_TEXTURE:0x884e,TEXTURE_COMPARE_FUNC:0x884d,LEQUAL:0x0203,
 FRAMEBUFFER:0x8d40,DEPTH_ATTACHMENT:0x8d00,FRAMEBUFFER_COMPLETE:0x8cd5,NONE:0,DEPTH_TEST:0x0b71,BLEND:0x0be2,ONE:1,SRC_ALPHA:0x0302,ONE_MINUS_SRC_ALPHA:0x0303,
 COLOR_BUFFER_BIT:0x4000,DEPTH_BUFFER_BIT:0x0100,TRIANGLES:4,TRIANGLE_STRIP:5,RGBA:0x1908
};
let handle=0,offset=0,draw;
function store(data){const b=Buffer.from(data.buffer,data.byteOffset,data.byteLength),n=b.length;buf.push(Buffer.from(b));const ref={offset,n};offset+=n;return ref;}
const gl=new Proxy(constants,{get(t,k){if(k in t)return t[k];if(/^[A-Z0-9_]+$/.test(k))throw Error('Unknown constant '+k);return (...args)=>{
 if(k==='getShaderParameter'||k==='getProgramParameter')return true;
 if(k==='getShaderInfoLog'||k==='getProgramInfoLog')return '';
 if(k==='checkFramebufferStatus')return constants.FRAMEBUFFER_COMPLETE;
 if(k==='getUniformLocation')return {uniform:args[1],program:args[0].handle};
 if(k.startsWith('create')){const h={handle:++handle};commands.push([k,h.handle,...args]);return h;}
 const a=args.map(x=>ArrayBuffer.isView(x)?store(x):x);
 commands.push([k,...a]);
};}});
const hint={textContent:''},toggle={textContent:'',setAttribute(){}},canvas={clientWidth:width,clientHeight:height,width,height,style:{},getContext:()=>gl,setPointerCapture(){},addEventListener(){}};
const nodes={showroom:canvas,'car-status':hint,'spin-car':toggle},menu={open:true,addEventListener(){}},warnings=[];
const context=vm.createContext({V:key=>nodes[key],RallyStage:{fleet},matchMedia:()=>({matches:true}),devicePixelRatio:1,performance:{now:()=>0},garageAxis:0,console:{warn:e=>warnings.push(String(e))},
 requestAnimationFrame(fn){draw=fn;return 1},cancelAnimationFrame(){},crypto:crypto.webcrypto,Uint8Array,Uint32Array,Float32Array,TextDecoder,DataView,Response,Blob,DecompressionStream,
 ks:async name=>new Response(fs.readFileSync('dist/assets/'+name)),createImageBitmap:async blob=>{
  const hash=crypto.createHash('sha256').update(Buffer.from(await blob.arrayBuffer())).digest('hex');
  const name=Object.values(fleet).filter(x=>x.paint).find(x=>crypto.createHash('sha256').update(fs.readFileSync('dist/assets/'+x.paint)).digest('hex')===hash)?.paint;
  assert(name,'Unexpected livery atlas');return {asset:name,close(){}};
 }});
let a=src.indexOf('/* GARAGE_STUDIO */'),b=src.indexOf('/* END_GARAGE_STUDIO */');
assert(a>0&&b>a,'Garage studio boundary missing');vm.runInContext(src.slice(a,b)+';globalThis.preview=turntable;globalThis.meshCheck=garageMesh;globalThis.identity=garageIdentity;',context);
(async()=>{
 const choose=context.preview(menu);await choose(id);assert.equal(hint.textContent,'',warnings.join(' '));assert.equal(canvas.style.opacity,1);
 const expected=context.identity[id];assert.equal(expected.mesh,fleet[id].sha256);assert.equal(crypto.createHash('sha256').update(fs.readFileSync('dist/assets/'+fleet[id].file)).digest('hex'),expected.mesh);
 if(fleet[id].paint)assert.equal(crypto.createHash('sha256').update(fs.readFileSync('dist/assets/'+fleet[id].paint)).digest('hex'),expected.paint);
 if(angle!==.83){canvas.onpointerdown({pointerId:1,clientX:0});canvas.onpointermove({clientX:(angle-.83)/.014});canvas.onlostpointercapture();}
 assert(draw);draw(16);assert(commands.some(c=>c[0]==='bufferSubData'),'Glass not sorted');
 const d=commands.filter(c=>c[0]==='drawElements');assert.equal(d.length,3,'expected mesh shadow, opaque body and glass draws');assert.equal(d[0][2],d[1][2]);assert.equal(d[1][2]+d[2][2],fleet[id].triangles*3);assert.equal(d[2][4],d[1][2]*4);
 const beforeDraw=commands.length;draw(32);assert.equal(commands.length,beforeDraw,'paused still model should not redraw');
 const gzip=fs.readFileSync('dist/assets/'+fleet[id].file),z=require('node:zlib').gunzipSync(gzip),raw=z.buffer.slice(z.byteOffset,z.byteOffset+z.byteLength);
 assert.throws(()=>context.meshCheck({...fleet[id],vertices:fleet[id].vertices-1},raw));
 const bad=new Uint8Array(raw.slice(0));bad[0]=0;assert.throws(()=>context.meshCheck(fleet[id],bad.buffer));
 fs.writeFileSync(out+'.bin',Buffer.concat(buf));fs.writeFileSync(out+'.json',JSON.stringify({id,width,height,angle,commands,meshSha:expected.mesh,paintSha:expected.paint,opaque:d[1][2]/3,glass:d[2][2]/3}));
 console.log(id,commands.length,'real commands;',d[1][2]/3,'opaque,',d[2][2]/3,'glass triangles; exact mesh and atlas hashes verified');
})().catch(e=>{console.error(e);process.exitCode=1});
