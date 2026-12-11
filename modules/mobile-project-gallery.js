/* 手机端说明图：按项目配置连续排列；PC 端沿用原翻页视图。 */
(() => {
  const gallery = document.querySelector('#mobile-project-gallery');
  const detail = document.querySelector('#project-detail');
  let renderedProject = '';
  let zoomedImage = null, zoom = 1, panX = 0, panY = 0;
  let pinchDistance = 0, pinchZoom = 1, lastX = 0, lastY = 0, ignoreClickUntil = 0;
  const isMobile = () => matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse)').matches;
  const mobileSource = src => src.replace('assets/images/detail/', 'assets/images/detail-mobile/');
  const distance = touches => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
  const clampPan = () => {
    if (!zoomedImage) return;
    const maxX = zoomedImage.clientWidth * (zoom - 1) / 2;
    const maxY = zoomedImage.clientHeight * (zoom - 1) / 2;
    panX = Math.max(-maxX, Math.min(maxX, panX));
    panY = Math.max(-maxY, Math.min(maxY, panY));
    zoomedImage.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
    zoomedImage.classList.toggle('is-pinch-zoomed', zoom > 1.01);
  };
  const resetZoom = () => {
    if (zoomedImage) { zoomedImage.style.transform = ''; zoomedImage.classList.remove('is-pinch-zoomed'); }
    zoomedImage = null; zoom = 1; panX = 0; panY = 0;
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
        if (performance.now() < ignoreClickUntil || (zoomedImage === image && zoom > 1.01)) return;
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
      gallery.append(section);
    });
    gallery.scrollTop = 0;
  }
  // 双指缩放当前说明图；放大后单指可横向及纵向拖动，未放大时保留原生上下翻页。
  gallery.addEventListener('touchstart', event => {
    if (event.touches.length === 2) {
      const image = event.target.closest?.('.mobile-project-sheet img') || zoomedImage;
      if (!image) return;
      if (zoomedImage && zoomedImage !== image) resetZoom();
      zoomedImage = image;
      pinchDistance = distance(event.touches);
      pinchZoom = zoom;
      ignoreClickUntil = performance.now() + 500;
      event.preventDefault();
    } else if (event.touches.length === 1 && zoom > 1.01 && zoomedImage) {
      lastX = event.touches[0].clientX; lastY = event.touches[0].clientY;
      event.preventDefault();
    }
  }, { passive: false });
  gallery.addEventListener('touchmove', event => {
    if (!zoomedImage) return;
    if (event.touches.length === 2) {
      event.preventDefault();
      zoom = Math.max(1, Math.min(4, pinchZoom * distance(event.touches) / Math.max(1, pinchDistance)));
      clampPan();
      ignoreClickUntil = performance.now() + 500;
    } else if (event.touches.length === 1 && zoom > 1.01) {
      event.preventDefault();
      panX += event.touches[0].clientX - lastX;
      panY += event.touches[0].clientY - lastY;
      lastX = event.touches[0].clientX; lastY = event.touches[0].clientY;
      clampPan();
      ignoreClickUntil = performance.now() + 500;
    }
  }, { passive: false });
  gallery.addEventListener('touchend', event => {
    if (event.touches.length === 1) { lastX = event.touches[0].clientX; lastY = event.touches[0].clientY; }
    if (!event.touches.length && zoom <= 1.01) resetZoom();
  });
  gallery.addEventListener('click', event => event.stopPropagation());
  new MutationObserver(render).observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
  new MutationObserver(render).observe(detail, { attributes: true, attributeFilter: ['data-project'] });
  window.addEventListener('resize', render);
  render();
})();
