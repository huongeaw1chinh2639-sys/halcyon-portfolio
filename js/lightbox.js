/**
 * Editorial Fullscreen Lightbox with Keyboard Accessibility
 */
export class EditorialLightbox {
  constructor() {
    this.el = document.getElementById('lightbox');
    this.img = document.getElementById('lb-img');
    this.caption = document.getElementById('lb-caption');
    this.counter = document.getElementById('lb-counter');
    this.prevBtn = document.getElementById('lb-prev');
    this.nextBtn = document.getElementById('lb-next');

    this.items = [];
    this.index = 0;
    this.lastFocused = null;

    this.el.querySelectorAll('[data-lb-close]').forEach((btn) => {
      btn.addEventListener('click', () => this.close());
    });
    this.prevBtn.addEventListener('click', () => this.step(-1));
    this.nextBtn.addEventListener('click', () => this.step(1));

    document.addEventListener('keydown', (e) => {
      if (this.el.hidden) return;
      if (e.key === 'Escape') this.close();
      if (e.key === 'ArrowLeft') this.step(-1);
      if (e.key === 'ArrowRight') this.step(1);
    });
  }

  open(items, startIndex = 0) {
    if (!items || !items.length) return;
    this.items = items;
    this.index = Math.max(0, Math.min(startIndex, items.length - 1));
    this.lastFocused = document.activeElement;
    this.render();
    this.el.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeBtn = this.el.querySelector('.lightbox-close');
    if (closeBtn) closeBtn.focus();
  }

  close() {
    this.el.hidden = true;
    this.img.removeAttribute('src');
    document.body.style.overflow = '';
    if (this.lastFocused && typeof this.lastFocused.focus === 'function') {
      this.lastFocused.focus();
    }
  }

  step(delta) {
    if (this.items.length <= 1) return;
    this.index = (this.index + delta + this.items.length) % this.items.length;
    this.render();
  }

  render() {
    const item = this.items[this.index];
    this.img.src = item.src;
    this.img.alt = item.caption || '作品高清视图';
    this.caption.textContent = item.caption || '';
    const pad = (n) => String(n).padStart(2, '0');
    this.counter.textContent = `${pad(this.index + 1)} / ${pad(this.items.length)}`;
    const showNav = this.items.length > 1;
    this.prevBtn.style.visibility = showNav ? 'visible' : 'hidden';
    this.nextBtn.style.visibility = showNav ? 'visible' : 'hidden';
  }
}
