/* 手机端说明图：按项目配置连续排列；PC 端沿用原翻页视图。 */
(() => {
  const gallery = document.querySelector('#mobile-project-gallery');
  const detail = document.querySelector('#project-detail');
  let renderedProject = '';
  let pagesLayer = null, zoom = 1;
  let pinchDistance = 0, pinchZoom = 1, anchorX = 0, anchorY = 0, lastX = 0, lastY = 0, ignoreClickUntil = 0;
  const isMobile = () => matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse)').matches;
  const mobileSource = src => src.replace('assets/images/detail/', 'assets/images/detail-mobile/');
  const distance = touches => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
  const point = (x, y) => {
    const rect = gallery.getBoundingClientRect();
    return document.body.classList.contains('mobile-virtual-landscape')
      ? { x: y - rect.top, y: rect.right - x }
      : { x: x - rect.left, y: y - rect.top };
  };
  const resetZoom = () => {
    zoom = 1;
    if (pagesLayer) pagesLayer.style.zoom = '1';
    gallery.scrollLeft = 0;
  };
  const specialKey = (project, page) => Object.keys(window.SPECIAL_PAGE_CONFIG).find(key =>
    window.SPECIAL_PROJECTS[key] === Number(project) && window.SPECIAL_PAGE_CONFIG[key] === page);

  function render() {
    if (!isMobile() || document.body.dataset.view !== 'project') return;
    const project = detail.dataset.project;
    if (!project || project === renderedProject) return;
    renderedProject = project;
    resetZoom();
    gallery.replaceChildren();
    pagesLayer = document.createElement('div');
    pagesLayer.className = 'mobile-project-pages';
    pagesLayer.style.width = `${gallery.clientWidth}px`;
    gallery.append(pagesLayer);
    const pages = window.PORTFOLIO_PAGES[project].map(mobileSource);
    pages.forEach((src, index) => {
      const section = document.createElement('section');
      section.className = 'mobile-project-sheet';
      const image = document.createElement('img');
      image.alt = `项目 ${project} 第 ${index + 1} 页说明图`;
      image.loading = index < 2 ? 'eager' : 'lazy';
      image.decoding = 'async';
      image.src = src;
      image.addEventListener('click', event => {
        event.stopPropagation();
        if (performance.now() < ignoreClickUntil || zoom > 1.01) return;
        window.imageViewer.open(pages, index, 'mobile-project');
      });
      section.append(image);
      const key = specialKey(project, index + 1);
      if (key) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'mobile-experience-button';
        button.textContent = '体验动态效果';
        button.addEventListener('click', async event => {
          event.stopPropagation();
          // 布宫交互只使用竖屏；从手动横屏进入时先恢复竖屏画布。
          if (key === 'potalaSimPage') await window.exitMobileLandscape?.();
          window.popoutStage.open(key, image.getBoundingClientRect());
        });
        section.append(button);
      }
      pagesLayer.append(section);
    });
    gallery.scrollTop = 0;
  }
  // 缩放整个页组；容器的真实滚动宽高随 zoom 扩展，拖动时仍可翻到任何一页。
  gallery.addEventListener('touchstart', event => {
    if (event.target.closest?.('button')) return;
    if (event.touches.length === 2) {
      pinchDistance = distance(event.touches);
      pinchZoom = zoom;
      const center = point((event.touches[0].clientX + event.touches[1].clientX) / 2,
        (event.touches[0].clientY + event.touches[1].clientY) / 2);
      anchorX = (gallery.scrollLeft + center.x) / zoom;
      anchorY = (gallery.scrollTop + center.y) / zoom;
      ignoreClickUntil = performance.now() + 500;
      event.preventDefault();
    } else if (event.touches.length === 1) {
      lastX = event.touches[0].clientX; lastY = event.touches[0].clientY;
    }
  }, { passive: false });
  gallery.addEventListener('touchmove', event => {
    if (event.touches.length === 2 && pagesLayer) {
      event.preventDefault();
      zoom = Math.max(1, Math.min(4, pinchZoom * distance(event.touches) / Math.max(1, pinchDistance)));
      pagesLayer.style.zoom = String(zoom);
      const center = point((event.touches[0].clientX + event.touches[1].clientX) / 2,
        (event.touches[0].clientY + event.touches[1].clientY) / 2);
      gallery.scrollLeft = anchorX * zoom - center.x;
      gallery.scrollTop = anchorY * zoom - center.y;
      ignoreClickUntil = performance.now() + 500;
    } else if (event.touches.length === 1) {
      event.preventDefault();
      const x = event.touches[0].clientX, y = event.touches[0].clientY;
      const rotated = document.body.classList.contains('mobile-virtual-landscape');
      gallery.scrollLeft += rotated ? lastY - y : lastX - x;
      gallery.scrollTop += rotated ? x - lastX : lastY - y;
      ignoreClickUntil = performance.now() + 350;
      lastX = x; lastY = y;
    }
  }, { passive: false });
  gallery.addEventListener('touchend', event => {
    if (event.touches.length === 1) { lastX = event.touches[0].clientX; lastY = event.touches[0].clientY; }
    if (!event.touches.length && zoom <= 1.01) resetZoom();
  });
  gallery.addEventListener('wheel', event => {
    if (!document.body.classList.contains('mobile-virtual-landscape')) return;
    event.preventDefault(); event.stopPropagation();
    gallery.scrollTop += Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
  }, { passive: false });
  gallery.addEventListener('click', event => event.stopPropagation());
  new MutationObserver(render).observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
  new MutationObserver(render).observe(detail, { attributes: true, attributeFilter: ['data-project'] });
  window.addEventListener('resize', () => { if (pagesLayer) pagesLayer.style.width = `${gallery.clientWidth}px`; render(); });
  render();
})();
