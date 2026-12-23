// each shot: url, n frames (30 fps), setup in the page. window.each(i) runs after every tick.
const march=(path,z,sp,k0)=>`(()=>{const D=D16,B=D.battle=D.top(),t=B.roam.token,ms=B.roam.members;const four=[t].concat(ms.filter(m=>m!==t&&m.name!==t.name)).slice(0,4);
 four.forEach(u=>{if(B.units.indexOf(u)<0)B.units.push(u);u.laid=true;u.hp=u.maxhp;u.conds={};u.torch=null;});four[0].torch={lit:true,kind:'torch'};four[3].torch={lit:true,kind:'torch'};D.light.regrip&&four.forEach(u=>{try{D.light.regrip(u)}catch(e){}});
 B.roamAside=null;B.co=(function*(){yield 1e6})();B.screenOver=null;B.paintUnder=null;B.marksOver=null;B.floorMarks=null;
 const K=${JSON.stringify(path)};let P=[K[0]];K.slice(1).forEach(q=>{let c=P[P.length-1];while(c[0]!==q[0]||c[1]!==q[1]){c=[c[0]+Math.sign(q[0]-c[0]),c[1]+Math.sign(q[1]-c[1])];P.push(c);}});
 four.forEach(u=>{u.lvl=1});B.dark=true;const G=D.grid;
 window.each=i=>{B.cine=true;B.cards=[];if(D.clog)D.clog.draw=()=>{};B.active=null;const s=${k0}+i*${sp};
  let lead=null;four.forEach((u,k)=>{const q=Math.max(0,Math.min(P.length-1.01,s-k*1.7)),j=Math.floor(q),f=q-j,p0=P[j],p1=P[j+1];u.x=p1[0];u.y=p1[1];u.drawAt=null;u.tween={fx:p0[0],fy:p0[1],fz:G.gzAt(u,p0[0],p0[1]),t:f*1000,dur:1000,mode:'walk'};u.anim='walk';u.animT=0;u.facing=D.spr.facingFor(p1[0]-p0[0],p1[1]-p0[1]);if(k===1)lead={x:p0[0]+(p1[0]-p0[0])*f,y:p0[1]+(p1[1]-p0[1])*f};});
  B.lightMap=null;B.cache=null;cam(lead.x,lead.y,${z}+i*0.0012);};})()`;
const fn=s=>new Function(s);
const fight=(set,mv,camf,pre)=>fn(`const D=D16,B=D.battle,her=U('generalbeholda'),gen=U('generalgrim'),gs=B.units.filter(u=>u.kind==='grimlock'),[bar,aur,viv,lym]=['Barley','Aurdin','Vivian','Lymen'].map(n=>B.units.find(u=>u.name===n));
 B.units.forEach(u=>{u.laid=true;if(!u.screenPane){u.hp=u.maxhp=Math.max(u.maxhp,60);}delete u.conds.hidden;u.anim='idle';});gs.forEach((g,i)=>put(g,8+i*2,18));
 B.req=null;B.dark=true;D.generalCut.screen(B,true);bar.torch=null;const d0=D.d,pin=(v,g)=>(function*(){const o=D.d;D.d=v==='max'?(n=>n):(typeof v==='function'?v:(()=>v));try{yield* g}finally{D.d=o}})();
 ${set}
 D.grid.setup(D.grid.map,B.units);B.cache=null;B.lightMap=null;
 B.co=(function*(){yield 14;D.rules.startTurn(bar);[her,gen,aur,viv,lym].concat(gs).forEach(u=>D.rules.startTurn(u));${mv};yield 1e6})();
 let k=0;window.each=i=>{clean(B);B.req=null;B.lightMap=null;${camf}};`);
const F='fight=hwgeneral&watch';
module.exports={
 cave1:{url:'roam=hw_grimcut&at=12,30&face=0,-1&hour=10&lvl=7',n:110,setup:fn(march([[12,33],[12,29],[14,25],[15,21],[14,17]],0.75,0.055,5.2))},
 cave2:{url:'roam=hw_grimcut&at=11,8&face=0,-1&hour=10&lvl=7',n:90,setup:fn(march([[10,17],[10,13],[11,10],[11,5]],1,0.05,4.5))},
 cave3:{url:'roam=hw_grimbridge&at=16,36&face=0,-1&hour=10&lvl=7',n:140,setup:fn(march([[16,40],[16,22]],0.75,0.055,5.2))},
 // the screen: dark, then it snaps on
 snap:{url:F,n:80,setup:fight(`her.dead=true;her.hp=0;her.x=2;her.y=22;gen.dead=true;gen.hp=0;gen.x=3;gen.y=22;gs.forEach(g=>{g.dead=true;g.hp=0;g.y=22});[[16,10],[17,11],[15,11],[16,12]].forEach((q,i)=>put([bar,aur,viv,lym][i],q[0],q[1],4));B.grimLit=false;B.lights=[];B.dark=true;`,`yield 40;D.sfx('encounter');D.generalCut.screen(B,true);B.lightMap=null;`,`[bar,aur,viv,lym].forEach(u=>u.facing=4);B.lightMap=null;cam(16.4,7.6,0.75+i*0.0009,30)`)},
 // the slice
 f_screen:{url:F,n:110,setup:fight(`put(her,16,6,0);put(bar,16,10,4);put(aur,15,11,4);put(viv,17,11,4);put(lym,21,15,4);put(gen,20,5,0);`,`yield* pin(2,D.mpmon.screen(B,her,bar))`,`cam(16.2,i<34?6:8.4,i<34?2.5+i*0.01:1.5+(i-34)*0.004,24)`)},
 f_domin:{url:F,n:90,setup:fight(`put(her,16,5,0);put(gen,24,14,0);put(bar,15,9,4);put(viv,16,9,4);put(aur,19,13,4);put(lym,21,15,4);bar.conds.dominated={by:her.id,name:'Beholda',till:{who:bar.id,at:'end',n:1}};`,`yield* pin(n=>n===20?17:n,D.mpmon.dominatedTurn(B,bar))`,`cam(15.5,9,2.5+i*0.006,24)`)},
 f_claw:{url:F,n:130,setup:fight(`put(her,16,4,0);put(gen,16,8,0);put(aur,16,9,4);put(bar,20,13,4);put(viv,12,13,4);put(lym,22,15,4);`,`for(const w of gen.combo)yield* pin(n=>n===20?18:n,B.attack(gen,aur,w))`,`cam(16,8.4,2.5+i*0.005,24)`)},
 f_garland:{url:F,n:120,setup:fight(`put(her,16,4,0);put(gen,16,9,0);put(aur,15,9,6);put(lym,16,10,4);put(viv,17,9,2);put(bar,17,8,1);gen.maxhp=70;gen.hp=30;`,`aur.known=[];aur.reaction=0;yield* pin(n=>n===20?3:n,D.magic.cast(B,gen,'deathhandsscourge',4,gen))`,`cam(16,9.2,2.5+i*0.006,20)`)},
 f_fire:{url:F,n:130,setup:fight(`put(her,20,4,0);put(gen,22,4,0);put(aur,16,14,4);put(bar,18,14,4);put(viv,14,15,4);put(lym,19,15,4);gen.reaction=0;gen.known=[];[[15,6],[16,8],[18,7],[17,5],[13,8],[18,9],[15,10],[14,7]].forEach((q,i)=>{put(gs[i],q[0],q[1],0);gs[i].hp=11;gs[i].maxhp=11});`,`gen.known=[];yield* pin(n=>n===20?4:n,D.magic.cast(B,aur,'fireball',3,{x:16,y:8,z:null}))`,`cam(16,i<26?13.6:8,i<26?2.2:1.25+(i-26)*0.003,24)`)},
 f_lymen:{url:F,n:100,setup:fight(`put(her,16,4,0);put(gen,16,8,0);put(lym,16,9,4);put(bar,20,13,4);put(viv,12,13,4);put(aur,22,15,4);`,`yield* pin(n=>n===20?19:n,B.attack(lym,gen,lym.weapon));yield* pin('max',B.attack(lym,gen,lym.weapon))`,`cam(16,8.5,2.5+i*0.006,24)`)},
 f_pane:{url:F,n:100,setup:fight(`put(her,12,9,0);put(gen,24,14,0);put(bar,17,4,4);put(viv,13,13,4);put(aur,19,13,4);put(lym,21,15,4);`,`const pn=B.units.filter(u=>u.screenPane)[1];yield* pin('max',B.attack(bar,pn,bar.weapon))`,`cam(16.8,3.6,1.75+i*0.005,40)`)},
 f_viv:{url:F,n:90,setup:fight(`put(gen,24,14,0);put(her,16,8,0);put(viv,16,9,4);put(bar,15,8,6);put(aur,19,13,4);put(lym,21,15,4);`,`yield* pin(n=>n===20?19:n,B.attack(viv,her,viv.weapon))`,`cam(16,8.5,2.5+i*0.006,24)`)},
 f_rage:{url:F,n:130,setup:fight(`put(her,20,4,0);put(gen,16,8,0);put(lym,16,9,4);put(bar,15,9,4);put(viv,17,9,4);put(aur,16,11,4);gen.hp=1;[[13,7],[14,5],[18,6],[19,8],[13,10],[19,10],[16,6],[12,8]].forEach((q,i)=>{put(gs[i],q[0],q[1],0)});B.grimFight={dark:false,routed:false};`,`yield* pin(n=>n===20?19:n,B.attack(lym,gen,lym.weapon));B.sweep()`,`cam(16,i<46?8.4:7.8,i<46?2.5:1.5+(i-46)*0.006,24)`)}
};
// the General's face on the great screen: [cue, words, frames, zoom0, dzoom]
const grade=(kind,cap)=>`window.post=(ctx,i)=>{const W=D16.W,H=D16.H;ctx.globalCompositeOperation='multiply';
 ${kind==='cave'?"const fl=6*Math.sin(i/3.1)+4*Math.sin(i/1.7),g=ctx.createRadialGradient(W*0.5,H*0.52,20,W*0.5,H*0.52,205+fl);g.addColorStop(0,'#ffd8a0');g.addColorStop(0.45,'#a87848');g.addColorStop(1,'#07060c');":"const g=ctx.createRadialGradient(W*0.5,H*0.5,40,W*0.5,H*0.5,300);g.addColorStop(0,'#e4d4ff');g.addColorStop(0.55,'#9c80d8');g.addColorStop(1,'#2a1c50');"}
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over';
 ${cap?`const a=Math.min(1,Math.max(0,(i-${cap[1]})/10));ctx.globalAlpha=a;ctx.save();ctx.translate(W/2,H-46);ctx.scale(3,3);D16.text(ctx,'${cap[0]}',-D16.textWidth('${cap[0]}')/2+0.7,0.7,'#000');D16.text(ctx,'${cap[0]}',-D16.textWidth('${cap[0]}')/2,0,'#f4ecd8');ctx.restore();ctx.globalAlpha=1;`:''}};`;
const face=(cue,words,z0,dz,play)=>fn(`const D=D16,B=D.battle;B.co=(function*(){yield 1e6})();B.req=null;const sh=D.SHEETS.pt_generalgrim;D.spr.load(sh.image);const a=sh.anims['${cue}'];
 window.each=i=>{clean(B);B.req=null;};window.post=(ctx,i)=>{const W=D.W,H=D.H,t=i*2;ctx.fillStyle='#1c0f33';ctx.fillRect(0,0,W,H);
  for(let k=0;k<420;k++){const g=k/420,an=g*34-t/16,rr=g*300;ctx.fillStyle=k%3?'rgba(180,140,240,.55)':'rgba(232,220,248,.7)';ctx.fillRect(Math.round(W/2+Math.cos(an)*rr),Math.round(H*0.42+Math.sin(an)*rr*0.62),3,3);}
  const z=${z0}+i*${dz},im=D.images[sh.image],fr=${play?'Math.floor(i/5)%a.frames':'0'},w=a.fw*z,h=a.fh*z;ctx.imageSmoothingEnabled=false;
  if(im&&im.naturalWidth)ctx.drawImage(im,fr*a.fw,a.y,a.fw,a.fh,Math.round(W/2-a.ax*z),Math.round(H*0.36-h*0.30),Math.round(w),Math.round(h));
  ctx.fillStyle='rgba(8,4,18,.16)';for(let y=(i%4);y<H;y+=4)ctx.fillRect(0,y,W,1);
  ctx.fillStyle='rgba(4,2,10,.86)';ctx.fillRect(0,H-44,W,44);const L=${JSON.stringify(words)},s=2;ctx.save();ctx.translate(W/2,H-30);ctx.scale(s,s);D.text(ctx,L.slice(0,Math.max(0,Math.floor(i*2.2))),-D.textWidth(L)/2,0,'#f4ecd8');ctx.restore();
  if(i<3){ctx.fillStyle='rgba(255,255,255,'+(0.55-i*0.2)+')';ctx.fillRect(0,0,W,H);}};`);
Object.assign(module.exports,{
 m1:{url:F,n:54,setup:face('stern','I am General Grimlock Grim.',1.5,0.002)},
 m2:{url:F,n:48,setup:face('accusation','You see a grimlock and you draw.',1.5,0.003)},
 m3:{url:F,n:42,setup:face('speaking','You never asked anything.',1.75,0.003,true)},
 m4:{url:F,n:40,setup:face('crossing','I counted every one.',2,0.004)},
 m5:{url:F,n:52,setup:face('order','Now you pay.',1.5,0.022)},
 title:{url:F,n:130,setup:fn(`const D=D16,B=D.battle;B.co=(function*(){yield 1e6})();window.each=i=>{clean(B);B.req=null};window.post=(ctx,i)=>{const W=D.W,H=D.H;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);const f=Math.min(1,Math.max(0,(i-4)/10)),e=Math.min(1,Math.max(0,(i-34)/14));
  const g=ctx.createRadialGradient(W/2,H*0.42,4,W/2,H*0.42,210);g.addColorStop(0,'rgba(120,70,20,'+(0.34*f+0.03*Math.sin(i/5))+')');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.globalAlpha=f;ctx.save();ctx.translate(W/2,H*0.36);ctx.scale(6,6);D.text(ctx,'DRAGONSLEEP',-D.textWidth('DRAGONSLEEP')/2,0,'#f8d878');ctx.restore();
  ctx.globalAlpha=e;ctx.save();ctx.translate(W/2,H*0.63);ctx.scale(2,2);const u='grimgriz.github.io/dragonsleep-8bit';D.text(ctx,u,-D.textWidth(u)/2,0,'#e8e0f0');ctx.restore();ctx.globalAlpha=1;};`)}
});

const E=module.exports,wrap=(k,g)=>{const f=E[k].setup;E[k].setup2=g;};
wrap('cave1',grade('cave'));wrap('cave2',grade('cave',['Some things are best left',6]));wrap('cave3',grade('cave',['in the dark.',8]));wrap('snap',grade('x'));
Object.keys(E).filter(k=>/^f_/.test(k)).forEach(k=>wrap(k,grade('x')));
