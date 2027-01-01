// Small synthesised sounds, nothing to download.
let ac,master,music=null;export let muted=false;
export function init(){if(ac){ac.resume();return}try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=muted?0:.5;master.connect(ac.destination);loop()}catch{}}
export function mute(v){muted=v;if(master)master.gain.value=v?0:.5}
export function pause(v){if(ac)v?ac.suspend():ac.resume()}
function tone(f,d,type='sine',v=.2,to=f,at=0){if(!ac||muted)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d)}
let nb;function hiss(d,v,f){if(!ac||muted)return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const s=ac.createBufferSource(),g=ac.createGain(),b=ac.createBiquadFilter(),t=ac.currentTime;s.buffer=nb;b.type='bandpass';b.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(g).connect(master);s.start(t);s.stop(t+d)}
const last={};
export function play(n){const now=performance.now();if(now-(last[n]||0)<45)return;last[n]=now;const r=.94+Math.random()*.12;
  ({chop(){hiss(.09,.5,900*r);tone(190*r,.1,'triangle',.35,90)},mine(){hiss(.06,.35,3200*r);tone(900*r,.08,'square',.06,500)},pick(){tone(620*r,.08,'sine',.16,900)},drop(){tone(420*r,.07,'triangle',.18,300)},
  coin(){tone(1050,.08,'sine',.14);tone(1570,.16,'sine',.14,1570,.07)},build(){[330,415,494,660].forEach((f,i)=>tone(f,.3,'triangle',.2,f,i*.08))},level(){[392,494,587,784,988].forEach((f,i)=>tone(f,.45,'triangle',.22,f,i*.11))},
  land(){tone(70,1.1,'sine',.5,130);hiss(.5,.25,300)},hit(){hiss(.08,.4,1500);tone(240*r,.1,'square',.09,120)},hurt(){tone(200,.2,'sawtooth',.14,90)},horn(){tone(147,.9,'sawtooth',.16,147);tone(196,1.1,'sawtooth',.16,196,.7)},
  shoot(){hiss(.1,.14,2500)},tap(){tone(520,.05,'sine',.12,640)},no(){tone(220,.12,'square',.07,170)},splash(){hiss(.35,.35,1100)},horse(){[0,.09,.2,.29].forEach(t=>tone(330*r,.05,'triangle',.22,180,t))},merchant(){[523,659,784,659,1047].forEach((f,i)=>tone(f,.28,'triangle',.18,f,i*.14))},boom(){tone(90,.5,'sine',.6,35);hiss(.4,.4,220)}})[n]?.()}
function loop(){const sc=[196,220,261.6,293.7,329.6,392,440,523.3];let i=3;const step=()=>{if(!muted&&ac.state==='running'&&!document.hidden&&Math.random()<.62){i=Math.max(0,Math.min(7,i+Math.floor(Math.random()*5)-2));tone(sc[i],1.5,'sine',.045);if(Math.random()<.22)tone(sc[i%3]/2,2.6,'triangle',.05)}music=setTimeout(step,430)};step()}
