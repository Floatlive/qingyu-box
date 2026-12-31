// 明信片共用 96 像素的画高。静景只绘制一次，动画复用页首的时钟与暂停状态。
function drawPostcard(w,h,kind,scene) {
  const still=document.createElement("canvas");
  still.width=w; still.height=h;
  let ctx=still.getContext("2d"), seed=1537;
  const {sin,round,cos}=Math, frac=n=>n-Math.floor(n);
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const sleep=kind==="alarm", space=kind==="trivia", field=kind==="quest", mail=kind==="letter";
  const dark=scene==="stars" || sleep || space;
  function block(x,y,width,height,color){
    ctx.fillStyle=color;
    ctx.fillRect(round(x),round(y),round(width),round(height));
  }
  function gradient(y,end,colors) {
    const g=ctx.createLinearGradient(0,y,0,end);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    block(0,y,w,end-y,g);
  }
  function oval(x,y,rx,ry,color) {
    for(let j=-ry;j<=ry;j++){
      const half=round(rx*Math.sqrt(1-j*j/(ry+.4)**2));
      block(x-half,y+j,half*2+1,1,color);
    }
  }
  function line(x,y,a,b,color,size=1) {
    const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)));
    for(let i=0;i<=n;i++) block(x+(a-x)*i/n,y+(b-y)*i/n,size,size,color);
  }
  function fir(x,y,size,color) {
    block(x-1,y-size,2,size,color);
    for(let j=0;j<size*.88;j++){
      const a=j*.26*(.45+frac(j/(size*.23))*.54+random()*.24);
      block(x-a,y-size+j,2*a+1,1,color);
    }
  }
  const sky=space?["#222658","#6c65a9","#ffbd9d"]:dark?["#111d4a","#435798","#f4a897"]:
    field?["#63b9dc","#bce8eb","#fff2bb"]:mail && scene!=="rain"?["#f7a585","#ffd89c","#fff5d1"]:
    ["#75a9ba","#b7d4cd","#e4f1cf"];
  gradient(0,66,sky);
  if(dark) {
    for(let i=0;i<w*.46;i++) block(random()*w,random()*53,1,1,i%4?"#c9e3ff97":"#fff3c3");
    if(!space){
      for(let y=-10;y<=10;y++){
        const half=round(Math.sqrt(105-y*y));
        const edge=y>6?half:Math.max(-half,round(5-Math.sqrt(Math.max(0,110-(y+4)**2))));
        block(w*.26-half,20+y,edge+half,1,"#fff5c3");
      }
    }
  } else {
    oval(w*(field?.68:.30),34,12,12,"#fff6d2");
    for(let i=0;i<11;i++){
      const x=random()*w,y=random()*32+6;
      for(let j=0;j<12;j++) block(x+random()*26,y+random()*4,random()*14,1+random()*2,"#fff9de53");
    }
  }
  const hills=dark?["#666098","#433e77","#283362"]:field?["#95b8a3","#649c8d","#41786a"]:
    mail && scene!=="rain"?["#dba087","#b5726d","#775967"]:["#7da7a1","#528989","#2f666b"];
  for(let n=0;n<3;n++){
    for(let x=0;x<w;x++){
      const f=x/w, height=44+n*10+7*sin(14*f+n*3.5)+3*sin(26*f+n)+random()*2;
      block(x,height,1,h-height+1,hills[n]);
      if(n>0 && random()<.18)fir(x,height+2,round(4+random()*10),hills[n]);
    }
  }

  const x0=round(w*.72);
  if(field){
    // 青绿山坡、麦田与蜿蜒小径。
    for(let x=0;x<w;x++){
      const y=round(66+5*sin(x/w*7));
      block(x,y,1,33,dark?"#405589":"#b6cd71");
      block(x,81+6*cos(x/w*9),1,23,dark?"#1b3756":"#5f9c58");
      if(random()<.04) fir(x,y,round(6+random()*13),dark?"#142748":"#245c54");
    }
    for(let j=0;j<34;j++){
      const a=1+j*j*.014;
      block(w*.52+sin(j*.157)*j*1.32-a,62+j,a*2,1,dark?"#9a8e96":"#ffdb91");
    }
    for(let i=0;i<w*.49;i++){
      const x=random()*w;
      if(Math.abs(x/w-.45)>.17) block(x,78+random()*18,2,2,i%3?"#ffdf78":"#fff9e5");
    }
  } else if(sleep || space){
    // 夜晚两座不同的山头，一间亮灯木屋，一架观星望远镜。
    for(let x=0;x<w;x++) {
      const y=74+5*sin(x/w*7);
      block(x,y,1,30,"#132445");
      if((x<w*.18 || x>w*.87) && random()<.22) fir(x,y+4,round(16+random()*38),"#142346");
    }
    if(sleep){
      block(x0-23,52,46,22,"#814548");
      block(x0+7,35,6,15,"#582d40");
      for(let i=0;i<19;i++){
        block(x0-10-i,35+i,20+2*i,1,i<3?"#96a0ca":"#462e49");
        block(x0-10-i,35+i,3,1,"#b3b4dd");
      }
      block(x0-5,56,10,18,"#42293c");
      for(const dx of [-18,10]){
        block(x0+dx-1,55,10,12,"#462f44");
        block(x0+dx,56,8,10,"#ffcc72");
        block(x0+dx+3,56,1,10,"#7b4540");block(x0+dx,60,8,1,"#995047");
      }
      for(let i=0;i<6;i++)block(x0-4-i*2,74+3*i,9+i*4,2,"#41507a");
      fir(x0-36,73,38,"#132445");fir(x0+33,76,26,"#132445");
    } else {
      for(const dx of [-15,1,15]) line(x0,51,x0+dx,77,"#15223e",3);
      line(x0+17,58,x0-24,34,"#191d37",5);
      line(x0+8,49,x0-21,32,"#162741",9);
      line(x0+8,48,x0-21,31,"#ffbb76",4);
      line(x0-20,28,x0-27,40,"#141d37",5);
      line(x0-21,28,x0-28,40,"#bfdfff",2);
    }
  } else {
    gradient(60,h,dark?["#847ca9","#202e5b"]:mail && scene!=="rain"?["#ffdea8","#b97276"]:["#aad8cd","#327b80"]);
    for(let i=0;i<w;i++)block(random()*w,60+random()*36,1+random()*9,1,i%2?"#fffce638":"#16213b18");
    if(mail){
      // 码头、木柱和红色信箱。
      const x=round(w*.78);
      for(let i=x;i<w;i+=9){
        block(i,75,8,5,"#905948");block(i,75,8,1,"#f3ad71");
        if((i-x)%36===0)block(i,72,4,18,"#603d44");
      }
      block(x+13,54,4,22,"#623c3d");
      block(x+2,41,27,17,"#a2383b");block(x+4,38,22,4,"#dd5645");
      block(x+2,41,14,17,"#e04f45");block(x+4,45,10,3,"#5a303f");
      block(x+21,31,2,20,"#6f2535");block(x+23,31,7,5,"#f14136");
      block(x+3,47,12,7,"#fffae2");line(x+3,47,x+9,51,"#cda38c");line(x+9,51,x+14,47,"#cda38c");
    } else {
      for(const x of [w*.12,w*.22,w*.74,w*.88]){
        const y=round(73+sin(x)*6);
        oval(x,y,14,3,"#21625b");oval(x,y-1,13,2,"#75b772");
        oval(x,y-4,6,2,"#ffb4a6");oval(x,y-6,2,3,"#ffdee0");block(x-1,y-5,3,2,"#ffdd87");
      }
      for(let i=0;i<40;i++){
        const x=i%2?random()*w*.18:w-random()*w*.16;
        line(x,96,x+random()*14-7,84-random()*20,"#154956",2);
      }
    }
  }

  const stars=[[.12,27],[.21,14],[.29,29],[.38,25],[.43,10],[.52,19],[.49,34]];
  if(space) for(let i=1;i<stars.length;i++){
    const [x,y]=stars[i-1], [a,b]=stars[i];
    line(x*w,y,a*w,b,"#d9e6ff51");
  }
  return (frame,t)=>{
    ctx=frame;
    ctx.drawImage(still,0,0);
    if(space || sleep) {
      stars.forEach(([x,y],i)=>{
        ctx.globalAlpha=.64+.34*sin(i+t*1.7);
        block(x*w-2,y,5,1,"#fef3b4");block(x*w,y-2,1,5,"#fffdea");
      });
      ctx.globalAlpha=1;
      if(space){
        const a=frac(t/8+.06);
        if(a<.22) for(let i=0;i<24;i++){
          ctx.globalAlpha=sin(Math.PI*a/.22)*(1-i/24);
          block(w*(.85-a*.9)+i,5+a*135-i*.52,2,1,"#fffce1");
        }
      } else {
        for(let i=0;i<6;i++){
          const a=frac(t*.19+i/6);
          ctx.globalAlpha=.5*(1-a);
          oval(x0+10+a*14+sin(a*10)*3,34-a*30,2+round(a*4),2,"#e5c8ca");
        }
        for(let i=0;i<19;i++){
          const x=w*frac(i*.38)+sin(t*.8+i)*5,y=73+sin(i*31)*12+sin(t+i)*4;
          ctx.globalAlpha=.5+.48*sin(i+t*1.7);
          block(x-1,y-1,4,4,"#ffc76257");block(x,y,2,2,"#fff893");
        }
      }
    } else if(kind==="cooler"){
      for(let i=0;i<w*.48;i++){
        const a=frac(i*.618+t*(.69+frac(i*.217)*.43)),end=60+35*frac(i*.535),x=w*frac(i*.743)-a*8;
        if(a<.82) block(x,end*a/.82,1,5,"#e9fffb91");
        else{
          const r=round(8*(a-.82)/.18);
          ctx.globalAlpha=1-r/9;
          block(x-r,end,2*r,1,"#e1fffd");block(x-r/2,end+2,r,1,"#f9ffff");
          ctx.globalAlpha=1;
        }
      }
    }
    ctx.globalAlpha=1;
    if (kind === "quest") {
      // 热气球，条纹跟随球身收窄，下面悬挂藤篮。
      const x=Math.round(w*(.28+.08*sin(t*.2))), y=Math.round(h*.25+3*sin(t*.82));
      for (let j=-8;j<=11;j++) {
        const r=j>4 ? Math.round(8-(j-4)*.8) : Math.round(Math.sqrt(82-j*j));
        block(x-r,y+j,2*r+1,1,"#a34132");
        block(x-r+1,y+j,2*r-2,1,"#ff9843");
        block(x-Math.floor(r*.63),y+j,Math.max(1,Math.floor(r*.55)),1,"#ffedb1");
        block(x+1,y+j,Math.ceil(r*.4),1,"#e66037");
      }
      block(x-2,y+12,1,3,"#703c33");block(x+2,y+12,1,3,"#703c33");
      block(x-2,y+15,5,3,"#593b35");block(x-2,y+15,3,2,"#db9554");
    } else if (kind === "letter") {
      // 帆影与船身共用同一位置，航迹在水面上逐渐散开。
      const x=Math.round(w*(.43+.18*sin(.16*t))),y=Math.round(h*.80+sin(t*1.9));
      block(x-8,y,18,1,"#562d2e");block(x-6,y+1,14,2,"#733e32");
      block(x-5,y+1,11,1,"#de8145");block(x,y-16,1,16,"#453748");
      for(let j=1;j<14;j++){
        const r=Math.ceil(j*.55);
        block(x-r,y-15+j,r,1,"#fff8d8");
        if(j>3) block(x+1,y-15+j,r-1,1,"#ffcd8b");
      }
      block(x-4,y-16,4,2,"#cd3e2a");
      for(let i=0;i<5;i++){
        block(x+3*sin(i+t*2)-5,y+4+i*2,10-i,1,"#ffebb18f");
        block(x-10-i*3,y+2+sin(i+t*2),3,1,"#fff5de96");
      }
    }
  };
}
