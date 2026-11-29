import {createRenderer} from '/ink/webgl.mjs';
import {palette,buildStage} from './stage.js';
import {makePlayer} from './player.js';
import {makeGame} from './game.js';
const $=id=>document.getElementById(id),canvas=$('view');
const renderer=createRenderer(canvas,{toolkit:{KIT,PixelLook}});
const B=makeBuilder(1224,palette);
const stage=buildStage(B),start=B.count(),player=makePlayer(B,stage);
const world=B.finish({cam:{target:[1,.8,0],dist:15,yaw:0,pitch:.48},radius:28,fog:{c:0,start:.8,max:.12},look:{clean:true,native:true,pixel:true}});
player.hero.bind(world,start);
const pose=stage.bind(world);
const held=new Set(),pressed=new Set();
let game,mode,time,lag,last;
const camera={...world.cam,target:[1,.8,0]};
function clear(){held.clear();pressed.clear();lag=0;last=undefined;}
function overlay(title,story,action){$('curtain').hidden=false;$('title').textContent=title;$('story').textContent=story;$('action').hidden=false;$('action').textContent=action;}
function restart(){clear();game=makeGame();time=0;player.reset();mode='ready';camera.target=[1,.8,0];overlay('午夜最后一曲','圣诞树下，音乐盒停在最后一个音。','转动钥匙');$('chapter').textContent='圣诞夜';$('hint').textContent='音乐盒剧场';}
function play(){clear();mode='play';$('curtain').hidden=true;canvas.focus();}
function pause(){if(mode==='play'){mode='pause';clear();overlay('幕间休息','音乐盒已暂停。','继续演奏');}else if(mode==='pause')play();}
$('action').onclick=()=>{if(mode==='end')restart();else play();};
$('pause').onclick=pause;$('restart').onclick=restart;
$('pause').disabled=$('restart').disabled=false;
window.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&!e.repeat){pause();return;}
  if(mode!=='play'||!['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyJ'].includes(e.code))return;
  e.preventDefault();if(!e.repeat)pressed.add(e.code);held.add(e.code);
});
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',()=>{if(mode==='play')pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden && mode==='play')pause();});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();mode='error';fail('WebGL 2 上下文丢失，请刷新页面。');});
function tick(dt){
  time+=dt;
  const down=(...codes)=>Number(codes.some(k=>held.has(k)));
  const x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),z=down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
  const n=Math.max(1,Math.hypot(x,z));
  stage.animate(pose,game,time,player.st);
  const contact=player.step(dt,time,{move:x/n,mz:z/n,jump:pressed.has('Space'),jumpHeld:held.has('Space'),attack:pressed.has('KeyJ')});pressed.clear();
  const stNow=player.st;
  const support=stage.surface(stNow.x,stNow.z,stNow.y+.04)?.id;
  const result=game.update(contact,stNow,time,dt,support);
  if(stNow.y< -4 || result==='fail' || result==='retreat'){
    if(result!=='retreat')game.retry();
    player.reset(...game.checkpoint);clear();camera.target=[stNow.x,stNow.y+1,stNow.z];
  }
  $('chapter').textContent=game.chapter;$('hint').textContent=game.hint;
  const st=player.st;
  [st.x+.6,st.ground?st.y+.85:st.gh< -4?st.y:st.gh+1,st.z].forEach((v,i)=>camera.target[i]+=(v-camera.target[i])*.065);
  if(game.phase==='complete'){mode='end';clear();overlay('齿轮已咬合','第一枚机关销已压回原位。','重新开始');}
}
export function snapshot(){const {state,age,round,mounted}=game.boss;return {mode,time,phase:game.phase,x:player.st.x,y:player.st.y,z:player.st.z,ground:player.st.ground,lift:stage.surfaces.find(s=>s.id==='lift').z,boss:{state,age,round,mounted},retries:game.retries};}
function draw(now){
  if(mode==='error')return;
  lag+=last===undefined?0:Math.min(.1,(now-last)/1000);last=now;
  while(lag>=1/60 && mode==='play'){lag-=1/60;tick(1/60);}
  if(mode!=='play')lag=0;
  const height=240,width=Math.round(height*canvas.clientWidth/canvas.clientHeight);
  renderer.render(world,{camera,width,height,time,colored:true,stepAnimation:false,damp:false});
  requestAnimationFrame(draw);
}
restart();player.hero.update(1/60,{move:0,mz:0},0);requestAnimationFrame(draw);
