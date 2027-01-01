// The island: a height grid that grows piece by piece, plus the sea around it.
import * as T from './three.module.min.js';
import {BIOMES} from './data.js';
import {HALF,inRoad} from './city.js';
export const N=161,H=(N-1)/2,WATER=-1.7,SP=13;
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};
export function noise(x,y){const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g);
  return (hash(a,b)*(1-u)+hash(a+1,b)*u)*(1-v)+(hash(a,b+1)*(1-u)+hash(a+1,b+1)*u)*v}
const lerp=(a,b,t)=>a+(b-a)*t,cl=t=>t<0?0:t>1?1:t,ss=t=>(t=cl(t),t*t*(3-2*t));
const col=o=>Object.fromEntries(Object.entries(o).filter(([k])=>k!=='tree').map(([k,v])=>[k,new T.Color(v)]));
const BC=Object.fromEntries(Object.entries(BIOMES).map(([k,v])=>[k,col(v)]));
const SAND=new T.Color('#f7e3b5'),BED=new T.Color('#e4d3a0'),DEEP=new T.Color('#7fb6a8'),DIRT=new T.Color('#d9b487'),PAVE=new T.Color('#cdbfa8');

export class Terrain{
  constructor(scene){
    this.h=new Float32Array(N*N);this.jx=new Float32Array(N*N);this.jz=new Float32Array(N*N);
    for(let i=0;i<N*N;i++){this.jx[i]=(hash(i,1)-.5)*.6;this.jz[i]=(hash(i,2)-.5)*.6}
    const Q=(N-1)*(N-1)*6;this.pos=new Float32Array(Q*3);this.col=new Float32Array(Q*3);
    const g=this.geo=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(this.pos,3));g.setAttribute('color',new T.BufferAttribute(this.col,3));
    const nn=new Float32Array(Q*3);for(let i=1;i<nn.length;i+=3)nn[i]=1;g.setAttribute('normal',new T.BufferAttribute(nn,3));
    this.mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}));this.mesh.receiveShadow=true;this.mesh.frustumCulled=false;scene.add(this.mesh);
    this.texData=new Uint8Array(N*N*4).fill(255);this.tex=new T.DataTexture(this.texData,N,N,T.RGBAFormat);this.tex.magFilter=this.tex.minFilter=T.LinearFilter;
    this.water=new T.Mesh(new T.PlaneGeometry(900,900).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,uniforms:{t:{value:0},map:{value:this.tex},a:{value:new T.Color()},b:{value:new T.Color()},sky:{value:new T.Color()},lum:{value:new T.Color(1,1,1)}},
      vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:`precision highp float;varying vec3 w;uniform float t;uniform sampler2D map;uniform vec3 a,b,sky,lum;
      float n2(vec2 p){return sin(p.x*1.3+sin(p.y*.9+t*.5))*sin(p.y*1.1+sin(p.x*.7-t*.4));}
      void main(){vec2 uv=(w.xz+${H.toFixed(1)}+.5)/${N.toFixed(1)};float inb=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
      float h=mix(-4.5,texture2D(map,uv).r*5.-4.5,inb);float d=${WATER.toFixed(1)}-h;float wob=n2(w.xz*.9)*.12;
      vec3 c=mix(a,b,smoothstep(.1,2.5,d+wob));c+=.035*smoothstep(.55,.75,n2(w.xz*.45));
      float f=smoothstep(.2,.1,d+wob*.8);float ring=smoothstep(.09,.0,abs(fract(d*1.25-t*.12+wob)-.5)-.03)*smoothstep(1.35,.35,d);
      c=mix(c,vec3(1.),max(f*.95,ring*.55));c*=lum;float far=length(w.xz-cameraPosition.xz);c=mix(c,sky,smoothstep(70.,240.,far));
      gl_FragColor=vec4(c,mix(.72,.97,max(smoothstep(.0,1.6,d),f)));
      #include <colorspace_fragment>
      }`}));
    this.water.position.y=WATER;scene.add(this.water);this.paint=[];
  }
  load(plots,pal){this.plots=plots;this.water.material.uniforms.a.value.set(pal[0]);this.water.material.uniforms.b.value.set(pal[1]);this.update()}
  field(x,z){ // distance inside the coast (positive on land)
    const wx=x+(noise(x*.16+9,z*.16)-.5)*4.4,wz=z+(noise(x*.16,z*.16+40)-.5)*4.4;let s=0,shoal=99;
    for(const p of this.plots){if(p.city){const cx=(wx+x*2)/3-p.x,cz=(wz+z*2)/3-p.z,d=HALF-Math.max(Math.abs(cx),Math.abs(cz),(Math.abs(cx)+Math.abs(cz))*.59);if(d<-12)continue;if(p.s>0)s+=Math.exp((d-14*(1-p.s))/1.5);const e=Math.hypot(cx,cz)*.55;if(p.avail&&p.s<1&&e<shoal)shoal=e;continue}const dx=wx-p.x,dz=wz-p.z,d2=dx*dx+dz*dz;if(d2>420)continue;const d=Math.sqrt(d2);
      if(p.s>0)s+=Math.exp((8.3*p.s-9*(1-p.s)-d)/1.5);if(p.avail&&p.s<1&&d<shoal)shoal=d}
    return [s>0?Math.log(s)*1.5:-99,shoal]}
  calc(x,z){const [e,sh]=this.field(x,z),b=ss((noise(x*.07+70,z*.07+3)-.3)*3);let h;
    if(e>1.2)h=(noise(x*.35,z*.35)-.5)*.16*cl(e-1.2);else if(e>0)h=lerp(lerp(-3,-1.22,b),0,ss(e/1.2));
    else h=Math.max(-4.5,lerp(-3,-1.22,b)+e*lerp(.5,.3,b));
    if(sh<7)h=Math.max(h,lerp(-2.05,-4.5,ss((sh-3)/4)));return h}
  update(cx,cz,r=22){
    let x0=0,x1=N-1,z0=0,z1=N-1;if(cx!==undefined){x0=Math.max(0,Math.floor(cx+H-r));x1=Math.min(N-1,Math.ceil(cx+H+r));z0=Math.max(0,Math.floor(cz+H-r));z1=Math.min(N-1,Math.ceil(cz+H+r))}
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const i=z*N+x,h=this.h[i]=this.calc(x-H,z-H);this.texData[i*4]=cl((h+4.5)/5)*255}
    this.tex.needsUpdate=true;const v=new Float32Array(9),c=new T.Color();
    for(let z=z0;z<Math.min(z1,N-1);z++)for(let x=x0;x<Math.min(x1,N-1);x++){const a=z*N+x,o=(z*(N-1)+x)*18,flip=(x+z)&1,q=flip?[a,a+N,a+1,a+1,a+N,a+N+1]:[a,a+N,a+N+1,a,a+N+1,a+1];
      for(let t=0;t<2;t++){let mx=0,mz=0,lo=9,hi=-9;for(let k=0;k<3;k++){const i=q[t*3+k],px=(i%N)-H+this.jx[i],pz=Math.floor(i/N)-H+this.jz[i],h=this.h[i],p=o+t*9+k*3;
          this.pos[p]=px;this.pos[p+1]=h;this.pos[p+2]=pz;mx+=px/3;mz+=pz/3;if(h<lo)lo=h;if(h>hi)hi=h}
        this.color(c,mx,mz,lo,hi);const j=.97+hash(a,t+5)*.06;for(let k=0;k<3;k++){const p=o+t*9+k*3;this.col[p]=c.r*j;this.col[p+1]=c.g*j;this.col[p+2]=c.b*j}}}
    this.geo.attributes.position.needsUpdate=this.geo.attributes.color.needsUpdate=true}
  color(c,x,z,lo,hi){const m=(lo+hi)/2;if(m<-2.1){c.copy(BED).lerp(DEEP,cl((-2.1-m)/2));return}
    let best=1e9,b='meadow';const qx=x-(noise(x*.3,z*.3)-.5)*5,qz=z-(noise(x*.3+5,z*.3)-.5)*5;for(const p of this.plots){const d=(p.x-qx)**2+(p.z-qz)**2;if(d<best&&p.s>0){best=d;b=p.biome}}const B=BC[b];
    if(hi-lo>.42)c.copy(B.cliff);else if(m<-.75)c.copy(b==='snow'||b==='ice'?B.alt:SAND);else{c.copy(noise(x*.13,z*.13)>.52?B.alt:B.grass);
      for(const p of this.paint){const d=Math.hypot(p.x-x,p.z-z);if(d<p.r){c.lerp(DIRT,.75*ss((p.r-d)/1.2))}}if(this.plots[0].city&&inRoad(x,z,.25))c.copy(PAVE)}}
  at(x,z){const X=Math.max(0,Math.min(N-1.001,x+H)),Z=Math.max(0,Math.min(N-1.001,z+H)),a=Math.floor(X),b=Math.floor(Z),f=X-a,g=Z-b,i=b*N+a,h=this.h;
    return lerp(lerp(h[i],h[i+1],f),lerp(h[i+N],h[i+N+1],f),g)}
  walk(x,z){return this.at(x,z)>WATER-.12}
}
export const hexPos=(q,r)=>[SP*(q+r/2),SP*.866*r];
export const hexDist=(q,r)=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));
export function rng(seed){let s=(seed*2654435761)>>>0||1;return ()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
