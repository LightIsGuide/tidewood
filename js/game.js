import * as T from './three.module.min.js';
import {ITEMS,BUILDINGS as BD,RECIPES,PACK,POWER,DMG,SPEED,BLESS,FISH,LOTS,TOWERS,SMALL,ORE,NEED,RAW,ARMOR,LEVELS,endless,MAPS} from './data.js';
import {mat,ghostOk,NODES,nodeInfo,ITEM_GEO,TOOLS,PROPS,BUILD_GEO,makePerson,animPerson,makeCrab,makeSheep,makeHorse,PETS,C} from './art.js';
import {Terrain,WATER,hexPos,hexDist,rng,noise} from './terrain.js';
import {DISTRICTS,DK,CW,ZU,center,slotPos,near4,roadAt,inRoad,gates,route,along} from './city.js';
import * as snd from './sound.js';
const $=id=>document.getElementById(id),rnd=Math.random,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.floor(rnd()*a.length)];

// ---------- state ----------
const fresh=()=>({v:1,t:0,at:Date.now(),lvl:0,stats:{},tools:{axe:0,pick:0,sword:0,pack:0,boots:0,rod:0,armor:0},pack:{},store:{},coins:0,gems:0,bless:{},land:{home:{},frost:{},ember:{},fen:{},reef:{}},
  b:[{id:1,t:'hearth',lot:0,x:0,z:-2.5,r:0,done:1,hp:160,lv:1}],nid:2,map:'home',px:0,pz:3.5,raid:{n:0,t:-1},base:{},cv:2,lay:3,q:null,qt:30,tax:0,camps:{},album:{},pets:{own:{},on:null,ride:true},mer:{t:60,left:0,deals:null},maps:0,bait:0});
let S=fresh(),ready=false,playing=false,paused=false;
const stat=(k,n=1)=>{S.stats[k]=(S.stats[k]||0)+n;hudDirty=true};
const level=()=>S.lvl<LEVELS.length?LEVELS[S.lvl]:endless(S.lvl+1);
const built=t=>S.b.filter(b=>b.t===t&&b.done);const hasStore=()=>S.b.some(b=>b.t==='store'&&b.done);
const packN=()=>Object.values(S.pack).reduce((a,b)=>a+b,0),packCap=()=>PACK[S.tools.pack];
const have=i=>i==='coin'?S.coins:i==='gem'?S.gems:(S.pack[i]||0)+(hasStore()?S.store[i]||0:0);
function take(i,n=1){hudDirty=true;if(i==='coin'){S.coins-=n;return}if(i==='gem'){S.gems-=n;return}const a=Math.min(n,S.pack[i]||0);S.pack[i]=(S.pack[i]||0)-a;if(n>a)S.store[i]-=n-a;if(!S.pack[i])delete S.pack[i]}
const canPay=c=>Object.entries(c).every(([i,n])=>have(i)>=n),pay=c=>Object.entries(c).forEach(([i,n])=>take(i,n));
function give(i,n,from){hudDirty=true;if(i==='coin'){S.coins+=n}else if(i==='gem')S.gems+=n;else{const room=packCap()-(S.pack[i]||0),a=Math.min(room,n);if(a>0)S.pack[i]=(S.pack[i]||0)+a;
    if(a<n&&hasStore()){S.store[i]=(S.store[i]||0)+n-a}else if(a<n){n=a;full(i)}}
  if(from&&n>0)for(let k=0;k<Math.min(n,6);k++)fly(i,from,null,k*.05);return n}
let fullT=0;function full(i){if(fullT<=0){fullT=3;say(P,'No room for more '+ITEMS[i].name.toLowerCase());snd.play('no')}}
const room=i=>(S.pack[i]||0)<packCap()||hasStore();
const buildingCharm=()=>{let c=0;for(const b of S.b)if(b.done&&!b.ruin)c+=charmOf(b,S.b);return c};
function charmOf(b,all){const d=BD[b.t];let c=(d.charm||0)+((b.lv||1)-1)*2;for(const o of all)if(o!==b&&o.done&&!o.ruin&&d.near?.[o.t]&&dist(o,b)<10)c+=d.near[o.t];return c}
const popOf=b=>b.t==='house'?1+(b.lv||1):0,pop=()=>built('house').reduce((a,b)=>a+(b.ruin?0:popOf(b)),0);
const maxHp=()=>20+S.lvl*2+(S.bless.heart||0)*10+ARMOR[S.tools.armor||0];

// ---------- three setup ----------
const canvas=$('c'),R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
const touch=matchMedia('(pointer:coarse)').matches;let DPR=Math.min(devicePixelRatio||1,touch?1.75:2);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const icons={};
function makeIcons(){const sc=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,60);sc.add(new T.HemisphereLight('#ffffff','#d9c7b0',2.4));const l=new T.DirectionalLight('#fff3dd',2.2);l.position.set(3,6,5);sc.add(l);
  R.setPixelRatio(1);R.setSize(112,112,false);R.setClearColor(0,0);
  const snap=(k,g,ry=.5,el=.45)=>{const m=new T.Mesh(g,mat);g.computeBoundingSphere();const s=g.boundingSphere;m.position.copy(s.center).negate();const h=new T.Group();h.add(m);h.rotation.y=ry;sc.add(h);const d=s.radius/Math.sin(.235)*.93;cam.position.set(0,Math.sin(el)*d,Math.cos(el)*d);cam.lookAt(0,0,0);R.render(sc,cam);icons[k]=canvas.toDataURL();sc.remove(h)};
  for(const k in ITEM_GEO)snap(k,ITEM_GEO[k]().geo(),.4,.35);for(const k in BUILD_GEO)snap(k,BUILD_GEO[k]().geo(),.6,.5);
  for(const k in RECIPES){const r=RECIPES[k];snap(k,TOOLS[r.tool](r.tier).geo(),.5,.2)}snap('hammer',TOOLS.hammer().geo(),.2,.2);snap('boat',PROPS.boat().geo(),.9,.3);for(const k in PETS)snap(k,PETS[k]().geo(),.7,.25);snap('map',PROPS.map().geo(),.3,.9);snap('bait',PROPS.bait().geo(),.3,.5);snap('chest',PROPS.chest().geo(),.5,.4);
  const k=makeCrab('snap');sc.add(k.root);cam.position.set(0,3,6);cam.lookAt(0,.6,0);R.render(sc,cam);icons.crab=canvas.toDataURL();sc.remove(k.root)}
makeIcons();const img=k=>`<img src="${icons[k]}" alt="${ITEMS[k]?.name||''}">`;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.5,420);scene.fog=new T.Fog('#fde6cf',60,210);
const hemi=new T.HemisphereLight('#dff1ff','#e8cda6',1.75),sun=new T.DirectionalLight('#fff0d2',2.5);scene.add(hemi,sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:90});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;sun.shadow.intensity=.75;
const fire=new T.PointLight('#ff9d4a',0,16,1.6);scene.add(fire);
const sky=new T.Mesh(new T.SphereGeometry(380,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()}},vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.45,h)),1.);\n#include <colorspace_fragment>\n}'}));scene.add(sky);
const ter=new Terrain(scene);
function resize(){const w=innerWidth,h=innerHeight;R.setPixelRatio(DPR);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?52:42;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
const geoC={};const geoOf=(k,f)=>geoC[k]||(geoC[k]=f().geo());const M=(k,f,sh=true)=>{const m=new T.Mesh(geoOf(k,f),mat);m.castShadow=sh;m.receiveShadow=true;return m};
let world=new T.Group();scene.add(world);
const clouds=[...Array(9)].map((_,i)=>{const m=new T.Mesh(geoOf('cloud',PROPS.cloud),new T.MeshLambertMaterial({color:'#ffffff',emissive:'#8899aa',emissiveIntensity:.35,transparent:true,opacity:.9}));m.position.set((i*47)%200-100,15+i%3*4,-55-(i*31)%90);m.scale.setScalar(1.3+i%3*.6);scene.add(m);return m});
const guide=M('guide',PROPS.guide,false);guide.material=new T.MeshBasicMaterial({color:'#e2604c'});guide.renderOrder=2;scene.add(guide);
const ringG=new T.RingGeometry(.82,1,28).rotateX(-Math.PI/2),discG=new T.CircleGeometry(1,28).rotateX(-Math.PI/2);
const padMat=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75,depthWrite:false}),padHot=new T.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:.95,depthWrite:false});
const redMat=new T.MeshBasicMaterial({color:'#e2402c',transparent:true,opacity:.45,depthWrite:false});

// ---------- particles, flying items, floating text ----------
const PMAX=160,puffs=new T.InstancedMesh(geoOf('puff',PROPS.puff),new T.MeshLambertMaterial({flatShading:true}),PMAX),parts=[];puffs.frustumCulled=false;puffs.count=0;puffs.setColorAt(0,new T.Color(1,1,1));scene.add(puffs);
function burst(x,y,z,color,n=6,pow=3,s=1){for(let i=0;i<n&&parts.length<PMAX;i++){const a=rnd()*6.28,v=pow*(.4+rnd()*.6);parts.push({x,y,z,vx:Math.cos(a)*v,vy:2+rnd()*pow,vz:Math.sin(a)*v,l:.5+rnd()*.4,s:s*(.6+rnd()*.8),c:new T.Color(Array.isArray(color)?pick(color):color)})}}
const flyers=[];function fly(item,from,to,delay=0){if(flyers.length>45)return;const m=new T.Mesh(geoOf('i_'+item,ITEM_GEO[item]),mat);m.visible=false;scene.add(m);flyers.push({m,a:{x:from.x,y:(from.y??ter.at(from.x,from.z))+1,z:from.z},to,t:-delay})}
const floats=[];function say(p,txt,color){floats.push({x:p.x,y:(p.y??ter.at(p.x,p.z))+2.4,z:p.z,t:0,txt,color});if(floats.length>14)floats.shift()}
const labels=new Map(),v3=new T.Vector3();
function label(key,x,y,z,html,cls='tag'){v3.set(x,y,z).project(cam);if(v3.z>1||Math.abs(v3.x)>1.15||Math.abs(v3.y)>1.15)return;let l=labels.get(key);if(!l){l={e:document.createElement('div')};l.e.className=cls;$('labels').append(l.e);labels.set(key,l)}
  if(l.h!==html){l.h=html;l.e.innerHTML=html}l.f=frame;l.e.style.transform=`translate(${((v3.x+1)/2*innerWidth).toFixed(1)}px,${((1-v3.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-100%)`;return l.e}
const costHtml=(c,paid)=>Object.entries(c).filter(([i,n])=>n-(paid?.[i]||0)>0).map(([i,n])=>{const r=n-(paid?.[i]||0);return `<span class="${have(i)<r?'no':''}">${img(i)}${r}</span>`}).join('');
let toastT=0;function toast(a,b='',t=2.6){$('toast').firstElementChild.textContent=a;$('toast').lastElementChild.textContent=b;$('toast').classList.add('on');toastT=t}

// ---------- world: plots, nodes ----------
let plots=[],nodes=[],pools={},signs=[],camps=[],enemies=[],villagers=[],shots=[],sheep=[],spots=[],treasure=null,landing=null,decor=[],hazards=[];
const plotAt=p=>{let b=null,d=1e9;for(const q of plots){const k=dist(p,q);if(k<d){d=k;b=q}}return b};
function loadMap(id){
  S.map=id;const D=MAPS[id];world.removeFromParent();world.traverse(o=>{if(o.isInstancedMesh)o.dispose()});world=new T.Group();scene.add(world);
  plots=[];nodes=[];pools={};signs=[];camps=[];enemies=[];villagers=[];shots=[];sheep=[];spots=[];treasure=null;landing=null;decor=[];hazards=[];near=null;mer=null;horse=pet=null;
  const home=id==='home';let i=0;if(home)for(const d of DISTRICTS){const [q,r]=d.k.split(',').map(Number),L=S.land.home[d.k]||(S.land.home[d.k]={});if(d.open)L.o=1;plots.push({q,r,k:d.k,d,city:true,ring:Math.abs(q)+Math.abs(r),i,x:q*CW,z:r*CW,biome:d.biome,kind:'city',s:L.o?1:0,L,price:d.price||{},avail:false});i++}
  const skip=new Set((D.skip||[]).map(String));if(!home)for(let q=-D.rad;q<=D.rad;q++)for(let r=-D.rad;r<=D.rad;r++){const ring=hexDist(q,r);if(ring>D.rad||skip.has([q,r]+''))continue;
    const [x,z]=hexPos(q,r),k=q+','+r,rr=rng(i*7+q*131+r*17+id.length*991),L=S.land[id][k]||(S.land[id][k]={});const open=Array.isArray(D.open)?D.open.some(o=>o+''===k):ring<=D.open;if(open)L.o=1;
    let biome,kind;const ang=Math.atan2(z,x);
    if(id==='frost'){biome=rr()<.6?'snow':'ice';kind=ring===0?'forest':pickR(rr,['ore','forest','ore','rocks'])}
    else if(id==='fen'){biome=rr()<.6?'moss':'bog';kind=ring===0?'forest':pickR(rr,['shrooms','ambers','shrooms','forest','ambers'])}
    else if(id==='reef'){biome=rr()<.6?'coral':'shell';kind=ring===0?'forest':pickR(rr,['pearls','rocks','pearls','forest'])}
    else{biome=rr()<.6?'ash':'sand';kind=ring===0?'forest':pickR(rr,['gems','rocks','gems','ore','forest'])}
    plots.push({q,r,k,ring,i,x,z,biome,kind,s:L.o?1:0,L,price:D.price(ring,i),avail:false});i++}
  refreshAvail();ter.paint=id==='home'?S.b.filter(b=>b.x!=null).map(b=>({x:b.x,z:b.z,r:BD[b.t].r+1})):[];ter.load(plots,D.water);
  sky.material.uniforms.a.value.set(D.sky[0]);
  for(const p of plots)seedPlot(p);
  const byType={};nodes.forEach(n=>(byType[n.type]??=[]).push(n));
  for(const t in byType){const a=byType[t],m=new T.InstancedMesh(geoOf('n_'+t,NODES[t]),mat,a.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;a.forEach((n,i)=>{n.idx=i;n.dirty=true});pools[t]=m;world.add(m)}
  for(const t of ['tuft','flower']){const a=[];for(const p of plots){const r=rng(p.i*31+t.length);for(let i=0;i<(t==='tuft'?home?34:14:home?16:6);i++){const an=r()*6.28,d=Math.sqrt(r())*7,ox=home?(r()-.5)*25:Math.cos(an)*d,oz=home?(r()-.5)*25:Math.sin(an)*d;if(home&&roadAt(p.k,ox,oz,.3))continue;a.push({p,x:p.x+ox,z:p.z+oz,s:.7+r()*.8,r:r()*6})}}
    if(id!=='home')a.length=t==='tuft'&&(id==='ember'||id==='fen')?Math.min(a.length,200):0;if(a.length){const m=new T.InstancedMesh(geoOf(t,PROPS[t]),mat,a.length);m.receiveShadow=true;m.frustumCulled=false;world.add(m);decor.push({m,a})}}
  placeDecor();
  if(id==='home'){for(const b of S.b)if(b.x!=null)addBuilding(b);for(let i=0;i<3;i++){const a=makeSheep();world.add(a);sheep.push({m:a,x:-27+i*2,z:2,tx:-27+i*2,tz:2,w:rnd()*3})}syncVillagers();paveAll()}
  else{let z=0;while(ter.walk(0,z+1))z+=.5;landing={x:0,z:z-1.5};const bt=M('boat',PROPS.boat);bt.position.set(1,WATER-.1,z+3);bt.rotation.y=1.2;world.add(bt);landing.m=bt;const pad=new T.Mesh(ringG,padMat);pad.scale.setScalar(1.3);pad.position.set(0,ter.at(0,landing.z)+.12,landing.z);world.add(pad);seedCamps(id)}
  makeSigns();for(let i=0;i<3;i++)addSpot();syncPets();if(id==='home')ensureLots();
}
const pickR=(r,a)=>a[Math.floor(r()*a.length)];
const nextTo=(o,p)=>o.city?near4(o.k,p.k)===1&&!(o.q===0&&p.q===0&&Math.min(o.r,p.r)===-3):hexDist(o.q-p.q,o.r-p.r)===1;
function refreshAvail(){for(const p of plots)p.avail=!p.L.o&&plots.some(o=>o.L.o&&nextTo(o,p));planKey=''}
function seedPlot(p){const r=rng(p.i*97+p.q*13+p.r*29+S.map.length),B=BIO(p);const mix={start:{tree:3,bush:1},forest:{tree:9,bush:1,rock:1},rocks:{rock:6,tree:2},berries:{bush:6,tree:3},meadow:{tree:3,rock:1,bush:1},grove:{tree:7,bush:3},ore:{iron:4,tree:3,rock:1},gems:{crystal:4,tree:2,rock:1},shrooms:{shroom:6,tree:3},ambers:{amber:4,tree:4,rock:1},pearls:{clam:4,tree:3,rock:1}}[p.kind]||p.d.mix;
  if(p.city){const L=[];for(const t in LOTS)LOTS[t].forEach((_,i)=>{const l=lotOf(t,i);if(l.k!==p.k)return;const b={t,lot:i,...lotPos(t,i)};L.push({...padOf(b),r:1.3});if(['tower','wall','hearth','dock'].includes(t))L.push({x:b.x,z:b.z,r:BD[t].r+.5})});const put=[];
    for(const t in mix)for(let i=0;i<mix[t];i++)for(let tr=0;tr<30;tr++){const ox=(r()-.5)*23,oz=(r()-.5)*23,x=p.x+ox,z=p.z+oz;if(roadAt(p.k,ox,oz,1)||put.some(o=>Math.hypot(o.x-x,o.z-z)<2.1)||L.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+.6))continue;const type=t==='tree'?pickR(r,B):t,I=nodeInfo[type],n={type,I,p,x,z,y:0,rot:r()*6.28,size:.85+r()*.35,s:0,hp:I.hp,alive:true,t:0,shake:0};put.push(n);nodes.push(n);break}return}
  const put=[];for(const t in mix)for(let i=0;i<mix[t];i++)for(let tr=0;tr<14;tr++){const a=r()*6.28,d=(p.kind==='start'?4.6:0)+Math.sqrt(r())*(p.kind==='start'?1.6:6),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;
    if(put.some(o=>Math.hypot(o.x-x,o.z-z)<2.1)||Math.hypot(x,z)<3.6)continue;const type=t==='tree'?pickR(r,B):t,I=nodeInfo[type],n={type,I,p,x,z,y:0,rot:r()*6.28,size:.85+r()*.35,s:0,hp:I.hp,alive:true,t:0,shake:0};put.push(n);nodes.push(n);break}}
import {BIOMES} from './data.js';const BIO=p=>BIOMES[p.biome].tree;
const nodeOk=n=>n.alive&&n.p.s>=1&&!n.block;
function blockNodes(){for(const n of nodes){n.block=(S.map==='home'&&S.b.some(b=>dist(b,n)<BD[b.t].r+(b.t==='wall'?.1:.7)))||camps.some(c=>dist(c,n)<3.6);n.dirty=true}}
function placeDecor(){const o=new T.Object3D();for(const {m,a} of decor){a.forEach((d,i)=>{const y=ter.at(d.x,d.z),ok=d.p.s>=1&&y>-.25&&!(S.map==='home'&&S.b.some(b=>dist(b,d)<BD[b.t].r+.5));o.position.set(d.x,y-.03,d.z);o.rotation.y=d.r;o.scale.setScalar(ok?d.s:0);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true}blockNodes()}
function makeSigns(){for(const s of signs)s.m.removeFromParent();signs=[];const gs=S.map==='home'?gates(openSet()):null;for(const p of plots)if(p.avail){let x,z;
    if(gs){const g=gs.filter(g=>g.to===p.k).sort((a,b)=>DK[a.k].i-DK[b.k].i)[0];if(!g)continue;x=g.x-g.dx*1.6;z=g.z-g.dz*1.6}
    else{const n=plots.filter(o=>o.L.o&&nextTo(o,p)).sort((a,b)=>a.ring-b.ring||a.i-b.i)[0],dx=p.x-n.x,dz=p.z-n.z,d=Math.hypot(dx,dz);let k=5.2;do{x=n.x+dx/d*k;z=n.z+dz/d*k;k-=.4}while(k>1&&ter.at(x,z)<-.35)}
    const m=M('sign',PROPS.sign);m.position.set(x,ter.at(x,z)+.08,z);const pad=new T.Mesh(ringG,padMat);pad.position.y=.12;pad.scale.setScalar(1.2);m.add(pad);world.add(m);signs.push({m,x,z,p,pad,lock:!!p.d&&p.d.lvl>S.lvl+1})}}
// ---------- streets, lamps and the raiders' road ----------
const openSet=()=>new Set(plots.filter(p=>p.L.o&&p.s>=1).map(p=>p.k));
const bulbMat=new T.MeshBasicMaterial({color:'#ffe9a3'}),tileC=['#ebe0cb','#e2d5bf','#d8cab4','#e7dac6','#cfc2b0'].map(c=>new T.Color(c));
function pave(p){p.g?.removeFromParent();p.g?.traverse(o=>{if(o.isInstancedMesh)o.dispose()});const g=p.g=new T.Group(),o=new T.Object3D(),r=rng(p.i*53+11),a=[];world.add(g);
  for(let i=-10;i<10;i++)for(let j=-8;j<12;j++){const x=i*1.2,z=ZU+j*1.2;if(roadAt(p.k,x,z,-.35))a.push([p.x+x,p.z+z])}
  const m=new T.InstancedMesh(geoOf('tile',PROPS.tile),mat,a.length);m.receiveShadow=true;a.forEach(([x,z],i)=>{const y=ter.at(x,z);o.position.set(x,Math.max(y,-.5)-.02+r()*.035,z);o.rotation.set((ter.at(x,z-.5)-ter.at(x,z+.5))*-.6,(r()-.5)*.07,0);o.scale.setScalar(y<-.9?0:1);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,tileC[Math.floor(r()*5)])});m.computeBoundingSphere();g.add(m);
  for(const [x,z] of [[-2.35,-4.9],[2.35,7.1],[-7,-.35],[7,7.15]]){const X=p.x+x,Z=p.z+z,y=ter.at(X,Z);if(y<-.6)continue;const l=M('lamp',PROPS.lamp);l.position.set(X,y,Z);const b=new T.Mesh(geoOf('puff',PROPS.puff),bulbMat);b.position.y=2.25;b.scale.setScalar(.75);l.add(b);g.add(l)}}
function paveAll(){for(const p of plots)if(p.city&&p.s>=1)pave(p)}
let planKey='',planC=null;
// the next raid is decided ahead of time, so the player can see the roads and get ready
function raidPlan(){const key=S.raid.n+':'+plots.filter(p=>p.L.o&&p.s>=1).length;if(key===planKey&&planC)return planC;planKey=key;const n=S.raid.n,open=openSet(),all=gates(open).map(g=>({...g,pts:route(g,open)})).filter(g=>g.pts).sort((a,b)=>b.pts[0].rem-a.pts[0].rem),r=rng(n*37+open.size*5+3),k=Math.min(all.length,n<3?1:n<9?2:3),pool=all.slice(0,Math.max(k+2,Math.ceil(all.length*.6))),gs=[];
  while(gs.length<k&&pool.length)gs.push(pool.splice(Math.floor(r()*pool.length),1)[0]);
  const waves=[],W=clamp(2+Math.floor(n/4),2,6);for(let w=0;w<W;w++){const c=Math.round(Math.min(18,(4+n*.8)*(1+w*.16))),l=[],kind=(n+w)%4;for(let i=0;i<c;i++)l.push(n>=8&&i%6===5&&kind!==2?'brute':n>=4&&kind===2&&i%2?'dash':n>=2&&i%4===3?'shell':n>=3&&i%5===2?'spit':'snap');if(w===W-1&&n>0&&(n+1)%5===0)l.push('king');waves.push(l)}
  return planC={gates:gs,waves}}
const EName={snap:'Snappers',shell:'Shellbacks',spit:'Spitters',dash:'Dashers',brute:'Brutes',king:'King Brine'};
const chevG=new T.ShapeGeometry(new T.Shape([[0,.75],[.8,-.1],[.8,-.7],[0,.15],[-.8,-.7],[-.8,-.1]].map(a=>new T.Vector2(...a)))).rotateX(-Math.PI/2).rotateY(Math.PI),chevM=new T.InstancedMesh(chevG,new T.MeshBasicMaterial({color:'#e2402c',transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}),150);chevM.frustumCulled=false;chevM.count=0;scene.add(chevM);let banners=[],bannerKey='';
function laneTick(){let c=0;const home=S.map==='home',near=home&&S.lvl>=3&&(raid.on?raid.time<12:S.raid.t>=0&&S.raid.t<45||laneShow>time),pl=home&&S.lvl>=3&&S.raid.t>=0||raid.on?raidPlan():null,key=pl?planKey+S.map+world.id:'';
  if(key!==bannerKey){bannerKey=key;for(const b of banners)b.removeFromParent();banners=[];if(pl&&home)for(const g of pl.gates){const m=M('banner',PROPS.banner);m.position.set(g.x-g.dx*3.2,ter.at(g.x-g.dx*3.2,g.z-g.dz*3.2),g.z-g.dz*3.2);m.rotation.y=g.dx?1.571:0;world.add(m);banners.push(m)}}
  if(near&&pl)for(const g of pl.gates)for(let d=(time*2.6)%2.6;d<g.pts[0].rem-2.4&&c<150;d+=2.6){const q=along(g.pts,d);if(Math.hypot(q.x-camPos.x,q.z-camPos.z)>26)continue;tmp.position.set(q.x,ter.at(q.x,q.z)+.3,q.z);tmp.rotation.set(0,q.a,0);tmp.scale.setScalar(1.05);tmp.updateMatrix();chevM.setMatrixAt(c++,tmp.matrix)}
  chevM.count=c;chevM.instanceMatrix.needsUpdate=true}
let laneShow=0;
let rising=null;
const wet=(x,z)=>ter.at(x,z)<WATER-.2;
function checkSpots(){spots=spots.filter(s=>{const ok=ter.walk(s.x,s.z)&&wet(s.wx,s.wz);if(!ok)s.m.removeFromParent();return ok});while(spots.length<3){const n=spots.length;addSpot();if(spots.length===n)break}}
function raise(p){p.L.o=1;p.avail=false;refreshAvail();rising=p;p.s=.01;stat('land');snd.play('land');for(const s of signs)if(s.p===p)s.m.visible=false;if(p.d)toast(p.d.name+' is open!',p.d.info,4);else toast('New land!',{forest:'A forest rises from the sea',rocks:'Good stone here',berries:'Berry bushes everywhere',grove:'A quiet grove',ore:'Iron country'}[p.kind]||'Room to build')}
function addSpot(){for(let t=0;t<200;t++){const p=pick(plots.filter(p=>p.L.o)),a=rnd()*6.28;let x=p.x,z=p.z,k=0;while(ter.walk(x,z)&&k++<60){x+=Math.cos(a)*.5;z+=Math.sin(a)*.5}if(k>=60||ter.at(x+Math.cos(a)*2,z+Math.sin(a)*2)>WATER-.25)continue;
    const sx=x-Math.cos(a),sz=z-Math.sin(a),wx=x+Math.cos(a)*1.8,wz=z+Math.sin(a)*1.8;if(spots.some(s=>Math.hypot(s.x-sx,s.z-sz)<9))continue;const m=new T.Group();for(let i=0;i<3;i++){const r=new T.Mesh(ringG,padMat);m.add(r)}m.position.set(wx,WATER+.08,wz);world.add(m);spots.push({x:sx,z:sz,wx,wz,m});return}}
const CAMPS={frost:[1.3,['2,-1','snap snap snap'],['-2,1','snap snap shell spit'],['-1,-1','shell shell spit spit snap']],
  ember:[2.2,['2,-1','snap snap spit shell snap'],['-2,2','shell shell spit spit'],['0,-2','king snap snap']],
  fen:[2.5,['2,-1','brute snap snap'],['-2,1','brute spit spit snap'],['0,-2','brute brute shell shell']],
  reef:[3.2,['2,-1','brute shell spit spit'],['-2,2','brute brute snap snap spit'],['-2,0','shell shell shell spit spit'],['1,-2','queen brute snap snap']]};
const LOOT={frost:['iron',8],ember:['crystal',5],fen:['amber',6],reef:['pearl',4]};
function seedCamps(id){const [pow0,...rows]=CAMPS[id],c=rows.map(([k,l])=>[k,l.split(' ')]);
  c.forEach(([k,list],i)=>{const p=plots.find(p=>p.k===k);if(!p)return;const id2=id+i,cl=S.camps[id2],alive=!cl||S.t-cl>600;const c={x:p.x,z:p.z,id:id2,alive,boss:EN[list[0]].boss};c.m=new T.Group();c.m.position.set(p.x,ter.at(p.x,p.z),p.z);
    const ch=M('chest',PROPS.chest);c.m.add(ch);for(let j=0;j<3;j++){const t=M('tent',PROPS.tent);const a=j*2.1+.5;t.position.set(Math.cos(a)*3,0,Math.sin(a)*3);t.scale.setScalar(.8);c.m.add(t)}world.add(c.m);c.m.visible=alive;camps.push(c);
    if(alive)list.forEach((t,j)=>{const a=j/list.length*6.28;spawn(t,p.x+Math.cos(a)*(EN[t].boss?0:2),p.z+Math.sin(a)*2+(EN[t].boss?1.6:0),pow0,c)})});blockNodes()}

// ---------- buildings ----------
const front=(b,d)=>({x:b.x+Math.sin(b.r)*d,z:b.z+Math.cos(b.r)*d});
const padOf=b=>b.t==='tower'?{x:b.x+(((b.x+12)%CW+CW)%CW<12?-2.2:2.2),z:b.z}:SMALL[b.t]?{x:b.x,z:b.z}:front(b,BD[b.t].r+.9);
const vis=new Map(),geoKey=b=>b.t==='tower'&&TOWERS[b.k]&&b.k!=='arrow'?'tower_'+b.k:b.t==='house'&&b.lv>2?b.lv>4?'house3':'house2':b.t;
const baseCost=b=>b.t==='tower'?(TOWERS[b.k]||TOWERS.arrow).cost:BD[b.t].cost;
function addBuilding(b){vis.get(b.id)?.g.removeFromParent();const D=BD[b.t],g=new T.Group(),gk=geoKey(b),m=M('b_'+gk,BUILD_GEO[gk]),gh=new T.Mesh(m.geometry,ghostOk);g.add(m,gh);g.position.set(b.x,ter.at(b.x,b.z)+.02,b.z);g.rotation.y=b.r;const p=padOf(b),pad=new T.Mesh(ringG,padMat);pad.position.set(p.x,ter.at(p.x,p.z)+.12,p.z);pad.scale.setScalar(SMALL[b.t]?1.4:1.15);
  const lot=M('lot',PROPS.lot);lot.scale.set(D.r*.72,1,D.r*.72);g.add(lot);const holder=new T.Group();holder.add(g,pad);world.add(holder);const V={gk,lot,g:holder,in:g,m,gh,pad,pop:0,cells:null,out:[]};
  if(D.field){V.cells=[];b.cells??=Array(9).fill(.45);for(let i=0;i<9;i++){const w=M('wheat',PROPS.wheat);w.position.set(-1.3+(i%3)*1.3,.15,-1.3+Math.floor(i/3)*1.3);w.scale.setScalar(1.25);g.add(w);V.cells.push(w)}}
  if(D.conv)for(let i=0;i<6;i++){const o=new T.Mesh(geoOf('i_'+D.conv.out,ITEM_GEO[D.conv.out]),mat);o.castShadow=true;o.position.set(D.r+.1,.15+Math.floor(i/2)*.24,.2+(i%2)*.4);g.add(o);V.out.push(o)}
  if(b.t==='windmill'){V.spin=M('sails',PROPS.sails);V.spin.position.set(0,4.1,1.65);g.add(V.spin)}
  vis.set(b.id,V);look(b)}
function prog(b){const c=costOf(b),D=BD[b.t];let a=0,t=0;for(const i in c){t+=c[i];a+=b.paid?.[i]||0}return D.stages?((b.stage||0)+a/t)/D.stages.length:a/t}
function look(b){const V=vis.get(b.id);if(!V)return;const D=BD[b.t],gk=geoKey(b);if(V.gk!==gk){V.gk=gk;V.m.geometry=V.gh.geometry=geoOf('b_'+gk,BUILD_GEO[gk])}if(!b.done){const p=prog(b);V.m.scale.y=.05+.95*p;V.m.visible=V.gh.visible=p>0;V.lot.visible=p<=0;if(V.spin)V.spin.visible=false}else{V.m.visible=true;V.lot.visible=false;if(V.spin)V.spin.visible=!b.ruin;V.m.scale.y=b.ruin?.28:1;V.gh.visible=false}V.in.scale.setScalar(bigger(b));
  V.pad.visible=!b.done||b.ruin||!SMALL[b.t];V.out.forEach((o,i)=>o.visible=(b.out||0)>i*3)}
const cap=20,bigger=b=>1+((b.lv||1)-1)*(b.t==='house'?.015:.04);
function finish(b){const N=BD[b.t].stages;if(N&&(b.stage||0)<N.length-1){b.stage=(b.stage||0)+1;b.paid={};vis.get(b.id).pop=1;look(b);snd.play('build');burst(b.x,2,b.z,[C.gold,'#ffffff',C.plank],24,6);toast('Stage '+b.stage+' of '+N.length+' is done',BD[b.t].name);save();return}if(N){stat('projects');toast(BD[b.t].name+' complete!',BD[b.t].bonus,5);snd.play('level')}b.done=1;b.hp=BD[b.t].hp;delete b.paid;stat('build');vis.get(b.id).pop=1;look(b);snd.play('build');burst(b.x,1.5,b.z,[C.roof,C.gold,'#ffffff',C.roof2],22,5);say(b,b.t==='tower'?TOWERS[b.k].name:'+'+charmOf(b,S.b)+' charm');syncVillagers();if(track?.t===b.t)track=null;ensureLots();save()}
function destroy(b){b.hp=0;b.ruin=1;b.paid={};look(b);snd.play('boom');burst(b.x,1,b.z,[C.wood,C.plank,'#d8ccba'],18,4,1.4);if(b.t==='wall'){S.b=S.b.filter(o=>o!==b);vis.get(b.id).g.removeFromParent();vis.delete(b.id);ensureLots()}syncVillagers()}
const repairCost=b=>{const t=Object.entries(baseCost(b)).reduce((a,[i,n])=>a+(i==='coin'?0:n),0);return {log:clamp(Math.ceil(t*.15),2,12),stone:clamp(Math.ceil(t*.1),1,8)}};
const MAXLV={house:7},maxLv=b=>MAXLV[b.t]||5;
const jobsOf=b=>BD[b.t].jobs?BD[b.t].jobs+(b.lv||1)-1:0;
const upCost=b=>{const l=b.lv||1,c={};for(const [i,n] of Object.entries(baseCost(b)))c[i]=Math.ceil(n*(.5+.4*l));if(l>=3)c.brick=(c.brick||0)+4*(l-2);if(l>=5)c.ingot=(c.ingot||0)+3*(l-4);c.coin=Math.round(20*Math.pow(l,1.6)/5)*5+5;return c};
const upText=b=>b.t==='house'?`Home for ${popOf(b)+1} villagers instead of ${popOf(b)}.`:BD[b.t].jobs?`Room for ${jobsOf(b)+1} workers instead of ${jobsOf(b)}.`:BD[b.t].conv?'Works faster.':'Shoots harder and more often.';
function upDone(b){b.up=null;b.lv=(b.lv||1)+1;vis.get(b.id).pop=1;look(b);snd.play('build');burst(b.x,2,b.z,[C.gold,'#ffffff'],18,5);say(b,'Rank '+b.lv+'!');syncVillagers();hudDirty=true;save()}
const canUp=b=>(BD[b.t].conv||BD[b.t].jobs||['house','tower'].includes(b.t))&&(b.lv||1)<maxLv(b);
const speedOf=b=>1+((b.lv||1)-1)*.6;

// ---------- villagers ----------
const LOOKS=[['#f0a83c','#6a4632'],['#7fb6a8','#3d2f2a'],['#d9826b','#e0a35c'],['#8d83c0','#5b3a2e'],['#f3e3c4','#c96b3c']];
function syncVillagers(){ // hand jobs to free villagers in the order the huts were built
  if(S.map!=='home')return;const total=pop();let free=total;const want=[];for(const b of S.b){const D=BD[b.t];b.staff=0;if(b.done&&!b.ruin&&D.jobs){for(let i=0;i<jobsOf(b);i++)if(free>0){free--;b.staff++;want.push(b)}}}
  freePop=free;const jobs=[...want,...Array(Math.max(0,total-want.length)).fill(null)];const homes=built('house');
  while(villagers.length>jobs.length)villagers.pop().P.root.removeFromParent();
  jobs.forEach((b,i)=>{let v=villagers[i];const job=b?BD[b.t].job:null;if(v&&v.job===job&&v.b===b)return;const l=LOOKS[i%5];const h=v||homes[i%Math.max(1,homes.length)]||{x:0,z:2};v?.P.root.removeFromParent();
    const P=makePerson(job==='guard'?{top:'#8b4a55',hat:'helm',belt:C.gold}:{top:l[0],hair:l[1],hat:job==='farmer'?'straw':job?'cap':null,cap:job==='lumber'?'#6aa564':'#6f7d95',scarf:job==='farmer'?C.gold:null});
    const tool={lumber:'axe',quarry:'pick',guard:'sword'}[job];if(tool){const m=new T.Mesh(TOOLS[tool](1).geo(),mat);P.hand.add(m)}world.add(P.root);
    const f=v||front(h,3);villagers[i]={P,job,b,x:f.x,z:f.z,ry:0,home:homes.length?homes[i%homes.length]:null,carry:0,item:null,cd:0,wait:rnd()*2,goal:null,stuck:0}});hudDirty=true}
let freePop=0;
function moveTo(a,x,z,sp,dt,ignore){const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz);if(d<.12)return true;const s=Math.min(d,sp*dt);let nx=a.x+dx/d*s,nz=a.z+dz/d*s;const o={x:nx,z:nz};collide(o,.3,ignore,a);
  if(!ter.walk(o.x,o.z)){o.x=a.x;o.z=a.z}const moved=Math.hypot(o.x-a.x,o.z-a.z);a.stuck=moved<s*.3?(a.stuck||0)+dt:Math.max(0,(a.stuck||0)-dt*2);a.x=o.x;a.z=o.z;a.ry=turn(a.ry||0,Math.atan2(dx,dz),dt*10);a.moving=true;if(a.stuck>5){a.x=x;a.z=z;a.stuck=0}return false}
const turn=(a,b,k)=>{let d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;return a+d*Math.min(1,k)};
function collide(o,r,ignore,self,wall){let hit=null;if(S.map==='home')for(const b of S.b){if(b===ignore||!b.done)continue;const D=BD[b.t];if(D.field||b.ruin)continue;if(D.wall){if(!wall)continue;for(let k=-1;k<=1;k++){const x=b.x+Math.cos(b.r)*k,z=b.z-Math.sin(b.r)*k,d=Math.hypot(o.x-x,o.z-z);if(d<r+.55){hit=b;push(o,x,z,r+.55,d,self)}}continue}
    const rr=r+D.r*.72,d=Math.hypot(o.x-b.x,o.z-b.z);if(d<rr){hit=b;push(o,b.x,b.z,rr,d,self)}}return hit}
function push(o,x,z,r,d,self){if(d<.001){o.x+=r;return}const nx=(o.x-x)/d,nz=(o.z-z)/d;o.x=x+nx*r;o.z=z+nz*r;if(self){o.x+=-nz*.03;o.z+=nx*.03}} // small slide so walkers go around
function drop(v){ // where a worker brings goods
  const near=l=>l.sort((a,b)=>dist(a,v)-dist(b,v))[0];const cv=near(S.b.filter(b=>b.done&&!b.ruin&&BD[b.t].conv?.in[v.item]&&(b.inn?.[v.item]||0)<cap*.8));if(cv)return cv;if(hasStore())return built('store')[0];return (v.b.out||0)<cap?v.b:null}
function villager(v,dt){v.moving=false;v.cd-=dt;let sw=0;const sp=2.7;
  if(v.job==='guard'){const e=near1(enemies,v.b,17);if(e){if(dist(e,v)>1.5)moveTo(v,e.x,e.z,4,dt);else{v.ry=turn(v.ry,Math.atan2(e.x-v.x,e.z-v.z),dt*12);if(v.cd<=0){v.cd=.8;hurtEnemy(e,3*speedOf(v.b)*(1+.25*(S.bless.aim||0))*(on('castle')?1.5:1),v)}}}else wander(v,v.b,5,dt)}
  else if(v.job==='lumber'||v.job==='quarry'){v.item=v.job==='lumber'?'log':'stone';
    if(v.carry>=6){const d=drop(v);if(!d)wander(v,v.b,3,dt);else{const p=padOf(d);if(moveTo(v,p.x,p.z,sp,dt)||dist(p,v)<.6){if(BD[d.t].conv)(d.inn??={})[v.item]=(d.inn[v.item]||0)+v.carry;else if(d.t==='store')S.store[v.item]=(S.store[v.item]||0)+v.carry;else d.out=(d.out||0)+v.carry;v.carry=0;hudDirty=true;look(d)}}}
    else{if(!v.goal||!nodeOk(v.goal)||v.goal.res!==v){v.goal=null;let bd=30;for(const n of nodes)if(nodeOk(n)&&n.I.item===v.item&&(!n.res||n.res===v||!villagers.includes(n.res))){const d=dist(n,v.b);if(d<bd){bd=d;v.goal=n}}if(v.goal)v.goal.res=v}
      if(v.goal){if(dist(v.goal,v)>v.goal.I.rad+.75)moveTo(v,v.goal.x,v.goal.z,sp,dt);else{v.ry=turn(v.ry,Math.atan2(v.goal.x-v.x,v.goal.z-v.z),dt*10);if(v.cd<=0){v.cd=1.1;v.carry+=hitNode(v.goal,1);stat('get_'+v.item)}}}else{const q=front(v.b,-BD[v.b.t].r-.8);if(dist(q,v)>1.6&&ter.walk(q.x,q.z))moveTo(v,q.x,q.z,sp,dt);else if(v.cd<=0){v.cd=2.6;v.carry++;v.goal=null;stat('get_'+v.item)}}}}
  else if(v.job==='porter'){if(v.carry){const s=v.b,p=padOf(s);if(moveTo(v,p.x,p.z,sp,dt)){S.store[v.item]=(S.store[v.item]||0)+v.carry;v.carry=0;hudDirty=true}}else{const s=S.b.filter(b=>b.done&&!b.ruin&&b.t!=='hearth'&&(b.out||0)>=(v.goal===b?1:4)).sort((a,b)=>dist(a,v)-dist(b,v))[0];v.goal=s;if(s){const p=padOf(s);if(moveTo(v,p.x,p.z,sp,dt)){v.item=outItem(s);v.carry=Math.min(12,s.out);s.out-=v.carry;look(s)}}else wander(v,v.b,5,dt)}}
  else if(v.job==='farmer'){const b=v.b,i=b.cells?.findIndex(c=>c>=1)??-1;if((b.out||0)>=cap||i<0)wander(v,b,3,dt);else{const p=cellPos(b,i);if(moveTo(v,p.x,p.z,sp,dt)){b.cells[i]=0;b.out=(b.out||0)+1;stat('get_wheat')}}}
  else wander(v,v.b||v.home||{x:0,z:2},10,dt);
  v.P.root.position.set(v.x,ter.at(v.x,v.z),v.z);v.P.root.rotation.y=v.ry;const swing=v.cd>.65?(v.cd-.65)/.45:0;animPerson(v.P,v.moving,swing>1?0:swing,dt,.8)}
const cellPos=(b,i)=>{const x=-1.3+(i%3)*1.3,z=-1.3+Math.floor(i/3)*1.3;return {x:b.x+x*Math.cos(b.r)+z*Math.sin(b.r),z:b.z-x*Math.sin(b.r)+z*Math.cos(b.r)}};
const outItem=b=>BD[b.t].conv?.out||{lumber:'log',quarry:'stone',farm:'wheat'}[b.t];
function wander(v,c,r,dt){v.wait-=dt;if(v.w){if(moveTo(v,v.w.x,v.w.z,1.5,dt))v.w=null}else if(v.wait<=0){v.wait=2+rnd()*4;const a=rnd()*6.28,d=1.5+rnd()*r,p={x:c.x+Math.cos(a)*d,z:c.z+Math.sin(a)*d};for(let i=0;i<8&&!inRoad(p.x,p.z);i++){const q=rnd()*6.28,e=1.5+rnd()*r;p.x=c.x+Math.cos(q)*e;p.z=c.z+Math.sin(q)*e}if(ter.at(p.x,p.z)>-.3)v.w=p}}
function near1(l,p,r){let b=null;for(const e of l){const d=dist(e,p);if(d<r){r=d;b=e}}return b}

// ---------- gathering ----------
function hitNode(n,pow){const a=Math.min(pow,n.hp);n.hp-=a;n.shake=1;const tree=n.I.tree;burst(n.x,n.y+1,n.z,tree?['#79bb6c','#a5cb62',C.plank]:n.type==='bush'?['#e5485d','#83bf6d']:[C.stone,'#d8d8dc'],tree?4:3,2,.7);
  if(n.hp<=0){n.alive=false;n.t=(tree?40:60)+rnd()*25;burst(n.x,n.y+1,n.z,tree?['#79bb6c','#5fa86a',C.wood]:[C.stone,'#e5e5e8'],10,3.4,1.1)}return a}

// ---------- enemies and raids ----------
const EN={snap:{hp:6,dmg:2,sp:2.5,sc:.85},shell:{hp:17,dmg:3,sp:1.6,sc:1.1},spit:{hp:8,dmg:2.5,sp:2,sc:.9,range:6.5},king:{hp:150,dmg:7,sp:1.9,sc:2.5,boss:'boss'},dash:{hp:5,dmg:2,sp:4.3,sc:.75},brute:{hp:36,dmg:5,sp:1.6,sc:1.45},queen:{hp:330,dmg:9,sp:2,sc:2.8,boss:'boss2'}};
function spawn(type,x,z,pow=1,camp=null){const D=EN[type],k=makeCrab(type);k.root.scale.setScalar(D.sc);world.add(k.root);const e={type,D,k,x,z,hp:D.hp*pow,max:D.hp*pow,dmg:D.dmg*(1+(pow-1)*.5),cd:1,camp,hx:x,hz:z,ry:rnd()*6,flash:0,slam:3,atk:0};enemies.push(e);return e}
function hurtEnemy(e,d,src){if(e.hp<=0)return;e.hp-=d;e.flash=1;snd.play('hit');say(e,String(Math.round(d)));burst(e.x,ter.at(e.x,e.z)+.6,e.z,['#ffb08a','#ffffff'],4,2.5,.7);if(src&&!e.D.boss){const a=Math.atan2(e.x-src.x,e.z-src.z),nx=e.x+Math.sin(a)*.4,nz=e.z+Math.cos(a)*.4;if(ter.walk(nx,nz)){e.x=nx;e.z=nz}}e.aggro=true;
  if(e.hp<=0){e.k.root.removeFromParent();enemies=enemies.filter(o=>o!==e);burst(e.x,ter.at(e.x,e.z)+.6,e.z,[C.crab,'#ffffff',C.gold],14,4);const c=e.type==='queen'?300:e.type==='king'?80:e.type==='brute'?9:e.type==='snap'?2:4;give('coin',c,e);
    if(e.D.boss){stat(e.D.boss);give('gem',8,e);toast((e.type==='king'?'King Brine':'The Pearl Queen')+' is beaten!','The sea is yours',4);snd.play('level')}
    if(e.camp&&!enemies.some(o=>o.camp===e.camp)){const c=e.camp;c.alive=false;S.camps[c.id]=S.t;stat('camp');give('coin',30,c);give('gem',2,c);give(...(LOOT[S.map]||['ingot',4]),c);toast('Camp cleared','The chest is yours');snd.play('build');setTimeout(()=>c.m.visible=false,900);save()}
    }}
const raid={on:false,queue:[],t:0,early:false,total:0};
function startRaid(){const pl=raidPlan();if(!pl.gates.length)return;raid.on=true;goalsT=goalsHold=0;raid.plan=pl;raid.time=0;raid.wave=0;raid.queue=[];raid.gap=1;raid.warn=false;toast('The Snapclaws are here!','Follow the red arrows. Do not let them reach the hearth',3);snd.play('horn');syncHud()}
const raidersLeft=()=>raid.queue.length+enemies.filter(e=>!e.camp).length;
function raidTick(dt){if(S.map!=='home')return;
  if(raid.on){raid.time+=dt;const pl=raid.plan,alive=enemies.filter(e=>!e.camp).length;
    if(raid.queue.length){raid.t-=dt;if(raid.t<=0&&alive<30){raid.t=.62;const [t,g]=raid.queue.shift(),off=(rnd()-.5)*2,x=g.x+(g.dx?0:off),z=g.z+(g.dz?0:off),pow=(1.2+S.raid.n*.15+Math.min(60,S.raid.n)**2*.004)*(t==='king'?.6:1)*Math.pow(.8,S.raid.ease||0),e=spawn(t,x,z,pow);e.pts=g.pts;e.i=1;e.off=off*.5;e.rem=g.pts[0].rem;burst(x+g.dx,WATER+.3,z+g.dz,['#ffffff','#a9e4de'],8,3);snd.play('splash')}return}
    if(raid.wave<pl.waves.length){raid.gap-=dt*(alive?1:4);if(raid.gap<=0){const w=raid.wave++,all=raid.wave===pl.waves.length;raid.queue=pl.waves[w].map((t,i)=>[t,pl.gates[(all?i:w)%pl.gates.length]]);raid.t=0;raid.gap=11;if(w)toast('Wave '+raid.wave+' of '+pl.waves.length,all?'The last one':'',1.8)}return}
    if(!alive||raid.time>420)endRaid(true);return}
  if(S.lvl<3)return;if(S.raid.n===0&&S.raid.t<0){if(built('tower').length){S.raid.t=40;toast('Something stirs in the water','The red arrows show where they will walk',4);snd.play('horn')}return}
  if(S.raid.t<0)S.raid.t=300;const o=S.raid.t;S.raid.t-=dt;if(o>30&&S.raid.t<=30){toast('Raid in 30 seconds','Red arrows show their road');snd.play('horn')}if(S.raid.t<=0){raid.early=false;startRaid()}}
function endRaid(win){raid.on=false;raid.queue=[];const n=++S.raid.n;S.raid.t=280;for(const e of enemies)if(!e.camp){e.k.root.removeFromParent()}enemies=enemies.filter(e=>e.camp);
  const hh=S.b[0].hp/BD.hearth.hp;if(location.hostname==='localhost')(window.hl??=[]).push(Math.round(hh*100)+(win?'':'L'));if(win){S.raid.ease=0;stat('raid');const safe=hh>.98,c=Math.round((25+n*14)*(raid.early?1.5:1)*(safe?1.25:1));give('coin',c,P);give('gem',n%2?1:2,P);toast(safe?'Perfect defence!':'Raid beaten!','+'+c+' coins',3);snd.play('level')}
  else{S.lost=(S.lost||0)+1;const l=Math.floor(S.coins*.2);S.coins-=l;const h=S.b[0];h.ruin=0;h.hp=BD.hearth.hp;look(h);S.raid.n--;S.raid.ease=Math.min(5,(S.raid.ease||0)+1);toast('The hearth fell','They took '+l+' coins. Add towers along the red arrows. The next raid is weaker',5);P.hp=maxHp()}raid.early=false;hudDirty=true;save()}
function hurtBuilding(b,d){if(b.ruin||!S.b.includes(b))return;if(on('castle'))d*=.5;b.hp-=d;const V=vis.get(b.id);if(V)V.pop=.35;if(b.hp<=0){if(b.t==='hearth')endRaid(false);else destroy(b)}}
function enemyTick(e,dt){e.cd-=dt;e.flash=Math.max(0,e.flash-dt*5);e.atk=Math.max(0,e.atk-dt*3);const dp=dist(e,P),D=e.D;let tx,tz,reach=.95+D.sc*.45,tb=null,moving=false;
  const chase=!P.dead&&(e.camp?(dp<8||e.aggro)&&dist(P,e.camp)<16:dp<(D.sp>4?1.2:2.6)&&!(e.tired>0));if(e.camp&&!chase)e.aggro=false;
  if(chase){tx=P.x;tz=P.z}else if(e.camp){tx=e.hx;tz=e.hz;reach=.3}else{ // along the road to the hearth
    if(e.block&&e.blockT>0){e.blockT-=dt;if(S.b.includes(e.block)&&!e.block.ruin)tb=e.block}
    if(tb){tx=tb.x;tz=tb.z;reach=1.3+D.sc*.3}else if(!e.pts||e.i>=e.pts.length-1&&e.rem<6.5){tb=S.b[0];tx=tb.x;tz=tb.z;reach=1.75+D.sc*.3;e.rem=dist(e,tb)}
    else{const a=e.pts[e.i-1],b=e.pts[e.i],l=Math.hypot(b.x-a.x,b.z-a.z)||1,ux=(b.x-a.x)/l,uz=(b.z-a.z)/l;let k=clamp((e.x-a.x)*ux+(e.z-a.z)*uz,0,l);e.rem=b.rem+l-k;if(k>l-1&&e.i<e.pts.length-1)e.i++;k=Math.min(l,k+1.6);tx=a.x+ux*k-uz*e.off;tz=a.z+uz*k+ux*e.off;reach=.05;
      if(D.range&&e.cd<=0){const w=near1(S.b.filter(o=>o.t==='tower'&&o.done&&!o.ruin),e,D.range);if(w){e.cd=2.6;e.atk=1;shots.push(shot('#7fe0b0',e,w,()=>hurtBuilding(w,e.dmg*.5)));snd.play('shoot')}}}}
  const d=Math.hypot(tx-e.x,tz-e.z);if(D.range&&chase)reach=Math.max(reach,D.range);
  if(D.boss&&chase){e.slam-=dt;if(e.slam<=0){e.combo=(e.combo||0)+1;e.slam=D.boss==='boss2'&&e.combo%3?.75:4.2;if(D.boss==='boss2'&&e.combo%3===0&&enemies.length<9)spawn('snap',e.x+2,e.z+1,2,e.camp).aggro=true;const m=new T.Mesh(discG,redMat);const h={x:P.x,z:P.z,t:1.15,r:3,m,dmg:e.dmg*1.4};m.position.set(h.x,ter.at(h.x,h.z)+.15,h.z);m.scale.setScalar(.1);world.add(m);hazards.push(h)}}
  if(e.slow>0){e.slow-=dt;if(frame%14===0)burst(e.x,ter.at(e.x,e.z)+.5,e.z,'#cdefff',1,1,.6)}if(chase&&!e.camp){e.eng=(e.eng||0)+dt;if(e.eng>3.5){e.tired=4;e.eng=0}}else if(e.tired>0)e.tired-=dt;
  if(d>reach){const s=D.sp*(e.slow>0?.5:1)*dt,o={x:e.x+(tx-e.x)/d*s,z:e.z+(tz-e.z)/d*s};for(const f of enemies)if(f!==e){const q=dist(f,o),m=(D.sc+f.D.sc)*.6;if(q<m&&q>.01){o.x+=(o.x-f.x)/q*(m-q)*.3;o.z+=(o.z-f.z)/q*(m-q)*.3}}const hb=collide(o,.35*D.sc,null,e,true);if(hb&&!e.camp){e.block=hb;e.blockT=1.5}if(ter.walk(o.x,o.z)){e.x=o.x;e.z=o.z}moving=true}
  else if(e.cd<=0&&(chase||tb)){e.cd=D.range?1.9:1.15;e.atk=1;if(D.range){shots.push(shot('#7fe0b0',e,chase?P:tb,chase?()=>hurtP(e.dmg):()=>hurtBuilding(tb,e.dmg*.45)));snd.play('shoot')}else if(chase)hurtP(e.dmg);else{hurtBuilding(tb,e.dmg*(tb.t==='hearth'?.6:.4));snd.play('chop')}}
  if(d>.4)e.ry=turn(e.ry,Math.atan2(tx-e.x,tz-e.z),dt*7);
  const k=e.k;k.phase+=dt*(moving?13:3);k.root.position.set(e.x,ter.at(e.x,e.z),e.z);k.root.rotation.y=e.ry;k.body.rotation.z=moving?Math.sin(k.phase)*.1:0;k.body.position.y=Math.abs(Math.sin(k.phase))*.07;const f=1+e.flash*.22;k.body.scale.set(f,2-f,f);k.claws.forEach((c,i)=>{c.rotation.x=-e.atk*1.1+Math.sin(k.phase+i)*.08;c.position.z=.25+e.atk*.3});
  if(e.hp<e.max||e.D.boss)label('e'+(e.id??=++uid),e.x,ter.at(e.x,e.z)+1.3*D.sc+.5,e.z,`<i style="width:${Math.max(0,e.hp/e.max*100).toFixed(0)}%"></i>`,'hp')}
let uid=0;
function shot(color,a,b,fn){const arrow=color==='arrow',m=color==='rock'?new T.Mesh(geoOf('i_stone',ITEM_GEO.stone),mat):arrow?new T.Mesh(geoOf('arrow',PROPS.arrow),mat):new T.Mesh(geoOf('puff',PROPS.puff),new T.MeshBasicMaterial({color}));world.add(m);return {m,x:a.x,y:ter.at(a.x,a.z)+(a.h||1),z:a.z,b,fn,t:2}}
function hurtP(d){if(P.dead||P.inv>0)return;P.hp-=d;P.calm=0;snd.play('hurt');$('hurt').style.opacity=.7;setTimeout(()=>$('hurt').style.opacity=0,120);say(P,'-'+Math.round(d),'#ffb3a5');
  const fd=['stew','bread'].find(i=>S.pack[i]>0||S.store[i]>0);if(P.hp<maxHp()*.45&&fd&&P.eat<=0){if(S.pack[fd]>0)S.pack[fd]--;else S.store[fd]--;const h=fd==='stew'?40:18;P.hp=Math.min(maxHp(),P.hp+h);P.eat=4;say(P,ITEMS[fd].name+' +'+h,'#c8f0b8');hudDirty=true}
  if(P.hp<=0){P.dead=3;P.hp=0;toast('Knocked out','You wake up again in a moment');burst(P.x,1,P.z,['#ffffff'],12)}}

// ---------- player ----------
const P={x:0,z:3.5,ry:0,hp:20,cd:0,swing:0,calm:9,dead:0,inv:0,eat:0,act:0};P.A=makePerson({top:'#fff1dc',scarf:C.roof,hat:'straw',leg:'#3f7f8c'});scene.add(P.A.root);
const packMesh=new T.Group();packMesh.position.set(0,.88,-.42);P.A.body.add(packMesh);const packBox=new T.Mesh(TOOLS.pack(0).geo(),mat);packBox.scale.setScalar(.72);packBox.castShadow=true;packMesh.add(packBox);const load=[];for(let i=0;i<8;i++){const m=new T.Mesh(geoOf('i_log',ITEM_GEO.log),mat);m.position.set(0,.36+i*.17,-.05);m.scale.setScalar(.75);m.castShadow=true;packMesh.add(m);load.push(m)}
let handKey='';function hand(tool){const t=tool&&tool!=='hand'?tool+S.tools[tool]:'';if(t===handKey)return;handKey=t;P.A.hand.clear();if(t){const m=new T.Mesh(geoOf('t_'+t,()=>TOOLS[tool](Math.min(3,S.tools[tool]))),mat);m.castShadow=true;P.A.hand.add(m)}}
function syncLoad(){let list=[];for(const i in S.pack)for(let k=0;k<S.pack[i];k++)list.push(i);const n=Math.min(8,Math.ceil(list.length/packCap()*5));load.forEach((m,i)=>{m.visible=i<n;if(i<n)m.geometry=geoOf('i_'+list[Math.floor(i/n*list.length)],ITEM_GEO[list[Math.floor(i/n*list.length)]])});
  const t=S.tools.pack;if(packBox.t!==t){packBox.t=t;packBox.geometry=TOOLS.pack(t).geo()}}
const keys={},joy={x:0,y:0};let zoom=1,camPos=new T.Vector3(0,0,3),shakeCam=0,near=null,frame=0,time=0,fishing=null;
function playerTick(dt){P.cd-=dt;P.payT-=dt;P.inv-=dt;P.eat-=dt;P.calm+=dt;fullT-=dt;P.swing=Math.max(0,P.swing-dt/.36);
  if(P.dead){P.dead-=dt;P.A.root.rotation.z=1.4;if(P.dead<=0){P.dead=0;P.A.root.rotation.z=0;P.hp=maxHp();P.inv=3;if(landing){P.x=landing.x;P.z=landing.z}else{P.x=0;P.z=2.6}}return}
  if(P.calm>4)P.hp=Math.min(maxHp(),P.hp+dt*4);
  let ix=joy.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),iy=joy.y+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);const l=Math.hypot(ix,iy);let moving=false;
  if(l>.12&&!fishing){if(l>1){ix/=l;iy/=l}const mx=ix,mz=iy,sp=5.6*Math.min(1.95,SPEED[S.tools.boots]*(1+.65*mount))*dt;const o={x:P.x+mx*sp,z:P.z+mz*sp};collide(o,.32);for(const n of nodes)if(n.s>.5&&n.alive){const d=dist(n,o);if(d<n.I.rad+.25)push(o,n.x,n.z,n.I.rad+.25,d)}
    if(ter.walk(o.x,o.z)){P.x=o.x;P.z=o.z}else if(ter.walk(o.x,P.z))P.x=o.x;else if(ter.walk(P.x,o.z))P.z=o.z;P.ry=turn(P.ry,Math.atan2(mx,mz),dt*13);moving=true;P.still=0}else P.still=(P.still||0)+dt;
  const foe=near1(enemies,P,2.1+(enemies.length?.3:0)),gate=1-(S.bless.haste||0)*.1;
  if(foe){hand('sword');if(P.cd<=0){P.cd=.45*gate;P.swing=1;P.ry=Math.atan2(foe.x-P.x,foe.z-P.z);hurtEnemy(foe,DMG[S.tools.sword],P)}}
  else if(!fishing&&!riding()){let n=null,bd=1.25;for(const k of nodes)if(nodeOk(k)){const d=dist(k,P)-k.I.rad;if(d<bd){bd=d;n=k}}
    if(n&&!(P.payT>0)){const I=n.I;if(I.need&&S.tools.pick<I.need){label('need',n.x,n.y+2,n.z,`Needs ${['','a stone','an iron','a crystal'][I.need]} pickaxe`)}else if(!room(I.item))full(I.item);else{hand(I.tool);if(P.cd<=0){P.cd=.46*gate;P.swing=1;P.ry=Math.atan2(n.x-P.x,n.z-P.z);let a=hitNode(n,I.tool==='hand'?1:POWER[S.tools[I.tool]]);snd.play(I.tree?'chop':I.tool==='pick'?'mine':'pick');if(rnd()<(S.bless.luck||0)*.15)a++;a=give(I.item,a,n);stat('get_'+I.item,a)}}}
    else if(!P.swing)hand(null)}
  P.moving=moving;if(moving){goalsT=Math.min(goalsT,Math.max(goalsHold,time+1.2));rightT=Math.min(rightT,time+1.2)}const A=P.A;A.root.position.set(P.x,ter.at(P.x,P.z),P.z);A.root.rotation.y=P.ry;animPerson(A,moving&&!mount,P.swing,dt);if(mount>0){A.body.position.y=mount*1.12+(moving?Math.abs(Math.sin(time*15))*.1:0);A.ll.rotation.set(-1.1*mount,0,-.35*mount);A.lr.rotation.set(-1.1*mount,0,.35*mount);A.al.rotation.x=A.ar.rotation.x=-.9*mount}else{A.ll.rotation.z=A.lr.rotation.z=0}if(fishing)A.ar.rotation.x=-.75-(fishing.st==='fight'&&fishing.hold?.35:0);A.root.visible=!(P.inv>0&&Math.floor(time*10)%2)}
function interact(dt){ // pads, signs, chests
  near=null;let bd=1.55;const c=(o,x,z,r=1.45)=>{const d=Math.hypot(P.x-x,P.z-z);if(d<r&&d<bd){bd=d;near=o}};
  if(S.map==='home')for(const b of S.b){if(SMALL[b.t]&&b.done&&!b.ruin)continue;const p=padOf(b);c({b,x:p.x,z:p.z,pay:!b.done||b.ruin||!!b.up},p.x,p.z,1.45)}for(const s of signs)c({sign:s,x:s.x,z:s.z,pay:true},s.x,s.z);const qv=villagerQ();if(qv)c({q:1,x:qv.x,z:qv.z},qv.x,qv.z,1.9);if(mer?.here)c({mer:1,x:mer.x,z:mer.z},mer.x,mer.z);if(landing)c({land:1,x:landing.x,z:landing.z},landing.x,landing.z);
  if(treasure&&dist(treasure,P)<1.3){treasure.dig=(treasure.dig||0)+dt;label('dig',treasure.x,1.6,treasure.z,'Digging '+Math.min(100,Math.round(treasure.dig/1.5*100))+'%');if(rnd()<.2)burst(treasure.x,.3,treasure.z,['#c9a070','#e7c89a'],2,2);if(treasure.dig>1.5){let n=12+Math.floor(rnd()*18)+S.lvl*3;if(treasure.big){S.maps--;n=130+Math.floor(rnd()*90)+S.lvl*5;give('gem',2,treasure)}give('coin',n,treasure);if(rnd()<.45)give('gem',1,treasure);toast('Treasure!','+'+n+' coins');snd.play('build');stat('treasure');treasure.m.removeFromParent();treasure=null;treT=70+rnd()*50}}
  P.act-=dt;if(!near||P.act>0||P.dead)return;const{b,sign,land}=near;
  const payInto=(o,cost,done)=>{for(const i in cost){const rem=cost[i]-(o.paid?.[i]||0);if(rem>0&&have(i)>0){const n=Math.min(have(i),rem,Math.max(1,Math.ceil(cost[i]/14)));take(i,n);(o.paid??={})[i]=(o.paid[i]||0)+n;fly(i,P,near);snd.play('drop');P.act=.07;P.payT=.3;break}}if(Object.keys(cost).every(i=>(o.paid?.[i]||0)>=cost[i])){done();return true}};
  if(sign){if(sign.lock){return}if(!rising&&P.still>.1)payInto(sign.p.L,sign.p.price,()=>{delete sign.p.L.paid;raise(sign.p)});return}
  if(land){let any=false;if(hasStore())for(const i in S.pack){S.store[i]=(S.store[i]||0)+S.pack[i];delete S.pack[i];any=true;fly(i,P,landing)}if(any){say(P,'Shipped to storehouse');hudDirty=true;snd.play('drop')}return}
  if(!b)return;
  if(!b.done){if(P.still>.15)payInto(b,costOf(b),()=>finish(b));look(b);return}
  if(b.ruin){payInto(b,repairCost(b),()=>{b.ruin=0;b.hp=BD[b.t].hp;delete b.paid;look(b);snd.play('build');syncVillagers();save()});return}
  const D=BD[b.t];
  if(b.up){const u=b.up;if(payInto(u,u.cost,()=>upDone(b))||P.payT>0)return}
  if(b.t==='hearth'&&S.tax>=1){const n=Math.floor(S.tax);S.tax-=n;give('coin',n,b);say(b,'+'+n+' tax');snd.play('coin');P.act=.5}
  if(b.t==='store'){const i=Object.keys(S.pack)[0];if(i){const n=Math.min(S.pack[i],Math.max(1,Math.ceil(packN()/10)));take(i,n);S.store[i]=(S.store[i]||0)+n;fly(i,P,b);snd.play('drop');P.act=.05}}
  if(D.conv&&!b.off){for(const i in D.conv.in){const q=b.inn?.[i]||0;if(q<cap*D.conv.in[i]&&have(i)>0){const n=Math.min(have(i),cap*D.conv.in[i]-q,D.conv.in[i]);take(i,n);(b.inn??={})[i]=q+n;fly(i,P,b);snd.play('drop');P.act=.06}}}
  if((b.out||0)>0&&outItem(b)){if(room(outItem(b))){const n=Math.min(b.out,2);const g=give(outItem(b),n,{x:b.x+Math.cos(b.r)*D.r,z:b.z-Math.sin(b.r)*D.r});b.out-=g;if(g)snd.play('pick');look(b);P.act=.06}else full(outItem(b))}}
let treT=25;
const rangeOf=b=>(TOWERS[b.k]||TOWERS.arrow).range+((b.lv||1)-1)*.5;
const bolts=[],boltM=new T.MeshBasicMaterial({color:'#fff3a8'}),boltG=new T.BoxGeometry(1,.09,.09);
function bolt(a,b){let p=new T.Vector3(a.x,ter.at(a.x,a.z)+a.h,a.z);const q=new T.Vector3(b.x,ter.at(b.x,b.z)+.7,b.z),n=4,s=p.clone();for(let i=1;i<=n;i++){const t=s.clone().lerp(q,i/n);if(i<n)t.add(new T.Vector3((rnd()-.5)*.9,(rnd()-.5)*.9,(rnd()-.5)*.9));const m=new T.Mesh(boltG,boltM),d=t.clone().sub(p);m.scale.x=d.length();m.position.copy(p).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),d.normalize());world.add(m);bolts.push({m,t:.16});p=t}}
const rangeM=new T.Mesh(new T.RingGeometry(.985,1,72).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.7,depthWrite:false,depthTest:false}));rangeM.visible=false;scene.add(rangeM);
function towerView(dt){for(let i=bolts.length;i--;)if((bolts[i].t-=dt)<=0){bolts[i].m.removeFromParent();bolts.splice(i,1)}const b=near?.b?.t==='tower'?near.b:null;rangeM.visible=!!b;if(b){rangeM.position.set(b.x,ter.at(b.x,b.z)+.35,b.z);rangeM.scale.setScalar(rangeOf(b))}}
function buildingsTick(dt){const mill=on('windmill'),rate=(1+(S.bless.haste||0)*.05)*(mill?1.5:1);let ch=null;
  for(const b of S.b){if(!b.done||b.ruin)continue;const D=BD[b.t],V=S.map==='home'?vis.get(b.id):null;
    if(D.conv){const ok=(b.out||0)<cap&&Object.entries(D.conv.in).every(([i,n])=>(b.inn?.[i]||0)>=n);if(ok){b.pt=(b.pt||0)+dt*speedOf(b)*rate;if(V&&frame%26===0)burst(b.x,D.r>1.7?2.6:2,b.z,b.t==='sawmill'?C.plank:'#eceff2',1,1,.9);if(b.pt>=D.conv.time){b.pt=0;for(const i in D.conv.in)b.inn[i]-=D.conv.in[i];b.out=(b.out||0)+1;stat('get_'+D.conv.out);if(V)look(b)}}}
    if(D.field){for(let i=0;i<9;i++){b.cells[i]=Math.min(1,b.cells[i]+dt*(mill?2:1)/(40+i*2));if(V){V.cells[i].scale.y=.1+1.15*b.cells[i];if(b.cells[i]>=1){const p=cellPos(b,i);if(Math.hypot(P.x-p.x,P.z-p.z)<.95&&room('wheat')){b.cells[i]=0;const n=give('wheat',2,p);stat('get_wheat',n);snd.play('pick');burst(p.x,.6,p.z,C.gold,4,2,.6)}}}}}
    if(b.t==='tower'&&V&&enemies.length){b.cd=(b.cd||0)-dt;if(b.cd<=0){const W=TOWERS[b.k]||TOWERS.arrow,rg=rangeOf(b);let e=null;for(const o of enemies)if(o.hp>0&&dist(o,b)<rg&&(!e||(W.slow&&(o.slow>0)!==(e.slow>0)?!(o.slow>0):(o.rem??99)<(e.rem??99))))e=o;
      if(e){b.cd=W.cd/speedOf(b);const dm=W.dmg*speedOf(b)*(1+.25*(S.bless.aim||0))*(on('castle')?1.5:1),from={x:b.x,z:b.z,h:W.chain?4.6:3.8};snd.play('shoot');
        if(W.splash)shots.push(shot('rock',from,e,()=>{burst(e.x,ter.at(e.x,e.z)+.4,e.z,[C.stone,'#e7d3a8','#ffffff'],12,4,1.1);snd.play('boom');for(const o of enemies.filter(o=>dist(o,e)<W.splash+.2*(b.lv||1)))hurtEnemy(o,dm,e)}));
        else if(W.slow)shots.push(shot('#a5e2ff',from,e,()=>{e.slow=W.slow+.3*(b.lv||1);hurtEnemy(e,dm)}));
        else if(W.chain){let a=from,c=e;const hit=new Set();for(let i=0;i<W.chain&&c;i++){hit.add(c);bolt(a,c);const q=c;hurtEnemy(q,dm*(1-i*.12));a={x:q.x,z:q.z,h:.7};c=near1(enemies.filter(o=>!hit.has(o)&&o.hp>0),q,4.5)}}
        else shots.push(shot('arrow',from,e,()=>hurtEnemy(e,dm)))}}}
    if(!raid.on&&b.hp<D.hp)b.hp=Math.min(D.hp,b.hp+dt*2);
    if(V?.spin)V.spin.rotation.z+=dt*.9;if(V){if(V.pop>0){V.pop=Math.max(0,V.pop-dt*2);const s=1+Math.sin(V.pop*9)*V.pop*.18,l=bigger(b);V.in.scale.set(l*(2-s),l*s,l*(2-s))}if(b.hp<D.hp-.5&&dist(b,P)<22)label('b'+b.id,b.x,3.2,b.z,`<i style="width:${(b.hp/D.hp*100).toFixed(0)}%"></i>`,'hp')}}
  const pp=pop();if(pp){S.tax=Math.min(60+pp*15,S.tax+dt*(pp*1.2+charmNow*.12)/60)}}
let charmNow=0;

// ---------- big projects ----------
const on=t=>S.b.some(b=>b.t===t&&b.done&&!b.ruin),costOf=b=>BD[b.t].stages?BD[b.t].stages[b.stage||0]:baseCost(b);

// ---------- horse and pets ----------
const PET={horse:{name:'Horse',cost:250,desc:'Run a little and it comes to carry you. 65% faster.'},dog:{name:'Dog',cost:150,desc:'Bites raiders and sniffs out treasure twice as often.'},cat:{name:'Cat',cost:120,desc:'Brings you a fish every minute.'},parrot:{name:'Parrot',cost:350,desc:'Talks up your goods. 25% more coins at the market.'}};
let horse=null,pet=null,mount=0,run=0,catT=60;
const riding=()=>mount>.5;
function syncPets(){horse?.H.root.removeFromParent();pet?.m.removeFromParent();horse=pet=null;mount=0;
  if(S.pets.own.horse){horse={H:makeHorse(),x:P.x+1.6,z:P.z+.6,ry:0};if(!ter.walk(horse.x,horse.z)){horse.x=P.x;horse.z=P.z}world.add(horse.H.root)}
  const k=S.pets.on;if(k&&S.pets.own[k]){pet={k,m:M('p_'+k,PETS[k]),x:P.x-1,z:P.z+.8,ry:0,cd:0,wait:1};if(!ter.walk(pet.x,pet.z)){pet.x=P.x;pet.z=P.z}world.add(pet.m)}}
function petsTick(dt){
  if(horse){const h=horse,H=h.H;run=P.moving&&!P.swing&&!fishing&&!P.dead?run+dt:P.moving&&!P.swing?run:0;const want=S.pets.ride!==false&&run>1.1&&!near1(enemies,P,5);const was=mount;mount=clamp(mount+(want?dt*4:-dt*6),0,1);
    if(want&&!was){if(dist(h,P)>1.5)burst(h.x,ter.at(h.x,h.z)+.5,h.z,['#e7d3a8','#ffffff'],8,2);snd.play('horse')}let mv=false;
    if(mount>0){h.x=P.x;h.z=P.z;h.ry=P.ry;mv=P.moving;if(mv&&frame%7===0)burst(P.x-Math.sin(P.ry)*.8,ter.at(P.x,P.z)+.1,P.z-Math.cos(P.ry)*.8,'#e7d3a8',1,1.2,.8);if(mount<=0){h.x=P.x+Math.cos(P.ry)*1.2;h.z=P.z-Math.sin(P.ry)*1.2}}
    else{const d=dist(h,P);if(d>22){h.x=P.x;h.z=P.z}else if(d>4.5||h.go){h.go=d>2.4;h.moving=false;moveTo(h,P.x,P.z,d>9?9:5,dt);mv=h.moving}else if(d<1.1){moveTo(h,h.x+(h.x-P.x||1),h.z+(h.z-P.z),2.5,dt);mv=true}}
    H.phase+=dt*(mv?15:2);const g=mv?Math.sin(H.phase):0;H.legs.forEach((l,i)=>l.rotation.x=(i===0||i===3?g:-g)*.75);H.root.position.set(h.x,ter.at(h.x,h.z)+Math.abs(g)*.12,h.z);H.root.rotation.y=h.ry;H.m.rotation.x=g*.04}
  if(pet){const p=pet,d=dist(p,P);p.cd-=dt;p.moving=false;let tx=P.x,tz=P.z,stop=1.7,sp=d>5?8.5:4;
    if(p.k==='dog'){const e=near1(enemies,P,9);if(e){tx=e.x;tz=e.z;stop=1.1;sp=6;if(dist(p,e)<1.5&&p.cd<=0){p.cd=.9;hurtEnemy(e,2+S.lvl*.35,p)}}else if(treasure&&dist(treasure,P)<18){tx=treasure.x;tz=treasure.z;stop=.9;sp=6;if(dist(p,treasure)<1.4&&p.cd<=0){p.cd=1.6;say(p,'Woof!')}}}
    if(p.k==='cat'){catT-=dt;if(catT<=0){catT=60;if(room('fish')){give('fish',1,p);stat('get_fish');say(p,'Meow! A fish')}}}
    if(d>20){p.x=P.x;p.z=P.z}const q=Math.hypot(tx-p.x,tz-p.z);if(q>stop)moveTo(p,tx,tz,sp,dt);const fly_=p.k==='parrot';
    p.m.position.set(p.x,ter.at(p.x,p.z)+(fly_?1.7+Math.sin(time*(p.moving?12:3))*.12:p.moving?Math.abs(Math.sin(time*13))*.16:0),p.z);p.m.rotation.y=p.ry;p.m.rotation.x=p.moving?Math.sin(time*13)*.12:0}}
function petSheet(){snd.play('tap');const o=S.pets.own;sheet('Stable',Object.entries(PET).map(([k,p])=>{const has=o[k],ph=k==='parrot'&&!has;let act;
    if(ph)act='<p>Only the travelling merchant sells this one.</p>';else if(!has)act=costRow({coin:p.cost})+`<div class="acts"><button data-buy="${k}" ${S.coins<p.cost?'disabled':''}>Buy</button></div>`;
    else if(k==='horse')act=`<div class="acts"><button class="${S.pets.ride===false?'':'alt'}" data-ride="1">${S.pets.ride===false?'Ride again':'Walk instead'}</button></div>`;else act=`<div class="acts"><button class="${S.pets.on===k?'alt':''}" data-on="${k}">${S.pets.on===k?'Leave at home':'Take along'}</button></div>`;
    return `<div class="card">${img(k)}<div><b>${p.name}</b><p>${p.desc}</p>${act}</div></div>`}),e=>{const d=e.closest('button')?.dataset;if(!d)return;
    if(d.buy&&!o[d.buy]&&S.coins>=PET[d.buy].cost){S.coins-=PET[d.buy].cost;o[d.buy]=1;if(d.buy!=='horse')S.pets.on=d.buy;snd.play('level');closeSheet();toast(PET[d.buy].name+' joins you',PET[d.buy].desc);syncPets();save()}else if(d.ride){S.pets.ride=S.pets.ride===false;save()}else if(d.on){S.pets.on=S.pets.on===d.on?null:d.on;syncPets();save()}},petSheet)}

// ---------- travelling merchant ----------
let mer=null,track=null;
function makeDeals(){const L=S.lvl,out=[],shuffle=a=>a.map(v=>[rnd(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
  const made=['plank','berry','fish','wheat','brick','bread','ingot','shroom','stew','jewel'].filter(i=>S.stats['get_'+i]),w=pick(made.length?made:['berry']),wn=ITEMS[w].price>30?3:8+Math.floor(rnd()*3)*4;out.push({k:'want',i:w,n:wn,c:Math.round(ITEMS[w].price*wn*2.2)});
  const goods=['plank','brick','iron',...(L>=5?['ingot','bread']:[]),...(L>=8?['crystal']:[]),...(L>=15?['amber']:[])];for(const i of shuffle(goods).slice(0,2)){const n=ITEMS[i].price>10?6:15;out.push({k:'sell',i,n,c:Math.round(ITEMS[i].price*n*1.7)})}
  out.push({k:'sell',i:'gem',n:2,c:110});out.push(...shuffle([{k:'map',c:90},{k:'bait',c:60},...(S.pets.own.parrot?[]:[{k:'parrot',c:PET.parrot.cost}])]).slice(0,2));return out}
const DEAL={map:['Treasure map','Marks a big buried chest on your island.','map'],bait:['Golden bait','Your next 6 fish are far more often rare ones.','bait'],parrot:['Parrot',PET.parrot.desc,'parrot']};
function merArrive(quiet){let best=null;for(let i=0;i<32;i++){const a=(quiet&&S.mer.a!=null&&i===0)?S.mer.a:rnd()*6.28;let x=0,z=0,k=0;while(ter.walk(x,z)&&k++<140){x+=Math.cos(a)*.5;z+=Math.sin(a)*.5}const sx=x-Math.cos(a)*2.4,sz=z-Math.sin(a)*2.4;if(k>=140||!ter.walk(sx,sz)||!wet(x+Math.cos(a)*2.5,z+Math.sin(a)*2.5))continue;if(S.b.some(b=>Math.hypot(b.x-sx,b.z-sz)<BD[b.t].r+2.2||dist(padOf(b),{x:sx,z:sz})<2.8)||signs.some(s=>Math.hypot(s.x-sx,s.z-sz)<3))continue;best={a,sx,sz,x,z};break}
  if(!best){S.mer.t=20;return}S.mer.a=best.a;const ca=Math.cos(best.a),sa=Math.sin(best.a),g=new T.Group(),st=M('stall',PROPS.stall),P2=makePerson({top:'#7e63b0',scarf:C.gold,hat:'cap',cap:C.gold,hair:'#d9d3cc',leg:'#4a3f63'}),bt=M('boat',PROPS.boat);
  const face=Math.PI/2-best.a+Math.PI,y=ter.at(best.sx,best.sz);st.position.set(best.sx,y,best.sz);st.rotation.y=face;P2.root.position.set(best.sx+ca*.8,y,best.sz+sa*.8);P2.root.rotation.y=face;const pad=new T.Mesh(ringG,padMat);const px=best.sx-ca*1.7,pz=best.sz-sa*1.7;pad.position.set(px,ter.at(px,pz)+.12,pz);pad.scale.setScalar(1.15);g.add(st,P2.root,bt,pad);world.add(g);
  mer={a0:best.a,x:px,z:pz,g,bt,P2,pad,ca,sa,bx:best.x+ca*2.6,bz:best.z+sa*2.6,k:quiet?1:0,st};for(const n of nodes)if(Math.hypot(n.x-best.sx,n.z-best.sz)<2){n.block=true}
  if(!quiet){S.mer.left=170;S.mer.deals=makeDeals();toast('A merchant is landing','Tap the boat button to find them',4);snd.play('merchant')}}
function merLeave(){mer?.g.removeFromParent();mer=null;S.mer.left=0;S.mer.deals=null;S.mer.t=on('lighthouse')?170:340;if(track==='mer')track=null;blockNodes();hudDirty=true}
function merTick(dt){if(S.map!=='home'||S.lvl<2)return;const m=S.mer;if(!mer){if(m.left>0){merArrive(true);return}if(raid.on||S.raid.t>=0&&S.raid.t<25)return;m.t-=dt;if(m.t<=0&&!rising)merArrive();return}
  mer.k=Math.min(1,mer.k+dt/3.5);if(!raid.on)m.left-=dt;let k=1-Math.pow(1-mer.k,2);if(m.left<3)k=Math.max(0,m.left/3);const far=(1-k)*34;mer.bt.position.set(mer.bx+mer.ca*far,WATER-.05+Math.sin(time*1.5)*.08,mer.bz+mer.sa*far);mer.bt.rotation.y=Math.PI/2-mer.a0;const here=mer.k>=1&&m.left>3;mer.st.visible=mer.P2.root.visible=mer.pad.visible=here;mer.here=here;animPerson(mer.P2,false,0,dt);if(m.left<=0)merLeave()}
function merSheet(){snd.play('tap');const d=S.mer.deals||[];sheet('Travelling merchant',d.map((o,i)=>{const w=o.k==='want',s=o.k==='sell',D=DEAL[o.k];const title=w?`Wants ${o.n} ${ITEMS[o.i].name.toLowerCase()}`:s?`${o.n} ${ITEMS[o.i].name.toLowerCase()}`:D[0],desc=w?`Pays ${o.c} coins, double the market price. You have ${have(o.i)}.`:s?(o.i==='gem'?'For blessings at the tide shrine.':'Fresh from far away.'):D[1];
    const ok=!o.done&&(w?have(o.i)>=o.n:S.coins>=o.c&&(!s||o.i==='gem'||hasStore()||(S.pack[o.i]||0)+o.n<=packCap()));return `<div class="card ${o.done?'lock':''}">${img(w||s?o.i:D[2])}<div><b>${title}</b><p>${o.done?'Done. Thank you!':desc}</p>${o.done?'':(w?'':costRow({coin:o.c}))+`<div class="acts"><button data-o="${i}" ${ok?'':'disabled'}>${w?'Sell':'Buy'}</button></div>`}</div></div>`}),e=>{const b=e.closest('[data-o]');if(!b)return;const o=d[+b.dataset.o];if(!o||o.done)return;
    if(o.k==='want'){if(have(o.i)<o.n)return;take(o.i,o.n);S.coins+=o.c;stat('earn',o.c)}else{if(S.coins<o.c)return;S.coins-=o.c;if(o.k==='sell')give(o.i,o.n);else if(o.k==='map'){S.maps=(S.maps||0)+1;treasure?.m.removeFromParent();treasure=null;treT=0}else if(o.k==='bait')S.bait=(S.bait||0)+6;else if(o.k==='parrot'){S.pets.own.parrot=1;S.pets.on='parrot';syncPets()}}
    o.done=1;stat('trade');snd.play(o.k==='parrot'?'level':'coin');save()},merSheet)}

// ---------- goals ----------
const gkey=g=>g.k==='get'?'get_'+g.i:g.k==='visit'?'visit_'+g.m:g.k;
function goalVal(g){switch(g.k){case'build':return built(g.b).length;case'craft':{const r=RECIPES[g.r];return S.tools[r.tool]>=r.tier?1:0}case'charm':return charmNow;case'land':return Object.values(S.land.home).filter(l=>l.o).length-2;case'towerk':return built('tower').some(b=>b.k===g.v)?1:0;case'pop':return pop();case'rank':return Math.max(0,...built(g.b).map(b=>b.lv||1));case'album':return Object.keys(S.album).length;default:return (S.stats[gkey(g)]||0)-(g.rel?S.base[gkey(g)]||0:0)}}
const goalN=g=>g.n||1,goalOk=g=>goalVal(g)>=goalN(g);
const whereIs=i=>{const raw=RAW[i]||i,o=ORE[raw];if(!o||S.map!=='home'||RAW[i]&&!S.b.some(b=>b.done&&BD[b.t].conv?.out===i))return '';return built('dock').length?` ${o[1]} on ${MAPS[o[0]].name}. Follow the arrow to your dock and press Sail.`:` ${o[1]} on another island. Build a dock first, then sail there.`};
const curGoal=()=>level().goals.find(g=>!goalOk(g));
const site=t=>t==='tower'?bestTower():S.b.find(b=>b.t===t&&!b.done);
let bestT=null,bestK='';
// the empty tower place that covers the most of the next raid's road
function bestTower(){const l=S.b.filter(b=>b.t==='tower'&&!b.done),k=S.raid.n+':'+l.map(b=>b.id);if(k===bestK&&bestT&&!bestT.done)return bestT;bestK=k;if(S.map!=='home'||!l.length)return bestT=l[0];const pt=[];for(const g of raidPlan().gates)for(let d=0;d<g.pts[0].rem;d+=3)pt.push(along(g.pts,d));const sc=b=>(Object.keys(b.paid||{}).length?50:0)+pt.filter(p=>dist(p,b)<9).length-near4(LOTS.tower[b.lot].split(' ')[0],'0,0')*1.5;return bestT=l.map(b=>[sc(b),b]).sort((a,b)=>b[0]-a[0])[0][1]}
const nearestNode=item=>{let b=null,d=1e9;for(const n of nodes)if(nodeOk(n)&&n.I.item===item){const k=dist(n,P);if(k<d){d=k;b=n}}return b};
function lack(cost,paid){for(const i in cost){const r=cost[i]-(paid?.[i]||0);if(have(i)<(paid&&ITEMS[i].price&&!hasStore()?Math.min(r,packCap()):r))return i}}
const dockPos=()=>built('dock')[0]?padOf(built('dock')[0]):lotTarget('dock');
function source(i){ // where to go to get an item
  if(!i)return null;if(S.map!=='home'){const raw=(i,d)=>{const n=nearestNode(i);if(n)return n;const r=d<4&&Object.values(BD).find(b=>b.conv?.out===i)?.conv.in;if(r)for(const k of Object.keys(r).sort((a,b)=>have(a)-have(b)))if(have(k)<Math.min(20,packCap())){const n=raw(k,d+1);if(n)return n}return null};return raw(i,0)||landing}
  const cv=S.b.find(b=>b.done&&!b.ruin&&BD[b.t].conv?.out===i);if(cv){if((cv.out||0)>0||Object.entries(BD[cv.t].conv.in).every(([k,n])=>(cv.inn?.[k]||0)>=n))return padOf(cv);const l=Object.keys(BD[cv.t].conv.in).find(k=>have(k)+(cv.inn?.[k]||0)<BD[cv.t].conv.in[k]);return l?source(l):padOf(cv)}
  const rv=S.b.find(b=>b.done&&b.ruin&&BD[b.t].conv?.out===i);if(rv){const l=lack(repairCost(rv),rv.paid||{});return l?source(l):padOf(rv)}
  if(ORE[i])return dockPos();if(i==='wheat')return built('farm')[0]||lotTarget('farm');if(i==='fish')return [...spots].sort((a,b)=>dist(a,P)-dist(b,P))[0];const n=nearestNode(i);if(n)return n;if(i==='coin')return S.tax>5?padOf(S.b[0]):built('market')[0]&&padOf(built('market')[0]);
  const m=Object.keys(BD).find(k=>BD[k].conv?.out===i);return m?lotTarget(m):null}
// the raw item the current goal is still short of, following workshops back to their ore
function wantItem(g){let i=null;const nd=g.k==='get'&&NEED[RAW[g.i]||g.i],sl=(b,c,p)=>lack(c,p||{});if(nd>S.tools.pick)i=lack(RECIPES['pick'+nd].cost);else if(g.k==='get')i=g.i;else if(g.k==='craft')i=lack(RECIPES[g.r].cost);else if(g.k==='quest')i=S.q&&have(S.q.i)<S.q.n?S.q.i:null;
  else if(g.k==='towerk'){const s=site('tower');i=lack(TOWERS[g.v].cost,s?.k===g.v?s.paid||{}:{})}else if(['build','projects','charm','land'].includes(g.k)){const t=g.b||(g.k==='projects'?['lighthouse','windmill','castle'].find(k=>!built(k).length):null),s=t&&site(t),d=!s&&needDistrict(g,t);if(s)i=lack(costOf(s),s.paid||{});else if(d)i=lack(d.price,S.land.home[d.k]?.paid||{})}else if(g.k==='rank'||g.k==='pop'){const b=S.b.find(b=>b.up&&b.t===(g.b||'house'));if(b)i=lack(b.up.cost,b.up.paid)}
  for(let k=0;k<3&&i&&!ORE[i];k++){const c=Object.values(BD).find(b=>b.conv?.out===i)?.conv.in;if(!c)break;i=Object.keys(c).find(k=>ORE[k]&&have(k)<20)||Object.keys(c).find(k=>have(k)<c[k])}return i}
// the locked district a goal is waiting for
function needDistrict(g,t){if(g.k==='land')return DISTRICTS.find(d=>!openK(d.k)&&d.lvl<=S.lvl+1&&DISTRICTS.some(o=>openK(o.k)&&near4(o.k,d.k)===1));if(!t)return null;const n=nextLot(t);if(n<0)return null;let k=lotOf(t,n).k;if(openK(k))return null;if(!DISTRICTS.some(o=>openK(o.k)&&near4(o.k,k)===1))k=DISTRICTS.find(d=>!openK(d.k)&&near4(d.k,k)===1&&near4(d.k,'0,0')<near4(k,'0,0'))?.k||k;return DK[k]}
function buildPos(t){const s=site(t);if(s){const l=lack(costOf(s),s.paid||{});return l?source(l):padOf(s)}const p=lotTarget(t);if(p?.p){const l=lack(p.p.price,p.p.L.paid||{});return l?source(l):p}return p}
function goalPos(g){if(raid.on&&S.map==='home')return near1(enemies,P,999);const home=S.map==='home';const toBench=()=>built('bench')[0]&&padOf(built('bench')[0]);
  const nd=g.k==='get'&&NEED[RAW[g.i]||g.i];if(nd>S.tools.pick)return goalPos({k:'craft',r:'pick'+nd});
  if(!home&&g.k==='craft'){const l=lack(RECIPES[g.r].cost);return l?source(l):landing}if(!home&&!['get','camp','boss','boss2'].includes(g.k)){const i=g.k!=='visit'&&wantItem(g);return i&&nearestNode(i)||landing}
  switch(g.k){case'get':return g.i==='fish'&&!S.tools.rod?lack(RECIPES.rod.cost)?source(lack(RECIPES.rod.cost)):toBench():source(g.i);
    case'build':case'projects':return buildPos(g.b||['lighthouse','windmill','castle'].find(k=>!built(k).length));
    case'towerk':{const s=site('tower');if(!s)return null;const l=lack(TOWERS[g.v].cost,s.k===g.v?s.paid||{}:{});return l?source(l):padOf(s)}
    case'craft':{const l=lack(RECIPES[g.r].cost);return l?source(l):toBench()}case'land':{const s=signTo(neededPlot());if(!s)return null;const l=lack(s.p.price,s.p.L.paid||{});return l?source(l):s}
    case'visit':return dockPos();case'camp':case'boss':case'boss2':{if(home)return dockPos();return camps.filter(c=>c.alive&&(g.k==='camp'||c.boss===g.k)).sort((a,b)=>dist(a,P)-dist(b,P))[0]||landing}
    case'rank':{const b=built(g.b).sort((a,b)=>(b.lv||1)-(a.lv||1))[0];if(!b)return buildPos(g.b);if(b.up){const l=lack(b.up.cost,b.up.paid);if(l)return source(l)}return padOf(b)}
    case'pop':{const b=built('house').filter(b=>(b.lv||1)<7).sort((a,b)=>(a.lv||1)-(b.lv||1))[0];if(site('house'))return buildPos('house');return b?padOf(b):buildPos('house')}
    case'quest':{const v=villagerQ();return v?have(S.q.i)<S.q.n?source(S.q.i):v:null}case'trade':return mer?.here?mer:null;case'charm':return buildPos(['garden','well','house','statue','lighthouse','windmill','castle'].find(t=>BD[t].lvl<=S.lvl+1&&(site(t)||nextLot(t)>=0)));case'album':return spots[0];
    case'treasure':return treasure;case'earn':return built('market')[0]&&padOf(built('market')[0])}}
let lvlT=0;
function goalsTick(dt){lvlT-=dt;if(S.note&&time>2){S.note=0;toast('Your village is a city now','Every building moved to its own street',5)}if(lvlT>0)return;if(level().goals.every(goalOk)){const n=S.lvl+1,c=15+n*10,g=1+Math.floor(n/3);S.lvl++;S.coins+=c;S.gems+=g;P.hp=maxHp();S.base={...S.stats};lvlT=3;popGoals(6);if(S.map==='home'){ensureLots();if(!rising)makeSigns()}const un=[...DISTRICTS.filter(d=>d.lvl===S.lvl+1).map(d=>d.name+' district'),...Object.entries(TOWERS).filter(([k,d])=>k!=='arrow'&&d.lvl===S.lvl+1).map(([,d])=>d.name.toLowerCase()),...Object.values(BD).filter(b=>b.lvl===S.lvl+1).map(b=>b.name.toLowerCase())];
    toast('Level '+n+' complete',`+${c} coins, +${g} gem${g>1?'s':''}`+(un.length?'. New: '+un.join(', '):''),4.5);snd.play('level');for(let i=0;i<4;i++)burst(P.x,2,P.z,[C.roof,C.gold,'#ffffff',C.roof2,'#c39cff'],16,6);hudDirty=true;save()}}

// ---------- HUD ----------
let hudDirty=true;
// Goals and bag stay small and pop out by themselves when something changes, or when tapped.
let goalsT=0,goalsHold=0,rightT=0,okSeen='',seenPack={},recent={};
function popGoals(t){if(raid.on)return;goalsT=Math.max(goalsT,time+t);goalsHold=time+t;hudDirty=true}
$('goals').firstElementChild.onclick=()=>{snd.play('tap');goalFocus=3;goalsHold=0;goalsT=time<goalsT?0:time+9;hudDirty=true};$('goals').lastElementChild.onclick=e=>{snd.play('tap');if(e.target.closest('.ask')){track=track==='quest'?null:'quest';if(track)say(P,'Follow the arrow')}goalsHold=0;goalsT=0};
$('coins').onclick=()=>{snd.play('tap');rightT=time<rightT?0:time+9;hudDirty=true};
function syncHud(){hudDirty=false;charmNow=buildingCharm();const L=level(),cur=curGoal(),val=g=>Math.floor(clamp(goalVal(g),0,goalN(g)));
  const oks=S.lvl+':'+L.goals.filter(goalOk).length;if(okSeen&&oks!==okSeen)popGoals(3);okSeen=oks;
  $('goals').firstElementChild.innerHTML=`<b>${S.lvl+1}</b><span>${cur?cur.t:'Level complete'}</span>`+(cur&&goalN(cur)>1?`<i>${val(cur)}/${goalN(cur)}</i>`:'');
  $('goals').lastElementChild.innerHTML=`<h2>${L.name}</h2><ul>`+L.goals.map(g=>`<li class="${goalOk(g)?'ok':g===cur?'on':''}"><span>${g.t}</span>${goalN(g)>1&&!goalOk(g)?`<b>${val(g)}/${goalN(g)}</b>`:''}</li>`).join('')+`</ul>`+(cur&&goalHint(cur)?`<p>${goalHint(cur)}</p>`:'')+(S.q?`<button class="ask">${S.q.who} asks for ${S.q.n} ${ITEMS[S.q.i].name.toLowerCase()}. ${track==='quest'?'Stop following':'Show me'}</button>`:'');
  $('coins').innerHTML=img('coin')+Math.floor(S.coins);$('gems').innerHTML=img('gem')+S.gems;$('charm').innerHTML=img('charm')+charmNow;$('pop').innerHTML=img('people')+freePop+' free of '+pop();$('pop').hidden=!pop();
  for(const i in S.pack)if(S.pack[i]!==seenPack[i])recent[i]=time+2.6;seenPack={...S.pack};const all=time<rightT,rows=Object.entries(S.pack).filter(([i])=>all||recent[i]>time);
  $('bag').hidden=!rows.length;$('bag').innerHTML=(all?`<div>Bag, ${packCap()} each</div>`:'')+rows.map(([i,c])=>`<div class="row ${c>=packCap()?'full':''}">${img(i)}${c}</div>`).join('');
  $('build').innerHTML=img('hammer')+'Build';syncLoad()}
function goalHint(g){const nd=g.k==='get'&&NEED[RAW[g.i]||g.i];if(nd>S.tools.pick)return 'First craft the '+RECIPES['pick'+nd].name.toLowerCase()+'. '+goalHint({k:'craft',r:'pick'+nd,h:'You have everything for it. Go to the workbench.'});
  if(g.k==='build'){const n=BD[g.b].name.toLowerCase(),s=site(g.b);if(s){const l=lack(costOf(s),s.paid||{});return l?`Get more ${ITEMS[l].name.toLowerCase()} and bring it to the ${n} ring.${whereIs(l)}`:`Follow the arrow and stand on the ring of the ${n}.`}const d=needDistrict(g,g.b);if(d){const l=lack(d.price,S.land.home[d.k]?.paid||{});return `The ${n} needs the ${d.name} district. `+(l?`Get more ${ITEMS[l].name.toLowerCase()} to open it.${whereIs(l)}`:'Pay at the sign the arrow shows you.')}}
  if(g.k==='towerk'){const s=site('tower'),l=lack(TOWERS[g.v].cost,s?.k===g.v?s.paid||{}:{});if(l)return `It needs ${ITEMS[l].name.toLowerCase()}.${whereIs(l)}`;return s?.k===g.v?'Stand on its ring to deliver.':g.h}
  if(g.k==='craft'){const l=lack(RECIPES[g.r].cost);if(l)return `You still need ${ITEMS[l].name.toLowerCase()}.${whereIs(l)}`+(l==='plank'?' The sawmill makes them.':'')}
  if(g.k==='get'){const raw=RAW[g.i]||g.i,o=ORE[raw];if(o&&(!RAW[g.i]||have(raw)<2)){if(S.map==='home'){const w=whereIs(g.i).trim();if(w)return w}else if(S.map===o[0])return 'Follow the arrow. '+(g.i===raw?g.h:'')}
    if(g.i==='fish'&&!S.tools.rod){const l=lack(RECIPES.rod.cost);return 'First craft a fishing rod at the workbench. '+(l?`You still need ${ITEMS[l].name.toLowerCase()}.`:'You have everything for it.')}}
  if(g.k==='charm'){const t=['garden','well','house'].find(t=>site(t));if(t){const l=lack(costOf(site(t)),site(t).paid||{});return l?`Get ${ITEMS[l].name.toLowerCase()} for the next ${BD[t].name.toLowerCase()}. Every building adds charm.`:`Stand on the ring of the ${BD[t].name.toLowerCase()}.`}}
  if(g.k==='quest'&&S.q)return `${S.q.who} asks for ${S.q.n} ${ITEMS[S.q.i].name.toLowerCase()}.`;return g.h}
function buttons(){const mb=$('merch');mb.hidden=!mer;if(mer){const t=mer.here?''+Math.floor(S.mer.left/60)+':'+String(Math.floor(S.mer.left%60)).padStart(2,'0'):'Merchant';if(mb.t!==t){mb.t=t;mb.innerHTML=img('boat')+t}mb.classList.toggle('on',track==='mer')}
  let a=null,m=null;if(near&&!fishing){const b=near.b;if(near.land)a=['boat','Sail',sailSheet];if(near.mer)a=['coin','Trade',merSheet];if(near.q)a=['people','Talk',questSheet];
    if(b&&b.done&&!b.ruin){a={bench:['axe1','Craft',craftSheet],market:['coin','Sell',marketSheet],dock:['boat','Sail',sailSheet],shrine:['gem','Bless',shrineSheet],store:['store','Stock',storeSheet],stable:['horse','Pets',petSheet]}[b.t]||null;if(b.t==='tower')m=['tower','Tower',()=>towerSheet(b)];else if(canUp(b)||b.up||BD[b.t].conv||BD[b.t].jobs)m=[b.t,'Manage',()=>manageSheet(b)]}else if(b?.t==='tower'&&!b.done)a=[geoKey(b),'Choose',()=>towerSheet(b)]}
  if(fishing)a=fishing.st==='card'?null:['rod','Stop',stopFish];else if(!a&&!P.dead&&S.tools.rod&&shore)a=['fish','Fish',()=>startFish()];set($('act'),a);set($('manage'),m);
  const r=$('raid');let t='';if(S.map==='home'){if(raid.on)t='Wave '+Math.max(1,raid.wave)+'/'+raid.plan.waves.length+', '+raidersLeft()+' left<br>Hearth '+Math.max(0,Math.ceil(S.b[0].hp/BD.hearth.hp*100))+'%';else if(S.raid.t>=0&&S.lvl>=3)t=(S.raid.t<=30?'Raid in ':'')+Math.floor(S.raid.t/60)+':'+String(Math.floor(S.raid.t%60)).padStart(2,'0')}r.hidden=!t||!!fishing&&!raid.on&&S.raid.t>30;$('build').hidden=S.map!=='home'||!!fishing;if(r.t!==t){r.t=t;r.innerHTML=img('crab')+t}r.className=!raid.on&&S.raid.t>30?'calm':''}
function set(e,a){const k=a?a[0]+a[1]:'';if(e.k!==k){e.k=k;e.hidden=!a;if(a)e.innerHTML=img(a[0])+a[1]}e.fn=a?.[2]}
$('act').onclick=()=>$('act').fn?.();$('manage').onclick=()=>$('manage').fn?.();$('build').onclick=()=>buildSheet();let goalFocus=0;
$('raid').onclick=()=>{if(raid.on||S.raid.n<1&&S.raid.t>0&&S.lvl<3)return;const pl=raidPlan(),c={};pl.waves.flat().forEach(t=>c[t]=(c[t]||0)+1);laneShow=time+25;sheet('Raid '+(S.raid.n+1),[`<div class="card">${img('crab')}<div><b>${pl.waves.length} waves</b><p>${Object.entries(c).map(([t,n])=>t==='king'?EName[t]:n+' '+EName[t]).join(', ')}.</p></div></div>`,`<div class="card">${img('map')}<div><b>Where they land</b><p>${[...new Set(pl.gates.map(g=>DK[g.k].name))].join(', ')}. Red arrows and banners show the road.</p></div></div>`,`<div class="card">${img('coin')}<div><b>Call them now?</b><p>Starting early pays 50% more coins.</p><div class="acts"><button data-go="1">Call them</button><button class="alt" data-go="0">Not yet</button></div></div></div>`],e=>{const g=e.closest('[data-go]');if(!g)return;closeSheet();if(g.dataset.go==='1'){raid.early=true;startRaid()}})};

// ---------- sheets ----------
let sheetFn=null,redraw=null;
function sheet(title,cards,fn,again){$('sheet').querySelector('h2').textContent=title;const st=$('list').scrollTop;$('list').innerHTML=cards.join('');if(!$('sheet').hidden)$('list').scrollTop=st;$('sheet').hidden=false;sheetFn=fn;redraw=again;paused=true;joyEnd();for(const k in keys)keys[k]=false}
function closeSheet(){$('sheet').hidden=true;paused=false;hudDirty=true}
$('close').onclick=closeSheet;$('list').onclick=e=>{const t=e.target;sheetFn?.(t);if(!$('sheet').hidden)redraw?.()};
const costRow=c=>`<div class="cost">${Object.entries(c).map(([i,n])=>`<span class="${have(i)<n?'no':''}">${img(i)}${n}</span>`).join('')}</div>`;
function buildSheet(){snd.play('tap');const lk=d=>d.lvl>S.lvl+1,full=k=>nextLot(k)<0&&!site(k),list=Object.entries(BD).filter(([,d])=>!d.hidden).sort((a,b)=>lk(a[1])-lk(b[1])||full(a[0])-full(b[0])||a[1].lvl-b[1].lvl);
  const cards=l=>l.map(([k,d])=>{const st=site(k),n=built(k).length,land=!st&&!lk(d)&&!full(k),off=lk(d)||full(k);
    return `<button class="card ${off?'lock':''}" data-b="${off?'':k}">${img(k)}<div><b>${d.name}${d.max>1&&n?` ${n}/${d.max}`:''}</b><p>${lk(d)?'Unlocks at level '+d.lvl:full(k)?d.stages?'Finished. '+d.bonus:'All built. Upgrade them at their rings.':d.bonus||d.desc}</p>${off?'':land?'<p>Needs ${DK[lotOf(k,nextLot(k)).k].name}. Tap to see where.</p>':(d.stages?`<p>Stage ${(st?.stage||0)+1} of ${d.stages.length}</p>`:'')+`<div class="cost">${st?costHtml(costOf(st),st.paid):''}</div>`}</div></button>`});
  const ds=DISTRICTS.filter(d=>!openK(d.k)),dc=ds.slice(0,3).map(d=>{const lo=d.lvl>S.lvl+1;return `<button class="card ${lo?'lock':''}" data-d="${lo?'':d.k}">${img('map')}<div><b>${d.name}</b><p>${lo?'Unlocks at level '+d.lvl+'. ':''}${d.info}</p>${lo?'':`<div class="cost">${costHtml(d.price,S.land.home[d.k]?.paid)}</div>`}</div></button>`});
  sheet('City',[...(ds.length?[`<h3 style="margin-top:0">New districts, ${DISTRICTS.length-ds.length} of ${DISTRICTS.length} open</h3>`,...dc]:[]),'<h3>Buildings</h3><p style="grid-column:1/-1;margin:0 4px">Tap one and the arrow shows you its place.</p>',...cards(list.filter(x=>!x[1].stages)),'<h3>Big projects</h3>',...cards(list.filter(x=>x[1].stages))],e=>{const dk=e.closest('[data-d]')?.dataset.d;if(dk){track={d:dk};closeSheet();say(P,'Follow the arrow');return}const k=e.closest('[data-b]')?.dataset.b;if(k){track={t:k};closeSheet();say(P,'Follow the arrow')}})}
function towerSheet(b){snd.play('tap');const c=[];
  if(b.done&&!b.up&&(b.lv||1)<maxLv(b)){const u=upCost(b);c.push(`<div class="card">${img(geoKey(b))}<div><b>Upgrade to rank ${(b.lv||1)+1} of ${maxLv(b)}</b><p>Hits harder, faster and further. Start it, then bring the goods to the ring.</p>${costRow(u)}<div class="acts"><button data-a="up">Start upgrade</button></div></div></div>`)}
  else if(b.up)c.push(`<div class="card">${img(geoKey(b))}<div><b>Upgrade started</b><p>Still needed:</p><div class="cost">${costHtml(b.up.cost,b.up.paid)}</div><div class="acts"><button class="alt" data-a="noup">Cancel and get it back</button></div></div></div>`);
  for(const [k,d] of Object.entries(TOWERS)){const lk=d.lvl>S.lvl+1,cur=b.k===k,ok=!b.done||canPay(d.cost);c.push(`<div class="card ${lk?'lock':''}">${img(k==='arrow'?'tower':'tower_'+k)}<div><b>${d.name}${b.done&&cur?', rank '+(b.lv||1):''}</b><p>${lk?'Unlocks at level '+d.lvl:d.desc}</p>${lk||b.done&&cur?'':costRow(d.cost)+`<div class="acts"><button ${cur?'class="alt"':''} data-t="${k}" ${ok&&!b.up?'':'disabled'}>${b.done?'Replace, keep rank':cur?'Chosen':'Choose'}</button></div>`}</div></div>`)}
  sheet(b.done?'Tower':'Choose a tower',c,e=>{const a=e.closest('[data-a]')?.dataset.a,k=e.closest('[data-t]')?.dataset.t;
    if(a==='up'){b.up={cost:upCost(b),paid:{}};snd.play('drop');toast('Upgrade started','Stand on the ring to deliver');closeSheet();save()}else if(a==='noup'){refund(b.up.paid);b.up=null;closeSheet();save()}
    else if(k){if(TOWERS[k].lvl>S.lvl+1)return;if(!b.done){if(b.k!==k){refund(b.paid||{});b.paid={};b.k=k}}else{if(!canPay(TOWERS[k].cost))return;pay(TOWERS[k].cost);b.k=k;vis.get(b.id).pop=1;snd.play('build')}look(b);closeSheet();save()}})}
function craftSheet(){snd.play('tap');const l=Object.entries(RECIPES).filter(([,r])=>S.tools[r.tool]<r.tier).sort((a,b)=>(a[1].lvl>S.lvl+1)-(b[1].lvl>S.lvl+1)||a[1].lvl-b[1].lvl);
  sheet('Workbench',l.length?l.map(([k,r])=>{const lock=r.lvl>S.lvl+1;return `<div class="card ${lock?'lock':''}">${img(k)}<div><b>${r.name}</b><p>${lock?'Unlocks at level '+r.lvl:r.desc}</p>${lock?'':costRow(r.cost)+`<div class="acts"><button data-c="${k}" ${canPay(r.cost)?'':'disabled'}>Craft</button></div>`}</div></div>`}):['<p>You crafted everything. Nice work.</p>'],e=>{const k=e.closest('[data-c]')?.dataset.c;if(!k||!canPay(RECIPES[k].cost))return;const r=RECIPES[k];pay(r.cost);S.tools[r.tool]=r.tier;handKey='?';stat('craft');snd.play('build');closeSheet();toast(r.name,r.desc);burst(P.x,1.5,P.z,[C.gold,'#ffffff'],14,4);save()},()=>craftSheet())}
function marketSheet(){snd.play('tap');const l=Object.keys(ITEMS).filter(i=>ITEMS[i].price&&have(i)>0);sheet('Market stall',(l.length?l.map(i=>`<div class="card">${img(i)}<div><b>${ITEMS[i].name}</b><p>You have ${have(i)}. ${ITEMS[i].price} coin${ITEMS[i].price>1?'s':''} each.</p><div class="acts"><button data-i="${i}" data-n="1">1</button><button data-i="${i}" data-n="10" ${have(i)<10?'disabled':''}>10</button><button class="alt" data-i="${i}" data-n="999">All</button></div></div></div>`):['<p>Nothing to sell yet. Bring planks, wheat, fish or bread.</p>']).concat(['log','stone','plank','brick','ingot'].filter(i=>S.stats['get_'+i]).map(i=>{const c=ITEMS[i].price*30,ok=S.coins>=c&&(hasStore()||(S.pack[i]||0)+10<=packCap());return `<div class="card">${img(i)}<div><b>Buy 10 ${ITEMS[i].name.toLowerCase()}</b><p>For when you are in a hurry.</p>${costRow({coin:c})}<div class="acts"><button data-buy="${i}" ${ok?'':'disabled'}>Buy</button></div></div></div>`})),e=>{const y=e.closest('[data-buy]')?.dataset.buy;if(y){const c=ITEMS[y].price*30;if(S.coins>=c){S.coins-=c;give(y,10);snd.play('coin')}return}const b=e.closest('[data-i]');if(!b)return;const i=b.dataset.i,n=Math.min(have(i),+b.dataset.n);if(n<1)return;const c=Math.floor(n*ITEMS[i].price*(S.pets.on==='parrot'?1.25:1));take(i,n);S.coins+=c;stat('earn',c);snd.play('coin')},marketSheet)}
function storeSheet(){const l=Object.entries(S.store).filter(([,n])=>n>0);sheet('Storehouse',l.length?l.map(([i,n])=>`<div class="card">${img(i)}<div><b>${ITEMS[i].name}: ${n}</b><p>Used by itself when you build, craft, sell or feed a workshop.</p></div></div>`):['<p>Empty. Stand on the ring with goods in your bag to store them.</p>'],()=>{})}
function shrineSheet(){snd.play('tap');sheet('Tide shrine',Object.entries(BLESS).map(([k,b])=>{const r=S.bless[k]||0,c={gem:2+r*2};return `<div class="card">${img('gem')}<div><b>${b.name} ${r}/${b.max}</b><p>${b.desc}</p>${r<b.max?costRow(c)+`<div class="acts"><button data-k="${k}" ${canPay(c)?'':'disabled'}>Offer</button></div>`:''}</div></div>`}),e=>{const k=e.closest('[data-k]')?.dataset.k;if(!k)return;const r=S.bless[k]||0,c={gem:2+r*2};if(r>=BLESS[k].max||!canPay(c))return;pay(c);S.bless[k]=r+1;snd.play('level');save()},shrineSheet)}
function sailSheet(){snd.play('tap');sheet('Sail to',Object.entries(MAPS).filter(([k])=>k!==S.map).map(([k,m])=>{const lock=(m.lvl||0)>S.lvl+1;return `<button class="card ${lock?'lock':''}" data-m="${lock?'':k}">${img('boat')}<div><b>${m.name}</b><p>${lock?'Unlocks at level '+m.lvl:m.info||'Back to your village.'}</p></div></button>`}),e=>{const k=e.closest('[data-m]')?.dataset.m;if(!k)return;if(raid.on){closeSheet();toast('Not during a raid');return}closeSheet();travel(k)})}
function travel(k){$('fade').textContent=MAPS[k].name;$('fade').classList.add('on');busy=true;snd.play('splash');setTimeout(()=>{loadMap(k);stat('visit_'+k);if(landing){P.x=landing.x;P.z=landing.z-1}else{const d=built('dock')[0],p=d?padOf(d):{x:0,z:2.6};P.x=p.x;P.z=p.z}camPos.set(P.x,0,P.z);syncPets();busy=false;hudDirty=true;save();setTimeout(()=>$('fade').classList.remove('on'),250)},450)}
let busy=false;
function manageSheet(b){snd.play('tap');const D=BD[b.t],c=[];if(!S.b.includes(b))return;
  if(D.jobs&&b.done)c.push(`<div class="card">${img('people')}<div><b>Workers ${b.staff||0}/${jobsOf(b)}</b><p>${(b.staff||0)<jobsOf(b)?'Nobody is free. Build or upgrade a cottage.':D.desc}</p></div></div>`);
  if(D.conv&&b.done)c.push(`<div class="card">${img(D.conv.out)}<div><b>${D.name}, rank ${b.lv||1}</b><p>${D.desc} Waiting: ${Object.keys(D.conv.in).map(i=>(b.inn?.[i]||0)+' '+ITEMS[i].name.toLowerCase()).join(', ')}.</p><div class="acts"><button class="alt" data-a="off">${b.off?'Start taking goods':'Stop taking goods'}</button></div></div></div>`);
  if(b.done&&!b.ruin&&b.up)c.push(`<div class="card">${img(b.t)}<div><b>Upgrade started</b><p>${upText(b)} Still needed:</p><div class="cost">${costHtml(b.up.cost,b.up.paid)}</div><div class="acts"><button class="alt" data-a="noup">Cancel and get it back</button></div></div></div>`);
  else if(b.done&&!b.ruin&&canUp(b)){const u=upCost(b);c.push(`<div class="card">${img(b.t)}<div><b>Upgrade to rank ${(b.lv||1)+1} of ${maxLv(b)}</b><p>${upText(b)} Start it, then bring the goods to the ring bit by bit.</p>${costRow(u)}<div class="acts"><button data-a="up">Start upgrade</button></div></div></div>`)}
  else if(b.done&&!b.ruin&&maxLv(b)===(b.lv||1))c.push(`<div class="card">${img(b.t)}<div><b>Highest rank</b><p>This one is as good as it gets.</p></div></div>`);
  sheet(D.name,c,e=>{const a=e.closest('[data-a]')?.dataset.a;if(!a)return;
    if(a==='up'){b.up={cost:upCost(b),paid:{}};snd.play('drop');toast('Upgrade started','Stand on the ring to deliver');closeSheet();save()}
    else if(a==='noup'){refund(b.up.paid);b.up=null;closeSheet();save()}else if(a==='off'){b.off=!b.off;manageSheet(b)}})}
function refund(p){for(const i in p)if(i==='coin')S.coins+=p[i];else S.pack[i]=(S.pack[i]||0)+p[i];hudDirty=true}
$('merch').onclick=()=>{track=track==='mer'?null:'mer';snd.play('tap');if(track)say(P,'Follow the arrow')};
$('gear').onclick=()=>{snd.play('tap');menu()};
function menu(){sheet('Menu',[`<div class="card">${img('bench')}<div><b>Sound</b><p>Music and effects are ${snd.muted?'off':'on'}.</p><div class="acts"><button data-x="snd">Turn ${snd.muted?'on':'off'}</button></div></div></div>`,`<div class="card">${img('boots1')}<div><b>Controls</b><p>Phone: drag anywhere to walk, pinch with two fingers to zoom.<br>Computer: WASD or arrows to walk, wheel to zoom, E to use, B to build.</p></div></div>`,
  `<div class="card">${img('fish')}<div><b>Fish album</b><p>${Object.keys(FISH).map(k=>S.album[k]?`${FISH[k].name}: ${S.album[k].n} caught, best ${S.album[k].kg} kg`:'???').join('<br>')}</p></div></div>`,`<div class="card">${img('store')}<div><b>Saving</b><p>${saveNote}</p></div></div>`,`<div class="card">${img('crab')}<div><b>Start over</b><p>${wipe?'Sure? Your whole village will be gone.':'Begin again from an empty island.'}</p><div class="acts"><button class="${wipe?'':'alt'}" data-x="wipe">${wipe?'Yes, erase it':'Start over'}</button></div></div></div>`],e=>{const x=e.closest('[data-x]')?.dataset.x;if(x==='snd'){snd.mute(!snd.muted);try{localStorage.setItem('tw_mute',snd.muted?1:0)}catch{}}if(x==='wipe'){if(!wipe){wipe=true;return}wipe=false;const t=S.t;S=fresh();S.gen=Date.now();closeSheet();boot();save(true)}},menu)}
let wipe=false,saveNote='Your village is saved on this device.';

// ---------- the town plan ----------
const lotOf=(t,i)=>{const l=LOTS[t]?.[i];if(!l)return null;const [k,s]=l.split(' ');return {k,s}};
function lotPos(t,i){const l=lotOf(t,i);return !l?null:slotPos(l.k,l.s,BD[t].r)}
const openK=k=>!!(S.land.home[k]?.o||DK[k]?.open);
const nextLot=t=>{let f=-1;for(let i=0;i<LOTS[t].length;i++)if(!S.b.some(b=>b.t===t&&b.lot===i)){if(openK(LOTS[t][i].split(' ')[0]))return i;if(f<0)f=i}return f};
// one open building site per kind, as soon as its level is reached and its land is there
function ensureLots(){if(S.map!=='home')return;const added=[];
  for(const t in LOTS){if(BD[t].hidden||BD[t].lvl>S.lvl+1||t!=='tower'&&S.b.some(b=>b.t===t&&!b.done))continue;for(let g=0;g<(t==='tower'?99:1);g++){const i=nextLot(t);if(i<0)break;const l=lotOf(t,i);if(!openK(l.k)||plots.find(q=>q.k===l.k)?.s<1)break;const p=lotPos(t,i);
    const b={id:S.nid++,t,lot:i,x:p.x,z:p.z,r:p.r,lv:1,hp:BD[t].hp};if(t==='tower')b.k='arrow';S.b.push(b);addBuilding(b);added.push(b)}}
  if(added.length){ter.paint=S.b.filter(b=>b.x!=null).map(b=>({x:b.x,z:b.z,r:BD[b.t].r+1}));for(const b of added)ter.update(b.x,b.z,5);placeDecor();if(!rising)makeSigns();hudDirty=true}}
// older saves: every finished building moves to its planned place and keeps its rank
function migrate(){
  if(S.lay!==3){S.old??=S.b.map(b=>({t:b.t,x:b.x,z:b.z,r:b.r}));const had=Object.values(S.land.home).filter(l=>l.o).length;S.land.home={};const keep=[],n={};const back=(c,f=1)=>{for(const i in c)if(i==='coin')S.coins+=Math.ceil(c[i]*f);else if(i==='gem')S.gems+=c[i];else S.store[i]=(S.store[i]||0)+Math.ceil(c[i]*f)};
    for(const b of [...S.b].sort((a,b)=>(b.lv||1)-(a.lv||1))){const D=BD[b.t];if(!D)continue;if(!b.done&&!b.stage){back(b.paid||{});continue}n[b.t]??=0;if(b.t==='tower')b.k??='arrow';if(n[b.t]>=LOTS[b.t].length){back(D.cost);for(let l=1;l<(b.lv||1);l++)back(upCost({...b,lv:l}));if(b.up)back(b.up.paid);if(b.out)back({[outItem(b)]:b.out});continue}
      b.lot=n[b.t]++;keep.push(b);const l=lotOf(b.t,b.lot);if(l)openWay(l.k)}
    S.b=keep.sort((a,b)=>(b.t==='hearth')-(a.t==='hearth'));for(const d of DISTRICTS)if(d.lvl<=S.lvl+1&&Object.values(S.land.home).filter(l=>l.o).length<Math.floor(had/2))openWay(d.k);S.raid.n=Math.min(S.raid.n,8);if(S.raid.t>=0)S.raid.t=240;S.note=1;S.lay=3;S.px=0;S.pz=2.6;if(S.map!=='home')S.map='home'}
  if(S.cv!==2){if(S.lvl>12)S.lvl=12;S.base={...S.stats};S.cv=2}
  S.b.forEach(b=>{const p=lotPos(b.t,b.lot);if(p)Object.assign(b,p)})}
function openWay(k){for(let i=0;i<6&&!openK(k);i++){S.land.home[k]={o:1};const n=DISTRICTS.filter(d=>near4(d.k,k)===1&&near4(d.k,'0,0')<near4(k,'0,0'));if(!n.length)break;k=(n.find(d=>openK(d.k))||n[0]).k}}
// which land should rise next, looking ahead in the story
function neededPlot(){for(let l=S.lvl;l<Math.min(S.lvl+3,LEVELS.length);l++)for(const g of LEVELS[l].goals)if(g.k==='build')for(let i=0;i<g.n;i++){const o=lotOf(g.b,i);if(o&&!openK(o.k))return o.k}return null}
function signTo(k){const l=signs.filter(s=>!s.lock);if(!k)return l.sort((a,b)=>a.p.i-b.p.i)[0];return l.sort((a,b)=>near4(a.p.k,k)-near4(b.p.k,k)||a.p.i-b.p.i)[0]}
function lotTarget(t){const s=site(t);if(s)return padOf(s);const i=nextLot(t);if(i<0)return null;const l=lotOf(t,i);return l&&!openK(l.k)?signTo(l.k):null}
function trackPos(){if(!track||S.map!=='home')return null;return track==='mer'?mer:track==='quest'?villagerQ():track.d?openK(track.d)?null:signTo(track.d):lotTarget(track.t)}

// ---------- villagers who ask for help ----------
const NAMES=['Mira','Oskar','Tilda','Bram','Juno','Pim','Noor','Finn'];
const ASK={plank:'My roof leaks. Can you bring planks?',berry:'I want to bake a pie. Got berries?',fish:'I dream of fish soup tonight.',wheat:'My chickens are hungry. Some wheat, please?',brick:'I am fixing my chimney and need bricks.',bread:'We have guests and no bread left!',ingot:'I want to forge a gate. Can you bring ingots?',stew:'Everybody talks about your stew.',jewel:'I want to propose! I need something shiny.',shroom:'Glowcaps make the best night lights.',log:'The nights are cold. Firewood, please?',stone:'I am building a little wall. Got stone?'};
const villagerQ=()=>S.q&&S.map==='home'&&villagers.length?villagers[S.q.v%villagers.length]:null;
function questTick(dt){if(S.map!=='home'||S.lvl<3||!villagers.length||S.q||raid.on)return;S.qt-=dt;if(S.qt>0)return;const l=Object.keys(ASK).filter(i=>S.stats['get_'+i]),i=pick(l.length?l:['log']),pr=ITEMS[i].price,n=clamp(Math.round((16+S.lvl*5)*(.7+rnd()*.6)/pr),2,20);
  S.q={v:Math.floor(rnd()*50),who:pick(NAMES),i,n,c:Math.max(15,Math.round(n*pr*2.2+S.lvl*3)),g:rnd()<.4?1:0};say(villagerQ(),'Hey!');hudDirty=true;popGoals(2.5)}
function questSheet(){const q=S.q;if(!q)return;snd.play('tap');sheet(q.who,[`<div class="card">${img(q.i)}<div><b>${q.n} ${ITEMS[q.i].name.toLowerCase()}</b><p>${ASK[q.i]} You have ${have(q.i)}.</p><div class="cost"><span>${img('coin')}${q.c}</span>${q.g?`<span>${img('gem')}${q.g}</span>`:''}</div><div class="acts"><button data-q="1" ${have(q.i)<q.n?'disabled':''}>Give</button><button class="alt" data-q="0">Ask me later</button><button class="alt" data-q="2">No, sorry</button></div></div></div>`],e=>{const a=e.closest('[data-q]')?.dataset.q;if(a==null)return;if(a==='1'){if(have(q.i)<q.n)return;const v=villagerQ();take(q.i,q.n);give('coin',q.c,v);if(q.g)give('gem',q.g,v);stat('quest');snd.play('level');burst(v.x,1.8,v.z,[C.roof,C.gold,'#ffffff'],16,4);say(v,'Thank you!');S.q=null;S.qt=45;if(track==='quest')track=null;save()}else if(a==='2'){S.q=null;S.qt=30;if(track==='quest')track=null}closeSheet()})}

// ---------- fishing ----------
// Cast from any shore, wait for the bobber to dive, tap, then hold to reel and let go when the fish pulls.
let shore=null;
function findShore(){if(P.dead||!ter.walk(P.x,P.z))return null;let best=null,bs=9;const hot=spots.find(s=>dist(s,P)<3.2&&wet(s.wx,s.wz));if(hot)return {x:hot.wx,z:hot.wz,hot};
  for(let i=0;i<16;i++){const a=P.ry+i*Math.PI/8,sx=Math.sin(a),sz=Math.cos(a);for(let d=1;d<=3.4;d+=.6)if(wet(P.x+sx*d,P.z+sz*d)){const x=P.x+sx*(d+2),z=P.z+sz*(d+2);if(!wet(x,z))break;const s=d+Math.min(i,16-i)*.12;if(s<bs){bs=s;best={x,z}}break}}return best}
const lineG=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(9*3),3)),lineM=new T.LineBasicMaterial({color:'#ffffff'}),fline=new T.Line(lineG,lineM);fline.frustumCulled=false;fline.visible=false;scene.add(fline);
const bobber=new T.Group();{const a=new T.Mesh(new T.SphereGeometry(.2,10,8),new T.MeshLambertMaterial({color:'#e2604c'})),b=new T.Mesh(new T.SphereGeometry(.205,10,5,0,6.3,0,1.2),new T.MeshLambertMaterial({color:'#fff8ea'}));bobber.add(a,b)}bobber.visible=false;scene.add(bobber);
const shadowFish=new T.Group();{const m=new T.MeshBasicMaterial({color:'#123f55',transparent:true,opacity:.5,depthWrite:false}),b=new T.Mesh(discG,m),t=new T.Mesh(new T.CircleGeometry(.5,3).rotateX(-Math.PI/2),m);b.scale.set(.34,1,.72);t.position.z=-.85;t.rotation.y=-Math.PI/2;shadowFish.add(b,t)}shadowFish.visible=false;scene.add(shadowFish);
const fishIcon={};function iconFor(k){return fishIcon[k]??=(()=>{const c=FISH[k].c;return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 34'><path d='M4 17C10 5 24 4 32 14L42 6v22L32 20C24 30 10 29 4 17z' fill='${c}' stroke='white' stroke-width='2.5' stroke-linejoin='round'/><circle cx='13' cy='15' r='2.4' fill='#25485a'/></svg>`)}")`})()}
function pickFish(hot){const l=Object.entries(FISH),w=l.map(([k,f])=>hot&&f.w<=20?f.w*2.5:f.w);let t=rnd()*w.reduce((a,b)=>a+b,0);for(let i=0;i<l.length;i++)if((t-=w[i])<=0)return l[i][0];return 'minnow'}
function startFish(){const s=shore||findShore();if(!s||fishing)return;fishing={hot:s.hot,x:s.x,z:s.z,bx:s.x,bz:s.z,st:'cast',t:0,a:rnd()*6};joyEnd();handKey='?';hand('rod');P.ry=Math.atan2(s.x-P.x,s.z-P.z);P.swing=1;snd.play('shoot');$('fish').hidden=false;$('catch').hidden=true;newBite()}
function newBite(){const f=fishing;f.kind=pickFish(f.hot||S.bait>0||on('lighthouse'));f.wait=1.4+rnd()*2.6;f.d=1;f.ten=0;f.pull=false;f.pt=1.2;f.hold=false}
function fishPress(v){const f=fishing;if(!f)return;if(v&&!f.hold){if(f.st==='bite'){f.st='fight';f.t=0;f.d=.85;f.ten=0;snd.play('hit');snd.play('splash')}else if(f.st==='card')stopFish()}f.hold=v}
function stopFish(){fishing=null;$('fish').hidden=$('catch').hidden=true;fline.visible=bobber.visible=shadowFish.visible=false;handKey='?';hand(null);hudDirty=true}
const tipV=new T.Vector3(),fishEl=$('fish');
function fishTick(dt){const f=fishing,F=FISH[f.kind];f.t+=dt;f.a+=dt;if(P.dead||P.calm<.2){stopFish();return}
  let msg='',cls='wait',bob=Math.sin(time*2.4)*.05,sx=f.bx,sz=f.bz;const dx=(P.x-f.bx),dz=(P.z-f.bz),L=Math.hypot(dx,dz)||1,nx=dx/L,nz=dz/L;
  if(f.st==='cast'){if(f.t>.45){f.st='wait';f.t=0;snd.play('splash');burst(f.bx,WATER+.1,f.bz,['#ffffff','#bfeee6'],6,2)}msg='Casting'}
  if(f.st==='wait'){msg='Wait for the bobber';const near=clamp(f.t/f.wait,0,1),r=2.6*(1-near)+.55;sx=f.bx+Math.cos(f.a*1.5)*r;sz=f.bz+Math.sin(f.a*1.5)*r;if(f.wait-f.t<.9&&f.wait-f.t>.7)bob-=.1;if(f.t>=f.wait){f.st='bite';f.t=0;snd.play('splash');burst(f.bx,WATER+.15,f.bz,['#ffffff','#a9e4de'],12,3);try{navigator.vibrate?.(60)}catch{}}}
  if(f.st==='bite'){msg='Tap!';cls='bite';bob=-.22+Math.sin(time*30)*.05;if(f.t>1.3){f.st='wait';f.t=0;newBite();say(P,'It let go')}}
  if(f.st==='fight'){f.pt-=dt;if(f.pt<=0){f.pull=!f.pull;f.pt=f.pull?.6+rnd()*.5+F.hard*.25:1.1+rnd()*1.1;if(f.pull){snd.play('splash');try{navigator.vibrate?.(25)}catch{}}}
    if(f.hold){f.d-=dt*(f.pull?.05:.34);f.ten+=dt*(f.pull?.55+F.hard*.6:-.12)}else{f.d+=dt*(f.pull?.1*F.hard:.02);f.ten-=dt*.9}f.d=Math.min(1,f.d);f.ten=Math.max(0,f.ten);
    msg=f.pull?'Let go!':'Hold to reel';cls=f.pull?'stop':'go';const w=Math.sin(f.a*(f.pull?9:3))*(f.pull?1.1:.45);f.x=P.x-nx*(1.4+f.d*(L-1.4)*1.15)-nz*w;f.z=P.z-nz*(1.4+f.d*(L-1.4)*1.15)+nx*w;sx=f.x;sz=f.z;bob=f.pull?-.15:0;
    if(f.pull&&rnd()<.35)burst(sx,WATER+.1,sz,['#ffffff','#bfeee6'],2,2.2,.8);if(f.hold&&!f.pull&&frame%9===0)snd.play('tap');
    if(f.ten>=1){snd.play('no');say(P,'The line snapped');f.x=f.bx;f.z=f.bz;f.st='wait';f.t=0;newBite()}else if(f.d<=0){caught(f,F)}}
  if(f.st==='card'){if(f.t>2.6){stopFish();return}}
  fishEl.className=cls;if(fishEl.m!==msg){fishEl.m=msg;fishEl.firstElementChild.textContent=msg}fishEl.hidden=f.st==='card';
  if(f.st==='fight'){const e=fishEl.querySelector('.fishy');e.style.left=16+f.d*74+'%';e.style.backgroundImage=iconFor(f.kind);const t=fishEl.querySelector('.ten i');t.style.width=Math.min(1,f.ten)*100+'%';t.style.background=f.ten>.6?'#e2604c':f.ten>.3?'#f6c445':'#6cc070'}
  const show=f.st!=='card';bobber.visible=show;shadowFish.visible=f.st!=='cast'&&show;fline.visible=show;if(!show)return;
  const k=f.st==='cast'?clamp(f.t/.45,0,1):1,ox=f.st==='fight'?f.x:f.bx,oz=f.st==='fight'?f.z:f.bz;bobber.position.set(P.x+(ox-P.x)*k,WATER+.1+bob+Math.sin(k*Math.PI)*2.2+(1-k)*3,P.z+(oz-P.z)*k);
  const px=shadowFish.position.x,pz=shadowFish.position.z;shadowFish.position.set(sx,WATER+.03,sz);if(f.st==='wait')shadowFish.rotation.y=Math.atan2(-Math.sin(f.a*1.5),Math.cos(f.a*1.5));else shadowFish.rotation.y=Math.atan2(f.bx-P.x,f.bz-P.z)+Math.sin(f.a*(f.pull?14:5))*.5;shadowFish.scale.setScalar(.7+F.hard*.6);
  P.A.root.updateWorldMatrix(true,true);P.A.hand.localToWorld(tipV.set(0,1.5,0));const a=lineG.attributes.position,b=bobber.position,sag=f.st==='fight'?.1:.6;for(let i=0;i<9;i++){const t=i/8;a.setXYZ(i,tipV.x+(b.x-tipV.x)*t,tipV.y+(b.y+.15-tipV.y)*t-Math.sin(t*Math.PI)*sag,tipV.z+(b.z-tipV.z)*t)}a.needsUpdate=true;lineM.color.set(f.ten>.6?'#ff4a36':f.ten>.3?'#ffd65c':'#ffffff')}
function caught(f,F){if(S.bait>0)S.bait--;f.st='card';f.t=0;f.hold=false;const kg=+(F.kg[0]+rnd()*(F.kg[1]-F.kg[0])).toFixed(1),A=S.album[f.kind],first=!A;S.album[f.kind]={n:(A?.n||0)+1,kg:Math.max(A?.kg||0,kg)};
  const n=give('fish',F.meat,{x:f.x,z:f.z,y:WATER});stat('get_fish',n);if(F.coin)give('coin',F.coin,P);if(F.gem)give('gem',F.gem,P);burst(f.x,WATER+.2,f.z,['#ffffff','#a9e4de',F.c],18,4);snd.play('splash');snd.play(first||F.coin?'level':'build');
  const e=$('catch');e.className=first?'new':'';e.children[1].textContent=F.name;e.children[2].textContent=`${kg} kg, ${n} fish${F.coin?`, ${F.coin} coins`:''}${F.gem?', 1 gem':''}`;e.hidden=false;if(f.hot&&rnd()<.5){f.hot.m.removeFromParent();spots=spots.filter(s=>s!==f.hot);addSpot()}save()}

// ---------- input ----------
const ptr=new Map();let joyId=null,joyO=null,pinch=0;
function joyEnd(){joyId=null;joy.x=joy.y=0;$('stick').hidden=true}
canvas.addEventListener('pointerdown',e=>{if(!playing)return;canvas.setPointerCapture?.(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});
  if(fishing){fishPress(true);return}if(e.pointerType!=='mouse'&&ptr.size>1){joyEnd();return}
  if(e.pointerType!=='mouse'&&joyId===null){joyId=e.pointerId;joyO={x:e.clientX,y:e.clientY};const s=$('stick');s.hidden=false;s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.firstElementChild.style.transform=''}});
addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);
  if(!p)return;if(e.pointerId===joyId){let dx=(e.clientX-joyO.x)/46,dy=(e.clientY-joyO.y)/46;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy.x=dx;joy.y=dy;$('stick').firstElementChild.style.transform=`translate(${dx*46}px,${dy*46}px)`}
  else if(!fishing){const o=[...ptr.entries()].filter(([id])=>id!==e.pointerId)[0];if(o){const d=Math.hypot(o[1].x-e.clientX,o[1].y-e.clientY);if(pinch)zoom=clamp(zoom*pinch/d,.6,1.9);pinch=d}}p.x=e.clientX;p.y=e.clientY});
const up=e=>{if(fishing)fishPress(false);const p=ptr.get(e.pointerId);ptr.delete(e.pointerId);pinch=0;if(e.pointerId===joyId)joyEnd()};addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('wheel',e=>{if($('sheet').hidden)zoom=clamp(zoom*(1+Math.sign(e.deltaY)*.08),.6,1.9)},{passive:true});addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!playing){if(k==='enter'&&!$('play').disabled)$('play').click();return}if(!$('sheet').hidden){if(k==='escape')closeSheet();return}if(['arrowup','arrowdown',' ','arrowleft','arrowright'].includes(k))e.preventDefault();if(e.repeat)return;keys[k]=true;
  if(fishing&&(k==='e'||k===' '||k==='enter')){fishPress(true);return}if(fishing&&k==='escape'){stopFish();return}if((k==='e'||k===' ')&&!$('act').hidden){e.preventDefault();document.activeElement?.blur();$('act').click()}if(k==='b'&&S.map==='home')buildSheet();if(k==='escape')menu()});
addEventListener('keyup',e=>{if(fishing)fishPress(false);keys[e.key.toLowerCase()]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;joyEnd()});

// ---------- saving: this device, plus the player's own cloud slot when signed in ----------
let cloud=null,cloudReady=false,cloudBusy=false,cloudT=0;const KEY='tidewood1';
const pack=()=>{S.at=Date.now();S.px=P.x;S.pz=P.z;return JSON.parse(JSON.stringify(S))};
function save(force){if(!ready||!playing&&!force)return;try{localStorage.setItem(KEY,JSON.stringify(pack()))}catch{}if(force)cloudT=0}
async function cloudSave(){if(!cloudReady||cloudBusy||!playing)return;cloudBusy=true;try{await cloud.set({json:JSON.stringify(pack()),t:S.t,at:Date.now()})}catch{}cloudBusy=false}
function readLocal(){try{const s=JSON.parse(localStorage.getItem(KEY));return s?.v===1?s:null}catch{return null}}
const newer=(a,b)=>(a.gen||0)!==(b.gen||0)?(a.gen||0)>(b.gen||0):a.t>b.t+3;
async function initCloud(){try{if(!window.claude?.use)return;const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;cloud=db.doc('data/users/'+id+'/save');const s=await cloud.get();if(!s.exists&&s.metadata?.fromCache)return;
    if(s.exists){const d=JSON.parse(s.data().json);if(d.v===1&&newer(d,S)){if(!playing){S=d;boot();setPlay()}else{sheet('Village found',[`<div class="card">${img('house')}<div><b>Level ${d.lvl+1} village from another device</b><p>Load it here? What you just played on this device is replaced.</p><div class="acts"><button data-l="1">Load it</button><button class="alt" data-l="0">Keep this one</button></div></div></div>`],e=>{const l=e.closest('[data-l]')?.dataset.l;if(!l)return;if(l==='1'){S=d;boot()}else S.gen=Date.now();cloudReady=true;closeSheet()});saveNote='Your village is saved to your account and follows you to your other devices.';return}}}
    cloudReady=true;saveNote='Your village is saved to your account and follows you to your other devices.'}catch(e){console.warn('cloud save off',e?.message)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();cloudSave();snd.pause(true)}else if(playing)snd.pause(false)});addEventListener('pagehide',()=>save());

// ---------- main loop ----------
const tmp=new T.Object3D(),dayC=new T.Color(),nightTint=new T.Color('#5f78b8'),white=new T.Color('#ffffff');
function light(){const d=(S.t%420)/420;let n=clamp((Math.cos((d-.72)*Math.PI*2)-.55)*3,0,1);if(S.map!=='home')n*=.5;night=n;const D=MAPS[S.map];sun.intensity=2.5-n*1.35;sun.color.set('#fff0d2').lerp(dayC.set('#9db6f0'),n);hemi.intensity=1.75-n*.45;hemi.color.set('#dff1ff').lerp(dayC.set('#8ea2de'),n);
  const u=sky.material.uniforms;u.a.value.set(D.sky[0]).lerp(dayC.set('#34457c'),n);u.b.value.set(D.sky[1]).lerp(dayC.set('#7a80b0'),n);scene.fog.color.copy(u.b.value);const w=ter.water.material.uniforms;w.sky.value.copy(u.b.value);w.lum.value.copy(white).lerp(nightTint,n*.75);
  fire.intensity=S.map==='home'?2+n*42+Math.sin(time*11)*(.6+n*2):0;fire.position.set(S.b[0].x,1.6,S.b[0].z);bulbMat.color.set('#fff3cf').lerp(dayC.set('#ffcf6b'),n)}
let night=0;
function tickWorld(dt){
  if(rising){const p=rising;p.s=Math.min(1,p.s+dt/1.3);ter.update(p.x,p.z,p.city?p.s>=1?24:18:p.s>=1?24:15);if(rnd()<.5){const a=rnd()*6.28;burst(p.x+Math.cos(a)*(p.city?13:6),WATER+.3,p.z+Math.sin(a)*(p.city?13:6),['#ffffff','#bfeee6'],3,3)}if(p.s>=1){rising=null;planKey='';paveAll();placeDecor();makeSigns();checkSpots();ensureLots();for(const V of vis.values())V.pad.position.y=ter.at(V.pad.position.x,V.pad.position.z)+.12;hudDirty=true;save()}}
  const touched=new Set();for(const n of nodes){if(!n.alive){n.t-=dt;if(n.t<=0&&!(dist(n,P)<1.2)){n.alive=true;n.hp=n.I.hp;n.dirty=true}}const ts=n.alive&&n.p.s>=1&&!n.block?n.size:0;if(n.s!==ts||n.shake>0||n.dirty){n.s+=(ts-n.s)*Math.min(1,dt*(ts?5:12));if(Math.abs(n.s-ts)<.01)n.s=ts;n.shake=Math.max(0,n.shake-dt*4);if(n.dirty)n.y=ter.at(n.x,n.z)-.05;n.dirty=false;
      tmp.position.set(n.x,n.y,n.z);const k=Math.sin(n.shake*14)*n.shake*.09;tmp.rotation.set(k,n.rot,k);tmp.scale.setScalar(Math.max(.0001,n.s));tmp.updateMatrix();pools[n.type].setMatrixAt(n.idx,tmp.matrix);touched.add(n.type)}}for(const t of touched)pools[t].instanceMatrix.needsUpdate=true;
  const qv=villagerQ();for(const v of villagers)if(v===qv&&dist(v,P)<2.6){v.ry=turn(v.ry,Math.atan2(P.x-v.x,P.z-v.z),dt*8);v.P.root.rotation.y=v.ry;animPerson(v.P,false,0,dt)}else villager(v,dt);questTick(dt);
  for(const s of sheep){s.w-=dt;if(s.w<0){s.w=3+rnd()*5;const a=rnd()*6.28,x=s.x+Math.cos(a)*3,z=s.z+Math.sin(a)*3;if(ter.at(x,z)>-.2&&Math.hypot(x+24,z-2)<9){s.tx=x;s.tz=z}}const d=Math.hypot(s.tx-s.x,s.tz-s.z);if(d>.1){s.x+=(s.tx-s.x)/d*dt*.9;s.z+=(s.tz-s.z)/d*dt*.9;s.ry=turn(s.ry||0,Math.atan2(s.tx-s.x,s.tz-s.z),dt*5)}s.m.position.set(s.x,ter.at(s.x,s.z)+(d>.1?Math.abs(Math.sin(time*9))*.08:0),s.z);s.m.rotation.y=s.ry||0}
  for(const e of [...enemies])if(e.hp>0)enemyTick(e,dt);
  for(const s of shots){const ty=s.b===P?ter.at(P.x,P.z)+.9:(s.b.t?1:ter.at(s.b.x,s.b.z)+.6),dx=s.b.x-s.x,dy=ty-s.y,dz=s.b.z-s.z,d=Math.hypot(dx,dy,dz),k=Math.min(d,(s.b===P?9:18)*dt);s.t-=dt;if(d<.4||s.t<0){s.m.removeFromParent();s.dead=1;if(d<1)s.fn()}else{s.x+=dx/d*k;s.y+=dy/d*k;s.z+=dz/d*k;s.m.position.set(s.x,s.y,s.z);s.m.lookAt(s.b.x,ty,s.b.z)}}shots=shots.filter(s=>!s.dead);
  for(const h of hazards){h.t-=dt;h.m.scale.setScalar(h.r*clamp((1.15-h.t)/.4,0.05,1));if(h.t<=0){h.dead=1;h.m.removeFromParent();burst(h.x,.4,h.z,['#ffb08a','#ffffff',C.crab],20,5);snd.play('boom');shakeCam=.7;if(Math.hypot(P.x-h.x,P.z-h.z)<h.r)hurtP(h.dmg)}}hazards=hazards.filter(h=>!h.dead);
  if(S.map==='home'&&!treasure&&S.lvl>=2){treT-=dt*(pet?.k==='dog'?2:1);if(S.maps>0)treT=0;if(treT<=0){for(let i=0;i<40&&!treasure;i++){const p=pick(plots.filter(p=>p.L.o&&p.s>=1)),sp=p.city?21:9,x=p.x+(rnd()-.5)*sp,z=p.z+(rnd()-.5)*sp;if(ter.at(x,z)<-.2||p.city&&inRoad(x,z,.6)||nodes.some(n=>nodeOk(n)&&Math.hypot(n.x-x,n.z-z)<1.4)||S.b.some(b=>Math.hypot(b.x-x,b.z-z)<BD[b.t].r+1.5))continue;const m=M('cross',PROPS.cross);m.position.set(x,ter.at(x,z)+.02,z);world.add(m);if(S.maps>0)m.scale.setScalar(1.7);treasure={x,z,m,big:S.maps>0}}}}
  spots.forEach((s,i)=>s.m.children.forEach((r,j)=>{const k=(time*.45+j/3+i*.2)%1;r.scale.setScalar(.2+k*1.3);r.visible=k<.92}));if(landing)landing.m.position.y=WATER-.05+Math.sin(time*1.4)*.08}
function overlay(dt){
  for(const s of signs)if(s.m.visible){const d=dist(s,P);if(d<7)label('s'+s.p.k,s.x,s.m.position.y+1.95,s.z,(s.p.d?`<b>${s.p.d.name}</b>`:'')+(s.lock?'Level '+s.p.d.lvl:costHtml(s.p.price,s.p.L.paid)));s.pad.material=near?.sign===s?padHot:padMat}
  if(S.map==='home')for(const b of S.b){const V=vis.get(b.id);if(!V)continue;V.pad.material=near?.b===b?padHot:padMat;const d=dist(b,P),p=padOf(b),D=BD[b.t];if(d>10)continue;if(b.done&&!b.ruin&&b.up)label('u'+b.id,p.x,1.5,p.z,'Upgrade '+costHtml(b.up.cost,b.up.paid));if(!b.done){if(d<7.5)label('c'+b.id,p.x,1.7,p.z,`<b>${b.t==='tower'?TOWERS[b.k].name:D.name}</b>`+(D.stages?`Stage ${(b.stage||0)+1}/${D.stages.length} `:'')+costHtml(costOf(b),b.paid))}else if(b.ruin)label('c'+b.id,p.x,1.7,p.z,'Repair '+costHtml(repairCost(b),b.paid));
      else if(D.conv&&d<7)label('v'+b.id,b.x,b.t==='sawmill'?3.4:4,b.z,Object.keys(D.conv.in).map(i=>`<span>${img(i)}${b.inn?.[i]||0}</span>`).join('')+`<b>→</b><span>${img(D.conv.out)}${b.out||0}</span>`);
      else if((b.out||0)>0&&d<7)label('v'+b.id,b.x,3,b.z,`<span>${img(outItem(b))}${b.out}</span>`);else if(b.t==='hearth'&&S.tax>=1&&d<8)label('tax',b.x,3.2,b.z,`<span>${img('coin')}${Math.floor(S.tax)}</span>`);else if(D.jobs&&(b.staff||0)<jobsOf(b)&&d<7)label('v'+b.id,b.x,3,b.z,'Needs a villager')}
  const qv=villagerQ();if(qv)label('q',qv.x,ter.at(qv.x,qv.z)+2.35,qv.z,'!','bang');
  if(shore&&!S.tools.rod&&curGoal()?.i==='fish')label('rod',P.x,ter.at(P.x,P.z)+2.6,P.z,'Craft a fishing rod first');
  if(P.hp<maxHp()-.5&&!P.dead)label('me',P.x,ter.at(P.x,P.z)+2.3+mount,P.z,`<i style="width:${(P.hp/maxHp()*100).toFixed(0)}%"></i>`,'hp me');
  for(const f of floats){f.t+=dt;f.id??='f'+(++uid);const e=label(f.id,f.x,f.y+f.t*1.1,f.z,f.txt,'float');if(e){e.style.opacity=clamp((1.1-f.t)*3,0,1);if(f.color)e.style.color=f.color}}for(let i=floats.length;i--;)if(floats[i].t>1.1)floats.splice(i,1);
  for(const [k,l] of labels)if(l.f!==frame){l.e.remove();labels.delete(k)}
  laneTick();towerView(dt);goalFocus=Math.max(0,goalFocus-dt);const g=curGoal(),gp=treasure?.big?treasure:trackPos()||(g?goalPos(g):null);guide.visible=!!gp&&dist(gp,P)>3;if(guide.visible){const a=Math.atan2(gp.x-P.x,gp.z-P.z),k=1.35+Math.sin(time*6)*.12;guide.position.set(P.x+Math.sin(a)*k,ter.at(P.x,P.z)+.35,P.z+Math.cos(a)*k);guide.rotation.y=a;guide.scale.setScalar(goalFocus?1.7:1.2);label('goal',gp.x,ter.at(gp.x,gp.z)+(gp.I?.tree?3.4:2.7)+Math.sin(time*5)*.15,gp.z,'','mark')}}
function effects(dt){
  for(let i=parts.length;i--;){const p=parts[i];p.l-=dt;if(p.l<=0){parts.splice(i,1);continue}p.vy-=9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}puffs.count=parts.length;parts.forEach((p,i)=>{tmp.position.set(p.x,p.y,p.z);tmp.rotation.set(p.l*7,p.l*5,0);tmp.scale.setScalar(Math.min(1,p.l*3)*p.s);tmp.updateMatrix();puffs.setMatrixAt(i,tmp.matrix);puffs.setColorAt(i,p.c)});if(parts.length){puffs.instanceMatrix.needsUpdate=true;puffs.instanceColor.needsUpdate=true}
  for(let i=flyers.length;i--;){const f=flyers[i];f.t+=dt/.38;if(f.t<0)continue;if(f.t>=1){f.m.removeFromParent();flyers.splice(i,1);continue}const b=f.to||P,by=ter.at(b.x,b.z)+(f.to?.8:1.3),t=f.t;f.m.visible=true;f.m.position.set(f.a.x+(b.x-f.a.x)*t,f.a.y+(by-f.a.y)*t+Math.sin(t*Math.PI)*1.5,f.a.z+(b.z-f.a.z)*t);f.m.rotation.set(t*5,t*7,0);f.m.scale.setScalar(.95-t*.3)}
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').classList.remove('on')}
  if(fishing)fishTick(paused?0:dt)}
function camera(dt){const tgt=fishing?{x:(P.x+fishing.x)/2,z:(P.z+fishing.z)/2}:P,ty=ter.at(P.x,P.z),k=1-Math.exp(-dt*6);camPos.x+=(tgt.x-camPos.x)*k;camPos.z+=(tgt.z-camPos.z)*k;camPos.y+=(ty-camPos.y)*k;
  const w=innerWidth<innerHeight,d=(playing?(w?19:18)*(fishing?.78:1):34)*zoom,p=playing?.83:.42,y=0;shakeCam=Math.max(0,shakeCam-dt);const sh=shakeCam*.16;cam.position.set(camPos.x+Math.sin(y)*Math.cos(p)*d+(rnd()-.5)*sh,camPos.y+Math.sin(p)*d+(rnd()-.5)*sh,camPos.z+Math.cos(y)*Math.cos(p)*d);cam.lookAt(camPos.x,camPos.y+(playing?1.1:3.5),camPos.z);
  sun.position.set(camPos.x+16,30,camPos.z+13);sun.target.position.set(camPos.x,0,camPos.z);sky.position.set(camPos.x,-6,camPos.z);for(const c of clouds){c.position.x+=dt*.7;if(c.position.x>130)c.position.x=-130}}
let last=0,slow=0,saveT=0;
function step(dt,draw=true){frame++;time+=dt;
  if(playing&&!paused&&!busy){S.t+=dt;playerTick(dt);interact(dt);tickWorld(dt);petsTick(dt);merTick(dt);if(frame%8===0)shore=findShore();buildingsTick(dt);raidTick(dt);goalsTick(dt);saveT+=dt;cloudT-=dt;if(saveT>6){saveT=0;save()}if(cloudT<=0){cloudT=25;cloudSave()}}
  else if(!playing){tickWorld(dt);P.A.root.position.set(P.x,ter.at(P.x,P.z),P.z);animPerson(P.A,false,0,dt)}
  if(playing){effects(dt);$('goals').classList.toggle('min',time>goalsT);$('right').classList.toggle('min',time>rightT);if(hudDirty||frame%30===0)syncHud();buttons()}
  if(draw){ter.water.material.uniforms.t.value=time;light();camera(dt);cam.updateMatrixWorld();if(playing)overlay(dt);R.render(scene,cam)}}
function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;const dt=Math.min(.05,raw||0);if(raw<.5&&playing&&!paused){slow+=raw>1/36?1:-1;slow=Math.max(0,slow);if(slow>90&&DPR>.8){DPR=Math.max(.8,DPR*.8);slow=0;if(DPR<1.1)sun.shadow.mapSize.set(1024,1024),sun.shadow.map?.dispose(),sun.shadow.map=null;resize()}}step(dt)}
function boot(){const f0=fresh();S=Object.assign(f0,{cv:0,lay:0},S);S.tools=Object.assign(fresh().tools,S.tools);for(const k in MAPS)S.land[k]??={};migrate();if(!MAPS[S.map])S.map='home';for(const v of vis.values())v.g.removeFromParent();vis.clear();raid.on=false;raid.queue=[];P.x=S.px;P.z=S.pz;P.hp=maxHp();P.dead=0;rising=null;const away=clamp((Date.now()-S.at)/1000,0,14400),pp=pop();charmNow=buildingCharm();if(pp)S.tax=Math.min(60+pp*15,S.tax+away*(pp*1.2+charmNow*.12)/60);loadMap(S.map);if(!ter.walk(P.x,P.z)){P.x=landing?.x||0;P.z=landing?.z||2.6}camPos.set(P.x,0,P.z);syncPets();hudDirty=true}
function setPlay(){$('play').disabled=false;$('play').textContent=S.t>5?'Continue':'Play';$('how').textContent=S.t>5?`Level ${S.lvl+1} village`:touch?'Drag to walk. Everything else happens when you stand close.':'Walk with WASD or arrow keys. Everything else happens when you stand close.'}
$('play').onclick=()=>{snd.init();playing=true;$('title').hidden=true;$('hud').hidden=false;hudDirty=true;canvas.focus();popGoals(5)};
try{snd.mute(localStorage.getItem('tw_mute')==='1')}catch{}
S=readLocal()||S;const hot=window.claude?.hot;if(hot?.data?.v===1&&newer(hot.data,S))S=JSON.parse(JSON.stringify(hot.data));hot?.snapshot?.(()=>pack());boot();ready=true;setPlay();requestAnimationFrame(loop);initCloud();
if(location.hostname==='localhost')window.tw={gates,route,raidPlan,TOWERS,site,openK,lotOf,DISTRICTS,paveAll,get S(){return S},set S(v){S=v},P,step,boot,raid,startRaid,save,travel,ensureLots,lotPos,villagerQ,get track(){return track},set track(v){track=v},goalVal,get near(){return near},goalPos,source,repairCost,curGoal,get enemies(){return enemies},get nodes(){return nodes},get signs(){return signs},get villagers(){return villagers},get plots(){return plots},get spots(){return spots},get shore(){return shore},fishPress,FISH,upCost,jobsOf,checkSpots,get camps(){return camps},get treasure(){return treasure},keys,joy,ter,BD,LOTS,R,lvlOf:k=>MAPS[k].lvl||1,wants:()=>ORE[wantItem(curGoal())]?.[0]||'frost',questSheet,get mer(){return mer},get horse(){return horse},get pet(){return pet},get mount(){return mount},merArrive,syncPets,merSheet,petSheet,set zoom(v){zoom=v},give,padOf,lack,level,goalOk,startFish,get fishing(){return fishing},closeSheet};
