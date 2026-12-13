// Ground coordinates are in metres. Only the ground is foreshortened.
const artNames = ['sand','pad','rock','rock2','plant','plasma','crate','player','player-run',
  'drone','shotgun','tesla','cryo','blue-run','yellow-run','orange-run','red-run',...Object.keys(species)];
const art={};
function loadArt(){
  return Promise.all(artNames.map(name=>{
    const img=art[name]=new Image();
    img.src='art/'+name+'.webp';
    return img.decode();
  }));
}
function createView(canvas) {
  const c=canvas.getContext('2d',{alpha:false});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const squash=.76;
  let w,h,z,ox,oy,vignette,sand;
  const terrain=[];
  // Keep the landscape stable as the camera moves, independent of gameplay RNG.
  let seed=132;
  function roll(){ seed=seed*16807%2147483647;return seed/2147483647; }
  function prop(x,y,s,name) {terrain.push({x,y,s,name,face:roll()<.5?1:-1});}
  for(let i=0;i<136;i++){
    const a=TAU*i/136,r=1.08+roll()*.045;
    prop(27*r*Math.cos(a),21*r*Math.sin(a),2.6+roll()*3.8,roll()<.6?'rock':'rock2');
  }
  for(let i=0;i<90;i++){
    const x=(roll()-.5)*53,y=(roll()-.5)*41;
    if(Math.hypot(x,y)<5 || Math.hypot(x/27,y/21)>1) continue;
    prop(x,y,.5+roll()*.9,roll()<.5?'plant':'rock2');
    prop(x-.5,y+.2,.21+roll()*.53,'rock');
    prop(x+.54,y+.3,.2+roll()*.28,'rock2');
  }
  for(const [x,y] of [[-7,3],[6.4,-3.6],[-5.8,-4.3],[8,2.4]]){
    prop(x,y,1.14,'plant');prop(x-.6,y,.71,'rock');prop(x+.5,y+.35,.36,'rock2');
  }
  terrain.sort((a,b)=>a.y-b.y);
  function resize(){
    const ratio=Math.min(2,devicePixelRatio||1,Math.sqrt(2350000/(innerWidth*innerHeight)));
    w=innerWidth;h=innerHeight;
    canvas.width=w*ratio;canvas.height=h*ratio;
    c.setTransform(ratio,0,0,ratio,0,0);
    z=Math.min(w/15.5,h/13.7);
    vignette=c.createRadialGradient(w/2,h/2,.27*Math.min(w,h),w/2,h/2,.54*Math.hypot(w,h));
    vignette.addColorStop(0,'rgba(24,7,9,0)');
    vignette.addColorStop(1,'rgba(32,7,11,.46)');
    sand=c.createPattern(art.sand,'repeat');
    sand.setTransform(new DOMMatrix().scale(z*18/art.sand.width,z*18*squash/art.sand.width));
  }
  function oval(x,y,rx,ry,color,line=0){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
    if(line){c.lineWidth=line;c.strokeStyle=color;c.stroke();}
    else{c.fillStyle=color;c.fill();}
  }
  function glow(x,y,r,color) {
    const grad=c.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color);grad.addColorStop(1,'transparent');
    c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function sprite(id,x,y,size,face=1,frame=0) {
    const img=art[id],sw=img.height;
    c.save();c.translate(x,y);if(face<0)c.scale(-1,1);
    c.drawImage(img,sw*frame,0,sw,sw,-size/2,-size/2,size,size);c.restore();
  }
  function shadow(x,y,size){oval(x-size*.055,y,size*.38,size*.14,'#29131059');}
  function line(x,y,tx,ty,col,width) {
    c.strokeStyle=col;c.lineWidth=width;
    c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();
  }
  function ground(g){
    c.save();c.translate(ox,oy);
    c.fillStyle=sand;c.fillRect(-ox,-oy,w,h);
    c.fillStyle='#45192252';c.fillRect(-ox,-oy,w,h);
    oval(0,0,27*z,21*z*squash,'#ffb76699',2);
    const side=z*8.3;
    c.drawImage(art.pad,-side/2,-side*squash/2,side,side*squash);
    for(const obj of terrain){
      const x=obj.x*z, y=obj.y*z*squash, r=obj.s*z;
      if(x+ox<-r||y+oy<-r||x+ox>w+r||y+oy>h+r)continue;
      shadow(x,y,r);
      sprite(obj.name,x,y-r*.27,r,obj.face);
    }
    for(const box of g.crates){
      const x=box.x*z,y=box.y*z*squash;
      shadow(x,y,z*1.35);
      oval(x,y,z*.95,z*.73,'#ffd969a6',2);
      sprite('crate',x,y-z*(.46+.062*Math.sin(g.clock*4)),z*1.22);
    }
    for(const d of g.drops){
      const x=d.x*z,y=d.y*z*squash;
      if(x+ox<0||y+oy<0||x+ox>w||y+oy>h) continue;
      glow(x,y,z*.67,'#68fff4');
      sprite('plasma',x,y-z*.15,.49*z);
      oval(x,y-z*.22,z*.085,z*.085,'#dcfff3');
    }
    for(const a of g.hazards){
      const x=a.x*z,y=a.y*squash*z,r=a.r*z;
      oval(x,y,r,r*squash,'#b20f1899');
      oval(x,y,r,r*squash,'#ffe0a6',2);
      oval(x,y,r*(1-a.life/a.time),r*squash*(1-a.life/a.time),'#ff6549a9');
    }
    for(const e of g.enemies){
      if(e.action!=='dash')continue;
      const x=e.x*z,y=e.y*z*squash;
      line(x,y,x+e.dx*z*7.2,y+e.dy*z*7.2*squash,'#ef363a80',z*.92);
      line(x,y,x+e.dx*z*7.2,y+e.dy*z*7.2*squash,'#ffc794',2);
    }
    c.restore();
  }
  function enemy(e,last){
    const x=ox+e.x*z,y=oy+e.y*z*squash,r=e.size*z;
    const flying=e.id==='glider';
    const cy=y-r*(flying?.78:.3)+Math.sin(e.step)*.055*z;
    if(x<-r*.3 || x>w+r*.3 || y<0 || cy>h){
      if(last || e.guardian){
        const a=Math.atan2(y-h/2,x-w/2);
        c.save();c.translate(clamp(x,14,w-14),clamp(y,14,h-14));c.rotate(a);
        c.beginPath();c.moveTo(8,0);c.lineTo(-5,7);c.lineTo(-5,-7);c.closePath();c.fillStyle='#ffe289';c.fill();c.restore();
      }
      return;
    }
    shadow(x,y,r);
    if(e.guardian || e.frost>0)oval(x,y,r*.45,r*.29,e.frost>0?'#84f4ff':'#ffb85b',2);
    const walk=art[e.id+'-run'] && !e.wind && !reduced;
    sprite(walk?e.id+'-run':e.id,x,cy,r,e.face,walk?Math.floor(e.step*1.5)%6:0);
    if(e.hit>0)glow(x,cy,.32*r,'#fff9b899');
    if(e.frost>0)glow(x,cy,.5*r,'#5fe9ff82');
    if(e.hp<e.max && !e.guardian){
      const len=r*.68;
      c.fillStyle='#311724ad';c.fillRect(x-len/2,cy-r*.44,len,4);
      c.fillStyle='#ff8267';c.fillRect(x-len/2,cy-r*.44,len*e.hp/e.max,3);
    }
  }
  function operator(g){
    const p=g.player, x=ox+p.x*z,y=oy+p.y*z*squash,up=p.air*z*1.27;
    const running=p.moving && !up;
    shadow(x,y,1.56*z);
    if(p.shield>0||p.guard>0){
      oval(x,y-up-.8*z,z*1.22,z*1.28,'#35dbef3d');
      oval(x,y-up-.8*z,z*1.22,z*1.28,'#8de6fa',2);
    }
    if(up){
      const tail=x-p.face*z*.22,base=y-up-.9*z;
      glow(tail,base+.5*z,.9*z,'#63d6ff');
      line(tail,base,tail,y-.32*z,'#43acff8f',.42*z);
      line(tail,base,tail,y-.55*z,'#f3ffff',.16*z);
    }
    if(p.immune>0)glow(x,y-up-z,z*1.4,'#ff4838');
    sprite(running?'player-run':'player',x,y-up-z*.89,z*1.98,p.face,running?Math.floor(p.walk)%8:0);
    for(const bot of g.squad){
      if(bot.x===undefined)continue;
      const bx=ox+bot.x*z,by=oy+bot.y*z*squash;
      shadow(bx,by,z);
      const alt=by-up-1.87*z+Math.sin(g.clock*5+bot.x)*z*.09;
      glow(bx,alt+z*.32,.4*z,'#89eaff');
      sprite(bot.id==='mg'?'drone':bot.id,bx,alt,z*1.28,bot.face||p.face);
    }
    if(g.laser>0){
      const active=g.laser<=4;
      oval(x,y,z*4.4,z*4.4*squash,'#88f9fc9f',2);
      if(active){
        c.save();c.globalCompositeOperation='lighter';
        for(let i=0;i<4;i++){
          const a=g.clock*4+i*TAU/4,tx=x+Math.cos(a)*4.4*z,ty=y+Math.sin(a)*4.4*z*squash;
          line(x,y-z,tx,ty,'#00cbff66',.23*z);line(x,y-z,tx,ty,'#b1faff',.065*z);
        }
        c.restore();
      }
    }
  }
  function effects(g){
    c.save();c.lineCap='round';c.textAlign='center';
    c.font='800 '+Math.max(11,Math.floor(z*.37))+'px Manrope,sans-serif';
    for(const f of g.fx){
      const life=f.life/f.duration,t=1-life;
      c.globalAlpha=Math.min(1,life*2);
      const x=ox+f.x*z,y=oy+f.y*z*squash;
      if(f.kind==='number'){
        if(!reduced){
          c.shadowBlur=3;c.shadowColor='#531a03';c.fillStyle='#ffed72';
          c.fillText(f.text,x+z*t*.55,y-(f.dy+t)*z);c.shadowBlur=0;
        }
      }else if(f.kind==='burst'){
        const r=f.size*z;
        glow(x,y-.4*z,r*.65*life,'#ffda79');
        for(let i=0;i<10;i++){
          const a=i*2.4,radius=r*t*(.5+i%3*.145),dx=Math.cos(a)*radius,dy=Math.sin(a)*radius;
          line(x+dx*.7,y+dy*.7-.4*z,x+dx,y+dy-.4*z,i%3?'#ffc458':'#fffada',2);
        }
      }else if(f.kind==='ring'||f.kind==='ice'){
        const r=(f.size||3)*z*t;
        oval(x,y,r,r*squash,f.kind==='ring'?'#ff8b38':'#9afcff',5*life);
      }else {
        let sx=x,sy=y-z*(f.kind==='tesla' && !f.air?.9:1.75+f.air*1.27);
        const tx=ox+f.tx*z,ty=oy+f.ty*z*squash-z*.46;
        const col={mg:'#ffce55',shotgun:'#ff9c46',tesla:'#cb81ff',cryo:'#6ef4ff'}[f.kind];
        if(f.kind==='tesla'){
          for(let i=1;i<=6;i++){
            const ex=x+(tx-x)*i/6,ey=ty+(y-z-ty)*(1-i/6)+(i<6?Math.sin(i*9.7)*z*.24:0);
            line(sx,sy,ex,ey,col,4);line(sx,sy,ex,ey,'white',1);sx=ex;sy=ey;
          }
        }else{
          const part=f.kind==='mg'?t*.65:0;
          sx+=(tx-sx)*part;sy+=(ty-sy)*part;
          line(sx,sy,tx,ty,col,4);line(sx,sy,tx,ty,'#fff8dd',1.5);
        }
        glow(tx,ty,.49*z,col);
      }
    }
    c.restore();
  }
  function draw(g){
    const p=g.player;
    ox=w*.5-p.x*z;oy=h*.54-p.y*squash*z;
    ground(g);
    const last=!g.queue.length&&g.enemies.length<=5;
    for(const e of g.enemies) enemy(e,last);
    operator(g);effects(g);
    c.fillStyle=vignette;c.fillRect(0,0,w,h);
    if(p.immune>0 && !reduced){
      c.strokeStyle='rgba(255,60,35,'+p.immune+')';c.lineWidth=24;c.strokeRect(0,0,w,h);
    }
  }
  resize();
  return {draw,resize};
}
