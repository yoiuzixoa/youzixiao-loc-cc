// 独立于应用的 CSS、挂载节点与键盘事件。
(()=>{
  if(window.top!==self||document.querySelector('yzx-return'))return;
  const hub=new URL('./',document.currentScript.src);
  const host=document.createElement('yzx-return');
  const shadow=host.attachShadow({mode:'open'});
  shadow.innerHTML=`<style>
    :host{all:initial;position:fixed;right:max(5px,env(safe-area-inset-right));top:12vh;z-index:999;display:block}
    nav{display:flex;align-items:center;overflow:hidden;border-radius:12px;border:1px solid #68748480;
      background:rgba(255,254,250,.92);color:#223454;box-shadow:0 2px 8px #10172812}
    button,a{box-sizing:border-box;display:flex;align-items:center;justify-content:center;border:0;
      background:none;color:inherit;font:600 14px/1.2 system-ui,sans-serif;text-decoration:none;
      cursor:pointer;min-width:42px;height:42px;padding:0;touch-action:manipulation}
    a{padding-inline:12px}a[hidden]{display:none}
    :is(button,a):hover{background:#204aa51a}
    :focus-visible{outline:3px solid #2059cf;outline-offset:-4px;border-radius:10px}
    @media(prefers-color-scheme:dark){nav{color:#deebff;background:#18212ef2;border-color:#8c9bb7}:focus-visible{outline-color:#a9c6ff}}
    @media print{:host{display:none}}
  </style><nav aria-label="作品目录"><button type="button" aria-expanded="false" aria-controls="home" aria-label="展开返回主页" title="返回作品目录">
  <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
  <path d="M3 10 12 3l9 7v11h-6v-7H9v7H3Z"/></svg></button><a id="home" hidden>← 返回主页</a></nav>`;
  const button=shadow.querySelector('button'),link=shadow.querySelector('a');
  link.href=hub.href+'#directory';
  function toggle(open){
    link.hidden=!open;
    button.setAttribute('aria-expanded',String(open));
    button.setAttribute('aria-label',open?'收起返回主页':'展开返回主页');
    if(open)link.focus({preventScroll:true});
  }
  button.onclick=()=>toggle(link.hidden);
  shadow.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Escape'){toggle(false);button.focus({preventScroll:true})}
  });
  host.addEventListener('focusout',()=>queueMicrotask(()=>{if(!shadow.activeElement)toggle(false)}));
  document.addEventListener('pointerdown',e=>{if(e.target!==host&&!link.hidden)toggle(false)},{passive:true});
  document.body.append(host);

  // 在上半屏边缘取样，优先避开按键和焦点；不在固定底栏或虚拟摇杆区停靠。
  const avoid='button,a,input,textarea,select,label,[role="button"],[tabindex="0"],[onclick]';
  function place(){
    if(shadow.activeElement||!link.hidden)return;
    const width=document.documentElement.clientWidth,height=innerHeight;
    const top=Math.max(6,Math.round(height*.025));
    const candidates=Array.from({length:12},(_,i)=>top+i*24).filter(y=>y+44<height*.7);
    const controls=Array.from(document.querySelectorAll(avoid),el=>el.getBoundingClientRect())
      .filter(r=>r.width&&r.height&&r.right>width-54&&r.left<width&&r.bottom>0&&r.top<height*.7);
    let best=Infinity;
    for(const y of candidates){
      let score=controls.some(r=>r.top<y+48&&r.bottom>y-4)?1000:0;
      for(const x of [width-44,width-22])for(const dy of [4,22,40]){
        const near=document.elementsFromPoint(x,y+dy).filter(e=>e!==host);
        const item=near[0];
        if(near.some(e=>e.matches(avoid)))score+=100;
        else if(item&&item.childElementCount===0&&item.textContent.trim())score+=2;
      }
      if(score<best){best=score;host.style.top='max('+y+'px,env(safe-area-inset-top))'}
      if(!score)break;
    }
  }
  let timer;
  function schedule(){clearTimeout(timer);timer=setTimeout(place,120)}
  for(const event of ['load','resize','scroll','pageshow','focusin'])window.addEventListener(event,schedule,{passive:true});
  document.addEventListener('click',schedule,{passive:true});
  const root=document.getElementById('root');
  if(root) new ResizeObserver(schedule).observe(root);
  place();schedule();
})();


