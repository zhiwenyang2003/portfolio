window.mountKongkongBook3D = host => {
  const base = 'assets/interactives/kongkong/';
  const image = page => page === 0 ? `${base}cover.webp` : page === 29 ? `${base}back-cover.webp` : `${base}page-${String(page).padStart(2, '0')}.webp`;
  const pageName = page => page === 0 ? '封面' : page === 29 ? '封底' : `第 ${String(page).padStart(2, '0')} 页`;
  const sheetCount = 15;
  const step = 360 / sheetCount;
  const yawSensitivity = .27; // 鼠标水平移动约 90px 切换一组内页；数值越小翻得越缓。
  const pitchSensitivity = 48; // 鼠标上下移动时的俯仰幅度。
  host.innerHTML = `<div class="kongkong-stage" tabindex="0" aria-label="空空立体书。左右移动鼠标连续转动书本并翻页，上下移动调整俯仰；方向键或滚轮也可翻页。">
    <div class="kongkong-book" role="group" aria-label="空空 3D 书籍">
      <div class="kongkong-spine" aria-hidden="true"></div>
      ${Array.from({ length: sheetCount }, (_, index) => `<div class="kongkong-sheet" style="--sheet-angle:${-180 + index * step}deg" aria-hidden="true">
        <span class="kongkong-sheet-front"><img src="${image(index * 2)}" alt="" draggable="false"></span>
        <span class="kongkong-sheet-back"><img src="${image(index * 2 + 1)}" alt="" draggable="false"></span>
      </div>`).join('')}
      <button class="kongkong-hit kongkong-hit-left" type="button" aria-label="翻到上一组内页"></button>
      <button class="kongkong-hit kongkong-hit-right" type="button" aria-label="翻到下一组内页"></button>
    </div>
    <div class="kongkong-controls"><span class="kongkong-position" role="status" aria-live="polite"></span></div>
  </div>`;

  const stage = host.querySelector('.kongkong-stage');
  const book = host.querySelector('.kongkong-book');
  const sheets = [...host.querySelectorAll('.kongkong-sheet')];
  const status = host.querySelector('.kongkong-position');
  let pitch = -18, yaw = 0, targetPitch = -18, targetYaw = 0;
  let lastPointerX = null, frame = 0, visibleSpread = -1;
  const sheetAngles = Array(sheetCount).fill(null);

  function wrap(value, length) { return ((value % length) + length) % length; }

  function arrangePages() {
    // 相同的 top、height 和左侧旋转原点构成一条共同竖直书脊；没有逐页位移。
    // 正面开口始终保持 100°；翻页只改变纸页朝向，不再先收拢相邻页间距。
    const phase = (90 - yaw) / step;
    const turnIndex = Math.floor(phase);
    const left = wrap(turnIndex, sheetCount);
    const right = (left + 1) % sheetCount;
    const opening = 100; // 正面两页的固定夹角，可在这里调整。
    const firstAngle = -180 + turnIndex * step;
    sheets.forEach((sheet, index) => {
      const offset = wrap(index - right, sheetCount);
      let angle = firstAngle + opening / 2 + offset * ((360 - opening) / (sheetCount - 1));
      // 同一张纸取与上一帧最近的等价角度，跨页时不会突然倒转一整圈。
      if (sheetAngles[index] !== null) angle += 360 * Math.round((sheetAngles[index] - angle) / 360);
      sheetAngles[index] = angle;
      sheet.style.setProperty('--sheet-angle', `${angle}deg`);
      sheet.style.zIndex = String(index === left || index === right ? 40 : 20 - offset);
    });
    if (visibleSpread !== left) {
      visibleSpread = left;
      const pages = left === sheetCount - 1 ? '封底 · 封面' : `${pageName(left * 2 + 1)} · ${pageName(right * 2)} / 28`;
      status.textContent = `${pages} · 左右移动鼠标翻页`;
    }
  }

  function follow() {
    pitch += (targetPitch - pitch) * .09;
    yaw += (targetYaw - yaw) * .065; // 旋转阻尼：越小越柔和。
    book.style.transform = `rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg)`;
    arrangePages();
    frame = requestAnimationFrame(follow);
  }

  const move = event => {
    // 移动端设备模拟器的鼠标也可能报告为 touch；两种指针都应驱动书本。
    if (lastPointerX !== null) targetYaw -= (event.clientX - lastPointerX) * yawSensitivity;
    lastPointerX = event.clientX;
    const rect = stage.getBoundingClientRect();
    const vertical = (event.clientY - rect.top) / rect.height - .5;
    targetPitch = Math.max(-42, Math.min(8, -18 - vertical * pitchSensitivity));
  };
  const leave = () => { lastPointerX = null; };
  const down = event => {
    lastPointerX = event.clientX;
    if (event.pointerType !== 'mouse') stage.setPointerCapture(event.pointerId);
  };
  const turn = direction => { targetYaw -= direction * step; };
  const click = event => {
    if (event.target.closest('.kongkong-hit-left')) turn(-1);
    if (event.target.closest('.kongkong-hit-right')) turn(1);
  };
  const wheel = event => { event.preventDefault(); turn(event.deltaY > 0 ? 1 : -1); };
  const keydown = event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); event.stopPropagation(); turn(event.key === 'ArrowRight' ? 1 : -1);
    }
  };
  stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerdown', down);
  stage.addEventListener('pointerleave', leave);
  stage.addEventListener('pointerup', leave);
  stage.addEventListener('pointercancel', leave);
  stage.addEventListener('click', click);
  stage.addEventListener('wheel', wheel, { passive: false });
  stage.addEventListener('keydown', keydown);
  follow();
  return () => {
    cancelAnimationFrame(frame);
    stage.removeEventListener('pointermove', move);
    stage.removeEventListener('pointerdown', down);
    stage.removeEventListener('pointerleave', leave);
    stage.removeEventListener('pointerup', leave);
    stage.removeEventListener('pointercancel', leave);
    stage.removeEventListener('click', click);
    stage.removeEventListener('wheel', wheel);
    stage.removeEventListener('keydown', keydown);
  };
};
