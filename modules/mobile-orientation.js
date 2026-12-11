/* 手机浏览器允许时请求真正的横屏；不支持锁定时用页面内旋转视图。 */
(() => {
  const button = document.querySelector('#mobile-rotate-toggle');
  const actions = document.querySelector('#popout-stage .popout-actions');
  const buttonHome = document.createComment('mobile rotate button home');
  button.after(buttonHome);
  const mobile = () => matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse)').matches;
  const sync = () => {
    const potalaActive = window.popoutStage?.activeKey === 'potalaSimPage';
    const active = document.body.classList.contains('mobile-virtual-landscape') || screen.orientation?.type?.startsWith('landscape');
    button.setAttribute('aria-pressed', String(!!active));
    button.setAttribute('aria-label', active ? '退出横屏显示' : '切换横屏显示');
    button.hidden = !mobile() || potalaActive || !(document.body.dataset.view === 'project' || window.popoutStage?.isOpen);
    // 动效弹窗内与关闭图标共用同一底部容器；单独显示时仍回到页面底部中央。
    if (window.popoutStage?.isOpen && mobile()) {
      if (button.parentElement !== actions) actions.append(button);
    } else if (button.parentElement !== buttonHome.parentElement) {
      buttonHome.before(button);
    }
  };
  async function exitLandscape() {
    document.body.classList.remove('mobile-virtual-landscape');
    if (screen.orientation?.type?.startsWith('landscape')) {
      try {
        if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
        await screen.orientation.lock('portrait');
      } catch { /* 浏览器禁止强制竖屏时，仍先恢复页面正常布局。 */ }
    } else if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
    }
    window.dispatchEvent(new Event('resize'));
    sync();
  }
  window.exitMobileLandscape = exitLandscape;
  // 导航前先退出横屏状态，避免画板仍被旋转样式挤到一侧。
  document.querySelector('.mobile-nav').addEventListener('click', exitLandscape, true);
  button.addEventListener('click', async () => {
    if (window.popoutStage?.activeKey === 'potalaSimPage') return;
    if (document.body.classList.contains('mobile-virtual-landscape')) {
      await exitLandscape(); return;
    }
    if (screen.orientation?.type?.startsWith('landscape')) {
      await exitLandscape(); return;
    }
    try {
      await document.documentElement.requestFullscreen();
      await screen.orientation.lock('landscape');
    } catch {
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      document.body.classList.add('mobile-virtual-landscape');
    }
    window.dispatchEvent(new Event('resize'));
    sync();
  });
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
  new MutationObserver(sync).observe(document.querySelector('#popout-stage'), { attributes: true, attributeFilter: ['hidden'] });
  screen.orientation?.addEventListener?.('change', sync);
  window.addEventListener('resize', sync);
  sync();
})();
