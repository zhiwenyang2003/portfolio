(() => {
  const root=document.querySelector('#image-viewer');
  const art=document.querySelector('#image-viewer-art');
  const closeButton=document.querySelector('#image-viewer-close');
  const count=document.querySelector('#image-viewer-count');
  let images=[],index=0,lastTurn=0,swipeStart=null,loading=false,requestId=0;
  const source=page=>typeof page==='string'?page:page?.src;
  const load=src=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=src;});
  const show=async(target=index)=>{
    const request=++requestId,page=images[target],desired=source(page);
    if(!desired)return;
    loading=true;
    let image,displaySource=desired;
    try{image=await load(desired)}catch(error){
      // 手机高清图未同步到线上时，使用仍在的 PC 说明图，不让旧页画面滞留。
      const fallback=desired.replace('assets/images/detail-mobile/','assets/images/detail/');
      if(fallback===desired){if(request===requestId)loading=false;return}
      try{image=await load(fallback);displaySource=fallback}catch{if(request===requestId)loading=false;return}
    }
    if(image.decode)try{await image.decode()}catch{}
    if(request!==requestId||root.hidden)return;
    index=target;
    root.dataset.orientation=image.naturalWidth>=image.naturalHeight?'landscape':'portrait';
    art.src=displaySource;
    art.alt=page.pageLabel||`第 ${index+1} 张，共 ${images.length} 张`;
    count.textContent=`${index+1}/${images.length}`;
    loading=false;
    [images[index-1],images[index+1]].forEach(item=>window.prefetchPortfolioImage?.(source(item)));
    window.imageViewer?.onPageChange?.(index,root.dataset.kind);
  };
  art.addEventListener('load',()=>{root.dataset.orientation=art.naturalWidth>=art.naturalHeight?'landscape':'portrait';});
  const close=()=>{requestId++;loading=false;root.hidden=true;root.removeAttribute('data-kind');art.removeAttribute('src');images=[];};
  const turn=direction=>{const now=performance.now();if(loading||now-lastTurn<300)return;const next=Math.max(0,Math.min(images.length-1,index+direction));if(next===index)return;lastTurn=now;show(next);};
  // 模拟横屏将画面顺时针旋转 90°：视觉上的“向上”对应屏幕坐标向右。
  const virtualLandscape=()=>document.body.classList.contains('mobile-virtual-landscape')&&root.dataset.kind==='mobile-project';
  const swipeDelta=(dx,dy)=>Math.abs(dy)>=Math.abs(dx)?dy:(virtualLandscape()?-dx:dx);
  root.addEventListener('wheel',event=>{event.preventDefault();event.stopPropagation();const delta=Math.abs(event.deltaY)>=Math.abs(event.deltaX)?event.deltaY:(virtualLandscape()?-event.deltaX:event.deltaX);if(Math.abs(delta)>8)turn(Math.sign(delta));},{passive:false});
  root.addEventListener('touchstart',event=>{if(event.touches.length!==1||event.target.closest('button'))return;swipeStart={x:event.touches[0].clientX,y:event.touches[0].clientY};},{passive:true});
  root.addEventListener('touchmove',event=>{if(swipeStart&&event.touches.length===1)event.preventDefault();},{passive:false});
  root.addEventListener('touchend',event=>{if(!swipeStart)return;const touch=event.changedTouches[0];const dx=touch.clientX-swipeStart.x,dy=touch.clientY-swipeStart.y;swipeStart=null;const delta=swipeDelta(dx,dy);if(Math.abs(delta)>35)turn(delta<0?1:-1);});
  root.addEventListener('touchcancel',()=>{swipeStart=null});
  let dragStart=null;
  root.addEventListener('pointerdown',event=>{if(event.pointerType==='mouse'&&!event.target.closest('button'))dragStart={x:event.clientX,y:event.clientY};});
  root.addEventListener('pointerup',event=>{if(!dragStart)return;const dx=event.clientX-dragStart.x,dy=event.clientY-dragStart.y;dragStart=null;const delta=swipeDelta(dx,dy);if(Math.abs(delta)>35)turn(delta<0?1:-1);});
  root.addEventListener('click',event=>event.stopPropagation());
  closeButton.addEventListener('click',close);
  window.addEventListener('keydown',event=>{if(root.hidden)return;if(event.key==='Escape')close();else if(['ArrowDown','ArrowRight','PageDown'].includes(event.key)){event.preventDefault();turn(1)}else if(['ArrowUp','ArrowLeft','PageUp'].includes(event.key)){event.preventDefault();turn(-1)}});
  window.imageViewer={onPageChange:null,open(list,start=0,kind='project'){images=[...list];index=Math.max(0,Math.min(start,images.length-1));lastTurn=0;root.dataset.kind=kind;root.hidden=false;show();if(!root.hidden)closeButton.focus({preventScroll:true})},close,turn,suspend(){root.hidden=true},resume(){if(images.length){root.hidden=false;closeButton.focus({preventScroll:true})}},get isOpen(){return !root.hidden}};
})();
