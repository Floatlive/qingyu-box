// 内嵌的湖景仅接收固定场景名和手选天气，与日记、照片和 AI 上下文隔离。
function lakePostcard(story, sky = story) {
  return `<lake-story class="postcard" data-story="${story}" data-sky="${sky}" aria-hidden="true"></lake-story>`;
}

// 仅在当前页面保留手选风景。换场景不会重绘编辑器或写入日记。
function journalScene(sky, night = document.documentElement.classList?.contains("night")) {
  return ui.weather.lakeScene || (DEMO && sky === "clear" && !night ? "rain" : firstLakeScene(sky, night));
}

function lakeStoryScene(story, sky, night) {
  if (story === "cooler" || sky === "cooler" || sky === "storm" || sky === "rain") return "rain";
  if (night || sky === "alarm") return "stars";
  if (sky === "quest" || sky === "trivia" || sky === "sunny") return "dawn";
  return "sunset";
}

// 用整数像素作画。手绘页首只添动的部分，像素画与小憩共用水面和山体。
function lakeDetails(ctx, kind, t, illustrated) {
  const {width:w, height:h} = ctx.canvas;
  const sin = Math.sin, frac = n => n - Math.floor(n);
  function block(x,y,width,height,color) {
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x), Math.round(y), width, height);
  }
  if (illustrated) {
    ctx.clearRect(0,0,w,h);
    if (kind === "rain" || kind === "storm") {
      for (let i=0; i<w*.46; i++){
        const a=frac(t*(.65+frac(i*.351)*.44)+i*.618);
        const x=w*frac(i*.754)-a*12, y=a*h;
        block(x,y,1,4,i%3?"#fffefaac":"#456b825e");
        if (a>.86) block(x-2,y,5,1,"#fff8de9c");
      }
      return;
    }
    if (kind === "alarm") {
      for(let i=0;i<14;i++) {
        const x=w*(.54+.45*frac(i*.417)),y=h*(.04+.28*frac(i*.671));
        ctx.globalAlpha=.52+.46*sin(1.6*t+i);
        block(x-1,y,3,1,"#fff8dc");block(x,y-1,1,3,"#fff8dc");
      }
      ctx.globalAlpha=1;
    } else if (kind==="quest" || kind==="trivia") {
      // 远近两层花瓣沿着各自的弧线飘落。
      for (let i=0;i<10;i++){
        const a=frac(t*(.072+.012*(i%3))+i*.618);
        const x=w*(.62+.34*frac(i*.352)) + 8*sin(a*9+i)-a*16;
        const y=h*a;
        ctx.globalAlpha=Math.min(1, a*7, (1-a)*7);
        block(x,y,2,1,i%2?"#e79945":"#fff4cd");
        block(x+sin(a*14),y+1,1,1,i%2?"#ffc770":"#fffdf0");
      }
      ctx.globalAlpha=1;
      return;
    } else {
      for(let i=0;i<3;i++){
        const p=frac(t*.033+i*.09+.25), x=w*(.55+.29*p), y=h*(.24-.1*p)+4*sin(t*.57+i*2);
        const rise=Math.round(sin(t*3.3+i)*1.5);
        ctx.globalAlpha=Math.min(.8,p*7,(1-p)*7);
        for(const side of [-1,1]) for(let j=0;j<=3;j++)
          block(x+side*j,y-rise*j/3,1,1,"#314959");
      }
      ctx.globalAlpha=1;
    }
    for (let i=0;i<32;i++){
      const x=w*(.44+.5*frac(i*.68+t*.009)), y=h*(.927+.071*frac(i*.312));
      ctx.globalAlpha=.45+.41*sin(t*2+i*5);
      block(x,y,2+i%6,1,"#fffbd2");
    }
    ctx.globalAlpha=1;
    return;
  }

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
  } else if (kind === "letter" || kind === "cooler") {
    // 帆影与船身共用同一位置，航迹在水面上逐渐散开。
    const x=Math.round(w*(.43+.18*sin(.16*t))),y=Math.round(h*.76+sin(t*1.9));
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
}

// 所有可见画布共用一个时钟。切页、移出视口、弹窗和隐私遮挡都会停止后台绘制。
function initLakeStories() {
  if (!window.customElements || !window.IntersectionObserver || !window.ResizeObserver) return;
  const root=document.documentElement, visible=new Set();
  const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=null, last=null, time=0;
  function tick(now) {
    if(last===null || now-last>=62){
      if(last!==null) time+=Math.min(now-last,120)/1000;
      last=now;
      for(const story of visible) story.paint();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    if(frame!==null) cancelAnimationFrame(frame);
    frame=null;last=null;
    if(!visible.size || document.hidden || document.querySelector("dialog[open]") || root.classList.contains("covered")) return;
    for(const story of visible) story.paint();
    if(!reduce.matches && root.dataset.motion!=="still") frame=requestAnimationFrame(tick);
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting && entry.target.isConnected) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    sync();
  });
  const resize=new ResizeObserver(entries=>{
    for(const {target,contentRect} of entries) {
      if (!target.isConnected || !contentRect.width || !contentRect.height) continue;
      const scale=target.dataset.story==="sky" ? 1.8 : 1.4;
      target.canvas.width=Math.round(contentRect.width/scale);
      target.canvas.height=Math.round(contentRect.height/scale);
      target.landscape=null;
      if(visible.has(target) && !document.hidden && !document.querySelector("dialog[open]")) target.paint();
    }
  });
  customElements.define("lake-story", class extends HTMLElement {
    connectedCallback(){
      this.journal=this.closest(".journal-intro");
      this.canvas=document.createElement("canvas");
      this.ctx=this.canvas.getContext("2d");
      if(!this.ctx) return;
      this.replaceChildren(this.canvas);
      observer.observe(this);resize.observe(this);
    }
    disconnectedCallback(){
      observer.unobserve(this);resize.unobserve(this);
      this.landscape=null;
      if(visible.delete(this)) sync();
    }
    paint(){
      const {sky,story}=this.dataset, night=root.classList.contains("night");
      const header=story==="sky", {width:w,height:h}=this.canvas;
      const journal=this.journal;
      if(header && !night && (!journal || root.dataset.scenery==="watercolor")){
        lakeDetails(this.ctx,sky,time,true);
        return;
      }
      const scene=journal ? journalScene(sky,night) : lakeStoryScene(story,sky,night);
      if(!this.landscape || this.scene!==scene){
        this.scene=scene;
        this.landscape=drawLakeshore(w,h,scene,!!journal);
        if(journal) {
          journal.dataset.scene=scene;
          for(const button of journal.querySelectorAll("[data-lake]"))
            button.setAttribute("aria-pressed",String(button.dataset.lake===scene));
        }
      }
      lakeFrame(this.ctx,this.landscape,scene,time);
      if(!header) lakeDetails(this.ctx,story,time,false);
    }
  });
  document.getElementById("view-weather").addEventListener("click",event=>{
    const button=event.target.closest("[data-lake]");
    if(!button || !["sunset","rain","stars"].includes(button.dataset.lake)) return;
    ui.weather.lakeScene=button.dataset.lake;
    sync();
  });
  const changes=new MutationObserver(sync);
  changes.observe(root,{attributes:true,attributeFilter:["class","data-motion","data-scenery"]});
  for(const modal of document.querySelectorAll("dialog"))
    changes.observe(modal,{attributes:true,attributeFilter:["open"]});
  document.addEventListener("visibilitychange",sync);
  reduce.addEventListener?.("change",sync);
}
