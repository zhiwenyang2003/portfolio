window.mountBencaoWindSway = host => {
  const atlas=()=>{
    // Coordinates on the background's 2048 x 864 display plane.
    // Each plant: fixed photo anchor, final motif centre/diameter, small elements.
    const groups=[
      ['honeysuckle','金银花','#ee9768',[
        [65,350,105,127,76,[[111,222,30]]],
        [216,350,250,97,94,[[255,185,30],[252,263,30]]],
        [374,350,418,169,88,[[424,246,30]]],
        [522,350,569,82,96,[[578,199,45]]]]],
      ['forsythia','连翘','#e6af28',[
        [819,350,866,198,78,[[868,269,30]]],
        [968,350,1009,91,98,[[1009,180,28],[1008,258,35]]],
        [1128,350,1157,135,90,[[1178,225,35],[1161,292,24]]],
        [1276,350,1320,85,98,[[1330,203,31]]]]],
      ['angelica','当归','#7098e0',[
        [1554,350,1579,195,87,[[1596,265,30]]],
        [1702,350,1743,93,99,[[1734,215,29]]],
        [1863,350,1925,150,104,[[1940,229,33]]],
        [2011,350,2035,74,88,[[2028,168,32]]]]],
      ['codonopsis','党参','#8fb440',[
        [65,795,112,636,83,[[115,701,29]]],
        [216,795,285,592,104,[[256,679,30]]],
        [374,795,424,546,103,[[425,641,37]]],
        [522,795,585,543,98,[[574,664,30]]]]],
      ['lily','百合','#e58abc',[
        [819,795,866,595,94,[[865,683,35]]],
        [968,795,1007,535,108,[[1006,623,40],[1000,705,30]]],
        [1128,795,1160,532,99,[[1178,651,39]]],
        [1276,795,1303,583,94,[[1320,671,39],[1306,733,29]]]]],
      ['motherwort','益母草','#b38bdb',[
        [1554,795,1598,590,94,[[1597,719,32]]],
        [1702,795,1728,534,106,[[1750,645,32]]],
        [1863,795,1925,524,121,[[1940,640,43]]],
        [2011,795,2035,615,92,[[2028,699,31]]]]]
    ];
    // Smooth reference arcs; endpoints follow the PNG alpha silhouette.
    // Regenerate with node portfolio-site/build-herbal-stems.cjs.
    const stemGeometry={
      "honeysuckle-01": [
        "M 65 350 L 65 257 Q 65 192.36 82.122 156.656",
        "M 65 291 Q 65 241.313 106.297 223.838"
      ],
      "honeysuckle-02": [
        "M 216 350 L 216 226 Q 216 164.7 229.292 129.625",
        "M 216 284 Q 216 217.375 246.58 191.116",
        "M 216 329 Q 216 286.778 241.508 268.873"
      ],
      "honeysuckle-03": [
        "M 374 350 L 374 279 Q 374 207.689 406.015 177.998",
        "M 374 319 Q 374 270.621 412.019 251.107"
      ],
      "honeysuckle-04": [
        "M 522 350 L 522 230 Q 522 155.032 542.878 114.252",
        "M 522 282 Q 522 224.991 567.739 203.234"
      ],
      "forsythia-01": [
        "M 819 350 L 819 289 Q 819 243.354 839.473 218.321",
        "M 819 327 Q 819 287.108 859.132 271.917"
      ],
      "forsythia-02": [
        "M 968 350 L 968 215 Q 968 155.487 984.35 121.689",
        "M 968 284 Q 968 210.967 1003.005 184.106",
        "M 968 330 Q 968 283.16 997.309 263.753"
      ],
      "forsythia-03": [
        "M 1128 350 L 1128 252 Q 1128 189.2 1142.465 156.747",
        "M 1128 308 Q 1128 254.272 1164.274 231.855",
        "M 1128 340 Q 1128 306.502 1155.825 294.05"
      ],
      "forsythia-04": [
        "M 1276 350 L 1276 224 Q 1276 156.998 1293.7 119.072",
        "M 1276 284 Q 1276 226.287 1323.461 205.595"
      ],
      "angelica-01": [
        "M 1554 350 L 1554 283 Q 1554 247.353 1561.102 224.706",
        "M 1554 326 Q 1554 287.475 1583.004 270.854"
      ],
      "angelica-02": [
        "M 1702 350 L 1702 230 Q 1702 162.218 1719.376 124.627",
        "M 1702 300 Q 1702 246.124 1724.258 222.991"
      ],
      "angelica-03": [
        "M 1863 350 L 1863 255 Q 1863 209.295 1883.339 181.5",
        "M 1863 312 Q 1863 254.25 1927.537 232.675"
      ],
      "angelica-04": [
        "M 2011 350 L 2011 224 Q 2011 138.87 2024.383 97.237",
        "M 2011 286 Q 2011 206.902 2024.225 175.538"
      ],
      "codonopsis-01": [
        "M 65 795 L 65 733 Q 65 688.234 82.331 662.067",
        "M 65 773 Q 65 724.532 104.228 705.437"
      ],
      "codonopsis-02": [
        "M 216 795 L 216 708 Q 216 649.352 246.536 617.398",
        "M 216 768 Q 216 709.458 245.964 685.583"
      ],
      "codonopsis-03": [
        "M 374 795 L 374 677 Q 374 618.235 391.42 583.202",
        "M 374 742 Q 374 674.183 413.809 647.361"
      ],
      "codonopsis-04": [
        "M 522 795 L 522 674 Q 522 601.271 555.619 564.894",
        "M 522 749 Q 522 689.293 566.42 667.344"
      ],
      "lily-01": [
        "M 819 795 L 819 712 Q 819 640.753 849.174 608.565",
        "M 819 769 Q 819 710.552 855.785 687.865"
      ],
      "lily-02": [
        "M 968 795 L 968 667 Q 968 598.682 986.087 562.197",
        "M 968 731 Q 968 667.552 990.706 637.662",
        "M 968 779 Q 968 729.72 992.57 709.985"
      ],
      "lily-03": [
        "M 1128 795 L 1128 672 Q 1128 599.382 1142.906 560.675",
        "M 1128 747 Q 1128 685.13 1163.955 659.158"
      ],
      "lily-04": [
        "M 1276 795 L 1276 708 Q 1276 640.122 1289.784 605.428",
        "M 1276 765 Q 1276 703.99 1308.09 678.629",
        "M 1276 789 Q 1276 751.302 1299.537 736.451"
      ],
      "motherwort-01": [
        "M 1554 795 L 1554 713 Q 1554 656.748 1569.933 623.657",
        "M 1554 781 Q 1554 740.135 1586.341 723.519"
      ],
      "motherwort-02": [
        "M 1702 795 L 1702 674 Q 1702 610.346 1711.305 572.748",
        "M 1702 748 Q 1702 675.689 1742.959 649.081"
      ],
      "motherwort-03": [
        "M 1863 795 L 1863 672 Q 1863 607.155 1883.606 567.888",
        "M 1863 746 Q 1863 675.087 1922.663 646.883"
      ],
      "motherwort-04": [
        "M 2011 795 L 2011 730 Q 2011 674.064 2020.83 642.622",
        "M 2011 783 Q 2011 729.582 2022.903 706.746"
      ]
    };
    const rings=(x,y,size,isDetail)=>{
      const radii=isDetail?[.39,.57,.76]:[.34,.45,.56,.67,.78];
      const widths=isDetail?[2.2,1.5,.9]:[3.1,2.6,2.1,1.6,1.15];
      const fades=isDetail?[.66,.40,.19]:[.9,.74,.57,.4,.24];
      return radii.map((radius,i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(size*radius)+'" fill="none" stroke="currentColor" stroke-width="'+widths[i]+'" opacity="'+fades[i]+'"/>').join('');
    };
    const parts=groups.flatMap(([key,name,color,plants])=>plants.map(([bx,by,fx,fy,size,small],i)=>{
      const number=String(i+1).padStart(2,'0'),base='assets/interactives/bencao/'+key+'-'+number;
      const files=key==='lily'&&i===3?['detail-0','detail-2']:small.map((_,j)=>'detail-'+String(j+1).padStart(2,'0'));
      const plantKey=key+'-'+number;
      const stems=stemGeometry[plantKey].map(d=>'<path d="'+d+'"/>').join('');
      const motif=(x,y,s,file,isDetail)=>'<g class="atlas-motif"><g class="atlas-ring-set">'+rings(x,y,s,isDetail)+'</g><image href="'+file+'" x="'+(x-s/2)+'" y="'+(y-s/2)+'" width="'+s+'" height="'+s+'" preserveAspectRatio="xMidYMid meet"/></g>';
      return '<g data-atlas-plant data-anchor-x="'+bx+'" data-anchor-y="'+by+'" data-crown-x="'+fx+'" data-crown-y="'+fy+'" style="color:'+color+'"><title>'+name+'第'+(i+1)+'株</title><g class="atlas-stems">'+stems+'</g>'+motif(fx,fy,size,base+'-final.webp',false)+small.map(([x,y,s],j)=>motif(x,y,s,base+'-'+files[j]+'.webp',true)).join('')+'</g>';
    })).join('');
    return '<div class="herbal-atlas" data-herbal-atlas role="img" aria-label="六种草药的交互生长图鉴，移动鼠标使植物随风摆动"><svg class="atlas-artwork" viewBox="0 0 2112 864" aria-hidden="true"><g transform="scale(.99158653846 1)">'+parts+'</g></svg><img class="herbal-atlas-background" src="assets/interactives/bencao/atlas-background.webp" alt="" loading="lazy" decoding="async"></div>';
  };

  host.innerHTML = '<div class="bencao-stage"><div class="bencao-content"><h2 class="bencao-heading">草药生长图鉴</h2>' + atlas() + '</div></div>';
  const herbalAtlas = host.querySelector('[data-herbal-atlas]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const swayMultiplier = 1.2; // 植物晃动幅度：比旧版增加 20%。
  const maxSway = 13.2; // 旧版最大 11°，同步增加 20%。
  const plants = [...herbalAtlas.querySelectorAll('[data-atlas-plant]')].map(el => ({
    el, bx: +el.dataset.anchorX, by: +el.dataset.anchorY,
    x: +el.dataset.crownX, y: +el.dataset.crownY,
    angle: 0, velocity: 0, target: 0
  }));
  // 竖屏按“植物种类”分为六个完整视图；直接移动原 SVG 节点，圆圈与枝干仍由同一株联动。
  const originalArt = herbalAtlas.querySelector('.atlas-artwork');
  const originalGroup = originalArt.querySelector('g');
  const mobileList = document.createElement('div');
  mobileList.className = 'bencao-mobile-list';
  herbalAtlas.append(mobileList);
  const mobilePortrait = () => matchMedia('(max-width: 700px) and (orientation: portrait)').matches && !document.body.classList.contains('mobile-virtual-landscape');
  // 三列原图的首株根部不在同一相对 x；移动端裁切时分别平移视窗，让六组首株左对齐。
  const mobileColumnOffset = [0, 50, 81];
  let reflowed = false;
  function layoutPlants() {
    if (mobilePortrait() === reflowed) return;
    reflowed = mobilePortrait();
    if (reflowed) {
      for (let groupIndex = 0; groupIndex < 6; groupIndex++) {
        const column = groupIndex % 3, row = Math.floor(groupIndex / 3);
        const block = document.createElement('div');
        block.className = 'bencao-mobile-group';
        block.dataset.group = String(groupIndex);
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        const viewX = column * 704 + mobileColumnOffset[column];
        block.dataset.viewX = String(viewX);
        svg.setAttribute('viewBox', `${viewX} ${row * 432} 704 432`);
        const background = document.createElementNS('http://www.w3.org/2000/svg', 'image');
        background.setAttribute('href', 'assets/interactives/bencao/atlas-background.webp');
        background.setAttribute('width', '2112'); background.setAttribute('height', '864');
        // 原底图比 SVG 画布略窄；从左侧对齐后，底部圆图中心与枝干终点重合。
        background.setAttribute('preserveAspectRatio', 'xMinYMid meet');
        const artwork = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        artwork.setAttribute('transform', 'scale(.99158653846 1)');
        plants.slice(groupIndex * 4, groupIndex * 4 + 4).forEach(plant => artwork.append(plant.el));
        // 圆图盖住枝干末端，与桌面端的前后层级一致。
        svg.append(artwork, background); block.append(svg); mobileList.append(block);
      }
    } else {
      plants.forEach(plant => originalGroup.append(plant.el));
      mobileList.replaceChildren();
    }
  }
  layoutPlants();
  window.addEventListener('resize', layoutPlants);
  const layoutObserver = new MutationObserver(layoutPlants);
  layoutObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  let frame = 0, last = 0, previousX = null;
  const animate = time => {
    const dt = Math.min((time - last) / 1000 || 1 / 60, 1 / 30); last = time;
    let moving = false;
    for (const p of plants) {
      p.velocity += (p.target - p.angle) * 85 * dt;
      p.velocity *= Math.exp(-6.5 * dt);
      p.angle += p.velocity * dt;
      p.el.setAttribute('transform', 'rotate(' + p.angle.toFixed(3) + ' ' + p.bx + ' ' + p.by + ')');
      if (Math.abs(p.velocity) > .02 || Math.abs(p.target - p.angle) > .01) moving = true;
    }
    frame = moving ? requestAnimationFrame(animate) : 0;
  };
  const start = () => { if (!frame) { last = 0; frame = requestAnimationFrame(animate); } };
  const move = event => {
    if (reduced.matches) return;
    const block = event.target.closest?.('.bencao-mobile-group');
    const r = (block || herbalAtlas).getBoundingClientRect();
    const groupIndex = block ? Number(block.dataset.group) : -1;
    const x = (event.clientX - r.left) / r.width * (block ? 704 : 2048) + (block ? Number(block.dataset.viewX) : 0);
    const y = (event.clientY - r.top) / r.height * (block ? 432 : 864) + (block ? Math.floor(groupIndex / 3) * 432 : 0);
    const speed = previousX === null ? 0 : Math.max(-35, Math.min(35, x - previousX));
    previousX = x;
    for (const p of plants) {
      const strength = Math.exp(-Math.pow((x - p.x) / 220, 2) - Math.pow((y - (p.y + p.by) / 2) / 250, 2));
      p.target = Math.max(-maxSway, Math.min(maxSway, ((x - p.x) / 14 + speed * .55) * strength * swayMultiplier));
    }
    start();
  };
  const release = () => { previousX = null; for (const p of plants) p.target = 0; start(); };
  const visibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(frame); frame = 0;
      for (const p of plants) { p.target = p.angle = p.velocity = 0; p.el.removeAttribute('transform'); }
    }
  };
  herbalAtlas.addEventListener('pointermove', move, { passive: true });
  // 触屏滑动时浏览器可能发出 pointercancel；touchmove 仍持续驱动整株晃动。
  const touchMove = event => {
    const touch = event.touches[0];
    if (touch) move({ clientX: touch.clientX, clientY: touch.clientY, target: event.target });
  };
  herbalAtlas.addEventListener('touchmove', touchMove, { passive: true });
  herbalAtlas.addEventListener('touchend', release, { passive: true });
  herbalAtlas.addEventListener('pointerleave', release);
  herbalAtlas.addEventListener('pointercancel', release);
  document.addEventListener('visibilitychange', visibility);
  return () => {
    window.removeEventListener('resize', layoutPlants);
    layoutObserver.disconnect();
    cancelAnimationFrame(frame);
    herbalAtlas.removeEventListener('pointermove', move);
    herbalAtlas.removeEventListener('touchmove', touchMove);
    herbalAtlas.removeEventListener('touchend', release);
    herbalAtlas.removeEventListener('pointerleave', release);
    herbalAtlas.removeEventListener('pointercancel', release);
    document.removeEventListener('visibilitychange', visibility);
  };
};
