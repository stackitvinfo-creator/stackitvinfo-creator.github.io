(() => {
  const el=Object.fromEntries([...document.querySelectorAll('[id]')].map(e=>[e.id,e]));
  const lang=new URLSearchParams(location.search).get('lang');
  const code=Object.hasOwn(window.arenaLanguages,lang)?lang:'de';
  const t=window.arenaLanguages[code];
  document.documentElement.lang=code;
  const direct=window.parent===window;
  const target=window.releases['drone-harvest'];
  const touch=matchMedia('(pointer:coarse)');
  function text(node,value){ if(node.textContent!==String(value))node.textContent=value; }
  function label(node,value){node.setAttribute('aria-label',value);node.title=value;}
  function icon(id){
    const img=new Image();
    img.src='ui/'+id+'.webp';img.alt='';
    return img;
  }
  function instructions(){ text(el.hint,(touch.matches?t.touch:t.keys)+(!touch.matches?' Q · '+t.laser:'')); }
  touch.addEventListener('change',instructions);
  instructions();
  text(el.tag,t.arena+' · '+t.stage);text(el.goal,t.goal);text(el.description,t.intro);
  text(el.start,t.loading);
  label(el.back,t.back);label(el.sound,t.sound);label(el.pause,t.pause);
  label(el.jet,t.jet);label(el.special,t.laser);
  el.back.hidden=!direct;
  el.back.href='../'+(code==='de'?'':code+'/')+'index.html#drone-harvest';
  el.test.href=target.url;
  text(el.test,target.store?t.store:t.test);
  text(el.more,t.more);

  // Short local samples only. Web Audio avoids a media player per shot on phones.
  const volumes={mg:.082,hit:.11,hurt:.37,burst1:.16,burst2:.16,pickup1:.072,pickup2:.072,
    level:.32,deploy:.25,success:.33,heartbeat:.14,jetpack:.08,thrust:.044};
  let ctx,loop,audioReady=false,sound=true;
  const sounds={},lastPlayed={};
  function enableAudio(){
    if(!sound)return;
    if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
    if(audioReady)return;
    audioReady=true;
    if(location.protocol!=='file:' && window.AudioContext){
      try{ctx=new AudioContext();}catch{}
    }
    for(const id in volumes){
      const src='audio/'+id+'.mp3';
      if(ctx){
        fetch(src).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
          .then(buffer=>{sounds[id]=buffer;}).catch(()=>{});
      }else{
        const a=sounds[id]=new Audio(src);a.volume=volumes[id];a.loop=id==='thrust';
      }
    }
  }
  function play(id,interval=55){
    if(!sound || !sounds[id] || document.hidden)return;
    const time=performance.now();
    if(time-lastPlayed[id]<interval)return;
    lastPlayed[id]=time;
    if(ctx){
      const source=ctx.createBufferSource(), gain=ctx.createGain();
      source.buffer=sounds[id];gain.gain.value=volumes[id];
      source.connect(gain);gain.connect(ctx.destination);
      source.loop=id==='thrust';source.start();
      if(source.loop)loop=source;
    }else{
      const a=sounds[id];a.currentTime=0;a.play().catch(()=>{});
      if(a.loop)loop=a;
    }
  }
  function quiet(){
    if(loop){if(ctx)loop.stop();else loop.pause();loop=null;}
  }
  el.sound.onclick=()=>{
    sound=!sound;el.sound.setAttribute('aria-pressed',String(sound));
    if(sound){enableAudio();play('deploy');}
    else{
      quiet();
      if(ctx)ctx.suspend().catch(()=>{});
      else for(const a of Object.values(sounds))a.pause();
    }
    if(game?.mode==='running')el.field.focus();
  };

  let game,view,elapsed=0,previous=0,noticeUntil=0,frameId,variant=0;
  let stick=null,jet=null,special=false;
  const keys=new Set();
  const thumb=el.stick.querySelector('i'),cooldown=el.special.querySelector('b');
  function clearInput(){
    keys.clear();jet=null;stick=null;special=false;
    el.stick.classList.remove('active');el.stick.removeAttribute('style');
    thumb.style.transform='';el.jet.classList.remove('active');
  }
  function readInput(){
    const down=(a,b)=>Number(keys.has(a)||keys.has(b));
    let x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
    let y=down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
    if(stick){x=stick.x;y=stick.y;}
    const r=Math.max(1,Math.hypot(x,y));
    const input={x:x/r,y:y/r,jet:jet!==null||keys.has('Space'),special};
    special=false;
    return input;
  }
  el.field.onpointerdown=e=>{
    if(game?.mode!=='running'||stick||e.button!==0)return;
    el.field.setPointerCapture(e.pointerId);
    el.field.focus();
    stick={id:e.pointerId,x:0,y:0,sx:e.clientX,sy:e.clientY};
    el.stick.classList.add('active');
    stick.r=el.stick.clientWidth*.34;
    Object.assign(el.stick.style,{left:stick.sx+'px',top:stick.sy+'px',bottom:'auto',transform:'translate(-50%,-50%)'});
  };
  el.field.onpointermove=e=>{
    if(stick?.id!==e.pointerId)return;
    const x=e.clientX-stick.sx,y=e.clientY-stick.sy;
    const distance=Math.hypot(x,y),size=Math.max(stick.r,distance);
    stick.x=distance<4?0:x/size;stick.y=distance<4?0:y/size;
    thumb.style.transform='translate('+stick.x*stick.r+'px,'+stick.y*stick.r+'px)';
  };
  el.field.onlostpointercapture=e=>{
    if(stick?.id===e.pointerId){
      stick=null;el.stick.removeAttribute('style');el.stick.classList.remove('active');thumb.style.transform='';
    }
  };
  el.jet.onpointerdown=e=>{
    if(jet!==null || game?.mode!=='running')return;
    jet=e.pointerId;el.jet.setPointerCapture(jet);e.preventDefault();
  };
  el.jet.onlostpointercapture=e=>{if(jet===e.pointerId)jet=null;};
  el.special.onclick=()=>{if(game?.mode==='running'){special=true;el.field.focus();}};
  el.jet.oncontextmenu=el.field.oncontextmenu=e=>e.preventDefault();

  function show(mode) {
    el.arena.dataset.mode=mode;
    const run=mode==='running';
    el.cover.hidden=mode!=='intro';
    el.overlay.hidden=run || mode==='intro';
    el.pause.hidden=el.hud.hidden=!run;
    el.back.hidden=!direct || run;
    if(!run){quiet();clearInput();}
    if(run)el.field.focus({preventScroll:true});
  }
  function panel(tag,title,description,action,secondary=false,end=false){
    show(game.mode);
    text(el.category,tag);text(el.heading,title);text(el.detail,description);
    el.cards.replaceChildren();
    el.test.hidden=el.more.hidden=!end;
    el.continue.hidden=!action;
    text(el.continue,action);
    el.continue.classList.toggle('secondary',secondary);
    el.overlay.scrollTop=0;
  }
  function equipment(){
    el.slots.replaceChildren(...Array.from({length:4},(_,i)=>{
      const box=document.createElement('div'),bot=game.squad[i];
      if(bot){
        box.append(icon(bot.id),'LV '+bot.lv);
        box.title=t.cards[bot.id][0];
      }
      return box;
    }));
    el.perks.replaceChildren(...[...game.boards,...game.modules].map(key=>{
      const img=icon(key);img.title=img.alt=t.cards[key][0];return img;
    }));
  }
  function choices({type,options}){
    panel(type==='upgrade'?t.level+' '+game.level:t.reward+' · '+t.wave+' '+game.wave,
          t[type],'',type==='module'?t.skip:'',true);
    options.forEach((id,i)=>{
      const btn=document.createElement('button');
      const [name,effect]=t.cards[id];
      const bot=game.squad.find(b=>b.id===id);
      const add=drones.includes(id)&&!bot;
      btn.className='card'+(add?' new':'');btn.dataset.id=id;
      const title=document.createElement('strong'),desc=document.createElement('span');
      const tag=document.createElement('small'),key=document.createElement('kbd');
      text(tag,add?t.drone:bot?'LV '+bot.lv+' → '+(bot.lv+1):type==='board'?t.arena:t.stage);
      text(title,name);text(desc,effect);text(key,i+1);
      btn.append(icon(id),tag,title,desc,key);
      btn.onclick=()=>choose(id);
      el.cards.append(btn);
    });
  }
  function choose(id){
    game.choose(id);equipment();
    if(game.mode==='running')resume();
  }
  function handle(event,data){
    switch(event){
      case 'choice':choices(data);play('level');break;
      case 'end':
        panel(t.arena+' · '+t.stage,game.mode==='won'?t.win:t.loss,
          t.wave+' '+game.wave+'/20  ·  '+t.level+' '+game.level+'  ·  '+t.score+' '+game.kills,t.replay,true,true);
        play(game.mode==='won'?'success':'hurt');
        break;
      case 'crate':
        el.notice.replaceChildren(icon(data),t[data]);noticeUntil=game.clock+1.6;play('deploy');break;
      case 'fire':if(data==='mg')play('mg',70);break;
      case 'land':quiet();break;
      case 'pickup':case 'burst':play(event+(1+(variant++%2)),88);break;
      case 'boss':play('level');break;
      case 'wave':play('deploy');break;
      default:play(event);
    }
  }
  function updateHud(){
    const g=game,p=g.player;
    const bar=(node,f)=>{node.style.transform='scaleX('+clamp(f,0,1)+')';};
    text(el.level,'LV '+g.level);
    text(el.xp,g.total);
    bar(el.progress,g.xp/g.goal);
    text(el.wave,t.wave+' '+g.wave+' / 20');
    const left=g.enemies.length+g.queue.length;
    text(el.count,g.wait?t.next+' · '+Math.ceil(g.wait)+' s':g.boss?'':left+' '+t.remaining);
    el.enemy.hidden=!g.boss;
    if(g.boss){
      text(el.boss,(g.wave%10?t.mini:t.boss)+' · '+t.bosses[g.wave/5-1]);
      bar(el.bossLife,g.boss.hp/g.boss.max);
    }
    if(noticeUntil<=g.clock)text(el.notice,'');
    text(el.health,Math.ceil(p.hp)+' / '+Math.ceil(p.max));
    bar(el.hp,p.hp/p.max);bar(el.fuel,p.fuel/p.tank);
    text(cooldown,g.cooldown?Math.ceil(g.cooldown):'');
    el.jet.classList.toggle('active',p.flying);
    el.special.classList.toggle('active',g.laser>0);
    if(p.flying && !loop)play('thrust');
    if(p.hp<p.max*.25)play('heartbeat',850);
  }
  function frame(now){
    elapsed+=Math.max(0,Math.min(.1,(now-previous)/1000));
    previous=now;
    while(game.mode==='running' && elapsed>=1/60){
      game.tick(1/60,readInput());
      elapsed-=1/60;
    }
    view.draw(game);
    if(game.mode==='running'){
      updateHud();
      frameId=requestAnimationFrame(frame);
    }
  }
  function resume(){
    cancelAnimationFrame(frameId);
    game.mode='running';
    show('running');
    previous=performance.now();elapsed=0;
    frameId=requestAnimationFrame(frame);
  }
  function start(){
    enableAudio();
    game=new ArenaRun(handle);
    noticeUntil=0;
    equipment();
    resume();
  }
  function pause(){
    if(game?.mode!=='running')return;
    game.mode='paused';cancelAnimationFrame(frameId);
    panel(t.wave+' '+game.wave+'/20',t.pause,el.hint.textContent,t.resume);
  }
  el.pause.onclick=pause;
  el.continue.onclick=()=>{
    if(game.mode==='paused')resume();
    else if(game.mode==='choosing')choose('skip');
    else start();
  };
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('resize',()=>{
    if(!view)return;
    view.resize();
    if(game)view.draw(game);
    clearInput();
  });
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.code==='Escape'){
      e.preventDefault();
      if(e.repeat)return;
      if(game?.mode==='running')pause();
      else if(!direct)window.parent.postMessage('close-preview',location.protocol==='file:'?'*':location.origin);
      else if(game?.mode==='paused')resume();
      return;
    }
    if(game?.mode==='choosing' && /^[123]$/.test(e.key)){
      if(!e.repeat)el.cards.children[Number(e.key)-1]?.click();
      return;
    }
    if(e.code==='KeyP'&&!e.repeat && game?.mode==='paused'){resume();return;}
    if(game?.mode!=='running')return;
    if(e.code==='KeyP'&&!e.repeat){pause();return;}
    if(e.code==='KeyQ'&&!e.repeat)special=true;
    if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','Space'].includes(e.code)){
      e.preventDefault();keys.add(e.code);
    }
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  loadArt().then(()=>{
    view=createView(el.field);
    text(el.start,t.launch);el.start.disabled=false;el.start.onclick=start;
  }).catch(()=>{
    text(el.start,t.retry);el.start.disabled=false;el.start.onclick=()=>location.reload();
  });
})();
