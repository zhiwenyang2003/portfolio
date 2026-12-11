// 大荔刺绣：所有可调参数集中在这里。图片按原始比例完整显示，不裁边、不拉伸。
// 正常翻页顺序只在这里维护。更换图片时修改 src；调整顺序时移动整条记录。
const DALI_PAGE_ORDER = Object.freeze(Array.from({ length: 19 }, (_, index) => ({
  id: `dali-page-${index + 1}`,
  src: `assets/images/dali-embroidery/fullscreen/${index + 1}.webp?v=20261205-new-gallery`,
  pageLabel: `第 ${index + 1} 张`,
})));
const DALI_MOTION_TO_PAGE = Object.freeze([1, 2, 4, 5, 7, 8, 9, 10, 12, 14, 16, 17, 19]);
const DALI_SHOWCASE = Object.freeze({
  images: [
    // size 是相对视口宽度；depth 控制轻微的鼠标视差。
    { id: 'dali-1',  size: .25, depth: .72, ratio: 1500 / 1650 },
    { id: 'dali-2',  size: .23, depth: 1.18, ratio: 1500 / 1650 },
    { id: 'dali-3',  size: .31, depth: .88, ratio: 2250 / 750 },
    { id: 'dali-4',  size: .28, depth: .72, ratio: 1512 / 972 },
    { id: 'dali-5',  size: .34, depth: 1.08, ratio: 2076 / 750 },
    { id: 'dali-6',  size: .29, depth: .82, ratio: 1500 / 750 },
    { id: 'dali-7',  size: .36, depth: 1.32, ratio: 2250 / 750 },
    { id: 'dali-8',  size: .23, depth: 1.25, ratio: 1500 / 1650 },
    { id: 'dali-9',  size: .28, depth: .76, ratio: 1512 / 972 },
    { id: 'dali-10', size: .24, depth: 1.12, ratio: 1500 / 1650 },
    { id: 'dali-11', size: .28, depth: .70, ratio: 2250 / 750 },
    { id: 'dali-12', size: .27, depth: 1.35, ratio: 1512 / 972 },
    { id: 'dali-13', size: .29, depth: .95, ratio: 1500 / 750 },
  ],
  imageScale: .8,       // 所有图片统一等比缩放；1 为上一版大小
  // 与 images 一一对应。x 相对视口宽，y 相对视口高；y > 1 表示下一个画面。
  // 独立坐标刻意错开顶线、底线与中心线；只需改这里即可手动微调每张图。
  positions: [
    { attachRightOf: 4, y: .52 }, // 1：画布左边缘直接接在 4 号图右边缘
    { x: .11, y: 1.20 }, // 2
    { x: .68, y: .30 }, // 3
    { x: .10, y: .71 }, // 4
    { x: .65, y: .78 }, // 5
    { x: .39, y: 1.30 }, // 6
    { x: .03, y: .19 }, // 7
    { x: .77, y: 1.12 }, // 8
    { x: .03, y: 1.90 }, // 9：按标注移到左下
    { x: .36, y: 1.60 }, // 10
    { x: .41, y: .04 }, // 11
    { x: .62, y: 1.62 }, // 12
    { x: .72, y: 1.92 }, // 13：完整落在右侧标注区域内
  ],
  // 手机竖屏单独错落排布。仅改位置，不改变上面的图片大小与原有循环逻辑。
  mobilePortraitPositions: [
    [.02, .03], [.51, .15], [.035, .28], [.50, .40],
    [.01, .53], [.52, .66], [.04, .79], [.505, .91],
    [.015, 1.04], [.515, 1.16], [.03, 1.29], [.50, 1.41],
    [.005, 1.54],
  ],
  tileWidth: 1.03,      // 水平循环周期略大于视口，左右不显示同图的副本
  tileHeight: 2.45,     // 垂直循环周期；调整位置时须给最后一张保留间距
  maxImageHeight: .48,   // 单图最大高度 = 视口高度 × 此值
  edgeMargin: 12,        // 只约束左右边缘；图片可从上下边缘自然经过
  wheelSensitivity: .72,
  dragSensitivity: 1,
  inertiaDecayMs: 115,  // 越大，松手后滑行越久
  followMs: 58,          // 越小，起步越跟手
  pointerFollowMs: 90,
  pointerRange: 12,      // 保留微弱视差，同时确保相邻图片不会相交
  maxVelocity: 72,       // 单帧速度上限，避免滚轮突跳
});

function mountDaliEmbroideryShowcase(host) {
  const cfg = DALI_SHOWCASE;
  const root = document.createElement('section');
  root.className = 'dali-showcase';
  root.setAttribute('aria-label', '大荔刺绣交互展示');
  root.innerHTML = `
    <div class="dali-motion-field" aria-hidden="true"></div>
    <div class="dali-fixed-title">
      <p class="dali-kicker">DALi EMBROIDERY<span class="dali-kicker-suffix"> · BOOK DESIGN</span></p>
      <h2>锦绣大荔</h2>
    </div>`;
  host.append(root);

  const field = root.querySelector('.dali-motion-field');
  const abort = new AbortController();
  const signal = abort.signal;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileLayout = () => matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse)').matches;
  const mobilePortrait = () => matchMedia('(max-width: 700px) and (orientation: portrait)').matches && !document.body.classList.contains('mobile-virtual-landscape');
  const items = [];
  let pressedArtwork = null, pressX = 0, pressY = 0, moved = false;
  // 3×3 个相同单元围住视口；相机偏移按单元宽高取模后重复，无边界死角。
  for (let ty = -1; ty <= 1; ty++) for (let tx = -1; tx <= 1; tx++) {
    cfg.images.forEach((asset, index) => {
      const image = document.createElement('img');
      image.className = 'dali-artwork';
      image.src = `assets/images/dali-embroidery/${index + 1}.webp`;
      image.alt = '';
      image.draggable = false;
      image.decoding = 'async';
      image.loading = tx === 0 && ty === 0 ? 'eager' : 'lazy';
      image.style.zIndex = String(1 + index % 3);
      field.append(image);
      items.push({ image, asset, index, tx, ty, width: 0, height: 0 });
    });
  }

  const state = {
    targetX: 0, targetY: 0, x: 0, y: 0, vx: 0, vy: 0,
    pointerX: 0, pointerY: 0, smoothX: 0, smoothY: 0,
    dragging: false, lastX: 0, lastY: 0, lastTime: 0, frame: 0, previous: 0,
    width: 0, height: 0, tileW: 0, tileH: 0,
  };
  const wrap = (value, period) => ((value % period) + period) % period;
  const clamp = (n, limit) => Math.max(-limit, Math.min(limit, n));
  const damp = (dt, ms) => reducedMotion ? 1 : 1 - Math.exp(-dt / ms);

  function measure() {
    state.width = root.clientWidth;
    state.height = root.clientHeight;
    state.tileW = state.width * (mobilePortrait() ? 1 : mobileLayout() ? 1.25 : cfg.tileWidth);
    state.tileH = state.height * (mobilePortrait() ? 1.78 : mobileLayout() ? 2.8 : cfg.tileHeight);
    const sizes = cfg.images.map(asset => {
      const scaled = Math.min(state.width * asset.size, state.height * cfg.maxImageHeight * asset.ratio) * cfg.imageScale * (mobilePortrait() ? 3 : mobileLayout() ? 1.1 : 1);
      const width = mobilePortrait() ? Math.min(scaled, state.width * .48, state.height * .21 * asset.ratio) : scaled;
      return { width, height: width / asset.ratio };
    });
    items.forEach(item => {
      const { image, index } = item;
      item.width = sizes[index].width;
      item.height = sizes[index].height;
      const position = cfg.positions[index];
      const attached = position.attachRightOf;
      item.slot = {
        x: mobilePortrait() ? cfg.mobilePortraitPositions[index][0] * state.width : attached
          ? cfg.positions[attached - 1].x * state.width + sizes[attached - 1].width
          : position.x * state.width,
        y: mobilePortrait() ? cfg.mobilePortraitPositions[index][1] * state.height : position.y * state.height,
      };
      image.style.width = `${item.width}px`;
    });
    wake();
  }

  function paint(now) {
    state.frame = 0;
    const dt = Math.min(40, Math.max(1, now - (state.previous || now - 16)));
    state.previous = now;
    const step = dt / 16.667;
    state.targetX += state.vx * step;
    state.targetY += state.vy * step;
    const decay = Math.exp(-dt / cfg.inertiaDecayMs);
    state.vx *= decay;
    state.vy *= decay;
    const follow = damp(dt, cfg.followMs);
    const pointerFollow = damp(dt, cfg.pointerFollowMs);
    state.x += (state.targetX - state.x) * follow;
    state.y += (state.targetY - state.y) * follow;
    state.smoothX += (state.pointerX - state.smoothX) * pointerFollow;
    state.smoothY += (state.pointerY - state.smoothY) * pointerFollow;
    if (mobilePortrait()) { state.targetX = state.x = state.vx = 0; state.smoothX = 0; }

    const offsetX = wrap(state.x, state.tileW);
    const offsetY = wrap(state.y, state.tileH);
    for (const item of items) {
      const { image, asset, slot, tx, ty, width, height } = item;
      const px = tx * state.tileW + slot.x - offsetX
        + (mobilePortrait() ? 0 : state.smoothX * cfg.pointerRange * asset.depth);
      const py = ty * state.tileH + slot.y - offsetY
        + state.smoothY * cfg.pointerRange * asset.depth * .7;
      image.style.transform = `translate3d(${px}px,${py}px,0)`;
      // 左右图片必须完整入屏；上下由容器自然裁切，不做透明度过渡。
      const margin = mobilePortrait() ? 0 : cfg.edgeMargin;
      const insideHorizontally = px >= margin
        && px + width <= state.width - margin;
      const touchesViewportVertically = py < state.height && py + height > 0;
      image.style.visibility = insideHorizontally && touchesViewportVertically
        ? 'visible' : 'hidden';
    }
    const moving = Math.abs(state.vx) + Math.abs(state.vy)
      + Math.abs(state.targetX - state.x) + Math.abs(state.targetY - state.y)
      + Math.abs(state.pointerX - state.smoothX) + Math.abs(state.pointerY - state.smoothY) > .05;
    if (moving) wake();
  }
  function wake() { if (!state.frame && state.tileW) state.frame = requestAnimationFrame(paint); }

  root.addEventListener('wheel', event => {
    event.preventDefault();
    event.stopPropagation();
    const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? state.height : 1;
    state.vx = clamp(state.vx + event.deltaX * multiplier * cfg.wheelSensitivity * .18, cfg.maxVelocity);
    state.vy = clamp(state.vy + event.deltaY * multiplier * cfg.wheelSensitivity * .18, cfg.maxVelocity);
    wake();
  }, { passive: false, signal });

  root.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button')) return;
    pressedArtwork = event.target.closest('.dali-artwork');
    pressX = event.clientX; pressY = event.clientY; moved = false;
    state.dragging = true;
    state.vx = state.vy = 0;
    state.lastX = event.clientX;
    state.lastY = event.clientY;
    state.lastTime = performance.now();
    root.setPointerCapture(event.pointerId);
    root.classList.add('is-dragging');
  }, { signal });
  root.addEventListener('pointermove', event => {
    if (state.dragging && Math.hypot(event.clientX-pressX,event.clientY-pressY)>7) moved=true;
    const bounds = root.getBoundingClientRect();
    state.pointerX = clamp((event.clientX - bounds.left) / bounds.width * 2 - 1, 1);
    state.pointerY = clamp((event.clientY - bounds.top) / bounds.height * 2 - 1, 1);
    if (state.dragging) {
      const dx = event.clientX - state.lastX;
      const dy = event.clientY - state.lastY;
      state.targetX -= dx * cfg.dragSensitivity;
      state.targetY -= dy * cfg.dragSensitivity;
      const elapsed = Math.max(8, performance.now() - state.lastTime);
      state.vx = clamp(-dx * cfg.dragSensitivity * 16.667 / elapsed * .35, cfg.maxVelocity);
      state.vy = clamp(-dy * cfg.dragSensitivity * 16.667 / elapsed * .35, cfg.maxVelocity);
      state.lastX = event.clientX;
      state.lastY = event.clientY;
      state.lastTime = performance.now();
    }
    wake();
  }, { signal });
  const endDrag = () => {
    state.dragging = false;
    root.classList.remove('is-dragging');
    wake();
  };
  root.addEventListener('pointerup', event => {
    const selected = pressedArtwork;
    const dragged = moved || Math.hypot(event.clientX-pressX,event.clientY-pressY)>7;
    endDrag(); pressedArtwork = null;
    if (selected && !dragged) {
      const id = items.find(item => item.image === selected)?.asset.id;
      const motionIndex = cfg.images.findIndex(asset => asset.id === id);
      const pageIndex = DALI_MOTION_TO_PAGE[motionIndex] - 1;
      if (pageIndex >= 0) window.imageViewer.open(DALI_PAGE_ORDER, pageIndex, 'dali');
    }
  }, { signal });
  root.addEventListener('pointercancel', endDrag, { signal });
  window.addEventListener('resize', measure, { signal });
  measure();

  return () => {
    abort.abort();
    cancelAnimationFrame(state.frame);
    root.remove();
  };
}

window.mountDaliEmbroideryShowcase = mountDaliEmbroideryShowcase;
