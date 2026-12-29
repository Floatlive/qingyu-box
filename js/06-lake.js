// 湖边小憩。静景仅在切换或尺寸改变时绘制。动态层只使用时间和预设参数。
const lakeScenes = {
  sunset: {title:"日落", sky:["#425880","#e48783","#ffb56f","#ffe19b"], hills:["#d58c78","#aa6d73","#605472","#353e59"], water:["#ffcb8a","#ba8381","#373f60"], rock:"#202b43", pine:"#142438", sun:"#fff6ca"},
  rain: {title:"细雨", sky:["#28435a","#678a9e","#a2bcc2","#d4e4d4"], hills:["#8eadb5","#688c9c","#436b7c","#295365"], water:["#b1d1cb","#578597","#1e3c58"], rock:"#193648", pine:"#0f2837", sun:"#eef3d8"},
  stars: {title:"星夜", sky:["#0a1333","#192f61","#495885","#e89c99"], hills:["#665c86","#414774","#243461","#182945"], water:["#8584aa","#314675","#101d3a"], rock:"#101d37", pine:"#09162c", sun:"#fff5d6"}
};
function firstLakeScene(sky, night) {
  if (sky === "rain" || sky === "storm") return "rain";
  return night ? "stars" : "sunset";
}

function drawLakeshore(w, h, scene) {
  const still = document.createElement("canvas");
  still.width=w; still.height=h;
  const c=still.getContext("2d"), s=lakeScenes[scene];
  const horizon=Math.round(h*.59), sunX=Math.round(w*.425), sunY=Math.round(h*(scene==="stars" ? .27:.445));
  const unit=Math.min(w/260,h/200), radius=Math.round(unit*(scene==="stars"?14:22));
  let seed=2407;
  function random() {seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  function rect(x,y,a,b,color) {
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(a)),Math.max(1,Math.round(b)));
  }
  function gradient(y0,y1,colors){
    const g=c.createLinearGradient(0,y0,0,y1);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    rect(0,y0,w,y1-y0,g);
  }
  function glow(x,y,r,col) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+"00");rect(x-r,y-r,r*2,r*2,g);
  }
  function pine(x,y,size,color) {
    rect(x-0.02*size,y-size,.04*size,size,color);
    for(let i=1;i<size*.88;i++){
      const f=i/size, width=size*(.015+.15*f)*(.5+(i/(size*.21)%1)*.6+random()*.3);
      rect(x-width,y-size+i,width*2,1,color);
    }
  }
  gradient(0,horizon,s.sky);
  glow(sunX,sunY,radius*4,scene==="sunset"?"#ffdc8799":"#e5e8ff40");
  if(scene==="stars"){
    for(let i=0;i<w*.68;i++){
      const x=random()*w,y=random()*horizon*.86;
      rect(x,y,1,1,random()<.16?"#ffffde":"#cceaff77");
      if (i%22===0) {rect(x-1,y,3,1,"#bccffd88");rect(x,y-2,1,5,"#cceeff88");glow(x,y,6,"#87bfff62");}
    }
  }
  c.globalAlpha=scene==="rain" ? .24:1;
  for(let y=-radius;y<=radius;y++){
    const dx=Math.round(Math.sqrt(radius*radius-y*y));rect(sunX-dx,sunY+y,dx*2,1,s.sun);
  }
  c.globalAlpha=1;
  // Broad broken edges, with a narrow rim of light below each bank of cloud.
  for(let i=0;i<24;i++){
    const x=random()*w,y=horizon*(.19+random()*.65),length=(random()*.22+.04)*w;
    for(let j=0;j<23;j++){
      const t=random(),thick=Math.sin(t*Math.PI)*unit*(scene==="rain"?7:3);
      rect(x+(t-.5)*length,y-random()*thick,length*(.06+.16*random()),1+random()*thick,
        scene==="stars"?"#9693c625":scene==="rain"?"#d1eeee26":"#ffedb640");
    }
  }
  for(let layer=0;layer<4;layer++){
    const points=[
      [.28,.45,.23,.39,.22,.07,.2,.33,.21,.48,.41,.52,.32],
      [.33,.22,.36,.19,.17,.03,.09,.15,.25,.32,.21,.4,.52],
      [.2,.31,.19,.12,.05,.02,.01,.08,.11,.14,.24,.25,.29],
      [.23,.16,.1,.04,.014,-.05,-.08,.012,.05,.13,.2,.32,.39]
    ][layer];
    let noise=0;
    for(let x=0;x<w;x++){
      const t=x/w*12,i=Math.floor(t);
      noise=noise*.85+(random()-.5)*1.9;
      const y=horizon-(((1-t+i)*points[i]+(t-i)*points[i+1])*horizon)+noise;
      if(y>=horizon) continue;
      rect(x,y,1,horizon-Math.round(y),s.hills[layer]);
      if(layer>=2 && random()<.35)pine(x,y+1,random()*unit*(layer===3?9:4),s.hills[layer]);
    }
  }
  const towerX=Math.round(w*.755),base=Math.round(horizon-h*.085);
  // Low peninsula, fir trees, red-and-ivory lighthouse and the keeper's cottage.
  for(let x=Math.round(w*.60);x<w;x++){
    const t=(x/w-.60)/.4, y=horizon-h*(.01+.155*t+.043*Math.sin(t*4)+.008*Math.sin(t*21))-random()*2;
    rect(x,y,1,horizon-Math.round(y),s.rock);
    if(t>.61 && random()<.19) pine(x,y+3,(9+random()*22)*unit,s.rock);
  }
  c.save();c.translate(towerX,base);c.scale(unit,unit);
  const wall=scene==="sunset"?"#fff0c6":scene==="rain"?"#d1dcce":"#999abb";
  for(let y=0;y<39;y++){
    const d=Math.round(3+y*.06);
    rect(-d,y-38,d*2,1,y>=10&&y<18?"#c45742":wall);
    rect(1,y-38,d-1,1,"#29294466");
  }
  rect(-6,-40,12,2,s.pine);rect(-4,-46,8,6,s.pine);
  rect(-3,-45,6,5,"#ffdf77");rect(-2,-44,3,4,"#ffffca");
  for(let i=0;i<6;i++)rect(-i,-51+i,1+i*2,1,"#a74539");
  rect(0,-54,1,4,s.pine);rect(-1,-15,2,3,s.pine);rect(-1,-6,3,6,s.pine);
  rect(5,-8,18,9,wall);rect(17,-13,3,6,s.pine);
  for(let i=0;i<6;i++)rect(8-i,-14+i,12+2*i,1,"#873c3c");
  for(let i=0;i<3;i++)rect(7+i*5,-6,2,3,"#ffb458");
  c.restore();glow(towerX,base-unit*42,17*unit,"#ffcc637e");
  gradient(horizon,h,s.water);
  const shore=document.createElement("canvas");shore.width=w;shore.height=horizon;
  shore.getContext("2d").drawImage(still,0,0);
  for(let i=0;i<Math.min(horizon,h-horizon);i++){
    c.globalAlpha=.72*Math.pow(1-i/(h-horizon),2);
    c.drawImage(shore,0,horizon-i-1,w,1,(random()-.5)*(2+i*.32),horizon+i,w,1);
  }
  c.globalAlpha=1;
  for(let i=0;i<w*2;i++)rect(random()*w,horizon+random()*(h-horizon),1+random()*w*.055,1,i%2?"#fcfced29":"#102a451c");
  // Dark shore framing the water without covering the reflected light.
  for(let x=0;x<w;x++){
    const bank=Math.max(.25-x/w,x/w-.83,0);
    if(bank===0)continue;
    const y=h*(1-bank*1.18)-random()*5;
    rect(x,y,1,h-y+1,s.pine);
    if(random()<.15) pine(x,y+3,bank*(.38+random())*h,s.pine);
  }
  return {still,sunX,horizon,towerX,lamp:base-unit*42};
}

function lakeFrame(ctx, landscape, scene, time) {
  const {still,sunX,horizon,towerX,lamp}=landscape;
  const {width:w,height:h}=still;
  const rain=scene==="rain",night=scene==="stars";
  ctx.drawImage(still,0,0);
  function dot(x,y,a,b,color){
    ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b));
  }
  // Stable phase offsets preserve the scene across pause/resume and resizing.
  const frac=n=>n-Math.floor(n), wave=Math.sin;
  for(let i=0;i<95;i++){
    const z=frac(i*.618+.009*time), y=horizon+(h-horizon)*z;
    const lane=i%4===0, x=(lane?towerX:sunX)+wave(i*17+time*.47)*w*(lane ? .014:.04)*(z+.36);
    ctx.globalAlpha=(.48+.35*wave(time*2+i*89))*(1-z*.95)*(rain ? .48:1);
    dot(x,y,1+(1+wave(i+time*.89))*w*(lane ? .009:.022),1,lane?"#ffd36d":night?"#d4e7ff":"#ffedba");
  }
  ctx.globalAlpha=1;
  if(rain) {
    for(let i=0;i<w*.77;i++){
      const depth=frac(i*.754), t=frac(time*(.56+depth*.62)+i*.618);
      const end=i%4===0?h*(.60+frac(i*.317)*.29):h*1.13;
      const x=w*frac(i*.311)-t*end*.22+end*.10, y=t*end;
      ctx.globalAlpha=.18+depth*.45;
      if(i%4===0&&t>.83){
        const a=(t-.83)/.17;
        ctx.globalAlpha*=1-a;
        dot(x-a*6,end*.83,1+12*a,1,"#d7f5ff");
        dot(x-a*3,end*.83-1,6*a,1,"#efffff");
      }else{
        const n=depth>.65?3:1;
        for(let j=0;j<n;j++)dot(x+j,y-j*4,1,4,j?"#b5deea":"#ecffff");
      }
    }
  } else if(night) {
    for(let i=0;i<23;i++){
      const f=frac(i*.3457),x=w*(i%2 ? .85:.12)+wave(time*.54+i)*w*.095,y=h*(.59+f*.36)+wave(time*.9+i*11)*9;
      const g=Math.pow(.5+.5*wave(time*(1+f)+i),2);
      ctx.globalAlpha=g*.14;dot(x-4,y-4,9,9,"#a7ed8f");
      ctx.globalAlpha=g*.32;dot(x-2,y-2,5,5,"#f0e573");
      ctx.globalAlpha=g;dot(x,y,2,2,"#fffeb3");
    }
    const t=(time+2)%9;
    if(t<1.4)for(let i=0;i<25;i++){
      ctx.globalAlpha=Math.sin(t/1.4*Math.PI)*(1-i/25);
      dot(w*(.71-t*.18)+i,h*(.07+t*.14)-i*.45,2,1,"#fff0d6");
    }
  } else {
    ctx.globalAlpha=.85;
    for(let i=0;i<5;i++){
      const x=frac(.19+time*.016+i*.041)*w,y=h*(.28+.048*wave(i*2)) + 3*wave(time*.65+i);
      const f=Math.round(wave(time*4+i)*1.5);
      dot(x,y,2,1,"#353148");
      for(const side of [-1,1])for(let n=1;n<=3;n++)dot(x+side*n,y-f*n/3,1,1,"#353148");
    }
  }
  ctx.globalAlpha=.5+.3*wave(time*1.6);dot(towerX-1,lamp,3,2,"#fffbd9");ctx.globalAlpha=1;
}

function initLake(){
  const panel=document.getElementById("lake-panel"), canvas=document.getElementById("lake-water");
  const play=document.getElementById("lake-play"),close=document.getElementById("lake-close");
  const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
  const choices=Array.from(panel.querySelectorAll("[data-lake]"));
  const ctx=canvas.getContext("2d");
  let landscape,scene,paused=false,elapsed=0,last=null,frame=null;
  function stop(){
    if(frame!==null)cancelAnimationFrame(frame);
    last=null;frame=null;
  }
  function canAnimate(){
    return ctx && panel.open && !paused && !document.hidden &&
      !document.documentElement.classList.contains("covered");
  }
  function tick(stamp) {
    if(!canAnimate())return stop();
    if(last===null||stamp-last>=48){
      if(last!==null)elapsed+=Math.min(stamp-last,120)/1000;
      lakeFrame(ctx,landscape,scene,elapsed);
      last=stamp;
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    stop();
    play.textContent=paused?"播放":"暂停";
    play.setAttribute("aria-label",paused?"播放风景":"暂停风景");
    if(canAnimate())frame=requestAnimationFrame(tick);
  }
  function paint(){
    if(!panel.open||!ctx)return;
    const w=Math.max(120,Math.round(canvas.clientWidth/1.8)), h=Math.max(96,Math.round(canvas.clientHeight/1.8));
    canvas.width=w;canvas.height=h;
    landscape=drawLakeshore(w,h,scene);
    lakeFrame(ctx,landscape,scene,elapsed);
  }
  function choose(key){
    if(!Object.prototype.hasOwnProperty.call(lakeScenes,key))return;
    scene=key;elapsed=0;
    for(const b of choices)b.setAttribute("aria-pressed",String(b.dataset.lake===key));
    canvas.setAttribute("aria-label",lakeScenes[key].title+"下的湖面与灯塔");
    paint();sync();
  }
  document.getElementById("view-weather").addEventListener("click",event=>{
    const open=event.target.closest("#lake-open");
    if(!open||panel.open)return;
    if(!ctx)return toast("当前浏览器无法绘制湖景");
    paused=reduce.matches;panel.showModal();
    choose(firstLakeScene(open.dataset.sky,document.documentElement.classList.contains("night")));
  });
  for(const b of choices)b.addEventListener("click",()=>choose(b.dataset.lake));
  play.addEventListener("click",()=>{paused=!paused;sync();});
  close.addEventListener("click",()=>panel.close());
  panel.addEventListener("close",()=>{
    // A queued close event may arrive after the dialog has reopened.
    if(!panel.open){stop();landscape=null;}
  });
  document.addEventListener("visibilitychange",sync);
  const cover=document.getElementById("cover-modal");
  cover.addEventListener("close",sync);
  window.addEventListener("resize",paint);
  reduce.addEventListener?.("change",()=>{if(reduce.matches){paused=true;sync();}});
}
