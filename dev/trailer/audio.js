// the soundtrack: the game's own synth (js/audio.js) run in an OfflineAudioContext, stepped a frame at a time -- node audio.js -> track.wav
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const E=JSON.parse(fs.readFileSync('edit.json')),ev=[],cuts={};let f=0;
E.forEach(([s,a,n])=>{if(!cuts[s])cuts[s]=f;if(s!=='black'){const seen={};JSON.parse(fs.readFileSync('frames/'+s+'.json')).forEach(([k,id])=>{if(k>=a&&k<a+n&&!seen[k+id]){seen[k+id]=1;ev.push([f+k-a,id]);}});if(/^m\d/.test(s))ev.push([f,s==='m5'?'encounter':'bump']);}f+=n;});
const total=f,fight=cuts.f_screen,title=cuts.title;ev.push([title+4,'crit']);const lastBlack=title-9;
const M=[[0,'dungeon'],[cuts.black,null],[cuts.m1,'undertow'],[cuts.m5+10,null],[fight,'boss'],[lastBlack,null],[title+6,'title']];
console.log('frames',total,(total/30).toFixed(1)+'s');
const b=await chromium.launch(),p=await b.newPage();await p.goto('http://localhost:8933/deep16/index.html?fight=goblin');await p.waitForTimeout(800);
const b64=await p.evaluate(async([ev,M,total])=>{D16.paused=true;const SR=48000,AU=DS.audio;
 AU.ctx=null;AU.stop();AU.pending=null;const off=new OfflineAudioContext(2,Math.ceil(total/30*SR),SR);window.AudioContext=function(){return off};AU.musicVol=0.6;AU.sfxVol=0.75;AU.unlock();
 AU.ctx=new Proxy(off,{get:(t,k)=>{if(k==='state')return 'running';const v=t[k];return typeof v==='function'?v.bind(t):v;}});const bus=AU.buses();
 const step=i=>{M.forEach(([k,id])=>{if(k===i){if(id){AU.stop();bus.music.gain.setValueAtTime(0.6,off.currentTime);AU.play(id,true);}else{AU.stop();}}});ev.forEach(([k,id])=>{if(k===i)AU.sfx(id);});AU.update();};
 step(0);for(let i=1;i<total;i++){off.suspend(i/30).then(()=>{step(i);off.resume();});}
 const buf=await off.startRendering(),L=buf.getChannelData(0),R=buf.getChannelData(1),n=L.length;let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(L[i]));const g=0.89/pk,o=new Int16Array(n*2),fo=SR*1.6;
 for(let i=0;i<n;i++){const e=Math.min(1,(n-i)/fo);o[i*2]=L[i]*g*e*32767;o[i*2+1]=R[i]*g*e*32767;}
 const u=new Uint8Array(o.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);},[ev,M,total]);
fs.writeFileSync('track.raw',Buffer.from(b64,'base64'));await b.close();})();
