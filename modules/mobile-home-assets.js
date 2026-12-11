/* 手机画板的导航底板在首次显示前下载并解码；保持引用避免重复请求。 */
(() => {
  if (!matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse)').matches) return;
  const navBackground = new Image();
  navBackground.src = 'assets/images/mobile-home/mobile-nav-bg.webp';
  window.mobileNavBackgroundReady = navBackground.decode?.().catch(() => {}) || Promise.resolve();
  window.mobileNavBackgroundImage = navBackground;
})();
