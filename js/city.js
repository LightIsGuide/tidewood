// The city plan: districts, streets, building places, and the roads raiders walk.
export const CW=24,HALF=14,ROAD=1.8;
// k = column,row. lvl = level that unlocks it. mix = wild things that grow there until the city needs the room.
export const DISTRICTS=[
  {k:'0,0',name:'Hearth Square',lvl:1,open:1,biome:'meadow',mix:{tree:5,bush:3,rock:2}},
  {k:'-1,0',name:'Oakwood',lvl:1,open:1,biome:'meadow',mix:{tree:17,bush:3,rock:5}},
  {k:'1,0',name:'Stonefield',lvl:2,price:{log:12,stone:6},info:'Rocks, the kiln and the smelter.',biome:'meadow',mix:{rock:14,tree:5}},
  {k:'0,1',name:'Cottage Row',lvl:4,price:{plank:14,stone:10},info:'Room for six cottages, a bakery and the stable.',biome:'blossom',mix:{tree:9,bush:4,rock:1}},
  {k:'0,-1',name:'Green Fields',lvl:6,price:{plank:18,stone:12,coin:20},info:'Wheat fields, the great windmill and a guard post.',biome:'meadow',mix:{tree:7,bush:6}},
  {k:'-1,-1',name:'Pinewood',lvl:7,price:{plank:20,stone:20,coin:30},info:'Deep woods for lumber huts.',biome:'pine',mix:{tree:19,rock:4,bush:2}},
  {k:'-1,1',name:'Harbour',lvl:8,price:{plank:20,brick:8,coin:40},info:'The dock and the lighthouse.',biome:'autumn',mix:{tree:8,rock:3,bush:3}},
  {k:'0,-2',name:'Castle Hill',lvl:10,price:{brick:18,plank:20,coin:80},info:'The castle, statues and fine cottages.',biome:'blossom',mix:{tree:8,rock:4,bush:2}},
  {k:'1,1',name:'Craft Quarter',lvl:11,price:{brick:20,ingot:4,coin:100},info:'Cookhouse, jeweller, bakery and workshops.',biome:'autumn',mix:{tree:6,rock:5,bush:2}},
  {k:'1,-1',name:'Orchard',lvl:12,price:{brick:24,plank:30,coin:120},info:'Berries, wheat and gardens.',biome:'autumn',mix:{tree:10,bush:10}},
  {k:'0,2',name:'South Gate',lvl:14,price:{brick:30,ingot:6,coin:200},info:'Four more cottages and a guard post.',biome:'meadow',mix:{tree:8,bush:3,rock:3}},
  {k:'2,0',name:'Iron Quarter',lvl:16,price:{brick:40,ingot:8,coin:250},info:'More kilns, smelters and quarry huts.',biome:'pine',mix:{rock:12,tree:6}},
  {k:'-2,0',name:'Old Woods',lvl:18,price:{plank:80,ingot:8,coin:300},info:'Tall trees and more lumber huts.',biome:'pine',mix:{tree:18,rock:4,bush:3}},
  {k:'1,-2',name:'Sunrise Terrace',lvl:20,price:{brick:60,ingot:12,coin:400},info:'Cottages, gardens and a statue.',biome:'blossom',mix:{tree:9,bush:4}},
  {k:'1,2',name:'Lantern Quay',lvl:22,price:{brick:70,crystal:6,coin:500},info:'Cottages and gardens by the sea.',biome:'blossom',mix:{tree:8,bush:4,rock:2}},
  {k:'2,1',name:'Market Yard',lvl:24,price:{brick:80,crystal:10,coin:600},info:'Bakery, workshops and a guard post.',biome:'autumn',mix:{tree:7,rock:5}},
  {k:'2,-1',name:'High Meadow',lvl:26,price:{brick:90,amber:8,coin:800},info:'The biggest fields of the city.',biome:'meadow',mix:{tree:8,bush:6}},
];
export const DK=Object.fromEntries(DISTRICTS.map((d,i)=>[d.k,{...d,i}]));
const cr=k=>k.split(',').map(Number);
export const center=k=>{const [c,r]=cr(k);return [c*CW,r*CW]};
// U1-U4 stand on the upper street, L1-L4 on the lower street. T = tower place, S = small place, W = palisade across the avenue, K = castle, H = hearth.
const LX=[-9.4,-4.6,4.6,9.4];export const ZU=-2.5,ZL=9.5;
export function slotPos(k,s,r){const [x,z]=center(k),n=+s[1]-1;switch(s[0]){
  case'U':return {x:x+LX[n],z:z+ZU-2.8-r,r:0};case'L':return {x:x+LX[n],z:z+ZL-2.8-r,r:0};
  case'T':return {x:x+(n?3.7:-3.7),z:z+.65,r:0};case'S':return {x:x+(n?9.4:-9.4),z:z+.6,r:0};
  case'W':return {x,z:z+(n?6.1:3.4),r:0};case'K':return {x,z:z+ZU-2.8-r,r:0};case'X':return {x:x-10.4,z:z+2.4,r:0};case'H':return {x,z:z+ZU,r:0}}return null}
export const near4=(a,b)=>{const [c,r]=cr(a),[d,s]=cr(b);return Math.abs(c-d)+Math.abs(r-s)};
// streets between two neighbours meet on the upper or the lower street in turn, so roads wind through the city
const side=(c,r)=>(c+r)&1?'L':'U';
export function roadAt(k,x,z,m=0){ // local position in a district
  const w=ROAD+m;if(Math.abs(x)<w&&!(k==='0,-2'&&z<ZU-w))return true;if(Math.abs(z-ZU)<w||Math.abs(z-ZL)<w)return true;return k==='0,0'&&Math.hypot(x,z-ZU)<5.1+m}
export const inRoad=(x,z,m=0)=>{const c=Math.round(x/CW),r=Math.round(z/CW),k=c+','+r;return !!DK[k]&&roadAt(k,x-c*CW,z-r*CW,m)};
// every road that leaves an open district towards a place that is still sea
export function gates(open){const out=[];for(const k of open){const [c,r]=cr(k),[x,z]=center(k),has=(a,b)=>open.has(a+','+b);
  const add=(to,n,gx,gz,dx,dz)=>out.push({k,to,n:k+':'+n,x:gx,z:gz,dx,dz});
  if(!has(c-1,r)){const s=side(c-1,r);add((c-1)+','+r,s,x-11.8,z+(s==='U'?ZU:ZL),-1,0)}if(!has(c+1,r)){const s=side(c,r);add((c+1)+','+r,s,x+11.8,z+(s==='U'?ZU:ZL),1,0)}
  if(!has(c,r+1))add(c+','+(r+1),'L',x,z+11.9,0,1);if(!has(c,r-1)&&k!=='0,-2')add(c+','+(r-1),'U',x,z-11.9,0,-1)}return out}
export function route(g,open){ // shortest way along the streets from a gate to the hearth
  const at=n=>{const [k,s]=n.split(':'),[x,z]=center(k);return {x,z:z+(s==='U'?ZU:ZL)}},nb=n=>{const [k,s]=n.split(':'),[c,r]=cr(k),o=[k+(s==='U'?':L':':U')];
    const go=(a,b,t)=>{if(open.has(a+','+b))o.push(a+','+b+':'+t)};if(side(c-1,r)===s)go(c-1,r,s);if(side(c,r)===s)go(c+1,r,s);if(s==='L')go(c,r+1,'U');else if(k!=='0,-2')go(c,r-1,'L');return o.filter(x=>!(x==='0,-2:L'&&n==='0,-3:U'))};
  const D={[g.n]:0},from={},Q=[g.n];while(Q.length){Q.sort((a,b)=>D[a]-D[b]);const n=Q.shift();if(n==='0,0:U')break;const p=at(n);for(const m of nb(n)){const q=at(m),d=D[n]+Math.hypot(p.x-q.x,p.z-q.z);if(D[m]===undefined||d<D[m]){D[m]=d;from[m]=n;Q.push(m)}}}
  const pts=[];let n='0,0:U';if(D[n]===undefined)return null;while(n){pts.unshift(at(n));n=from[n]}pts.unshift({x:g.x,z:g.z});let L=0;for(let i=pts.length-1;i>=0;i--){if(i<pts.length-1)L+=Math.hypot(pts[i].x-pts[i+1].x,pts[i].z-pts[i+1].z);pts[i].rem=L}return pts}
export const along=(pts,d)=>{for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=a.rem-b.rem;if(d<=l||i===pts.length-1){const t=Math.min(1,d/l);return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,a:Math.atan2(b.x-a.x,b.z-a.z)}}d-=l}};
