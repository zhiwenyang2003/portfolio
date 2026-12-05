// Pop-out timing: change these two values to tune all special pages.
const POPOUT_MOTION = { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' };

// 图片放入后自动替换文字按钮；共用同一套控件图片。
document.querySelectorAll('.image-control').forEach(button => {
  const image = button.querySelector('.control-image:not(.button-hover-image)');
  const hoverImage = button.querySelector('.button-hover-image');
  const sync = () => button.classList.toggle('has-control-image', image.complete && image.naturalWidth > 0);
  const syncHover = () => button.classList.toggle('has-hover-image', !!hoverImage?.complete && hoverImage.naturalWidth > 0);
  image.addEventListener('load', sync);
  image.addEventListener('error', sync);
  hoverImage?.addEventListener('load', syncHover);
  hoverImage?.addEventListener('error', syncHover);
  sync();
  syncHover();
});

class PopOutFullscreenStage {
  constructor() {
    this.root = document.querySelector('#popout-stage');
    this.panel = document.querySelector('#popout-panel');
    this.content = document.querySelector('#popout-content');
    this.activeKey = null;
    this.cleanup = null;
    this.busy = false;
    this.onTurn = null;
    this.onClose = null;
    this.lastFocus = null;
    this.root.querySelector('#popout-close').addEventListener('click', () => this.close());
    this.root.querySelector('#popout-previous').addEventListener('click', () => this.onTurn?.(-1));
    this.root.querySelector('#popout-next').addEventListener('click', () => this.onTurn?.(1));
    this.root.querySelector('.popout-backdrop').addEventListener('click', () => this.close());
  }

  get isOpen() { return !!this.activeKey; }

  async motion(fromPaper, reverse = false) {
    const target = this.panel.getBoundingClientRect();
    const dx = fromPaper.left - target.left;
    const dy = fromPaper.top - target.top;
    const sx = Math.max(.05, fromPaper.width / target.width);
    const sy = Math.max(.05, fromPaper.height / target.height);
    const small = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
    const animation = this.panel.animate(
      reverse ? [{ transform: 'none', opacity: 1 }, { transform: small, opacity: .65 }]
        : [{ transform: small, opacity: .65 }, { transform: 'none', opacity: 1 }],
      { ...POPOUT_MOTION, fill: 'both' }
    );
    await animation.finished;
    animation.cancel();
  }

  async open(key, fromPaper) {
    if (this.busy || this.isOpen) return;
    const mounts = {
      kongkong3DPage: window.mountKongkongBook3D,
      bencaoAtlasPage: window.mountBencaoWindSway,
      potalaSimPage: window.mountPotalaInteractiveSim,
      daliEmbroideryPage: window.mountDaliEmbroideryShowcase,
    };
    if (!mounts[key]) return;
    this.busy = true;
    this.activeKey = key;
    this.lastFocus = document.activeElement;
    this.root.hidden = false;
    this.root.dataset.module = key;
    this.cleanup = mounts[key](this.content);
    this.root.classList.add('is-open');
    await this.motion(fromPaper);
    this.busy = false;
    this.root.querySelector('#popout-close').focus({ preventScroll: true });
  }

  async close(fromPaper = document.querySelector('#project-page').getBoundingClientRect()) {
    if (!this.isOpen || this.busy) return;
    this.busy = true;
    await this.motion(fromPaper, true);
    this.root.classList.remove('is-open');
    this.cleanup?.();
    this.cleanup = null;
    this.content.replaceChildren();
    this.root.hidden = true;
    this.activeKey = null;
    this.busy = false;
    this.onClose?.();
    this.lastFocus?.focus?.({ preventScroll: true });
  }
}

window.popoutStage = new PopOutFullscreenStage();
