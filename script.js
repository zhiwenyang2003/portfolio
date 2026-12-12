const body = document.body;
const mobileProjectLayout = () => matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse)').matches;
const board = document.querySelector('.board');
const about = document.querySelector('#about-trigger');
const projects = [...document.querySelectorAll('.project')];
const resume = document.querySelector('#resume-detail');
const detail = document.querySelector('#project-detail');
const qaDetail = document.querySelector('#qa-detail');
const content = document.querySelector('#project-content');
let contentRequest = 0;
const stage = document.querySelector('.board-stage');
const arrow = document.querySelector('.hover-arrow');
const hoverImages = ['hover-about.webp', ...Array.from({ length: 6 }, (_, i) => `hover-project-${i + 1}.webp`)];
const hoverImageCache = new Map((mobileProjectLayout() ? [] : hoverImages).map(file => {
  const src = `assets/images/shared/${file}`;
  const image = new Image();
  image.src = src;
  return [src, image];
}));
let view = 'intro';
let boardEntranceTimer;
let hovered = null;
let touchStartY = null;
let lastNavigation = 0;
let pageIndex = 0;
let pageBusy = false;
let pageTimer;
const pageFrame = document.querySelector('#project-page');
const previousPage = document.querySelector('#previous-page');
const nextPage = document.querySelector('#next-page');
const specialReopen = document.querySelector('#special-reopen');
let specialTimer;

function currentSpecialKey() {
  return Object.keys(window.SPECIAL_PAGE_CONFIG).find(key =>
    window.SPECIAL_PROJECTS[key] === Number(detail.dataset.project) &&
    window.SPECIAL_PAGE_CONFIG[key] === pageIndex + 1);
}

function openCurrentSpecial() {
  const key = currentSpecialKey();
  if (view === 'project' && key) window.popoutStage.open(key, pageFrame.getBoundingClientRect());
}
specialReopen.addEventListener('click', openCurrentSpecial);
let viewerSpecialOpen = false;
window.imageViewer.onPageChange = (index, kind) => {
  if (mobileProjectLayout()) return;
  if (kind !== 'project' || view !== 'project') return;
  pageIndex = index;
  renderPage();
  const key = currentSpecialKey();
  if (!key || viewerSpecialOpen) return;
  viewerSpecialOpen = true;
  const origin = document.querySelector('#image-viewer-art').getBoundingClientRect();
  window.popoutStage.open(key, origin);
  window.imageViewer.suspend();
};
window.popoutStage.onClose = () => {
  if (!viewerSpecialOpen) return;
  viewerSpecialOpen = false;
  window.imageViewer.resume();
};
window.popoutStage.onTurn = async direction => {
  if (viewerSpecialOpen) {
    await window.popoutStage.close();
    window.imageViewer.turn(direction);
  } else turnPage(direction);
};

function renderPage() {
  const id = detail.dataset.project || '1';
  const pages = window.PORTFOLIO_PAGES[id];
  const source = pages[pageIndex];
  const request = ++contentRequest;
  content.classList.add('is-image-loading');
  const image = new Image();
  image.onload = () => {
    if (request !== contentRequest) return;
    content.src = source;
    content.classList.remove('is-image-loading');
  };
  image.onerror = () => {
    if (request !== contentRequest) return;
    content.src = source;
    content.classList.remove('is-image-loading');
  };
  image.src = source;
  [pages[pageIndex - 1], pages[pageIndex + 1]].forEach(window.prefetchPortfolioImage);
  content.alt = `项目 ${id} 第 ${pageIndex + 1} 页说明图`;
  content.dataset.placeholder = content.alt;
  const placeholder = content.nextElementSibling;
  if (placeholder?.classList.contains('image-placeholder')) placeholder.textContent = content.alt;
  specialReopen.hidden = !currentSpecialKey();
  previousPage.disabled = pageIndex === 0;
  nextPage.disabled = pageIndex === pages.length - 1;
  document.querySelector('#page-status').textContent = `${content.alt}，共 ${pages.length} 页`;
  document.querySelector('#project-page-count').textContent = `${pageIndex + 1}/${pages.length}`;
}

async function turnPage(direction) {
  if (view !== 'project' || pageBusy) return;
  const pages = window.PORTFOLIO_PAGES[detail.dataset.project];
  const next = pageIndex + direction;
  if (next < 0 || next >= pages.length) return;
  pageBusy = true;
  clearTimeout(specialTimer);
  if (window.popoutStage.isOpen) await window.popoutStage.close(pageFrame.getBoundingClientRect());
  pageFrame.style.setProperty('--page-shift', `${-direction * 10}px`);
  pageFrame.classList.add('page-leaving');
  pageTimer = setTimeout(() => {
    pageIndex = next;
    renderPage();
    pageFrame.classList.remove('page-leaving');
    pageFrame.style.setProperty('--page-enter', `${direction * 10}px`);
    pageFrame.classList.add('page-entering');
    pageTimer = setTimeout(() => {
      pageFrame.classList.remove('page-entering');
      pageBusy = false;
      if (currentSpecialKey() && !mobileProjectLayout()) specialTimer = setTimeout(openCurrentSpecial, 70);
    }, 260);
  }, 260);
}
previousPage.addEventListener('click', () => turnPage(-1));
nextPage.addEventListener('click', () => turnPage(1));
content.addEventListener('click', event => {
  event.stopPropagation();
  if (view === 'project' && !window.popoutStage.isOpen)
    window.imageViewer.open(window.PORTFOLIO_PAGES[detail.dataset.project], pageIndex, 'project');
});
stage.addEventListener('click', event => {
  if (!['project', 'resume', 'qa', 'contact'].includes(view) || window.popoutStage.isOpen) return;
  if (event.target.closest('#site-nav, .page-controls, .special-reopen')) return;
  setView('board');
});

// 简历中的兴趣卡片和 Q&A 等交互内容应阻止点击事件冒泡，空白处点击则返回画板。

async function setView(next) {
  const previousView = view;
  clearTimeout(specialTimer);
  if (next !== 'project' && window.popoutStage.isOpen) await window.popoutStage.close(pageFrame.getBoundingClientRect());
  clearTimeout(pageTimer);
  pageBusy = false;
  pageFrame.classList.remove('page-leaving', 'page-entering');
  clearHover();
  view = next;
  lastNavigation = performance.now();
  body.dataset.view = next;
  clearTimeout(boardEntranceTimer);
  board.classList.remove('just-entered');
  if (next === 'board' && previousView === 'intro') {
    board.classList.add('just-entered');
    boardEntranceTimer = setTimeout(() => board.classList.remove('just-entered'), 4700);
  }
  updateNav();
  resume.setAttribute('aria-hidden', String(next !== 'resume'));
  detail.setAttribute('aria-hidden', String(next !== 'project'));
  qaDetail.setAttribute('aria-hidden', String(next !== 'qa'));
  document.querySelector('#contact-detail').setAttribute('aria-hidden', String(next !== 'contact'));
  if (next === 'contact') requestAnimationFrame(positionContactCard);
  if (next === 'board') clearHover();
}
window.setPortfolioView = setView;
const contactTrigger = document.querySelector('#contact-trigger');
const contactCard = document.querySelector('.contact-card');
// 尖角落在气泡图标附近；移动图标后卡片会自动重新定位。
const CONTACT_CARD_ANCHOR = { tipX: .82, tipY: .96, offsetX: 0, offsetY: 0 };
function positionContactCard() {
  const icon = contactTrigger.getBoundingClientRect();
  const boardRect = stage.getBoundingClientRect();
  const width = contactCard.getBoundingClientRect().width;
  const image = contactCard.querySelector('img');
  // 手机图的尖角位于左下，桌面图的尖角位于右下；两端各自对准对话图标。
  const mobileImage = matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse)').matches;
  const tipX = mobileImage ? .18 : CONTACT_CARD_ANCHOR.tipX;
  const height = contactCard.getBoundingClientRect().height ||
    (image.naturalWidth ? width * image.naturalHeight / image.naturalWidth : width * .5);
  const x = icon.left - boardRect.left + icon.width / 2 - width * tipX + CONTACT_CARD_ANCHOR.offsetX;
  const y = icon.top - boardRect.top - height * CONTACT_CARD_ANCHOR.tipY + CONTACT_CARD_ANCHOR.offsetY;
  contactCard.style.left = `${Math.max(8, Math.min(x, stage.clientWidth - width - 8))}px`;
  contactCard.style.top = `${Math.max(8, Math.min(y, stage.clientHeight - height - 8))}px`;
  window.dispatchEvent(new Event('image-layout'));
}
window.addEventListener('resize', positionContactCard);
contactCard.querySelector('img').addEventListener('load', positionContactCard);
function focusContact() {
  if (view !== 'board') return;
  clearHover();
  board.dataset.hover = 'contact';
}
function blurContact() {
  if (board.dataset.hover === 'contact') clearHover();
}
contactTrigger.addEventListener('pointerenter', focusContact);
contactTrigger.addEventListener('pointerleave', blurContact);
contactTrigger.addEventListener('focus', focusContact);
contactTrigger.addEventListener('blur', blurContact);
document.querySelector('#contact-trigger').addEventListener('click', event => {
  event.stopPropagation();
  if (view === 'board') setView('contact');
});
// 侧边导航也走 setView('contact')，因此由视图切换统一更新位置。
document.querySelector('.contact-card').addEventListener('click', event => event.stopPropagation());

function positionArrow() {
  if (!hovered) return;
  // Coordinates belong to the full viewport stage, not a fixed center position.
  const settings = getComputedStyle(hovered);
  const labelX = parseFloat(settings.getPropertyValue('--label-x')) / 100;
  const labelY = parseFloat(settings.getPropertyValue('--label-y')) / 100;
  arrow.style.width = settings.getPropertyValue('--label-width').trim() || '13vw';
  const x = hovered.offsetLeft + hovered.offsetWidth * (Number.isFinite(labelX) ? labelX : .91);
  const y = hovered.offsetTop + hovered.offsetHeight * (Number.isFinite(labelY) ? labelY : .76);
  arrow.style.left = `${Math.max(0, Math.min(x, stage.clientWidth - arrow.offsetWidth - 12))}px`;
  arrow.style.top = `${Math.max(0, Math.min(y, stage.clientHeight - arrow.offsetHeight - 12))}px`;
  window.dispatchEvent(new Event('image-layout'));
}
window.addEventListener('resize', positionArrow);

function enterBoard() {
  if (view !== 'intro') return;
  setView('board');
}

function clearHover() {
  hovered = null;
  board.dataset.hover = '';
  arrow.classList.add('is-loading-label');
  projects.forEach(project => project.classList.remove('is-hovered'));
  document.querySelector('#qa-trigger').classList.remove('is-hovered');
}

function hoverTarget(type, target) {
  if (view !== 'board') return;
  clearHover();
  hovered = target;
  // 移动端直接聚焦卡片，省去悬停标签图片的加载和显示步骤。
  if (matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse)').matches) {
    board.dataset.hover = type;
    if (type === 'project') target.classList.add('is-hovered');
    return;
  }
  const source = type === 'about'
    ? 'assets/images/shared/hover-about.webp'
    : `assets/images/shared/hover-project-${target.dataset.project}.webp`;
  arrow.classList.add('is-loading-label');
  arrow.src = source;
  const tagLabel = type === 'about' ? '工牌悬停标签' : `项目 ${target.dataset.project} 悬停标签`;
  arrow.dataset.placeholder = tagLabel;
  if (arrow.nextElementSibling?.classList.contains('image-placeholder')) arrow.nextElementSibling.textContent = tagLabel;
  board.dataset.hover = type;
  if (type === 'project') target.classList.add('is-hovered');
  positionArrow();
  const cached = hoverImageCache.get(source);
  if (cached?.complete && cached.naturalWidth && arrow.complete && arrow.naturalWidth) {
    arrow.classList.remove('is-loading-label');
  }
}

function pressAndOpen(target, next, projectNumber) {
  if (view !== 'board') return;
  target.classList.add('is-pressed');
  window.setTimeout(() => {
    target.classList.remove('is-pressed');
    if (view !== 'board') return;
    if (next === 'project') {
      detail.dataset.project = projectNumber;
      pageIndex = 0;
      renderPage();
    }
    clearHover();
    setView(next);
  }, 90);
}

document.querySelector('#enter-board').addEventListener('click', enterBoard);
window.addEventListener('wheel', event => {
  if (window.imageViewer.isOpen) { event.preventDefault(); return; }
  if (view === 'contact') { event.preventDefault(); return; }
  if (view === 'qa') {
    event.preventDefault();
    const paper = document.querySelector('#qa-paper');
    const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaMode === 2 ? event.deltaY * paper.clientHeight : event.deltaY;
    paper.scrollTop += delta;
    return;
  }
  if (window.popoutStage.isOpen) return;
  if (view === 'project') {
    if (mobileProjectLayout()) return;
    event.preventDefault();
    if (performance.now() - lastNavigation >= 400 && Math.abs(event.deltaY) > 8) {
      turnPage(event.deltaY > 0 ? 1 : -1);
      lastNavigation = performance.now();
    }
    return;
  }
  if (performance.now() - lastNavigation < 400) return;
  if (view === 'intro' && event.deltaY > 8) {
    event.preventDefault();
    enterBoard();
  } else if (view !== 'intro' && event.deltaY < -8) {
    event.preventDefault();
    setView('intro');
  }
}, { passive: false });
window.addEventListener('touchstart', event => { touchStartY = event.touches[0]?.clientY ?? null; }, { passive: true });
window.addEventListener('touchend', event => {
  if (view === 'contact') { touchStartY = null; return; }
  if (view === 'qa') { touchStartY = null; return; }
  if (window.popoutStage.isOpen) { touchStartY = null; return; }
  const endY = event.changedTouches[0]?.clientY;
  if (view === 'project' && touchStartY != null && endY != null) {
    if (mobileProjectLayout()) { touchStartY = null; return; }
    if (Math.abs(touchStartY - endY) > 35) turnPage(touchStartY > endY ? 1 : -1);
    touchStartY = null;
    return;
  }
  if (view === 'intro' && touchStartY != null && endY != null && touchStartY - endY > 35) enterBoard();
  else if (view !== 'intro' && touchStartY != null && endY != null && endY - touchStartY > 35) setView('intro');
  touchStartY = null;
}, { passive: true });
window.addEventListener('keydown', event => {
  if (window.imageViewer.isOpen) return;
  if (window.popoutStage.isOpen) {
    if (event.key === 'Escape') { event.preventDefault(); window.popoutStage.close(); return; }
    if (['ArrowDown', 'PageDown', 'ArrowUp', 'PageUp'].includes(event.key)) {
      event.preventDefault(); turnPage(['ArrowDown', 'PageDown'].includes(event.key) ? 1 : -1); return;
    }
    return;
  }
  if (view === 'project' && ['ArrowDown', 'PageDown', 'ArrowUp', 'PageUp'].includes(event.key)) {
    event.preventDefault();
    turnPage(['ArrowDown', 'PageDown'].includes(event.key) ? 1 : -1);
    return;
  }
  if (view === 'intro' && ['ArrowDown', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); enterBoard(); }
  if (event.key === 'Escape' && ['resume', 'project', 'qa', 'contact'].includes(view)) setView('board');
  if (view !== 'intro' && ['ArrowUp', 'PageUp', 'Home'].includes(event.key)) { event.preventDefault(); setView('intro'); }
});

// 透明底素材的按钮盒子比图案大：按图片 alpha 判定鼠标，避免空白处误触。
const hitCanvases = new WeakMap();
function hitsVisibleArt(target, event) {
  if (!event || (event.type === 'click' && event.detail === 0)) return true;
  const bounds = getComputedStyle(target);
  const bottom = parseFloat(bounds.getPropertyValue('--hit-bottom'));
  if (Number.isFinite(bottom)) {
    // 项目卡片有视觉旋转，但可点击矩形始终使用画板上的未旋转坐标。
    const isProject = target.classList.contains('project');
    const parentRect = isProject ? target.offsetParent.getBoundingClientRect() : null;
    const rect = isProject
      ? { left: parentRect.left + target.offsetLeft, top: parentRect.top + target.offsetTop,
          width: target.offsetWidth, height: target.offsetHeight }
      : target.getBoundingClientRect();
    const left = parseFloat(bounds.getPropertyValue('--hit-left')) || 0;
    const top = parseFloat(bounds.getPropertyValue('--hit-top')) || 0;
    const right = parseFloat(bounds.getPropertyValue('--hit-right')) || 100;
    const x = (event.clientX - rect.left) / rect.width * 100;
    const y = (event.clientY - rect.top) / rect.height * 100;
    const scale = isProject ? parseFloat(bounds.getPropertyValue('--hit-scale')) || 1 : 1;
    const xInset = (right - left) * (1 - scale) / 2;
    const yInset = (bottom - top) * (1 - scale) / 2;
    if (x < left + xInset || x > right - xInset || y < top + yInset || y > bottom - yInset) return false;
  }
  if (event.pointerType === 'touch' || event.sourceCapabilities?.firesTouchEvents) return true;
  return [...target.querySelectorAll('img.art')].some(img => {
    if (!img.complete || !img.naturalWidth) return true;
    let canvas = hitCanvases.get(img);
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = Math.min(img.naturalWidth, 320);
      canvas.height = Math.max(1, Math.round(canvas.width * img.naturalHeight / img.naturalWidth));
      canvas.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, canvas.width, canvas.height);
      hitCanvases.set(img, canvas);
    }
    const rect = img.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return false;
    try {
      const px = Math.max(0, Math.min(canvas.width - 1, Math.floor(x * canvas.width)));
      const py = Math.max(0, Math.min(canvas.height - 1, Math.floor(y * canvas.height)));
      return canvas.getContext('2d').getImageData(px, py, 1, 1).data[3] > 24;
    } catch { return true; }
  });
}
function bindArtHit(target, type, projectNumber) {
  target.addEventListener('pointerenter', event => { if (hitsVisibleArt(target, event)) hoverTarget(type, target); });
  target.addEventListener('pointermove', event => {
    if (hitsVisibleArt(target, event)) { if (hovered !== target) hoverTarget(type, target); }
    else if (hovered === target) clearHover();
  });
  target.addEventListener('pointerleave', () => { if (hovered === target) clearHover(); });
  target.addEventListener('focus', () => hoverTarget(type, target));
  target.addEventListener('blur', () => { if (hovered === target) clearHover(); });
  target.addEventListener('click', event => { if (hitsVisibleArt(target, event)) pressAndOpen(target, type === 'about' ? 'resume' : 'project', projectNumber); });
}
bindArtHit(about, 'about');
projects.forEach(project => {
  bindArtHit(project, 'project', project.dataset.project);
});
function updateNav() {
  const active = view === 'project' ? `project-${detail.dataset.project}` : view === 'resume' ? 'resume' : 'home';
  const nav = document.querySelector('#site-nav');
  const image = nav.querySelector('img');
  if (image.naturalWidth && image.naturalHeight) {
    // 热区按原图像素定位，自动计入 object-fit: contain 的上下留白。
    // 调图时只需校准 Home 中心 1290、行距 177、圆点 x=795。
    const width = Math.min(image.clientWidth, image.clientHeight * image.naturalWidth / image.naturalHeight);
    const height = width * image.naturalHeight / image.naturalWidth;
    const offsetX = (image.clientWidth - width) / 2;
    const offsetY = (image.clientHeight - height) / 2;
    const rowHeight = height * 177 / 3544;
    nav.querySelectorAll('.nav-row').forEach((row, index) => {
      const centerY = offsetY + height * (1290 + index * 177) / 3544;
      row.style.left = `${offsetX + width * .17}px`;
      row.style.width = `${width * .80}px`;
      row.style.top = `${centerY - rowHeight / 2}px`;
      row.style.height = `${rowHeight}px`;
    });
    nav.style.setProperty('--dot-x', `${offsetX + width * 795 / 2709}px`);
    nav.style.setProperty('--home-y', `${offsetY + height * 1290 / 3544}px`);
    nav.style.setProperty('--home-ring-size', `${width * 78 / 2709}px`);
  }
  nav.dataset.active = active;
  nav.querySelectorAll('.nav-row').forEach(row => {
    if (row.dataset.nav === active) row.setAttribute('aria-current', 'page');
    else row.removeAttribute('aria-current');
  });
  const activeRow = nav.querySelector(`.nav-row[data-nav="${active}"]`);
  if (activeRow) nav.style.setProperty('--active-y', `${activeRow.offsetTop + activeRow.offsetHeight / 2}px`);
}
document.querySelectorAll('.nav-row[data-nav]').forEach(row => row.addEventListener('click', () => {
  const target = row.dataset.nav;
  if (target === 'home') { setView('board'); return; }
  if (target === 'resume') { setView('resume'); return; }
  detail.dataset.project = target.split('-')[1];
  pageIndex = 0;
  renderPage();
  setView('project');
}));
const navInfoButtons = [...document.querySelectorAll('[data-nav-info]')];
navInfoButtons.forEach(button => button.addEventListener('click', async event => {
  event.stopPropagation();
  if (view !== 'board') await setView('board');
  if (button.dataset.navInfo === 'hobbies') window.openKeychainGroup('beads');
  if (button.dataset.navInfo === 'contact') contactTrigger.click();
  if (button.dataset.navInfo === 'about') document.querySelector('#qa-trigger').click();
}));
updateNav();
window.addEventListener('resize', updateNav);
document.querySelector('#site-nav img').addEventListener('load', updateNav);

// Keep every image slot in the DOM. When an asset is added later, it replaces its placeholder automatically.
document.querySelectorAll('img.art').forEach(img => {
  const label = document.createElement('span');
  label.className = 'image-placeholder';
  label.textContent = img.dataset.placeholder || '';
  label.setAttribute('aria-hidden', 'true');
  img.insertAdjacentElement('afterend', label);
  function positionLabel() {
    label.style.left = `${img.offsetLeft}px`;
    label.style.top = `${img.offsetTop}px`;
    label.style.width = `${img.offsetWidth}px`;
    label.style.height = `${img.offsetHeight}px`;
    label.style.transform = getComputedStyle(img).transform;
  }
  function syncImage() {
    const missing = img.complete && img.naturalWidth === 0;
    img.classList.toggle('asset-missing', missing);
    img.style.visibility = missing ? 'hidden' : '';
    label.hidden = !missing || !label.textContent;
    positionLabel();
  }
  img.addEventListener('load', syncImage);
  img.addEventListener('error', syncImage);
  if (img === arrow) img.addEventListener('load', () => {
    positionArrow();
    if (hovered) arrow.classList.remove('is-loading-label');
  });
  window.addEventListener('resize', positionLabel);
  window.addEventListener('image-layout', positionLabel);
  new ResizeObserver(positionLabel).observe(img);
  syncImage();
});
