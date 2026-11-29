export const colors={wood:[2,3,4,5],gold:[6,7,8,9],red:[10,11,12,13],blue:[14,15,16,17],pine:[18,19,20,21],skin:[22,23,24,25],white:[26,27,28,29]};
export const palette=[0x182033,0x141624,0x412937,0x724341,0xaa6751,0xd59a71,0x775232,0xae7437,0xe3ab50,0xffdf8f,0x522b40,0x803044,0xc44151,0xeb6867,0x24354b,0x304766,0x4f748b,0x7aa4ac,0x173c3c,0x22564c,0x37765f,0x609675,0x905344,0xc78461,0xf1af83,0xffdab0,0x7f7890,0xbab0bc,0xe1d8ca,0xfff2d5];
export function buildStage(B){
  const surfaces=[];
  function platform(id,x,y,z,w,d,color,h=.65,round=false){
    const s={id,x,y,z,w,d,round,active:true};
    surfaces.push(s);
    if(round) B.cyl(x,y-h,z,w/2,h,color,{s:.16});
    else B.box(x,y-h,z,w,h,d,color,{s:.18});
    return s;
  }
  platform('start',0,0,0,3,3,colors.red);
  platform('step',2.8,.45,0,2,2.4,colors.wood);
  platform('pin',5,1,0,2.1,2.1,colors.gold,.75,true);
  function surface(x,z,ceiling=Infinity){
    let best=null;
    for(const s of surfaces){
      const dx=x-s.x,dz=z-s.z;
      if(s.active && s.y<=ceiling && (!best || s.y>best.y) &&
        (s.round?dx*dx+dz*dz<=s.w*s.w/4:Math.abs(dx)<=s.w/2 && Math.abs(dz)<=s.d/2)) best=s;
    }
    return best;
  }
  return {surfaces,surface,height:(x,z,y)=>surface(x,z,y)?.y??-20};
}
