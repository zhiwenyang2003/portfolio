/* Static artwork outside the opening scene loads shortly before entering view.
   Interactive and generated images keep their normal src so state changes stay immediate. */
(() => {
  const margin = '500px 350px';
  const prefetched = new Map();
  window.prefetchPortfolioImage = src => {
    if (!src || prefetched.has(src)) return;
    const image = new Image();
    image.decoding = 'async';
    image.src = src;
    prefetched.set(src, image);
  };
  const pending = document.querySelectorAll('img[data-src]');
  const load = image => {
    if (!image.dataset.src) return;
    image.src = image.dataset.src;
    delete image.dataset.src;
  };
  if (!('IntersectionObserver' in window)) {
    pending.forEach(load);
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      load(entry.target);
      observer.unobserve(entry.target);
    });
  }, { rootMargin: margin });
  pending.forEach(image => observer.observe(image));
  window.loadPortfolioImage = load;
})();
