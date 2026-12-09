/* 整组挪动只改 KEYCHAIN_CONFIG 的 right / bottom：挂链和三张弹出卡片共用同一容器。
   cardGap / cardBottom 仅调整卡片相对挂链的位置，不影响整组锚点。 */
const KEYCHAIN_CONFIG = {
  image: 'assets/images/shared/keychain.webp', // 原文件 assets/images/72 1.webp，1115 × 1635，透明背景
  right: '2%',
  bottom: '35%',
  width: 'min(10vw, 31vh)', // 只改这里可等比缩放挂链本体；三个 cardImage 的大小由 cardWidth 独立控制
  dimBrightness: 0.52,
  swingDegrees: 4,
  liftPixels: 5,
  racketScale: 1.08,
  cardGap: '14px',
  cardBottom: '19%',
  cardWidth: 'clamp(220px, 21vw, 340px)', // 三张弹出卡片共用此宽度，不跟随上方 width
  groups: {
    beads: {
      label: '左侧两个拼豆',
      cardImage: 'assets/images/keychain/card-beads.webp',
      // 请提供紧贴图案裁切的透明 PNG；left/top/width 用于与完整挂链图对齐。
      layers: [
        { image: 'assets/images/keychain/beads-upper.webp', left: '10%', top: '34%', width: '36%', origin: '85% 20%', hit: 'polygon(11% 33%, 44% 33%, 47% 48%, 35% 54%, 8% 51%)' },
        { image: 'assets/images/keychain/beads-lower.webp', left: '5%', top: '58%', width: '34%', origin: '85% 15%', hit: 'polygon(5% 57%, 34% 57%, 36% 69%, 32% 80%, 4% 76%)' }
      ]
    },
    reading: {
      label: '中间蓝白毛绒吊坠',
      cardImage: 'assets/images/keychain/card-reading.webp',
      layers: [
        { image: 'assets/images/keychain/reading-pendant.webp', left: '34%', top: '64%', width: '33%', origin: '50% 0%', hit: 'polygon(38% 63%, 63% 63%, 67% 73%, 64% 85%, 54% 89%, 33% 84%)' }
      ]
    },
    racket: {
      label: '右侧粉色羽毛球拍',
      cardImage: 'assets/images/keychain/card-racket.webp',
      layers: [
        { image: 'assets/images/keychain/badminton-racket.webp', left: '63%', top: '34%', width: '37%', origin: '35% 5%', hit: 'polygon(63% 34%, 88% 34%, 96% 48%, 100% 88%, 86% 91%, 78% 58%)' }
      ]
    }
  }
};

(() => {
  const mount = document.querySelector('#keychain-mount');
  if (!mount) return;
  const config = KEYCHAIN_CONFIG;
  const root = document.createElement('div');
  root.className = 'keychain';
  root.setAttribute('aria-label', '可交互挂链');
  Object.entries({
    '--keychain-right': config.right,
    '--keychain-bottom': config.bottom,
    '--keychain-width': config.width,
    '--keychain-dim': config.dimBrightness,
    '--keychain-swing': `${config.swingDegrees}deg`,
    '--keychain-lift': `${config.liftPixels}px`,
    '--keychain-racket-scale': config.racketScale,
    '--keychain-card-gap': config.cardGap,
    '--keychain-card-bottom': config.cardBottom,
    '--keychain-card-width': config.cardWidth
  }).forEach(([name, value]) => root.style.setProperty(name, value));

  const picture = document.createElement('div');
  picture.className = 'keychain-picture';
  const base = document.createElement('img');
  base.className = 'keychain-base';
  base.src = config.image;
  base.alt = '挂链：两枚拼豆、蓝白毛绒吊坠与粉色羽毛球拍';
  picture.append(base);

  for (const [group, data] of Object.entries(config.groups)) {
    data.layers.forEach((layer, index) => {
      const piece = document.createElement('span');
      piece.className = 'keychain-piece';
      piece.dataset.group = group;
      piece.style.clipPath = layer.hit;
      piece.setAttribute('aria-hidden', 'true');
      const image = document.createElement('img');
      image.src = config.image;
      image.alt = '';
      piece.append(image);
      picture.append(piece);

      const cutout = document.createElement('img');
      cutout.className = 'keychain-cutout';
      cutout.dataset.group = group;
      cutout.alt = '';
      cutout.setAttribute('aria-hidden', 'true');
      Object.assign(cutout.style, { left: layer.left, top: layer.top, width: layer.width, transformOrigin: layer.origin });
      cutout.addEventListener('load', () => { cutout.classList.add('is-loaded'); piece.hidden = true; });
      // Set useCutout: true after the matching transparent WebP has been supplied.
      if (layer.useCutout) cutout.src = layer.image;
      picture.append(cutout);

      const hit = document.createElement('button');
      hit.className = 'keychain-hit';
      hit.type = 'button';
      hit.dataset.group = group;
      hit.style.clipPath = layer.hit;
      hit.setAttribute('aria-label', `查看${data.label}`);
      hit.setAttribute('aria-expanded', 'false');
      if (index > 0) hit.tabIndex = -1;
      picture.append(hit);
    });
  }

  const card = document.createElement('aside');
  card.className = 'keychain-card';
  card.setAttribute('aria-hidden', 'true');
  const cardImage = document.createElement('img');
  cardImage.className = 'keychain-card-image';
  const cardPlaceholder = document.createElement('span');
  cardPlaceholder.className = 'keychain-card-placeholder';
  cardPlaceholder.hidden = true;
  const closeButton = document.createElement('button');
  closeButton.className = 'keychain-close';
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', '关闭挂链卡片');
  closeButton.textContent = '×';
  card.append(cardImage, cardPlaceholder, closeButton);
  cardImage.addEventListener('load', () => {
    card.classList.add('has-image');
    cardPlaceholder.hidden = true;
  });
  cardImage.addEventListener('error', () => {
    card.classList.remove('has-image');
    cardPlaceholder.hidden = false;
  });
  root.append(picture, card);
  mount.append(root);

  let openGroup = null;
  let hoveredGroup = null;
  let changeTimer;
  let pressTimer;
  const hits = [...picture.querySelectorAll('.keychain-hit')];
  const sync = () => {
    root.dataset.focus = hoveredGroup || openGroup || '';
    root.classList.toggle('is-focused', Boolean(hoveredGroup || openGroup));
    root.classList.toggle('is-open', Boolean(openGroup));
    card.setAttribute('aria-hidden', String(!openGroup));
    hits.forEach(hit => hit.setAttribute('aria-expanded', String(hit.dataset.group === openGroup)));
  };
  const close = () => {
    clearTimeout(changeTimer);
    openGroup = null;
    card.classList.remove('is-switching');
    sync();
  };
  const fillCard = group => {
    const data = config.groups[group];
    card.classList.remove('has-image');
    cardPlaceholder.hidden = true;
    cardPlaceholder.textContent = `${data.label} · 小卡片图片占位`;
    cardImage.alt = `${data.label}的小卡片`;
    cardImage.src = data.cardImage;
  };
  const toggle = group => {
    clearTimeout(changeTimer);
    if (openGroup === group) { close(); return; }
    if (openGroup) {
      card.classList.add('is-switching');
      changeTimer = setTimeout(() => {
        fillCard(group);
        openGroup = group;
        card.classList.remove('is-switching');
        sync();
      }, 90);
    } else {
      fillCard(group);
      openGroup = group;
      sync();
    }
  };
  // 侧边导航只增加一个入口，继续使用原挂链的卡片和开合逻辑。
  window.openKeychainGroup = group => {
    if (document.body.dataset.view === 'board' && config.groups[group]) toggle(group);
  };

  hits.forEach(hit => {
    hit.addEventListener('pointerenter', () => { hoveredGroup = hit.dataset.group; sync(); });
    hit.addEventListener('pointerleave', () => { hoveredGroup = null; sync(); });
    hit.addEventListener('focus', () => { hoveredGroup = hit.dataset.group; sync(); });
    hit.addEventListener('blur', () => { hoveredGroup = null; sync(); });
    hit.addEventListener('click', () => {
      root.dataset.pressed = hit.dataset.group;
      clearTimeout(pressTimer);
      pressTimer = setTimeout(() => { delete root.dataset.pressed; toggle(hit.dataset.group); }, 110);
    });
  });
  closeButton.addEventListener('click', close);
  document.addEventListener('pointerdown', event => {
    if (openGroup && !root.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && openGroup) { close(); event.stopPropagation(); }
  });
  new MutationObserver(() => { if (document.body.dataset.view !== 'board') close(); })
    .observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
})();
