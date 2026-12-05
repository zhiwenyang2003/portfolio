(() => {
  const root=document.querySelector('#image-viewer');
  const art=document.querySelector('#image-viewer-art');
  const closeButton=document.querySelector('#image-viewer-close');
  const count=document.querySelector('#image-viewer-count');
  let images=[],index=0,lastTurn=0;
  const source=page=>typeof page==='string'?page:page?.src;
  const show=()=>{const page=images[index];root.removeAttribute('data-orientation');art.src=source(page);art.alt=page.pageLabel||`第 ${index+1} 张，共 ${images.length} 张`;count.textContent=`${index+1}/${images.length}`;[images[index-1],images[index+1]].forEach(page=>window.prefetchPortfolioImage?.(source(page)));window.imageViewer?.onPageChange?.(index,root.dataset.kind);};
  art.addEventListener('load',()=>{root.dataset.orientation=art.naturalWidth>=art.naturalHeight?'landscape':'portrait';});
  const close=()=>{root.hidden=true;root.removeAttribute('data-kind');art.removeAttribute('src');images=[];};
  const turn=direction=>{const now=performance.now();if(now-lastTurn<380)return;lastTurn=now;index=Math.max(0,Math.min(images.length-1,index+direction));show();};
  root.addEventListener('wheel',event=>{event.preventDefault();event.stopPropagation();if(Math.abs(event.deltaY)>8)turn(Math.sign(event.deltaY));},{passive:false});
  root.addEventListener('click',event=>event.stopPropagation());
  closeButton.addEventListener('click',close);
  window.addEventListener('keydown',event=>{if(root.hidden)return;if(event.key==='Escape')close();else if(['ArrowDown','ArrowRight','PageDown'].includes(event.key)){event.preventDefault();turn(1)}else if(['ArrowUp','ArrowLeft','PageUp'].includes(event.key)){event.preventDefault();turn(-1)}});
  window.imageViewer={onPageChange:null,open(list,start=0,kind='project'){images=[...list];index=Math.max(0,Math.min(start,images.length-1));lastTurn=0;root.dataset.kind=kind;root.hidden=false;show();if(!root.hidden)closeButton.focus({preventScroll:true})},close,turn,suspend(){root.hidden=true},resume(){if(images.length){root.hidden=false;closeButton.focus({preventScroll:true})}},get isOpen(){return !root.hidden}};
})();
