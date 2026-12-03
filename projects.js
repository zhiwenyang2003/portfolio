// 调整特殊页时只改这里的页码。项目对应关系见 SPECIAL_PROJECTS。
window.SPECIAL_PAGE_CONFIG = Object.freeze({
  kongkong3DPage: 3,
  bencaoAtlasPage: 7,
  potalaSimPage: 12,
  daliEmbroideryPage: 2,
});

window.SPECIAL_PROJECTS = Object.freeze({
  kongkong3DPage: 3,
  bencaoAtlasPage: 2,
  potalaSimPage: 1,
  daliEmbroideryPage: 6,
});

// 各项目实际页数集中配置；说明图命名为 detail/project-N-page-M.webp。
window.PROJECT_PAGE_COUNTS = Object.freeze({ 1: 19, 2: 14, 3: 4, 4: 5, 5: 5, 6: 3 });

// 普通页继续使用 detail/project-N-page-M.webp；动效页也保留对应纸面说明图。
window.PORTFOLIO_PAGES = Object.fromEntries(
  Array.from({ length: 6 }, (_, index) => {
    const id = index + 1;
    const length = window.PROJECT_PAGE_COUNTS[id];
    return [id, Array.from({ length }, (_, page) =>
      `assets/images/detail/project-${id}-page-${page + 1}.webp`)];
  })
);
