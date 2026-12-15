/**
 * HALCYON 2.0 Controller — Dual-Theme Router, Orbital Wheel, Cinema Video & Mini Keke Easter Egg
 */
import { EditorialLightbox } from './lightbox.js';
import {
  renderGlassHeader,
  renderFooter,
  renderHome,
  renderWorksArchive,
  renderProjectDetail,
} from './renderers.js';

const state = {
  site: null,
  projects: [],
  activeCat: 'all',
  activeTier: 'all',
  lightbox: null,
  lbGroups: {},
  kekeIdx: 0,
  kekeBubbleTimer: null,
};

const headerEl = document.getElementById('site-header');
const mainEl = document.getElementById('app-main');
const footerEl = document.getElementById('site-footer');
const drawerEl = document.getElementById('mobile-drawer');

const KEKE_STATES = [
  { img: './assets/projects/xiaoke-pet/state-idle.png', msg: '欢迎来逛张思渝的作品集 2.0！点我可以换表情哦～' },
  { img: './assets/projects/xiaoke-pet/state-happy.png', msg: '首页中间的轨道轮盘鼠标放上去会暂停，点卡片直达展厅！' },
  { img: './assets/projects/xiaoke-pet/state-clicked.png', msg: '顶部磨砂导航条悬停就能直接选任意作品，超顺手～' },
  { img: './assets/projects/xiaoke-pet/state-study.png', msg: '看久了记得歇会儿喝口水呀（番茄钟精神永存）！' },
  { img: './assets/projects/xiaoke-pet/state-shy.png', msg: '其实我就是作品集 07 号「小可桌面助手」本人啦～' },
];

const KEKE_PAGE_HINTS = {
  'memory-repair-shop': '纸雕世界亮灯啦！下面分镜条可以左右滑、点图还能放大看细节～',
  'winter-post-toy': '试试上面 7 个角度按钮，连底面的电池仓都画出来了！',
  'campus-bank-card': '可以一键切换浅色插画版和深色烫金版对比看哦！',
  'ruhua-gallery': '不输口令也能免费逛 360° 画廊和本机配色预览～',
  'xiaoke-pet': '诶嘿！这里展示的就是我自己，点按钮看我 9 种表情！',
  'huian-aigc-music': '点左边播放器可以直接听三首惠安女主题 AIGC 原创音乐～',
  'aigc-motion-reel': '下面既有 5 支动态视频练习，还有爱丽丝水彩几何印刷风逐帧条！',
  'original-scripts': '4 部脚本按时间排序整理好了，点任意表格页都能灯箱放大细读！',
  'writing-editorial': '这里收录了波粒二象鲨原文、《头巾之外》特稿和文案放大精读～',
};

function closeDrawer() {
  drawerEl.hidden = true;
  const toggle = document.getElementById('menu-toggle');
  if (toggle) toggle.setAttribute('aria-expanded', 'false');
}

function bindHeaderEvents() {
  const toggle = document.getElementById('menu-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const isOpen = !drawerEl.hidden;
      drawerEl.hidden = isOpen;
      toggle.setAttribute('aria-expanded', String(!isOpen));
    });
  }
}

function setupDrawerLinks() {
  drawerEl.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });
}

function showKekeBubble(text, ms = 4200) {
  const bub = document.getElementById('keke-egg-bubble');
  if (!bub) return;
  bub.textContent = text;
  bub.hidden = false;
  clearTimeout(state.kekeBubbleTimer);
  state.kekeBubbleTimer = setTimeout(() => {
    bub.hidden = true;
  }, ms);
}

function setupKekeCompanion() {
  const wrap = document.getElementById('keke-companion');
  const btn = document.getElementById('keke-egg-btn');
  const img = document.getElementById('keke-egg-img');
  const hideBtn = document.getElementById('keke-hide-btn');
  const restoreBtn = document.getElementById('keke-restore-btn');

  btn.addEventListener('click', () => {
    state.kekeIdx = (state.kekeIdx + 1) % KEKE_STATES.length;
    const item = KEKE_STATES[state.kekeIdx];
    img.src = item.img;
    showKekeBubble(item.msg, 4500);
  });

  hideBtn.addEventListener('click', () => {
    wrap.hidden = true;
    restoreBtn.hidden = false;
  });

  restoreBtn.addEventListener('click', () => {
    wrap.hidden = false;
    restoreBtn.hidden = true;
    showKekeBubble('我回来啦！继续一起逛展吧～', 3000);
  });
}

function updateKekeForRoute(projectId = '') {
  const wrap = document.getElementById('keke-companion');
  const img = document.getElementById('keke-egg-img');
  if (!wrap || wrap.hidden) return;
  if (projectId && KEKE_PAGE_HINTS[projectId]) {
    img.src =
      projectId === 'xiaoke-pet'
        ? './assets/projects/xiaoke-pet/state-happy.png'
        : './assets/projects/xiaoke-pet/state-idle.png';
    showKekeBubble(KEKE_PAGE_HINTS[projectId], 4800);
  }
}

function setupScrollReveal() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nodes = mainEl.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    nodes.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );
  nodes.forEach((el) => obs.observe(el));
}

function bindOrbitalWheel() {
  const disc = document.getElementById('orbital-disc');
  const caption = document.getElementById('orbital-caption');
  if (!disc || !caption) return;

  const defaultText = caption.textContent;
  const cards = disc.querySelectorAll('.orbit-card');

  cards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
      caption.textContent = `${card.dataset.orbitTitle} · ${card.dataset.orbitMeta}`;
    });
    card.addEventListener('mouseleave', () => {
      caption.textContent = defaultText;
    });
  });

  // Hovering a right-column category highlights matching cards on the orbital wheel!
  mainEl.querySelectorAll('[data-orb-hover-cat]').forEach((link) => {
    link.addEventListener('mouseenter', () => {
      const cat = link.dataset.orbHoverCat;
      const matches = Array.from(cards).filter((c) => c.dataset.orbitCat === cat);
      if (matches.length) {
        disc.classList.add('is-filtering');
        cards.forEach((c) => c.classList.toggle('is-highlighted', c.dataset.orbitCat === cat));
        caption.textContent = `${link.querySelector('strong').textContent} · 轮盘已高亮对应代表作`;
      }
    });
    link.addEventListener('mouseleave', () => {
      disc.classList.remove('is-filtering');
      cards.forEach((c) => c.classList.remove('is-highlighted'));
      caption.textContent = defaultText;
    });
  });
}

function bindLightbox(project = null) {
  state.lbGroups = {};

  if (project) {
    if (project.views) {
      state.lbGroups['mv-views'] = project.views.map((v) => ({ src: v.src, caption: `${v.label} — ${v.note}` }));
    }
    if (project.sheets) state.lbGroups['wp-sheets'] = project.sheets;
    if (project.versions) {
      state.lbGroups['card-versions'] = project.versions.map((v) => ({ src: v.src, caption: `${v.label} — ${v.tagline}` }));
    }
    if (project.uiGallery) state.lbGroups['rh-ui'] = project.uiGallery;
    if (project.comparisons) {
      state.lbGroups['rh-cmp'] = project.comparisons.flatMap((c) => [
        { src: c.refSrc, caption: `${c.title} · 参考原作` },
        { src: c.resultSrc, caption: `${c.title} · Seedream 4.0 成品` },
      ]);
    }
    if (project.studies) state.lbGroups['rh-studies'] = project.studies;
    if (project.dualWorlds) state.lbGroups['mrs-world'] = project.dualWorlds[0].images;
    if (project.acts) state.lbGroups['mrs-act'] = project.acts[0].shots;
    if (project.extraSheets) state.lbGroups['mrs-extra'] = project.extraSheets;
    if (project.aliceStudy && project.aliceStudy.frames) {
      state.lbGroups['alice-frames'] = project.aliceStudy.frames;
    }
    if (project.scriptGroups) {
      state.lbGroups['script-all'] = project.scriptGroups.flatMap((g) => g.pages);
    }
    if (project.copyHighlights) {
      state.lbGroups['copy-all'] = project.copyHighlights.flatMap((c) => c.images);
    }
    if (project.gallery) {
      ['proj-gal', 'xk-refs', 'vid-gal', 'collage-gal', 'ops-gal'].forEach((k) => {
        state.lbGroups[k] = project.gallery;
      });
    }
  }

  mainEl.querySelectorAll('[data-lb-single]').forEach((el) => {
    el.addEventListener('click', () => {
      state.lightbox.open([{ src: el.dataset.lbSingle, caption: el.dataset.lbCaption || '' }], 0);
    });
  });

  bindLightboxTriggers();
}

function bindLightboxTriggers() {
  mainEl.querySelectorAll('[data-lb-trigger]').forEach((el) => {
    if (el.dataset.lbBound) return;
    el.dataset.lbBound = '1';
    const openIt = () => {
      const group = el.dataset.lbTrigger;
      const idx = Number(el.dataset.lbIndex || 0);
      const list = state.lbGroups[group];
      if (list && list.length) state.lightbox.open(list, idx);
    };
    el.addEventListener('click', openIt);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openIt();
      }
    });
  });
}

function bindFilmstripControls() {
  mainEl.querySelectorAll('[data-strip-scroll]').forEach((btn) => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      const wrap = btn.closest('.filmstrip-wrap');
      const track = wrap && wrap.querySelector('.filmstrip-track');
      if (track) track.scrollBy({ left: Number(btn.dataset.stripScroll), behavior: 'smooth' });
    });
  });
}

function bindVideoPlayers() {
  mainEl.querySelectorAll('[data-video-play]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const stage = btn.closest('[data-video-stage]');
      const src = stage.dataset.src;
      if (!src) return;
      const video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.src = src;
      stage.innerHTML = '';
      stage.appendChild(video);
      video.play().catch(() => {});
    });
  });

  // Cinema ambient hero video mute/fullscreen pills
  const ambientVid = document.getElementById('cinema-ambient-video');
  const muteBtn = document.getElementById('hero-mute-btn');
  const fsBtn = document.getElementById('hero-fs-btn');
  if (ambientVid && muteBtn) {
    muteBtn.addEventListener('click', () => {
      ambientVid.muted = !ambientVid.muted;
      muteBtn.textContent = ambientVid.muted ? '已静音 · 点击开声' : '声音已开 · 点击静音';
    });
  }
  if (ambientVid && fsBtn) {
    fsBtn.addEventListener('click', () => {
      if (ambientVid.requestFullscreen) ambientVid.requestFullscreen().catch(() => {});
    });
  }
}

function bindDetailInteractions(project) {
  bindVideoPlayers();
  bindFilmstripControls();

  // 1. Memory Repair Shop
  if (project.exhibitType === 'memory-repair-shop') {
    mainEl.querySelectorAll('[data-mrs-world]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = project.dualWorlds.find((item) => item.id === btn.dataset.mrsWorld);
        if (!w) return;
        mainEl.querySelectorAll('[data-mrs-world]').forEach((b) => b.classList.toggle('is-active', b === btn));
        state.lbGroups['mrs-world'] = w.images;
        const panel = document.getElementById('mrs-world-panel');
        panel.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; margin-bottom:1.4rem;">
            <p style="margin:0; color:var(--ink-secondary); max-width:64ch;">${w.description}</p>
            <div class="swatch-row">
              ${w.palette.map((hex) => `<span class="swatch-item"><span class="swatch-dot" style="background:${hex}"></span>${hex}</span>`).join('')}
            </div>
          </div>
          <div class="editorial-gallery cols-2">
            ${w.images
              .map(
                (img, idx) => `
              <figure class="gallery-figure" data-lb-trigger="mrs-world" data-lb-index="${idx}" tabindex="0" role="button">
                <img src="${img.src}" alt="${img.caption}" loading="lazy" />
                <figcaption>${img.caption}</figcaption>
              </figure>
            `
              )
              .join('')}
          </div>
        `;
        bindLightboxTriggers();
      });
    });

    mainEl.querySelectorAll('[data-mrs-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = project.acts.find((item) => item.id === btn.dataset.mrsAct);
        if (!act) return;
        mainEl.querySelectorAll('[data-mrs-act]').forEach((b) => b.classList.toggle('is-active', b === btn));
        state.lbGroups['mrs-act'] = act.shots;
        document.getElementById('mrs-act-subtitle').textContent = act.title;
        document.getElementById('mrs-act-gallery').innerHTML = `
          <div class="filmstrip-wrap">
            <div class="filmstrip-controls">
              <button type="button" class="switch-tab" data-strip-scroll="-380">← 左滑</button>
              <button type="button" class="switch-tab" data-strip-scroll="380">右滑 →</button>
            </div>
            <div class="filmstrip-track" data-lb-group="mrs-act">
              ${act.shots
                .map(
                  (img, idx) => `
                <figure class="filmstrip-frame" data-lb-trigger="mrs-act" data-lb-index="${idx}" tabindex="0" role="button">
                  <img src="${img.src}" alt="${img.caption}" loading="lazy" />
                  <figcaption><span>${img.caption}</span><span class="mono" style="opacity:0.65;">${String(idx + 1).padStart(2, '0')}</span></figcaption>
                </figure>
              `
                )
                .join('')}
            </div>
          </div>
        `;
        bindFilmstripControls();
        bindLightboxTriggers();
      });
    });
  }

  // 2. Winter Post 7-View Switcher
  if (project.exhibitType === 'multi-view') {
    const mainImg = document.getElementById('mv-main-img');
    const titleEl = document.getElementById('mv-title');
    const noteEl = document.getElementById('mv-note');
    const idxEl = document.getElementById('mv-index-label');

    mainEl.querySelectorAll('[data-view-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.viewSwitch);
        const v = project.views[i];
        if (!v) return;
        mainImg.src = v.src;
        mainImg.alt = v.label;
        mainImg.dataset.lbIndex = String(i);
        titleEl.textContent = v.label;
        noteEl.textContent = v.note;
        idxEl.textContent = `视角 0${i + 1} / 0${project.views.length}`;
        mainEl.querySelectorAll('[data-view-switch]').forEach((b) => {
          b.classList.toggle('is-active', Number(b.dataset.viewSwitch) === i);
        });
      });
    });
  }

  // 3. Campus Bank Card Switcher
  if (project.exhibitType === 'version-switcher') {
    const mainImg = document.getElementById('cv-main-img');
    const titleEl = document.getElementById('cv-title');
    const tagEl = document.getElementById('cv-tagline');
    const descEl = document.getElementById('cv-desc');
    const palEl = document.getElementById('cv-palette');

    mainEl.querySelectorAll('[data-card-ver]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.cardVer);
        const v = project.versions[i];
        if (!v) return;
        mainImg.src = v.src;
        mainImg.alt = v.label;
        mainImg.dataset.lbIndex = String(i);
        titleEl.textContent = v.label;
        tagEl.textContent = v.tagline;
        descEl.textContent = v.description;
        palEl.innerHTML = v.palette
          .map((hex) => `<span class="swatch-item"><span class="swatch-dot" style="background:${hex}"></span>${hex}</span>`)
          .join('');
        mainEl.querySelectorAll('[data-card-ver]').forEach((b) => {
          b.classList.toggle('is-active', Number(b.dataset.cardVer) === i);
        });
      });
    });
  }

  // 4. Huian Woman Audio Player
  if (project.exhibitType === 'audio-showcase' || project.exhibitType === 'audio-editorial') {
    const audio = document.getElementById('editorial-audio');
    const titleEl = document.getElementById('audio-now-title');
    const subEl = document.getElementById('audio-now-sub');

    mainEl.querySelectorAll('[data-audio-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.audioTrack);
        const tr = project.tracks[i];
        if (!tr) return;
        mainEl.querySelectorAll('[data-audio-track]').forEach((b) => b.classList.toggle('is-active', b === btn));
        titleEl.textContent = tr.title;
        subEl.textContent = `${tr.zhTitle} — ${tr.note}`;
        audio.src = tr.src;
        audio.play().catch(() => {});
      });
    });
  }

  // 4B. Script tables in-page smooth scroll without changing hash route
  mainEl.querySelectorAll('[data-scroll-target]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById(anchor.dataset.scrollTarget);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // 4C. Writing anthology expand / collapse full paragraphs
  mainEl.querySelectorAll('[data-article-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = document.getElementById(btn.dataset.articleToggle);
      if (!panel) return;
      const isHidden = panel.hidden;
      panel.hidden = !isHidden;
      btn.setAttribute('aria-expanded', String(isHidden));
      btn.textContent = isHidden ? '收起更多段落 ↑' : '展开阅读更多段落 ↓';
    });
  });

  // 5. Xiaoke Pet Playground
  if (project.exhibitType === 'pet-playground') {
    const imgEl = document.getElementById('pet-img');
    const bubEl = document.getElementById('pet-bubble');
    const nameEl = document.getElementById('pet-state-name');

    mainEl.querySelectorAll('[data-pet-state]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.petState);
        const st = project.petStates[i];
        if (!st) return;
        imgEl.src = st.src;
        imgEl.alt = st.label;
        bubEl.textContent = st.bubble;
        nameEl.textContent = `当前状态：${st.label}`;
        mainEl.querySelectorAll('[data-pet-state]').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });
  }
}

function bindArchiveFilters() {
  mainEl.querySelectorAll('[data-filter-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCat = btn.dataset.filterCat;
      const hash = state.activeCat === 'all' ? '#/works' : `#/works?cat=${state.activeCat}`;
      if (window.location.hash !== hash) window.history.replaceState(null, '', hash);
      headerEl.innerHTML = renderGlassHeader(state.site, state.projects, 'works', state.activeCat);
      bindHeaderEvents();
      renderCurrentArchive();
    });
  });

  mainEl.querySelectorAll('[data-filter-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTier = btn.dataset.filterTier;
      renderCurrentArchive();
    });
  });
}

function renderCurrentArchive() {
  mainEl.innerHTML = renderWorksArchive(state.site, state.projects, state.activeCat, state.activeTier);
  bindArchiveFilters();
  setupScrollReveal();
}

function route() {
  closeDrawer();
  const raw = window.location.hash || '#/';
  const [pathPart, queryPart] = raw.replace(/^#/, '').split('?');
  const params = new URLSearchParams(queryPart || '');

  // Project Detail -> Dark Cinema Theme
  if (pathPart.startsWith('/project/')) {
    const id = decodeURIComponent(pathPart.replace('/project/', ''));
    const project = state.projects.find((p) => p.id === id);
    if (project) {
      document.body.dataset.theme = 'dark';
      document.title = `${project.title} — ${state.site.owner.name} 作品集 2.0`;
      headerEl.innerHTML = renderGlassHeader(state.site, state.projects, 'works', project.category);
      bindHeaderEvents();
      mainEl.innerHTML = renderProjectDetail(state.site, state.projects, project);
      bindLightbox(project);
      bindDetailInteractions(project);
      setupScrollReveal();
      updateKekeForRoute(project.id);
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
  }

  // Works Archive -> Cinema Theme
  if (pathPart === '/works') {
    document.body.dataset.theme = 'dark';
    document.title = `作品集展厅 — ${state.site.owner.name} 作品集 2.0`;
    state.activeCat = params.get('cat') || 'all';
    state.activeTier = params.get('tier') || 'all';
    headerEl.innerHTML = renderGlassHeader(state.site, state.projects, 'works', state.activeCat);
    bindHeaderEvents();
    renderCurrentArchive();
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  // Home / About / Contact -> Light Orbital Studio Entry
  document.body.dataset.theme = 'light';
  document.title = state.site.title;
  const routeKey = pathPart === '/about' ? 'about' : 'home';
  headerEl.innerHTML = renderGlassHeader(state.site, state.projects, routeKey, '');
  bindHeaderEvents();
  mainEl.innerHTML = renderHome(state.site, state.projects);
  bindOrbitalWheel();
  bindLightbox(null);
  setupScrollReveal();

  if (pathPart === '/about') {
    const el = document.getElementById('about-anchor');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  } else if (pathPart === '/contact') {
    const el = document.getElementById('contact-anchor');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

async function init() {
  state.lightbox = new EditorialLightbox();
  setupDrawerLinks();
  setupKekeCompanion();

  try {
    const [siteRes, projRes] = await Promise.all([
      fetch('./data/site.json'),
      fetch('./data/projects.json'),
    ]);
    state.site = await siteRes.json();
    state.projects = await projRes.json();
    footerEl.innerHTML = renderFooter(state.site);
    window.addEventListener('hashchange', route);
    route();
  } catch (err) {
    console.error('Failed to load portfolio data:', err);
    mainEl.innerHTML = `<div class="container" style="padding:7rem 0;"><h1>作品数据加载失败</h1><p>请运行 <code>python scripts/dev_server.py</code> 后在浏览器访问。</p></div>`;
  }
}

init();
