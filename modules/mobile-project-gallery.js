/* 手机端说明图：按项目配置连续排列；PC 端沿用原翻页视图。 */
(() => {
  const gallery = document.querySelector('#mobile-project-gallery');
  const detail = document.querySelector('#project-detail');
  let renderedProject = '';
  const isMobile = () => matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse)').matches;
  const specialKey = (project, page) => Object.keys(window.SPECIAL_PAGE_CONFIG).find(key =>
    window.SPECIAL_PROJECTS[key] === Number(project) && window.SPECIAL_PAGE_CONFIG[key] === page);

  function render() {
    if (!isMobile() || document.body.dataset.view !== 'project') return;
    const project = detail.dataset.project;
    if (!project || project === renderedProject) return;
    renderedProject = project;
    gallery.replaceChildren();
    const pages = window.PORTFOLIO_PAGES[project];
    pages.forEach((src, index) => {
      const section = document.createElement('section');
      section.className = 'mobile-project-sheet';
      const image = document.createElement('img');
      image.src = src;
      image.alt = `项目 ${project} 第 ${index + 1} 页说明图`;
      image.loading = index < 2 ? 'eager' : 'lazy';
      image.decoding = 'async';
      image.addEventListener('click', event => {
        event.stopPropagation();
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
  gallery.addEventListener('click', event => event.stopPropagation());
  new MutationObserver(render).observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
  new MutationObserver(render).observe(detail, { attributes: true, attributeFilter: ['data-project'] });
  window.addEventListener('resize', render);
  render();
})();
