import {colors as c} from './stage.js';
export function makePlayer(B,stage){
  const hero=KIT.character(B,{height:1.65,x0:0,res:.085,atk:'pound',world:stage,speed:{walk:4,jump:9},
    pts:{hip:[0,.64,0],chest:[0,.94,0],neck:[0,1.12,0],sock:[0,.52,.13],ank:[0,.1,.13]},
    legs:{r0:.09,r1:.08,mat:c.blue,boot:c.wood},fx:8,dust:7,
    sculpt(S,T){
      const box=(at,size,col,bone)=>S.box(at,size,{r:col},T(bone));
      box([0,.84,0],[.18,.28,.24],c.red,'chest');
      box([0,.62,0],[.2,.055,.26],c.gold,'chest');
      box([0,1.28,0],[.18,.2,.2],c.skin,'head');
      box([0,1.57,0],[.2,.18,.23],c.blue,'head');
      box([0,1.45,0],[.22,.045,.25],c.gold,'head');
      box([.18,1.2,0],[.045,.035,.17],c.white,'head');
      for(const sign of [-1,1]){
        box([.185,1.32,sign*.1],[.03,.034,.034],c.blue,'head');
        box([0,.86,sign*.3],[.085,.2,.075],c.red,'chest');
        box([0,1.03,sign*.3],[.11,.07,.1],c.gold,'chest');
      }
      for(const y of [.78,.91,1.04])box([.18,y,0],[.035,.036,.04],c.gold,'chest');
    }},0);
  const st=hero.st;
  const initial=structuredClone(st);
  function reset(x=0,z=0){
    Object.assign(st,structuredClone(initial),{z,slamOK:true});
    hero.respawn(x);st.face=st.yaw=.7;
  }
  function step(dt,t,input){
    const wasGround=st.ground;
    const attack=input.attack && !st.ground && st.y-st.gh>1 && !st.slam;
    hero.update(dt,{...input,attack},t);
    const hit=st.slamE;st.slamE=0;
    const surface=stage.surface(st.x,st.z,st.y+.05);
    if(st.ground && surface && (!wasGround || hit))return {id:surface.id,stomp:!!hit};
  }
  return {hero,st,reset,step};
}
