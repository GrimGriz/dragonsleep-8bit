// the capturer: node cap.js <shots.js> [name,name] [every]  -- steps D.update/draw by hand, 2 ticks a frame (30 fps), writes frames/<shot>/00001.jpg and <shot>.json (the sfx by frame)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const shots=require(path.resolve(process.argv[2])),only=(process.argv[3]||'').split(',').filter(Boolean),every=+(process.argv[4]||1);
(async()=>{const b=await chromium.launch();const list=Object.keys(shots).filter(k=>!only.length||only.includes(k));let at=0;
async function worker(){while(at<list.length){const k=list[at++],s=shots[k];const p=await b.newPage({viewport:{width:1920,height:1110}});p.on('pageerror',e=>console.log(k,'ERR',e.message));
 p.on('console',m=>{if(/CAP|failed/.test(m.text()))console.log(k,m.text().slice(0,300))});
 await p.goto('http://localhost:8933/deep16/?'+s.url+'&scale=4');await p.waitForTimeout(s.load||3500);
 await p.evaluate(()=>{const D=window.D16;D.paused=true;window.SFX=[];window.FR=0;D.sfx=id=>{SFX.push([FR,id])};D.music=()=>{};
  window.clean=B=>{B.cine=true;B.cards=[];if(D.clog)D.clog.draw=()=>{};B.hoverUnit=null;if(B.cursor)B.cursor={x:-9,y:-9};B.active=null;};
  window.cam=(gx,gy,z,dz)=>{const B=D.battle,sq=D.grid.map.at(Math.round(gx),Math.round(gy)),c=D.iso.center(gx,gy,sq?sq.gz:0);D.iso.zoom=z;D.iso.cam.x=c.x;D.iso.cam.y=c.y-(dz==null?22:dz);};
  window.U=k=>D.battle.units.filter(u=>u.kind===k||u.name===k||(u.src&&u.src.id===k))[0];window.put=(u,x,y,f)=>{u.x=x;u.y=y;u.px=null;if(f!=null)u.facing=f;delete u.conds.hidden;};});
 await p.evaluate(s.setup);if(s.setup2)await p.evaluate(s.setup2);const dir='frames/'+k;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
 for(let i=0;i<s.n;i++){const d=await p.evaluate(([i,ev])=>{const D=window.D16;window.FR=i;for(let j=0;j<2;j++){D.update();if(window.each)window.each(i+j/2);}if(i%ev)return null;if(window.D16.roam)window.D16.roam.paintOver=()=>{};D.draw();if(window.post){D.ctx.setTransform(D.R,0,0,D.R,0,0);window.post(D.ctx,i);}return D.canvas.toDataURL('image/jpeg',0.95);},[i,every]);
  if(d)fs.writeFileSync(dir+'/'+String(i).padStart(5,'0')+'.jpg',Buffer.from(d.split(',')[1],'base64'));}
 fs.writeFileSync('frames/'+k+'.json',JSON.stringify(await p.evaluate(()=>SFX)));await p.close();console.log(k,'done');}}
await Promise.all([1,2,3,4].map(worker));await b.close();})();
