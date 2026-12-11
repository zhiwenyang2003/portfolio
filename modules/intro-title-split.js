/* 两张分拆图片都存在并加载成功后，手机端才替换原来的整张标题。 */
(() => {
  const stage = document.querySelector('.intro-stage');
  const parts = [...stage.querySelectorAll('.intro-title-part')];
  Promise.all(parts.map(part => new Promise((resolve, reject) => {
    const preload = new Image();
    preload.onload = () => resolve(part);
    preload.onerror = reject;
    preload.src = part.dataset.splitSrc;
  }))).then(() => {
    parts.forEach(part => { part.src = part.dataset.splitSrc; part.hidden = false; });
    stage.classList.add('has-split-title');
  }).catch(() => { /* 素材未放入时继续显示原来的完整标题。 */ });
})();
