// Every model in the game is generated here from simple shapes. No downloaded art.
import * as T from './three.module.min.js';
export const C={wood:'#a8714b',dark:'#7d5138',plank:'#e0b27a',plaster:'#fff1dc',roof:'#e2604c',roof2:'#3f8f9c',roof3:'#f0a83c',stone:'#b7b6bd',stone2:'#98989f',
  leaf:'#5da56b',cream:'#fff8ea',gold:'#f6c445',ink:'#34404a',brick:'#cf6d52',iron:'#5a6472',crab:'#e8583f',crab2:'#b93b3b',glass:'#ffe9a3',skin:'#f0b98d'};
export const mat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
export const ghostOk=new T.MeshLambertMaterial({color:'#e8fbff',transparent:true,opacity:.78,depthWrite:false});
export const ghostBad=new T.MeshLambertMaterial({color:'#ff5a4a',transparent:true,opacity:.55,depthWrite:false});
const e=new T.Euler(),q=new T.Quaternion(),m=new T.Matrix4(),p=new T.Vector3(),s=new T.Vector3(),c=new T.Color();
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

export class G{
  constructor(){this.pos=[];this.col=[]}
  add(geo,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
    const g=geo.index?geo.toNonIndexed():geo;m.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),s.set(sx,sy,sz));
    const a=g.attributes.position,own=color?null:g.attributes.color;if(color)c.set(color);
    for(let i=0;i<a.count;i+=3){const j=.965+rnd()*.07;
      if(own)c.fromBufferAttribute(own,i);for(let k=0;k<3;k++){p.fromBufferAttribute(a,i+k).applyMatrix4(m);this.pos.push(p.x,p.y,p.z);this.col.push(c.r*j,c.g*j,c.b*j)}}
    return this}
  box(w,h,d,color,x,y,z,rx,ry,rz){return this.add(new T.BoxGeometry(w,h,d),color,x,y,z,rx,ry,rz)}
  cyl(rt,rb,h,n,color,x,y,z,rx,ry,rz){return this.add(new T.CylinderGeometry(rt,rb,h,n),color,x,y,z,rx,ry,rz)}
  ico(r,color,x,y,z,sx=1,sy=sx,sz=sx,d=0,ry=0){return this.add(new T.IcosahedronGeometry(r,d),color,x,y,z,0,ry,0,sx,sy,sz)}
  roof(w,h,d,color,x,y,z,ry=0){const a=w/2,b=d/2,v=[[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],[0,h,-b],[0,h,b]];
    const f=[[0,4,1],[3,2,5],[0,3,5],[0,5,4],[1,4,5],[1,5,2],[0,1,2],[0,2,3]],g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(f.flatMap(t=>t.flatMap(i=>v[i])),3));return this.add(g,color,x,y,z,0,ry,0)}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(this.col,3));
    g.computeVertexNormals();g.computeBoundingSphere();return g}
}
const g=()=>new G();
const window_=(b,x,y,z,ry=0)=>b.box(.42,.46,.06,C.wood,x,y,z,0,ry,0).box(.3,.34,.09,C.glass,x,y,z,0,ry,0);
const round=(c1,c2,trunk=C.wood)=>g().cyl(.13,.2,1.3,6,trunk,0,.65,0).ico(.95,c1,0,1.9,0,1,1.05,1,1).ico(.62,c2,.5,1.55,.3,1,1,1,1).ico(.55,c2,-.5,1.7,-.25,1,1,1,1);
const pine=(c1,c2,c3)=>g().cyl(.12,.18,.8,6,C.dark,0,.4,0).cyl(0,1.05,1.3,7,c1,0,1.25,0).cyl(0,.82,1.15,7,c2,0,1.95,0,0,.4,0).cyl(0,.55,1,7,c3,0,2.65,0,0,.8,0);

export const NODES={
  oak:()=>round('#5fa86a','#79bb6c'),birch:()=>round('#a5cb62','#bcd974','#f2ead9'),maple:()=>round('#e4793f','#f0a044'),cherry:()=>round('#f3a3ad','#fbc4c4','#8a5a52'),
  pine:()=>pine('#3f8a68','#4d9b70','#62ad7a'),snowpine:()=>pine('#5b9a95','#c9e2ea','#ffffff'),
  palm:()=>{const b=g().cyl(.12,.2,1.2,6,'#b98a5c',0,.6,0,0,0,-.08).cyl(.1,.13,1.1,6,'#b98a5c',.13,1.65,0,0,0,-.14);for(let i=0;i<6;i++){const a=i*1.047;b.box(1.25,.06,.36,i%2?'#8cb85c':'#74a653',.2+Math.cos(a)*.6,2.15,-Math.sin(a)*.6,0,a,-.35)}return b.ico(.15,C.dark,.3,2.05,.15)},
  dead:()=>g().cyl(.08,.2,1.7,5,'#6d4a47',0,.85,0).cyl(.03,.08,.9,4,'#6d4a47',.32,1.5,0,0,0,-.9).cyl(.03,.08,.8,4,'#7c5650',-.28,1.25,.1,.2,0,.9),
  rock:()=>g().ico(.72,C.stone,0,.42,0,1,.85,1).ico(.45,C.stone2,.6,.26,.25,1,.9,1).ico(.34,'#c9c8cc',-.5,.2,.4),
  iron:()=>g().ico(.78,'#59606e',0,.48,0,1,.95,1).ico(.45,'#4a515e',.6,.28,.2).ico(.2,'#f08a3c',.2,.95,.4).ico(.17,'#f7a552',-.4,.62,.5).ico(.16,'#f08a3c',.62,.55,.45),
  crystal:()=>g().ico(.55,'#7a5560',0,.2,0,1.2,.6,1.2).cyl(0,.26,1.5,5,'#b48cf2',0,.95,0,.1,0,.1).cyl(0,.2,1.05,5,'#d1b1ff',.35,.7,.1,.1,0,-.4).cyl(0,.18,.9,5,'#9a6fe0',-.32,.6,.12,.2,0,.45),
  bush:()=>{const b=g().ico(.5,'#6fae62',0,.36,0,1.1,.9,1.1,1).ico(.34,'#83bf6d',.38,.28,.2,1,1,1,1);[[.1,.75,.25],[.42,.5,.4],[-.32,.55,.32],[-.1,.5,.52],[.3,.72,-.2],[-.3,.7,-.2]].forEach(a=>b.ico(.1,'#e5485d',...a));return b},
};
export const nodeInfo={rock:{item:'stone',hp:5,rad:.75,tool:'pick'},iron:{item:'iron',hp:5,rad:.8,tool:'pick',need:1},crystal:{item:'crystal',hp:4,rad:.7,tool:'pick',need:2},bush:{item:'berry',hp:2,rad:.5,tool:'hand'}};
for(const t of ['oak','birch','maple','cherry','pine','snowpine','palm','dead'])nodeInfo[t]={item:'log',hp:4,rad:.42,tool:'axe',tree:1};

export const ITEM_GEO={
  log:()=>g().cyl(.17,.17,.8,7,C.wood,0,0,0,0,0,1.57).cyl(.13,.13,.82,7,'#f0cb97',0,0,0,0,0,1.57),
  stone:()=>g().ico(.3,C.stone,0,0,0,1.1,.85,1),
  plank:()=>g().box(.85,.09,.24,C.plank,0,.06,0).box(.85,.09,.24,'#edc490',0,-.06,.05),
  berry:()=>g().ico(.17,'#e5485d',-.1,0,0,1,1,1,1).ico(.17,'#f0677a',.13,.02,.08,1,1,1,1).box(.12,.05,.12,C.leaf,0,.18,0),
  brick:()=>g().box(.55,.22,.28,C.brick,0,0,0),
  wheat:()=>g().cyl(.03,.03,.6,4,'#d8a83a',-.08,0,0,0,0,.2).cyl(.03,.03,.6,4,'#d8a83a',.08,0,0,0,0,-.2).ico(.12,C.gold,-.16,.34,0,.8,1.5,.8).ico(.12,C.gold,.16,.34,0,.8,1.5,.8).ico(.12,'#ffd96b',0,.4,0,.8,1.5,.8),
  bread:()=>g().ico(.28,'#d8924a',0,0,0,1.4,.75,.9,1).box(.05,.05,.3,'#f6cf94',-.12,.2,0,0,.4,0).box(.05,.05,.3,'#f6cf94',.12,.2,0,0,.4,0),
  fish:()=>g().ico(.22,'#5fb3c9',0,0,0,1.7,.9,.6,1).cyl(0,.2,.25,4,'#3f8fa8',-.42,0,0,0,0,-1.57).ico(.04,C.ink,.25,.06,.12),
  iron:()=>g().ico(.28,'#59606e',0,0,0).ico(.1,'#f08a3c',.12,.16,.16).ico(.09,'#f7a552',-.16,.08,.2),
  ingot:()=>g().cyl(.22,.32,.22,4,'#d6dee8',0,0,0,0,.785,0),
  crystal:()=>g().cyl(0,.17,.4,5,'#c39cff',0,.2,0).cyl(.17,0,.3,5,'#9a6fe0',0,-.15,0),
  coin:()=>g().cyl(.28,.28,.09,12,C.gold,0,0,0,1.57,0,0).cyl(.18,.18,.12,12,'#ffe08a',0,0,0,1.57,0,0),
  gem:()=>g().cyl(0,.26,.22,6,'#ff8fb1',0,.11,0).cyl(.26,0,.32,6,'#f0608c',0,-.16,0),
  charm:()=>g().ico(.13,C.gold,0,0,0,1,1,1,1).add(new T.TorusGeometry(.22,.1,5,6),'#ff9d86',0,0,0),
  people:()=>g().ico(.16,C.skin,0,.25,0,1,1,1,1).cyl(.12,.25,.4,7,C.roof2,0,-.08,0),
  heart:()=>g().ico(.17,C.roof,-.12,.08,0,1,1,1,1).ico(.17,C.roof,.12,.08,0,1,1,1,1).cyl(.27,0,.34,6,C.roof,0,-.14,0),
};
export const TOOLS={
  axe:t=>g().cyl(.04,.04,.8,5,C.wood,0,.25,0).box(.32,.26,.08,['#c9bba5','#a9aeb8','#e8eef4','#c39cff'][Math.min(t,3)],.13,.55,0),
  pick:t=>g().cyl(.04,.04,.8,5,C.wood,0,.25,0).box(.7,.1,.09,['#c9bba5','#a9aeb8','#e8eef4','#c39cff'][Math.min(t,3)],0,.6,0),
  sword:t=>g().cyl(.04,.04,.25,5,C.dark,0,0,0).box(.3,.06,.1,C.gold,0,.14,0).box(.12,.8,.04,['#d6b48a','#c4cbd4','#f2f6fa','#cba9ff','#ffb02e','#ffe3ea'][t],0,.56,0),
  rod:()=>g().cyl(.015,.04,1.7,5,C.wood,0,.7,0),
  pack:t=>g().box(.7,.75,.4,['#c79a63','#d9826b','#4e97a5','#7e63b0','#d99b2b'][t],0,0,0).box(.74,.2,.44,C.dark,0,.32,0).box(.16,.14,.08,C.gold,0,.2,.22),
  boots:t=>g().box(.24,.4,.26,t>1?'#7fd0c9':C.wood,-.2,.1,0).box(.24,.16,.45,t>1?'#5cb3ae':C.dark,-.2,-.15,.1).box(.24,.4,.26,t>1?'#7fd0c9':C.wood,.2,.1,0).box(.24,.16,.45,t>1?'#5cb3ae':C.dark,.2,-.15,.1),
  hammer:()=>g().cyl(.05,.05,.8,6,C.wood,0,0,0,0,0,.6).box(.5,.28,.28,C.stone2,-.22,.32,0,0,0,.6),
};

const B={
  hearth(){const b=g().cyl(1.5,1.6,.18,9,'#cdbfae',0,.09,0);for(let i=0;i<9;i++){const a=i*.698;b.ico(.24,i%2?C.stone:C.stone2,Math.cos(a)*.85,.25,Math.sin(a)*.85)}
    b.cyl(.1,.1,1.1,6,C.wood,0,.4,0,0,0,1.1).cyl(.1,.1,1.1,6,C.dark,0,.4,0,1.1,0,0).cyl(0,.42,1,6,'#f28a3a',0,.85,0).cyl(0,.24,.75,6,'#ffd65c',.08,.75,.18);
    return b.cyl(.06,.08,2.8,6,C.wood,-1.2,1.4,-1).box(.9,.55,.05,C.roof,-.72,2.45,-1).box(.9,.14,.06,C.cream,-.72,2.45,-1)},
  sawmill(){const b=g().box(3.2,.15,2.4,'#cda77f',0,.08,0);[[-1.4,-1],[1.4,-1],[-1.4,1],[1.4,1]].forEach(([x,z])=>b.cyl(.1,.1,1.7,6,C.wood,x,.95,z));
    return b.box(2.8,1.1,.12,C.plank,0,.65,-1).roof(3.6,1,2.9,C.roof2,0,1.75,0).box(1.9,.5,.7,C.dark,.1,.4,.1).cyl(.48,.48,.05,14,'#e3e8ee',.1,.75,.1,1.57,0,0).cyl(.2,.2,1.1,7,C.wood,-.95,.85,.1,0,0,1.57).cyl(.18,.18,1.1,7,C.wood,-2,.2,.2,1.57,0,0).cyl(.18,.18,1.1,7,C.wood,-2.05,.2,-.2,1.57,.1,0)},
  bench(){return g().box(2.1,.16,1,C.plank,0,.85,0).box(.16,.85,.8,C.wood,-.85,.42,0).box(.16,.85,.8,C.wood,.85,.42,0).box(2.1,1.1,.1,C.wood,0,1.5,-.48).box(.12,.6,.06,C.dark,-.6,1.5,-.38).box(.36,.2,.08,C.stone,-.6,1.8,-.36).box(.1,.7,.06,'#dfe5ec',.1,1.5,-.38).cyl(.2,.2,.06,10,'#dfe5ec',.65,1.55,-.38,1.57,0,0).box(.5,.22,.3,C.roof,.5,1.02,.1).ico(.16,C.gold,-.3,1.02,.2)},
  house(){const b=g().box(2.5,.25,2.2,C.stone,0,.12,0).box(2.3,1.3,2,C.plaster,0,.85,0).roof(2.9,1.35,2.5,C.roof,0,1.5,0).box(.4,.95,.4,C.stone2,.7,2.35,-.4).box(.55,.95,.08,C.wood,0,.7,1.02).ico(.05,C.gold,.18,.7,1.1);
    window_(b,-.75,1,1.02);window_(b,.75,1,1.02);window_(b,1.17,1,0,1.57);window_(b,-1.17,1,0,1.57);return b.box(.5,.14,.2,C.leaf,-.75,.7,1.12).box(.5,.14,.2,C.leaf,.75,.7,1.12).ico(.08,'#ff8f9c',-.85,.82,1.15).ico(.08,C.gold,-.65,.82,1.15).ico(.08,'#ff8f9c',.75,.82,1.15)},
  garden(){const b=g().box(2,.18,1.7,C.wood,0,.09,0).box(1.8,.14,1.5,'#7a5a45',0,.16,0);const cs=['#ff8f9c',C.gold,C.cream,'#c39cff',C.roof];for(let i=0;i<14;i++){const x=-.72+(i%5)*.36,z=-.5+Math.floor(i/5)*.5;b.cyl(.03,.03,.3,4,C.leaf,x,.35,z).ico(.13,cs[i%5],x,.55+(i%3)*.05,z)}return b},
  tower(){const b=g();[[-.75,-.75],[.75,-.75],[-.75,.75],[.75,.75]].forEach(([x,z])=>b.cyl(.1,.13,3.2,6,C.wood,x*.9,1.6,z*.9,z*.06,0,-x*.06));
    b.box(1.5,.1,.1,C.dark,0,1,.72,0,0,.5).box(1.5,.1,.1,C.dark,0,1,-.72,0,0,-.5).box(2,.18,2,C.plank,0,3.2,0);[[0,.95,0],[0,-.95,0],[.95,0,1.57],[-.95,0,1.57]].forEach(([x,z,r])=>b.box(2,.45,.1,C.wood,x,3.55,z,0,r,0));
    [[-.85,-.85],[.85,-.85],[-.85,.85],[.85,.85]].forEach(([x,z])=>b.cyl(.06,.06,1.3,5,C.wood,x,3.9,z));return b.cyl(0,1.7,1.1,4,C.roof3,0,5.05,0,0,.785,0).cyl(.03,.03,.7,4,C.wood,0,5.8,0).box(.5,.28,.03,C.roof,.26,5.95,0)},
  store(){const b=g().box(3.4,.22,2.8,C.stone,0,.11,0).box(3.1,1.7,2.4,'#d99a6a',0,1.05,0).roof(3.7,1.4,2.9,C.roof3,0,1.9,0).box(1.3,1.3,.1,C.wood,0,.85,1.22).box(1.3,.1,.14,C.cream,0,.85,1.23,0,0,.75).box(1.3,.1,.14,C.cream,0,.85,1.23,0,0,-.75);
    return b.box(.6,.6,.6,C.plank,2,.3,.9,0,.3,0).box(.5,.5,.5,C.plank,2,.85,.85,0,-.2,0).cyl(.28,.28,.65,8,C.wood,-2,.33,.9)},
  lumber(){const b=g().box(2.1,1.2,1.7,C.wood,0,.65,0).box(2.14,.06,1.74,C.dark,0,.5,0).box(2.14,.06,1.74,C.dark,0,.85,0).roof(2.6,1,2.2,'#6aa564',0,1.25,0).box(.5,.85,.08,C.dark,0,.5,.87);
    for(let i=0;i<5;i++)b.cyl(.17,.17,.9,7,i%2?C.wood:'#b98058',1.45+(i%3)*.32-(i>2?-.16:0),.18+(i>2?.3:0),.3,1.57,0,0);return b.cyl(.28,.32,.4,8,C.wood,-1.4,.2,.6).box(.26,.2,.07,C.stone,-1.4,.6,.6).cyl(.04,.04,.6,5,C.plank,-1.55,.7,.6,0,0,.6)},
  market(){const b=g().box(2.6,.8,.9,C.plank,0,.4,.1);[[-1.2,-.6],[1.2,-.6],[-1.2,.75],[1.2,.75]].forEach(([x,z])=>b.cyl(.06,.06,2,5,C.wood,x,1,z));for(let i=0;i<6;i++)b.box(.46,.08,1.8,i%2?C.cream:C.roof,-1.15+i*.46,2.08,.1,.22,0,0);
    return b.ico(.15,C.roof,-.9,.93,.2).ico(.15,C.roof3,-.6,.93,.1).ico(.15,'#86b85d',-.75,.93,.4).box(.4,.2,.3,'#d8924a',.1,.9,.2).box(.4,.2,.3,'#d8924a',.55,.9,.2).ico(.16,'#5fb3c9',1,.9,.2,1.5,.7,.7)},
  farm(){const b=g().box(4.2,.16,4.2,'#8a6248',0,.05,0);for(let i=0;i<3;i++)b.box(3.9,.12,.7,'#a0755a',0,.13,-1.3+i*1.3);[[-2.1,-2.1],[2.1,-2.1],[-2.1,2.1],[2.1,2.1]].forEach(([x,z])=>b.cyl(.08,.08,.8,5,C.wood,x,.4,z));
    b.box(4.2,.08,.08,C.plank,0,.6,-2.1).box(.08,.08,4.2,C.plank,-2.1,.6,0).box(.08,.08,4.2,C.plank,2.1,.6,0);return b.cyl(.05,.05,1.6,5,C.wood,-1.75,.8,-1.75).box(.9,.08,.08,C.wood,-1.75,1.15,-1.75).ico(.2,'#f0cb97',-1.75,1.6,-1.75,1,1,1,1).cyl(0,.32,.3,7,C.gold,-1.75,1.88,-1.75).box(.5,.5,.2,C.roof2,-1.75,1.1,-1.75)},
  well(){const b=g();for(let i=0;i<8;i++){const a=i*.785;b.box(.5,.65,.24,i%2?C.stone:'#c9c8cc',Math.cos(a)*.62,.32,Math.sin(a)*.62,0,1.57-a,0)}return b.cyl(.55,.55,.1,10,'#58bccb',0,.45,0).cyl(.06,.06,1.5,5,C.wood,-.65,1.2,0).cyl(.06,.06,1.5,5,C.wood,.65,1.2,0).cyl(.07,.07,1.4,6,C.dark,0,1.6,0,0,0,1.57).roof(1.9,.6,1.3,C.roof2,0,1.9,0).box(.24,.26,.24,C.wood,.1,1.05,0)},
  kiln(){return g().cyl(1.3,1.5,.3,9,C.stone2,0,.15,0).cyl(.65,1.25,1.6,9,C.brick,0,1.05,0).cyl(.36,.5,.9,8,'#b85a43',0,2.2,0).cyl(.42,.42,.14,8,C.stone2,0,2.7,0).box(.7,.65,.3,C.ink,0,.6,1.02).box(.46,.36,.32,'#ff9a3d',0,.5,1.06).box(.55,.22,.28,C.brick,1.5,.12,.6).box(.55,.22,.28,C.brick,1.55,.34,.58,0,.3,0).box(.55,.22,.28,'#dd7d61',1.5,.12,.2)},
  quarry(){const b=g().box(1.9,1.2,1.7,C.stone,0,.6,0).roof(2.5,.9,2.2,'#6f7d95',0,1.2,0).box(.5,.85,.08,C.dark,0,.45,.87);window_(b,.65,.75,.87);return b.ico(.4,C.stone2,-1.4,.25,.4).ico(.3,C.stone,-1.5,.2,-.2).box(.8,.35,.55,C.wood,1.45,.35,.5).cyl(.16,.16,.7,8,C.dark,1.45,.16,.5,1.57,0,0).ico(.2,C.stone,1.35,.6,.5).ico(.18,C.stone2,1.6,.6,.45)},
  wall(){const b=g();for(let i=0;i<7;i++){const x=-1.35+i*.45,h=1.35+(i%2)*.18;b.cyl(.2,.22,h,6,i%2?C.wood:'#b57d54',x,h/2,0).cyl(0,.2,.3,6,C.plank,x,h+.15,0)}return b.box(3,.12,.1,C.dark,0,.95,.2).box(3,.12,.1,C.dark,0,.45,.2)},
  barracks(){const b=g().box(3,.2,2.4,C.stone2,0,.1,0).box(2.7,1.4,2,'#c9b7a4',0,.9,0).cyl(0,2.25,1.3,4,'#8b4a55',0,2.25,0,0,.785,0).box(.8,1.1,.1,C.dark,0,.75,1.02);[-1,1].forEach(x=>b.cyl(.36,.36,.08,8,C.roof,x*.9,1,1.05,1.57,0,0).cyl(.13,.13,.12,8,C.gold,x*.9,1,1.05,1.57,0,0));return b.cyl(.04,.04,1.8,5,C.wood,1.75,.9,.5).cyl(0,.1,.3,5,'#dfe5ec',1.75,1.9,.5).cyl(.04,.04,1.8,5,C.wood,1.75,.9,.1).cyl(0,.1,.3,5,'#dfe5ec',1.75,1.9,.1)},
  dock(){const b=g();for(let i=0;i<8;i++)b.box(2.2,.12,.42,i%2?C.plank:'#d3a269',-.9,.3,-1.7+i*.5);[[-1.9,-1.7],[.1,-1.7],[-1.9,1.8],[.1,1.8]].forEach(([x,z])=>b.cyl(.13,.13,1.1,6,C.dark,x,.4,z));
    return b.add(boatG().geo(),null,1.35,.1,0,0,0,0,.8).cyl(.05,.05,1.6,5,C.wood,-1.9,1.5,1.8).box(.3,.36,.3,C.glass,-1.9,2.2,1.8)},
  smelter(){return g().box(2.6,.25,2.3,C.stone2,0,.12,0).box(2.2,1.5,1.9,'#6b7284',0,1,0).cyl(.5,1.45,.7,4,'#555c6d',0,2.1,0,0,.785,0).cyl(.32,.42,1.5,8,C.brick,.5,2.9,-.2).cyl(.38,.38,.14,8,C.ink,.5,3.7,-.2).box(.9,.75,.2,C.ink,0,.75,.95).box(.6,.45,.24,'#ffa53d',0,.65,.98).box(.7,.4,.35,C.iron,-1.55,.4,.7).cyl(.12,.2,.4,6,C.iron,-1.55,.12,.7)},
  bakery(){const b=g().box(2.7,.22,2.3,C.stone,0,.11,0).box(2.5,1.4,2.1,'#ffdcb8',0,.9,0).roof(3.1,1.2,2.6,'#b4694e',0,1.6,0,0).cyl(.3,.36,1.1,8,C.brick,-.75,2.5,-.4).box(.55,.95,.08,C.wood,-.7,.7,1.07).box(1.1,.6,.1,C.glass,.5,1,1.07);for(let i=0;i<4;i++)b.box(.32,.07,.6,i%2?C.cream:C.roof3,.02+i*.32,1.45,1.3,.4,0,0);return b.ico(.25,'#d8924a',.5,2,1.35,1.5,.8,.8,1)},
  shrine(){const b=g().cyl(1.4,1.6,.25,8,'#c7d6d8',0,.12,0).cyl(1,1.1,.25,8,'#dfe9ea',0,.37,0);[-.75,.75].forEach(x=>b.cyl(.13,.16,1.9,6,C.roof,x,1.4,0));return b.box(2.1,.18,.32,C.roof,0,2.4,0).box(1.7,.12,.24,C.roof,0,2.05,0).cyl(0,.36,.5,6,'#7fe0d8',0,1.35,0).cyl(.36,0,.5,6,'#58bccb',0,.88,0)},
  statue(){return g().box(1.6,.3,1.6,C.stone2,0,.15,0).box(1.15,.8,1.15,C.stone,0,.7,0).box(.7,.25,.08,C.gold,0,.7,.6).cyl(.2,.36,1,7,'#d8dade',0,1.6,0).ico(.26,'#e6e8ea',0,2.32,0,1,1,1,1).cyl(.45,.5,.08,9,C.gold,0,2.48,0).cyl(.2,.26,.2,8,C.gold,0,2.6,0).cyl(.05,.05,1.3,5,C.gold,.45,1.8,.15).box(.3,.24,.08,C.gold,.56,2.4,.15)},
};
function boatG(){return g().box(1.1,.42,2.6,C.wood,0,.3,0).box(.86,.3,2.3,'#8a5a3e',0,.4,0).cyl(0,.62,.9,4,C.wood,0,.3,1.7,1.57,.785,0).cyl(.06,.07,2.7,6,C.dark,0,1.6,.2).box(.05,1.6,1.4,C.cream,.05,1.9,-.55).box(.06,.35,1.42,C.roof,.05,1.9,-.55)}
export const PROPS={boat:()=>boatG(),
  sign:()=>g().cyl(.06,.07,1.1,5,C.wood,0,.55,0).box(.95,.55,.1,C.plank,0,1.05,.03).box(.5,.12,.12,C.leaf,0,1.05,.04).box(.12,.5,.12,C.leaf,0,1.05,.04),
  cross:()=>g().box(1.1,.05,.24,C.roof,0,.06,0,0,.785,0).box(1.1,.05,.24,C.roof,0,.06,0,0,-.785,0),
  chest:()=>g().box(1,.5,.7,C.wood,0,.25,0).cyl(.36,.36,1,8,'#b98058',0,.5,0,0,0,1.57).box(.14,.75,.76,C.gold,-.3,.4,0).box(.14,.75,.76,C.gold,.3,.4,0).box(.2,.24,.1,C.gold,0,.5,.37),
  wheat:()=>{const b=g();[[-.25,-.1],[0,.1],[.25,-.05],[-.12,.2],[.15,.22]].forEach(([x,z])=>b.cyl(.03,.04,.8,4,'#c9a53f',x,.4,z).ico(.11,C.gold,x,.85,z,.8,1.7,.8));return b},
  tent:()=>g().cyl(0,1.3,1.7,5,'#8f3f4a',0,.85,0).box(.6,.8,.1,C.ink,0,.4,.98,-.5,0,0).cyl(.04,.04,.8,4,C.dark,0,1.9,0),
  arrow:()=>g().cyl(.03,.03,.7,4,C.wood,0,0,0,1.57,0,0).cyl(0,.08,.2,4,'#dfe5ec',0,0,.42,1.57,0,0),
  guide:()=>g().cyl(0,.34,.55,3,C.roof,0,0,.15,1.57,0,0),
  cloud:()=>g().ico(2,'#ffffff',0,0,0,1.6,.7,1,1).ico(1.5,'#ffffff',2.4,-.2,.3,1.3,.7,1,1).ico(1.3,'#ffffff',-2.4,-.3,-.2,1.3,.6,1,1),
  tuft:()=>g().cyl(0,.05,.36,3,'#9bbf5b',-.08,.16,0,0,0,.25).cyl(0,.05,.45,3,'#a9cc67',.03,.2,.04).cyl(0,.05,.32,3,'#8fb555',.12,.14,-.03,0,0,-.3),
  flower:()=>g().cyl(.02,.02,.28,3,'#8fb555',0,.14,0).ico(.09,'#fff3d8',0,.3,0),
  puff:()=>g().ico(.16,'#ffffff',0,0,0),
};
export const BUILD_GEO=B;

// People: a group with separate limbs so they can walk and swing.
export function makePerson(o={}){
  const root=new T.Group(),body=new T.Group();root.add(body);const mesh=(b,x=0,y=0,z=0,par=body)=>{const k=new T.Mesh(b.geo(),mat);k.position.set(x,y,z);k.castShadow=true;par.add(k);return k};
  const top=o.top||'#fff1dc',leg=o.leg||'#4a6b86',hat=o.hat;
  const torso=g().cyl(.24,.36,.62,8,top,0,.8,0).cyl(.37,.37,.1,8,o.belt||C.dark,0,.55,0);if(o.scarf)torso.cyl(.27,.3,.16,8,o.scarf,0,1.1,0).box(.14,.4,.07,o.scarf,-.12,.95,.3,-.15,0,.1);mesh(torso);
  const head=g().ico(.3,o.skin||C.skin,0,0,0,1,1.02,1,1).ico(.04,C.ink,-.11,.02,.28).ico(.04,C.ink,.11,.02,.28).ico(.31,o.hair||'#6a4632',0,.07,-.06,1.03,.98,1,1);
  if(hat==='straw')head.cyl(.56,.6,.07,10,'#f2cf7e',0,.18,0).cyl(.25,.33,.26,9,'#f7dc98',0,.32,0).cyl(.335,.34,.08,9,o.scarf||C.roof,0,.24,0);
  if(hat==='helm')head.cyl(.1,.36,.3,8,'#c4cbd4',0,.28,0).cyl(.38,.38,.07,8,C.gold,0,.13,0);
  if(hat==='cap')head.cyl(.24,.33,.2,8,o.cap||C.roof2,0,.25,0);
  const h=mesh(head,0,1.42,0);
  const limb=(c1,c2,w,l,x,y)=>{const k=new T.Group();k.position.set(x,y,0);body.add(k);mesh(g().box(w,l,w,c1,0,-l/2,0).box(w*1.05,w,w*1.3,c2,0,-l,.02),0,0,0,k);return k};
  const al=limb(top,o.skin||C.skin,.15,.42,-.36,1.05),ar=limb(top,o.skin||C.skin,.15,.42,.36,1.05),ll=limb(leg,C.dark,.18,.36,-.15,.5),lr=limb(leg,C.dark,.18,.36,.15,.5);
  const hand=new T.Group();hand.position.set(0,-.45,.05);hand.rotation.x=1.3;ar.add(hand);
  return {root,body,head:h,al,ar,ll,lr,hand,phase:Math.random()*6};
}
export function animPerson(P,moving,swing,dt,speed=1){
  P.phase+=dt*(moving?11*speed:2);const w=moving?Math.sin(P.phase)*.75:0;
  P.ll.rotation.x=w;P.lr.rotation.x=-w;P.al.rotation.x=-w*.8;P.ar.rotation.x=swing>0?-2.5+Math.pow(1-swing,2)*2.6:w*.8;
  P.body.position.y=moving?Math.abs(Math.sin(P.phase))*.09:Math.sin(P.phase)*.012;P.body.rotation.y=swing>0?(swing-.5)*.5:0}

export function makeCrab(type){
  const k={snap:[C.crab,'#ffb08a'],shell:['#7a6fa8','#d8cff2'],spit:['#4aa58c','#c6f0d8'],dash:['#f0a83c','#fff1dc'],king:['#c23b52','#ffd06b'],brute:['#454a5e','#8f97b3'],queen:['#c86fa8','#ffe3ea']}[type],root=new T.Group(),body=new T.Group();root.add(body);
  const b=g().ico(.55,k[0],0,.55,0,1.25,.72,1,1).ico(.4,k[1],0,.42,.2,1.1,.6,.9,1);
  if(type==='shell')b.ico(.62,'#a99cd4',0,.78,-.12,1.1,.85,1.05).ico(.2,C.cream,.3,1.25,-.1).ico(.16,C.cream,-.3,1.2,0);
  if(type==='spit')b.cyl(.12,.2,.4,7,'#2f7f6b',0,.95,.1,.8,0,0);
  if(type==='dash')b.cyl(0,.16,.7,4,'#ffffff',0,.95,-.35,-1.1,0,0).cyl(0,.12,.5,4,'#ffffff',.25,.85,-.4,-1.2,0,0).cyl(0,.12,.5,4,'#ffffff',-.25,.85,-.4,-1.2,0,0);
  if(type==='brute')b.cyl(0,.16,.45,5,'#d6dbe8',.35,1.05,-.1,0,0,-.4).cyl(0,.16,.45,5,'#d6dbe8',-.35,1.05,-.1,0,0,.4).cyl(0,.18,.5,5,'#d6dbe8',0,1.1,-.25);
  if(type==='queen')b.ico(.24,'#ffffff',0,1.25,-.1,1,1,1,1).ico(.6,'#f6d3dc',0,.85,-.45,1.3,1.1,.3,1);
  if(type==='king'||type==='queen'){b.cyl(.42,.36,.3,8,C.gold,0,1.05,-.05);for(let i=0;i<6;i++)b.cyl(0,.1,.3,4,C.gold,Math.cos(i*1.047)*.36,1.32,-.05+Math.sin(i*1.047)*.36)}
  for(const x of [-1,1]){b.cyl(.04,.05,.35,5,k[0],x*.2,.95,.34).ico(.11,'#ffffff',x*.2,1.15,.36,1,1,1,1).ico(.055,C.ink,x*.2,1.16,.46);for(let i=0;i<3;i++)b.box(.5,.09,.1,k[0],x*.72,.26,-.28+i*.26,0,x*(.3-i*.3),-x*.6)}
  const m1=new T.Mesh(b.geo(),mat);m1.castShadow=true;body.add(m1);
  const claws=[-1,1].map(x=>{const c=new T.Mesh(g().box(.14,.14,.45,k[0],0,0,.2).ico(.26,k[0],0,.02,.55,.9,.75,1.2,1).box(.09,.12,.3,k[1],.09,.06,.85).box(.09,.12,.3,k[1],-.09,.06,.85).geo(),mat);c.position.set(x*.6,.55,.25);c.rotation.y=x*.35;c.castShadow=true;body.add(c);return c});
  return {root,body,claws,phase:Math.random()*6}}
export function makeSheep(){const r=new T.Group(),b=g().ico(.45,C.cream,0,.6,0,1,.85,1.25,1).ico(.2,'#5a4a48',0,.78,.6,.9,1.05,1.1,1).ico(.2,C.cream,0,.95,.5);for(const x of[-.2,.2])for(const z of[-.25,.3])b.box(.1,.35,.1,'#5a4a48',x,.18,z);const k=new T.Mesh(b.geo(),mat);k.castShadow=true;r.add(k);return r}
// ---------- horse, pets, merchant, big projects ----------
const HB='#a9683f',HM='#5b3524';
const horseBody=()=>g().ico(.5,HB,0,1.15,0,.85,.85,1.55,1).cyl(.2,.32,.8,7,HB,0,1.65,.72,.55,0,0).ico(.24,HB,0,2.02,.98,.85,.85,1.5,1).box(.2,.18,.16,'#f0d2b0',0,1.94,1.3).cyl(0,.07,.2,4,HB,-.11,2.28,.85).cyl(0,.07,.2,4,HB,.11,2.28,.85).ico(.045,C.ink,-.2,2.08,1.08).ico(.045,C.ink,.2,2.08,1.08)
  .box(.12,.62,.24,HM,0,1.85,.55,.5,0,0).box(.12,.2,.26,HM,0,2.26,.92).cyl(.05,.14,.75,5,HM,0,1.05,-.92,-.35,0,0).box(.74,.12,.62,C.roof,0,1.56,-.02).box(.5,.14,.46,C.dark,0,1.64,-.02).box(.1,.22,.1,C.dark,0,1.72,.2);
const horseLeg=()=>g().box(.17,.55,.19,HB,0,-.25,0).box(.19,.2,.22,HM,0,-.6,.01);
const legAt=[[-.26,.55],[.26,.55],[-.26,-.55],[.26,-.55]];
export function makeHorse(){const root=new T.Group(),m=new T.Mesh(horseBody().geo(),mat);m.castShadow=true;root.add(m);const lg=horseLeg().geo(),legs=legAt.map(([x,z])=>{const l=new T.Mesh(lg,mat);l.position.set(x,.86,z);l.castShadow=true;root.add(l);return l});return {root,m,legs,phase:0}}
const fourLegs=(b,c,h,x,z)=>{for(const a of[-x,x])for(const q of[-z,z])b.box(.1,h,.1,c,a,h/2,q);return b};
export const PETS={
  horse:()=>{const b=horseBody();legAt.forEach(([x,z])=>b.box(.17,.55,.19,HB,x,.6,z).box(.19,.2,.22,HM,x,.26,z));return b},
  dog:()=>fourLegs(g().ico(.26,'#d99a55',0,.48,0,.85,.85,1.5,1).ico(.22,'#d99a55',0,.76,.42,1,1,1,1).box(.16,.13,.2,'#fff1dc',0,.7,.62).ico(.045,C.ink,0,.75,.74).ico(.035,C.ink,-.1,.83,.6).ico(.035,C.ink,.1,.83,.6).box(.09,.22,.12,'#8a5a3e',-.2,.76,.4,0,0,-.2).box(.09,.22,.12,'#8a5a3e',.2,.76,.4,0,0,.2).cyl(.03,.07,.38,5,'#8a5a3e',0,.74,-.42,-.6,0,0).cyl(.2,.2,.08,8,C.roof,0,.62,.3,1,0,0),'#d99a55',.36,.13,.25),
  cat:()=>fourLegs(g().ico(.2,'#6d7485',0,.4,0,.85,.85,1.6,1).ico(.19,'#6d7485',0,.64,.34,1.05,.95,1,1).cyl(0,.08,.17,4,'#6d7485',-.11,.83,.34).cyl(0,.08,.17,4,'#6d7485',.11,.83,.34).box(.12,.08,.08,'#ffffff',0,.59,.51).ico(.035,'#d9f06a',-.08,.68,.5).ico(.035,'#d9f06a',.08,.68,.5).cyl(.04,.05,.6,5,'#6d7485',0,.66,-.36,-.25,0,0).ico(.07,'#ffffff',0,.96,-.43),'#e9ecf2',.3,.1,.2),
  parrot:()=>g().ico(.2,'#e2504c',0,.3,0,.9,1.25,.9,1).ico(.16,'#e2504c',0,.6,.06,1,1,1,1).cyl(0,.07,.16,5,C.gold,0,.58,.25,1.9,0,0).ico(.03,C.ink,-.1,.64,.16).ico(.03,C.ink,.1,.64,.16).box(.06,.34,.24,'#3f8fd0',-.2,.32,-.03,.3,0,-.12).box(.06,.34,.24,'#3f8fd0',.2,.32,-.03,.3,0,.12).box(.14,.05,.4,'#f0b53c',0,.12,-.26,.6,0,0),
};
B.stable=()=>{const b=g().box(3.4,.16,2.6,'#cda77f',0,.08,0).box(3.2,1.5,.14,C.wood,0,.85,-1.1).box(.14,1.5,2.2,C.wood,-1.6,.85,0).box(.14,1.5,2.2,C.wood,1.6,.85,0).box(.12,1.1,2.1,C.dark,0,.65,0).roof(3.9,1.2,3,'#8b5a9c',0,1.6,0);
  for(const x of[-.8,.8])b.box(1.4,.1,.1,C.plank,x,.55,1.1).box(1.4,.1,.1,C.plank,x,.95,1.1);return b.ico(.34,C.gold,-.8,.3,.2,1.3,.7,1).ico(.34,C.gold,.8,.3,-.2,1.3,.7,1).cyl(.3,.24,.35,8,C.wood,2.1,.2,.7).cyl(.24,.24,.06,8,'#58bccb',2.1,.37,.7).box(.7,.4,.08,C.cream,0,2.05,1.56).ico(.1,C.dark,0,2.05,1.6,1.3,1,1)};
B.lighthouse=()=>{const b=g().cyl(1.7,1.9,.4,10,C.stone2,0,.2,0);[0,1,2,3,4].forEach(i=>b.cyl(1.05-i*.1,1.15-i*.1,1,10,i%2?C.roof:C.cream,0,.9+i,0));b.cyl(1,.9,.18,10,C.dark,0,5.5,0);for(let i=0;i<8;i++)b.box(.06,.35,.06,C.cream,Math.cos(i*.785)*.92,5.75,Math.sin(i*.785)*.92);
  return b.cyl(.45,.45,.8,8,C.glass,0,6,0).cyl(0,.7,.7,10,C.roof,0,6.75,0).ico(.1,C.gold,0,7.15,0).box(.6,1,.2,C.wood,0,.85,1.08).box(.3,.4,.15,C.glass,0,2.6,.95).box(.3,.4,.15,C.glass,0,4.3,.8)};
B.windmill=()=>g().cyl(1.7,1.8,.35,8,C.stone,0,.17,0).cyl(.95,1.5,3.6,8,C.plaster,0,2.1,0).cyl(1.05,1.05,.16,8,C.wood,0,3.9,0).cyl(.1,1.15,1.2,8,C.roof2,0,4.55,0).cyl(.1,.1,.8,6,C.dark,0,4.1,1.2,1.57,0,0).box(.65,1.05,.2,C.wood,0,.85,1.4).box(.36,.42,.2,C.glass,0,2.4,1.18).box(.55,.45,.45,'#e8d3a4',1.6,.5,.8,0,.4,0).box(.55,.45,.45,'#dcc28c',1.75,.5,.2,0,-.2,0);
B.castle=()=>{const W='#d3ccd6',S='#b9b0c0',b=g().box(6,.4,5.4,C.stone2,0,.2,0).box(4.6,1.9,.5,W,0,1.3,2).box(4.6,1.9,.5,W,0,1.3,-2).box(.5,1.9,4,W,2.3,1.3,0).box(.5,1.9,4,W,-2.3,1.3,0).box(2.6,3.4,2.4,S,0,2.1,-.4).roof(3,1.4,2.8,C.roof2,0,3.8,-.4);
  for(let i=0;i<6;i++)if(i<2||i>3)b.box(.4,.35,.55,S,-2+i*.8,2.42,2);for(const x of[-2.35,2.35])for(const z of[-2.05,2.05])b.cyl(.72,.8,3.4,8,W,x,2,z).cyl(.84,.72,.3,8,S,x,3.8,z).cyl(0,.9,1.5,8,C.roof,x,4.7,z).cyl(.03,.03,.7,4,C.wood,x,5.7,z).box(.45,.26,.03,C.gold,x+.23,5.88,z);
  b.box(1.3,1.6,.3,C.dark,0,1,2.15).box(1.6,.25,.4,S,0,1.9,2.15);for(const x of[-.7,.7])b.box(.4,.7,.1,C.glass,x,2.9,.82);return b.box(.8,1.3,.06,C.roof,-1.7,1.35,2.28).box(.8,1.3,.06,C.roof,1.7,1.35,2.28).ico(.16,C.gold,-1.7,1.4,2.32).ico(.16,C.gold,1.7,1.4,2.32)};
PROPS.sails=()=>{const b=g().ico(.22,C.dark,0,0,0);for(let i=0;i<4;i++){const a=i*Math.PI/2+.4,c=Math.cos(a),s=Math.sin(a);b.box(2.3,.1,.08,C.wood,c*1.15,s*1.15,0,0,0,a).box(1.6,.55,.04,C.cream,c*1.45-s*.3,s*1.45+c*.3,.03,0,0,a)}return b};
PROPS.stall=()=>{const b=g().box(1.7,.7,.7,C.wood,0,.35,0).box(1.8,.08,.8,'#7e63b0',0,.74,0);for(const x of[-.85,.85])b.cyl(.05,.05,2,5,C.wood,x,1,-.3);return b.cyl(0,1.35,.7,6,'#7e63b0',0,2.25,-.1).cyl(1.36,1.36,.1,6,C.gold,0,1.9,-.1).ico(.15,'#c39cff',-.5,.92,0).cyl(0,.12,.3,5,'#7fe0d8',0,.93,.1).box(.35,.22,.28,C.gold,.5,.9,0)};
PROPS.map=()=>g().box(1,.05,.75,'#f0d9a2',0,0,0).cyl(.09,.09,.75,7,'#d9b97a',-.5,.03,0,1.57,0,0).cyl(.09,.09,.75,7,'#d9b97a',.5,.03,0,1.57,0,0).box(.34,.03,.08,C.roof,.15,.04,0,0,.8,0).box(.34,.03,.08,C.roof,.15,.04,0,0,-.8,0).box(.4,.03,.05,C.dark,-.2,.04,.15,0,.5,0);
PROPS.bait=()=>g().cyl(.3,.24,.45,9,'#7fa8b8',0,0,0).cyl(.27,.27,.05,9,'#6b4636',0,.22,0).ico(.09,'#ff9fae',-.08,.28,.05).ico(.09,C.gold,.1,.28,-.05).ico(.08,'#ff9fae',.05,.3,.12);
// ---------- Gloomfen and Pearl Reef ----------
Object.assign(NODES,{fenoak:()=>round('#4d8f8a','#79b3a0','#5d4b57'),
  coral:()=>{const b=g().cyl(.16,.26,.9,6,'#f08aa0',0,.45,0);[[.35,1.1,0,-.7],[-.35,1.15,.1,.65],[.05,1.4,-.1,0],[.2,1.2,.3,-.3]].forEach(([x,y,z,r],i)=>b.cyl(.09,.14,1.1,5,i%2?'#ffa9b4':'#f08aa0',x,y,z,0,0,r).ico(.15,'#ffd3d0',x-Math.sin(r)*.55,y+.55,z));return b},
  shroom:()=>g().cyl(.16,.24,.9,7,'#efe6d6',0,.45,0).ico(.62,'#7f6fd6',0,1,0,1,.62,1,1).ico(.1,'#a8fff0',.3,1.22,.3).ico(.09,'#a8fff0',-.3,1.25,.25).ico(.1,'#a8fff0',0,1.36,-.1).cyl(.09,.13,.45,6,'#efe6d6',.6,.22,.25).ico(.3,'#9a8be8',.6,.5,.25,1,.65,1,1),
  amber:()=>g().ico(.6,'#5f5560',0,.3,0,1.2,.7,1.1).ico(.42,'#ffb02e',.05,.75,.05,.9,1.25,.9).ico(.26,'#ffc95c',.5,.45,.25,.9,1.2,.9).ico(.22,'#f59a1b',-.45,.5,.15,.9,1.2,.9),
  clam:()=>g().ico(.72,'#e9b7c6',0,.22,0,1.15,.38,1,1).ico(.7,'#f6d3dc',0,.75,-.42,1.15,.85,.3,1).ico(.26,'#ffffff',0,.52,.1,1,1,1,1).ico(.3,'#9db7c9',.8,.15,.3)});
Object.assign(nodeInfo,{shroom:{item:'shroom',hp:3,rad:.5,tool:'axe'},amber:{item:'amber',hp:4,rad:.7,tool:'pick',need:2},clam:{item:'pearl',hp:4,rad:.8,tool:'pick',need:3},fenoak:{item:'log',hp:4,rad:.42,tool:'axe',tree:1},coral:{item:'log',hp:4,rad:.42,tool:'axe',tree:1}});
Object.assign(ITEM_GEO,{shroom:()=>g().cyl(.07,.1,.32,6,'#efe6d6',0,-.1,0).ico(.25,'#7f6fd6',0,.12,0,1,.65,1,1).ico(.05,'#a8fff0',.1,.24,.12),
  amber:()=>g().ico(.26,'#ffb02e',0,0,0,.9,1.15,.9).ico(.1,'#ffe0a0',.08,.1,.14),pearl:()=>g().ico(.24,'#fff6f4',0,0,0,1,1,1,1).ico(.08,'#ffffff',-.08,.12,.16),
  stew:()=>g().cyl(.34,.22,.24,9,'#a8714b',0,-.05,0).cyl(.29,.29,.04,9,'#e39a4f',0,.08,0).ico(.07,'#7f6fd6',.1,.12,.05).ico(.06,C.leaf,-.1,.12,-.05).ico(.06,'#5fb3c9',-.02,.12,.12),
  jewel:()=>g().add(new T.TorusGeometry(.2,.05,6,12),C.gold,0,-.08,0).cyl(.12,0,.16,6,'#ffb02e',0,.2,0).cyl(.08,.12,.06,6,'#ffd98a',0,.31,0)});
TOOLS.armor=t=>g().cyl(.42,.3,.7,8,t>1?'#f6d3dc':'#7a6fa8',0,0,0).ico(.22,t>1?'#ffffff':'#d8cff2',-.42,.28,0).ico(.22,t>1?'#ffffff':'#d8cff2',.42,.28,0).ico(.12,t>1?'#fff6f4':C.gold,0,.1,.38);
B.cook=()=>{const b=g().box(3,.2,2.4,C.stone,0,.1,0).box(1.6,1.3,1.9,'#e8c9a0',-.6,.85,-.1).roof(2.2,1,2.4,'#7f6fd6',-.6,1.5,-.1).box(.5,.9,.08,C.wood,-.6,.65,.88).cyl(.42,.5,.3,8,C.stone2,.95,.3,.35).cyl(.42,.34,.5,9,C.ink,.95,.75,.35).cyl(.37,.37,.05,9,'#e39a4f',.95,.99,.35);
  b.cyl(.05,.05,1.9,5,C.wood,.95,1.1,-.35).box(.1,.1,.8,C.wood,.95,2,0);return b.cyl(.25,.3,.9,7,C.stone2,-1.1,2.3,-.5).ico(.2,'#5fb3c9',.2,1.7,1,1.5,.7,.5)};
B.jeweller=()=>{const b=g().box(2.8,.22,2.3,C.stone,0,.11,0).box(2.4,1.5,1.9,'#f3dfe6',0,.95,0).cyl(.12,1.85,1.1,6,'#c0566f',0,2.25,0,0,.52,0).box(.5,.95,.08,C.dark,-.65,.7,.97).box(1.1,.7,.1,C.glass,.45,1,.97).cyl(.2,0,.3,6,'#ffb02e',.45,1,1.05).cyl(.12,.2,.1,6,'#ffd98a',.45,1.2,1.05);return b.cyl(.28,0,.4,6,'#ffb02e',0,3.05,0).cyl(.16,.28,.14,6,'#ffd98a',0,3.32,0)};
PROPS.lot=()=>{const b=g();for(const x of[-1,1])for(const z of[-1,1])b.box(.13,.55,.13,C.plank,x,.27,z);for(const k of[-1,1])b.box(2,.05,.05,C.cream,0,.42,k).box(.05,.05,2,C.cream,k,.42,0);return b};
// ---------- the city: paving, lamps, banners, more towers and taller houses ----------
PROPS.tile=()=>g().box(1.13,.16,1.13,'#ffffff',0,0,0);
PROPS.lamp=()=>g().cyl(.16,.2,.25,6,C.iron,0,.12,0).cyl(.05,.07,1.9,6,C.iron,0,1.1,0).box(.34,.06,.34,C.iron,0,2.05,0).cyl(0,.28,.2,4,C.iron,0,2.5,0,0,.785,0);
PROPS.banner=()=>{const b=g();for(const x of[-2.5,2.5])b.cyl(.09,.12,3,6,C.dark,x,1.5,0).ico(.14,C.gold,x,3.05,0).box(.8,1.2,.05,C.crab,x+(x<0?.5:-.5),2.3,0).box(.3,.3,.07,C.cream,x+(x<0?.5:-.5),2.4,0,0,0,.785);return b};
const tbase=(c1=C.stone,c2=C.stone2)=>g().cyl(1.15,1.3,.4,8,c2,0,.2,0).cyl(.85,1.05,2.2,8,c1,0,1.4,0).cyl(1.15,.9,.35,8,c2,0,2.65,0);
B.tower_bomb=()=>{const b=tbase('#c9b8a4','#a8937f');for(let i=0;i<8;i++)b.box(.4,.35,.25,'#a8937f',Math.cos(i*.785)*1.02,2.98,Math.sin(i*.785)*1.02,0,-i*.785+1.57,0);return b.box(.9,.18,1.3,C.wood,0,2.95,0).box(.14,.14,1.8,C.plank,0,3.5,-.1,-.5,0,0).box(.1,.8,.1,C.wood,.35,3.3,.2).box(.1,.8,.1,C.wood,-.35,3.3,.2).ico(.36,C.stone2,0,4.05,-.85).ico(.28,C.stone2,.95,.3,1.05).ico(.24,C.stone,.55,.25,1.3)};
B.tower_frost=()=>{const b=tbase('#dfeaf4','#a9bdd6');for(let i=0;i<5;i++)b.cyl(0,.2,.9,5,i%2?'#bfe6fb':'#e6f8ff',Math.cos(i*1.257)*.7,3.2,Math.sin(i*1.257)*.7,Math.sin(i*1.257)*.4,0,-Math.cos(i*1.257)*.4);return b.cyl(0,.42,1.9,6,'#86cdf4',0,3.75,0).cyl(.42,0,.6,6,'#86cdf4',0,2.75,0)};
B.tower_storm=()=>tbase('#8d86b5','#6a6396').cyl(.12,.3,1.7,6,'#c98a4e',0,3.5,0).add(new T.TorusGeometry(.5,.08,5,10),'#e0a25c',0,3.3,0,1.57,0,0).add(new T.TorusGeometry(.36,.07,5,10),'#e0a25c',0,3.75,0,1.57,0,0).ico(.42,'#ffe27a',0,4.6,0,1,1,1,1);
const facade=(fl,wall,roof,trim)=>()=>{const b=g().box(2.9,.25,2.5,C.stone,0,.12,0),h=fl*1.15;b.box(2.6,1.2,2.2,wall[0],0,.8,0);for(let f=1;f<fl;f++)b.box(2.7,1.15,2.3,wall[f%wall.length],0,.8+f*1.15,0).box(2.8,.1,2.4,trim,0,.25+f*1.15,0);b.roof(3.1,1.4,2.7,roof,0,h+.25,0).box(.4,1,.4,C.stone2,.85,h+1.1,-.4).box(.6,.95,.08,C.wood,0,.72,1.12).ico(.05,C.gold,.2,.7,1.2);
  window_(b,-.85,.95,1.12);window_(b,.85,.95,1.12);for(let f=1;f<fl;f++)for(const x of[-.85,0,.85])window_(b,x,.85+f*1.15,1.17);for(const x of[-.85,.85])b.box(.6,.14,.2,trim,x,.6,1.22).ico(.1,C.roof,x-.15,.72,1.25).ico(.1,C.gold,x+.12,.72,1.25);return b};
B.house2=facade(2,[C.plaster,'#f6ddbb'],C.roof,C.wood);B.house3=facade(3,['#f3e3d0','#fff1dc','#f0cfae'],C.roof2,C.dark);
