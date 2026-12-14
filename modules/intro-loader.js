/* 编辑这四项即可更换进度文案。 */
(() => {
  const messages = [
    { at: 20, text: '你好，我是杨智雯，目前还是一名设计专业的学生。' },
    { at: 40, text: '我喜欢收集生活里的颜色、图案和有意思的小细节。' },
    { at: 60, text: '做作品时，我常从调研和草图开始，慢慢尝试不同的画面。' },
    { at: 80, text: '这里放着我现阶段的练习、想法，还有一些尝试。' }
  ];
  const loader = document.getElementById('intro-loader');
  const track = document.getElementById('intro-loader-track');
  const percent = document.getElementById('intro-loader-percent');
  const caption = document.getElementById('intro-loader-caption');
  if (!loader) return;
  const mobile = matchMedia('(max-width:700px), (hover:none) and (pointer:coarse)').matches;
  const images = [...document.querySelectorAll('.felt-background img,.intro-stage img,.projects img,#about-trigger img,#contact-trigger img,#keychain-mount img')]
    .filter(img => getComputedStyle(img).display !== 'none');
  // 浏览器已选择 picture 的 source；decode 等待实际显示的图片完成解码。
  const tasks = images.map(img => img.decode?.().catch(() => {}) || new Promise(resolve => {
    if (img.complete) resolve(); else { img.addEventListener('load', resolve, { once: true }); img.addEventListener('error', resolve, { once: true }); }
  }));
  const nav = new Image();
  if (mobile) { nav.src = 'assets/images/mobile-home/mobile-nav-bg.webp'; tasks.push(nav.decode?.().catch(() => {}) || Promise.resolve()); }
  tasks.push(document.fonts?.load('18px "WenQuanYi Loader"').catch(() => {}) || Promise.resolve());
  let finished = 0, shown = 0, currentMessage = -1;
  const total = tasks.length;
  tasks.forEach(task => Promise.resolve(task).finally(() => { finished++; }));
  function tick() {
    const target = Math.round(finished / total * 100);
    shown += Math.max(.2, (target - shown) * .14);
    shown = Math.min(target, shown);
    const value = Math.floor(shown);
    percent.textContent = ` ${value}%`;
    track.setAttribute('aria-valuenow', value);
    [...track.children].forEach((block, index) => block.classList.toggle('is-filled', value >= (index + 1) * 20));
    const nextMessage = messages.findLastIndex(item => value >= item.at);
    if (nextMessage !== currentMessage) {
      currentMessage = nextMessage;
      caption.textContent = messages[currentMessage]?.text || '';
    }
    if (finished === total && value >= 100) {
      document.documentElement.classList.remove('site-loading');
      loader.classList.add('is-done');
      setTimeout(() => loader.remove(), 600);
    } else requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
