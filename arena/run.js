// The browser round uses the Förderbecken roster and boss order, with shorter groups.
// Each row gives the counts for claws, rammers, beetles, weavers and gliders.
const waves = [
  [14,0,0,0,0],[17,0,0,0,0],[19,1,0,0,0],[21,2,1,0,0],[12,1,0,0,0],
  [23,2,2,0,0],[25,2,1,1,0],[26,2,2,2,0],[28,3,2,2,0],[16,0,0,0,0],
  [31,3,0,0,0],[32,0,3,0,2],[33,3,3,0,2],[34,3,3,2,2],[20,0,0,0,0],
  [37,0,3,0,4],[38,4,3,3,0],[41,4,3,0,4],[44,4,4,3,3],[24,3,0,0,4]
];
const sector = [0,4,2,6,1,5,3,7];
const species = {
  // HP, movement speed, size, contact damage
  blue:[18,2.4,1.58,8], yellow:[13,3.55,1.36,8], orange:[29,2.55,1.68,11], red:[39,2.95,1.8,12],
  rammer:[48,2.1,2.15,15], beetle:[22,3.2,1.65,18], ranged:[34,2,2.05,9], glider:[27,3,1.95,11],
  boss:[0,2.55,4.7,19], moor:[0,2.6,5.2,22]
};
const bosses = ['red','boss','rammer','moor'];
const drones = ['mg','shotgun','tesla','cryo'];
const drops = ['shield','med','boost','magnet'];
const xpSteps = [90,105,120,140,165,195,234];
const TAU = Math.PI*2;
const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const clamp = (x,lo,hi) => Math.max(lo,Math.min(x,hi));
const unit = (a,b) => {
  const d = dist(a,b) || 1;
  return {x:(b.x-a.x)/d,y:(b.y-a.y)/d};
};
function shuffle(items) {
  for (let n=items.length;n>1;n--) {
    const j = Math.floor(Math.random()*n);
    [items[n-1],items[j]]=[items[j],items[n-1]];
  }
  return items;
}
function offset(p,r,a) { return {x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a)}; }
function bound(p,limit=1) {
  const r = Math.hypot(p.x/27,p.y/21);
  if (r>limit) { p.x*=limit/r; p.y*=limit/r; }
  return p;
}

class ArenaRun {
  constructor(emit) {
    this.emit=emit;
    this.mode='running';
    this.player={x:0,y:0,face:1,hp:110,max:110,fuel:1.8,tank:1.8,walk:0,air:0,immune:0,
      speed:5.4,radius:2.6,regen:0.33,refill:3.5,shield:0,boost:0,guard:0,incoming:1};
    this.squad=[{id:'mg',lv:1,cd:0}];
    this.modules=[];
    this.boards=[];
    this.damage=this.rate=this.gain=1;
    this.clock=this.kills=this.xp=this.total=this.wave=this.cooldown=this.laser=0;
    this.level=1;
    this.goal=xpSteps[0];
    this.enemies=[];
    this.drops=[];
    this.hazards=[];
    this.crates=[];
    this.fx=[];
    this.offers=shuffle(drones.slice(1));
    this.pending=[];
    this.newWave();
  }
  newWave() {
    this.wave++;
    this.wait=0;
    this.spawnIn=0;
    this.boss=null;
    this.sector=Math.random()*TAU;
    this.index=0;
    this.queue=[];
    waves[this.wave-1].forEach((count,i)=>{
      for(let j=0;j<count;j++){
        const color = this.wave===1?'blue':['blue','yellow','orange','red'][Math.floor(Math.random()*Math.min(4,1+Math.ceil((this.wave-1)/3)))];
        this.queue.push([color,'rammer','beetle','ranged','glider'][i]);
      }
    });
    shuffle(this.queue);
    if(this.crates.length===3) this.crates.shift();
    this.crates.push({...bound(offset(this.player,4+Math.random()*1.8,this.sector+1.3),.94),item:drops[(this.wave-1)%4]});
    this.emit('wave');
  }
  spawn(id,guardian=false,origin=null) {
    const p=this.player;
    const a=this.sector+sector[this.index++%8]*TAU/8;
    let pos=origin || offset(p,guardian?7:9+Math.random()*2.5,a);
    bound(pos,1.03);
    if (dist(pos,p)<6 && !origin) pos=bound(offset(p,9,a+Math.PI));
    const [life,speed,size,harm]=species[id];
    const hp=guardian?[860,1840,2980,4440][this.wave/5-1]:Math.ceil(life*(1+0.086*(this.wave-1)));
    const e={...pos,id,hp,max:hp,guardian,face:pos.x<p.x?1:-1,step:Math.random()*6,
      speed:guardian?2.75:speed*(1+.012*this.wave),size:guardian?Math.max(size,3.8):size,
      harm:guardian?20:harm,cd:guardian?1.5:Math.random()*.9+.55,phase:0,hit:0,frost:0,
      action:'',wind:0,dash:0,dead:false};
    this.enemies.push(e);
    if(guardian){this.boss=e;this.emit('boss');}
  }
  effect(kind,pos,seconds,props={}) {
    this.fx.push({kind,x:pos.x,y:pos.y,life:seconds,duration:seconds,...props});
  }
  injure(harm) {
    const p=this.player;
    if(p.immune>0 || p.shield>0 || p.air>.24) return;
    p.hp=Math.max(0,p.hp-Math.round(harm*p.incoming*(p.guard>0?.7:1)));
    p.immune=.5;
    this.emit('hurt');
    if(!p.hp){this.mode='lost';this.emit('end');}
  }
  hit(e,n) {
    if(e.dead) return;
    e.hp-=n;
    e.hit=.08;
    this.effect('number',e,.43,{text:Math.round(n),dy:e.size*.7});
    if(e.hp>0){this.emit('hit');return;}
    e.dead=true;
    this.kills++;
    this.effect('burst',e,.35,{size:e.size});
    this.emit('burst');
    this.drops.push({x:e.x,y:e.y,value:e.guardian?65:e.size>=2?17:10});
    if(e.guardian){
      for(const helper of this.enemies) helper.dead=true;
      this.hazards=[];
    }
  }
  move(dt,input) {
    const p=this.player;
    p.immune-=dt; p.boost-=dt; p.shield-=dt; p.guard-=dt;
    p.hp=Math.min(p.max,p.hp+p.regen*dt);
    const flight=input.jet && p.fuel>0 && !p.empty;
    if(flight!==!!p.flying){
      p.flying=flight;
      this.emit(flight?'jetpack':'land');
      if(!flight && this.boards.includes('impact'))p.guard=3;
    }
    if(flight){
      p.fuel=Math.max(0,p.fuel-dt);
      if(!p.fuel)p.empty=true;
    }else{
      p.fuel=Math.min(p.tank,p.fuel+dt*p.tank/p.refill);
      if(!input.jet || p.fuel>=p.tank)p.empty=false;
    }
    p.air=clamp(p.air+(flight?dt:-dt)*5,0,1);
    const scale=(p.speed+(flight?.8:0))*dt;
    p.x+=input.x*scale; p.y+=input.y*scale;
    p.moving=!!(input.x || input.y);
    if(p.moving) p.walk+=dt*13;
    if(input.x)p.face=Math.sign(input.x);
    bound(p,.985);
    this.squad.forEach((bot,i)=>{
      const orbit=this.clock*.85+TAU*i/this.squad.length+Math.PI;
      Object.assign(bot,offset(p,1.15+.09*Math.sin(this.clock*2),orbit));
    });
    for(let i=this.crates.length-1;i>=0;i--){
      const c=this.crates[i];
      if(p.air>.25 || dist(p,c)>1.25)continue;
      this.crates.splice(i,1);
      if(c.item==='med')p.hp=Math.min(p.max,p.hp+45);
      if(c.item==='shield')p.shield=7;
      if(c.item==='boost')p.boost=8;
      if(c.item==='magnet')for(const drop of this.drops) drop.pull=true;
      this.emit('crate',c.item);
    }
    for(let i=this.drops.length-1;i>=0;i--){
      const d=this.drops[i],r=dist(p,d);
      if(!d.pull && r>p.radius && !this.wait)continue;
      d.pull=true;
      const k=Math.min(1,dt*22/Math.max(.01,r));
      d.x+=(p.x-d.x)*k;d.y+=(p.y-d.y)*k;
      if(r<.65){
        this.drops.splice(i,1);
        const value=Math.round(d.value*this.gain);
        this.xp+=value;this.total+=value;
        this.emit('pickup');
      }
    }
  }
  fight(dt,input) {
    const p=this.player;
    this.cooldown=Math.max(0,this.cooldown-dt);
    if(input.special && !this.cooldown && !this.wait){
      this.laser=6.05;this.cooldown=35;this.pulse=0;
      this.emit('deploy');
    }
    if(this.laser>0){
      this.laser-=dt;
      if(this.laser<=4 && (this.pulse-=dt)<=0){
        this.pulse=.2;
        for(const e of this.enemies)if(dist(p,e)<4.4)this.hit(e,14*this.damage);
      }
    }
    this.squad.forEach(bot=>{
      bot.cd-=dt;
      if(bot.cd>0) return;
      const targets=this.enemies.filter(e=>!e.dead && dist(p,e)<(bot.id==='shotgun'?5.8:8.7))
        .sort((a,b)=>dist(p,a)-dist(p,b));
      if(!targets.length)return;
      const first=targets[0],kind=bot.id;
      const power=this.damage*(1+(bot.lv-1)*.28);
      bot.cd=({mg:.155,shotgun:.68,tesla:.76,cryo:.96}[kind])/(this.rate*(p.boost>0?1.65:1)*(1+.065*(bot.lv-1)));
      bot.face=first.x<bot.x?-1:1;
      const strike=(from,e,damage)=>{
        this.effect(kind,from,kind==='mg'?.09:.18,{tx:e.x,ty:e.y,air:from===bot?p.air:0});
        this.hit(e,damage*power);
      };
      if(kind==='mg')strike(bot,first,12);
      if(kind==='shotgun'){
        const dir=unit(p,first);
        for(const e of targets.filter(e=>{
          const u=unit(p,e);return dir.x*u.x+dir.y*u.y>.62;
        }).slice(0,5))strike(bot,e,38);
      }
      if(kind==='tesla'){
        let from=bot;
        for(const e of targets.slice(0,4)){
          strike(from,e,23);from=e;
        }
      }
      if(kind==='cryo'){
        this.effect('ice',first,.48);
        strike(bot,first,32);
        for(const e of targets)if(dist(first,e)<3){
          e.frost=1.6;
          if(e!==first)this.hit(e,17*power);
        }
      }
      this.emit('fire',kind);
    });
  }
  hazard(pos,r,time,harm) {
    this.hazards.push({x:pos.x,y:pos.y,r,time,life:time,harm});
  }
  enemy(e,dt) {
    const p=this.player, d=dist(e,p), u=unit(e,p);
    const isBoss=e.guardian, jump=e.id==='glider';
    e.cd-=dt; e.hit-=dt; e.frost-=dt;
    e.step+=dt*9;
    if(e.dash>0){
      e.dash-=dt;
      e.x+=e.dx*dt*14;e.y+=e.dy*dt*14;
      bound(e);
      if(dist(p,e)<e.size*.37+.34)this.injure(e.harm);
      return;
    }
    if(e.wind>0){
      e.wind-=dt;
      if(e.wind<=0){
        if(e.action==='dash') e.dash=.51;
        if(e.action==='burst') e.dead=true;
        e.action='';
      }
      return;
    }
    if(Math.abs(u.x)>.05)e.face=Math.sign(u.x);
    if(isBoss && (e.id==='moor'||e.id==='boss')){
      const moor=e.id==='moor';
      if(e.phase<(moor?2:1) && e.hp/e.max<(moor?.7-e.phase*.4:.5)){
        e.phase++;
        const n=moor?4:2;
        for(let i=0;i<n;i++)this.spawn(i%2&&moor?'glider':'blue',false,bound(offset(e,2.5,TAU*i/n)));
      }
    }
    if(e.id==='beetle' && d<2){
      this.hazard(e,2.2,.72,e.harm);e.wind=.72;e.action='burst';return;
    }
    if(e.cd<=0){
      if(e.id==='ranged' || e.id==='moor' || e.id==='boss'){
        const n=isBoss?(e.id==='moor'?5:3):1;
        if(d<9){
          this.hazard(p,isBoss?1.8:1.35,1,isBoss?19:12);
          for(let i=1;i<n;i++)this.hazard(offset(p,3.35,this.clock+i*TAU/(n-1)),1.6,1.24,16);
          e.cd=isBoss?2.5:3.2;e.wind=.47;return;
        }
      }else if((e.id==='rammer'||isBoss||jump) && d<7){
        if(e.id==='rammer' && d<3){
          this.hazard(e,isBoss?3.8:2.6,.7,e.harm);e.wind=.7;
        }else{
          e.wind=jump?.47:.74;e.action='dash';e.dx=u.x;e.dy=u.y;
        }
        e.cd=isBoss?2.2:3.1;return;
      }
    }
    const contact=.28+.33*e.size;
    if(d<contact)this.injure(e.harm);
    const keep=e.id==='ranged' && this.enemies.length>1?4.8:contact*.87;
    // Let stragglers catch up if the player is circling beyond drone range.
    const pace=!this.queue.length && d>8.6 ? Math.max(e.speed,p.speed*1.1) : e.speed;
    const step=pace*dt*(e.frost>0 ? .45 : 1);
    if(d>keep){e.x+=u.x*step;e.y+=u.y*step;}
  }
  // Separate nearby bodies so distinct attacks remain readable in a crowd.
  separate() {
    for(let i=0;i<this.enemies.length;i++){
      const a=this.enemies[i];
      for(let j=0;j<i;j++){
        const b=this.enemies[j], x=a.x-b.x,y=a.y-b.y,limit=.29*(a.size+b.size);
        if(Math.abs(x)>limit || Math.abs(y)>limit) continue;
        const d=Math.hypot(x,y);
        if(d>=limit || !d) continue;
        const k=.25*(limit-d)/d;
        if(!a.wind){a.x+=x*k;a.y+=y*k;}
        if(!b.wind){b.x-=x*k;b.y-=y*k;}
      }
      bound(a,1.03);
    }
  }
  levelUp() {
    this.level++;
    this.xp-=this.goal;
    this.goal=xpSteps[this.level-1] || Math.round(this.goal*(1+Math.max(.08,.15-(this.level-8)*.01)));
    const pool=shuffle(['life','speed','charge','field']);
    const weapons=shuffle(this.squad.map(bot=>bot.id));
    const offer=this.offers.length && this.level>=[3,5,8][this.squad.length-1];
    this.pending.push({type:'upgrade',options:[...(offer?[this.offers[0]]:[pool.pop()]),weapons[0],pool.pop()]});
  }
  choose(id) {
    if(this.mode!=='choosing')return;
    const choice=this.pending[0];
    if(!choice.options.includes(id) && !(choice.type==='module' && id==='skip'))return;
    const p=this.player;
    if(drones.includes(id)){
      const bot=this.squad.find(b=>b.id===id);
      if(bot)bot.lv++;
      else{this.squad.push({id,lv:1,cd:0});this.offers.shift();}
    }
    if(id==='life'){p.max+=25;p.hp=Math.min(p.max,p.hp+35);}
    if(id==='field')p.radius+=1.04;
    if(id==='speed')p.speed+=.648;
    if(id==='charge'){p.tank+=.54;p.refill*=.9;p.fuel=p.tank;}
    if(choice.type==='board'){
      this.boards.push(id);
      if(id==='power')this.damage*=1.24;
      if(id==='cadence')this.rate*=1.25;
    }
    if(choice.type==='module' && id!=='skip'){
      this.modules.push(id);
      if(id==='core'){p.hp*=1.8;p.max*=1.8;this.damage*=.8;}
      if(id==='pull'){p.radius*=1.5;p.tank*=.65;p.fuel=Math.min(p.fuel,p.tank);}
      if(id==='rush'){this.gain*=1.45;p.incoming*=1.25;}
    }
    this.pending.shift();
    this.mode='running';
    this.emit('deploy');
    this.openChoice();
  }
  openChoice() {
    if(!this.pending.length)return;
    this.mode='choosing';this.emit('choice',this.pending[0]);
  }
  tick(dt,input) {
    if(this.mode!=='running')return;
    this.clock+=dt;
    this.fx=this.fx.filter(f=>(f.life-=dt)>0);
    this.move(dt,input);
    if(this.xp>=this.goal){this.levelUp();this.openChoice();return;}
    if(this.wait>0){
      this.wait-=dt;
      this.cooldown=Math.max(0,this.cooldown-dt);
      if(this.wait<=0)this.newWave();
      return;
    }
    this.spawnIn-=dt;
    if(this.queue.length && this.spawnIn<=0){
      this.spawn(this.queue.pop());
      this.spawnIn=(this.index<4?.27:1)/(1.46+this.wave*.11);
    }
    this.fight(dt,input);
    for(const e of this.enemies){
      if(!e.dead)this.enemy(e,dt);
      if(this.mode==='lost')return;
    }
    for(const h of this.hazards){
      h.life-=dt;
      if(h.life<=0){
        this.effect('ring',h,.38,{size:h.r});
        if(dist(h,this.player)<h.r)this.injure(h.harm);
        if(this.mode==='lost')return;
      }
    }
    this.hazards=this.hazards.filter(h=>h.life>0);
    this.enemies=this.enemies.filter(e=>!e.dead);
    this.separate();
    if(this.queue.length || this.enemies.length)return;
    if(this.wave%5===0 && !this.boss){this.spawn(bosses[this.wave/5-1],true);return;}
    if(this.wave===waves.length){
      this.mode='won';this.emit('end');return;
    }
    this.hazards=[];
    this.laser=0;
    this.wait=3;
    if(this.boss){
      this.boss=null;
      this.player.hp=Math.min(this.player.max,this.player.hp+25);
      if(this.wave===10)this.pending.push({type:'board',options:shuffle(['power','cadence','impact']).slice(0,2)});
      const modules=shuffle(['rush','core','pull'].filter(m=>!this.modules.includes(m)));
      if(modules.length)this.pending.push({type:'module',options:modules.slice(0,2)});
      this.openChoice();
    }
  }
}
