import { test } from 'node:test';
import assert from 'node:assert/strict';
import Tracer from 'imagetracerjs';
import { unzipSync, strFromU8 } from '../public/fidget-runtime/zip.js';
import { buildModel } from '../public/fidget-runtime/geometry.mjs';
import { exportModel } from '../public/fidget-runtime/export.mjs';
globalThis.ImageTracer = Tracer;

const settings = { source:'image',strip:true,colorCount:2,shape:'border',size:81,border:4.8,relief:.8,hang:false,hangAngle:90,hole:4 };
function raster(pixel, width=120,height=70) {
  const data=new Uint8ClampedArray(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)data.set(pixel(x,y),4*(y*width+x));
  return {data,width,height};
}
const word = raster((x,y)=>x>6 && x<114 && (x%24<17) && y>18 && y<49 ? [40,80,210,255]:[0,0,0,0]);
const logo = raster((x,y)=>Math.hypot(x-60,y-35)<29 ? (Math.hypot(x-60,y-35)<21 && (Math.abs(x-60)<5||Math.abs(y-35)<5)?[255,255,255,255]:[20,40,180,255]):[255,255,255,255]);
function volume(mesh) {
  const p=mesh.positions,ix=mesh.indices;let v=0;
  for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
    v+=(p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])+p[a+1]*(p[b+2]*p[c]-p[b]*p[c+2])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c]))/6;}
  return v;
}
function solid(mesh, name) {
  assert(mesh.positions.every(Number.isFinite),`${name}: finite vertices`);
  assert(volume(mesh)>0,`${name}: positive volume`);
  const edges=new Map(),adj=new Map();
  const link=(a,b)=>{const k=a<b?`${a},${b}`:`${b},${a}`;edges.set(k,(edges.get(k)||0)+1);if(!adj.has(a))adj.set(a,[]);adj.get(a).push(b);};
  for(let i=0;i<mesh.indices.length;i+=3){const [a,b,c]=mesh.indices.slice(i,i+3);link(a,b);link(b,c);link(c,a);}
  assert([...edges.values()].every(n=>n===2),`${name}: every edge has two faces`);
  const seen=new Set(),queue=[mesh.indices[0]];while(queue.length){const n=queue.pop();if(seen.has(n))continue;seen.add(n);queue.push(...adj.get(n)||[]);}
  assert.equal(seen.size,adj.size,`${name}: one connected printable solid`);
}
function intersections(mesh,x,y) {
  const p=mesh.positions,ix=mesh.indices,z=[];
  for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;const det=(p[b+1]-p[c+1])*(p[a]-p[c])+(p[c]-p[b])*(p[a+1]-p[c+1]);if(Math.abs(det)<1e-8)continue;
    const u=((p[b+1]-p[c+1])*(x-p[c])+(p[c]-p[b])*(y-p[c+1]))/det,v=((p[c+1]-p[a+1])*(x-p[c])+(p[a]-p[c])*(y-p[c+1]))/det;
    if(u>=-1e-7&&v>=-1e-7&&u+v<=1+1e-7)z.push(u*p[a+2]+v*p[b+2]+(1-u-v)*p[c+2]);}
  return z;
}

test('disconnected letters form one cap and housing; size remains exact across slider range',async()=>{
  for(const size of [32,56,120]){const m=await buildModel(word,{...settings,size});assert(Math.abs(Math.max(m.width,m.depth)-size)<.015);solid(m.cap,`cap ${size}`);solid(m.housing,`housing ${size}`);}
});
test('border changes geometry while retaining the selected longest side',async()=>{
  const a=await buildModel(word,{...settings,border:0}),b=await buildModel(word,{...settings,border:5});
  assert(Math.abs(a.width-b.width)<.015);assert(Math.abs(volume(a.cap)-volume(b.cap))>10);
});
test('image retains enclosed white artwork and generates colored relief, not a blank silhouette',async()=>{
  const m=await buildModel(logo,settings),art=m.parts.filter(p=>p.id.startsWith('art-'));
  assert.equal(art.length,2);assert(art.some(p=>p.color==='#ffffff'));assert(art.every(p=>volume(p)>1));
  assert(volume(m.cap)>volume(m.parts.find(p=>p.id==='cap'))+1);solid(m.cap,'logo cap');solid(m.housing,'logo housing');
  assert.deepEqual([m.switchX,m.switchY],[0,0],'switch and keycap stem stay centered');
  const housingCenter=intersections(m.housing,0,0),insideCutout=intersections(m.housing,6.99,0),outsideCutout=intersections(m.housing,7.01,0),capZ=intersections(m.cap,.1,.2);
  assert(Math.abs(Math.max(...housingCenter)-2.2)<.01,'blind pocket has a flat closed floor');
  assert(Math.abs(Math.max(...insideCutout)-2.2)<.01,'14 mm opening ends at the closed pocket floor');
  assert(Math.max(...outsideCutout)>8.3,'switch support ring begins immediately outside the 14 mm opening');
  assert(Math.min(...capZ)>8.4,'stem and cap have clearance above the housing');
});
test('all six outlines yield valid bodies of the requested size',async()=>{
  for(const shape of ['border','disk','square','hexagon','heart','pill']){const m=await buildModel(logo,{...settings,shape});assert(Math.abs(Math.max(m.width,m.depth)-81)<.015,shape);solid(m.cap,shape+' cap');solid(m.housing,shape+' housing');}
});
test('hang tab changes housing only and maintains a connected solid',async()=>{
  const a=await buildModel(logo,settings),b=await buildModel(logo,{...settings,hang:true}),c=await buildModel(logo,{...settings,hang:true,hole:7});
  assert(b.depth>a.depth);assert(Math.abs(volume(a.cap)-volume(b.cap))<.01);assert.notEqual(volume(b.housing),volume(c.housing));solid(b.housing,'tab housing');solid(c.housing,'large tab housing');
});
test('STL ZIP contains unioned printable parts; 3MF stores artwork geometry, colors and two build items',async()=>{
  const m=await buildModel(logo,settings),stls=unzipSync(exportModel(m,{},'stl'));
  assert.equal(Object.keys(stls).filter(n=>n.endsWith('.stl')).length,2);
  for(const name of ['cap','housing']){const bytes=stls[name+'.stl'],d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);assert.equal(d.getUint32(80,true),m[name].indices.length/3);assert.equal(bytes.length,84+m[name].indices.length/3*50);}
  const files=unzipSync(exportModel(m,{'art-0':'#ff5500'},'3mf')),xml=strFromU8(files['3D/3dmodel.model']);
  assert(xml.includes('displaycolor="#ff5500FF"'));assert.equal((xml.match(/<item /g)||[]).length,2);assert.equal((xml.match(/<mesh>/g)||[]).length,m.parts.length);assert(xml.includes('<components>'));assert(files['_rels/.rels']);
});
test('empty artwork is rejected',async()=>assert.rejects(()=>buildModel(raster(()=>[0,0,0,0]),settings),/Artwork kosong/));
