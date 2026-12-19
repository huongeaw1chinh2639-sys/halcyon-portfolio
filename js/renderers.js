/**
 * HALCYON 2.0 Renderers — Light Orbital Studio → Dark Cinema Showcase
 */

const esc = (str = '') =>
  String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const arrowIcon = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.25 8h9.5m0 0L8.75 4m4 4-4 4" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const playIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5z"/></svg>`;
const externalIcon = `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3.5h6.5V10M12.5 3.5 5 11" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const chevIcon = `<svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function getCategoryLabel(site, catId) {
  const cat = site.categories.find((c) => c.id === catId);
  return cat ? `${cat.number} · ${cat.zh}` : catId;
}

function resolveVideoSrc(item, site) {
  if (item.cosVideoUrl) return item.cosVideoUrl;
  if (site.cosBaseUrl && item.videoUrl && item.videoUrl.startsWith('/local-videos/')) {
    return `${site.cosBaseUrl.replace(/\/$/, '')}/${encodeURIComponent(item.videoUrl.replace('/local-videos/', ''))}`;
  }
  return item.videoUrl || '';
}

function renderStatusBadge(project) {
  const cls =
    project.status === 'live'
      ? 'is-live'
      : project.status === 'in-progress'
      ? 'is-progress'
      : '';
  return `<span class="status-badge ${cls}"><span class="status-dot"></span>${esc(project.statusLabel)}</span>`;
}

export function renderGlassHeader(site, projects, activeRoute = 'home', activeCat = '') {
  const o = site.owner;
  const shortNames = {
    'ai-interactive': 'AI 产品',
    'aigc-film': 'AIGC 影像',
    'visual-product': '视觉设计',
    'video-film': '视频创作',
    'content-scripts': '内容脚本',
    'experiments': '摄影',
  };

  const navDrops = site.categories
    .map((cat) => {
      const catProjects = projects.filter((p) => p.category === cat.id);
      const isCur = activeCat === cat.id;
      return `
        <div class="nav-drop-wrap">
          <a href="#/works?cat=${esc(cat.id)}" class="glass-nav-btn ${isCur ? 'is-active' : ''}">
            <span>${esc(shortNames[cat.id] || cat.zh)}</span>
            ${chevIcon}
          </a>
          <div class="glass-dropdown" role="menu">
            <a href="#/works?cat=${esc(cat.id)}" class="drop-item drop-item-all" role="menuitem">
              <span>${esc(cat.number)} · ${esc(cat.zh)}</span>
              <span class="mono">${catProjects.length} 件</span>
            </a>
            ${catProjects
              .map(
                (p) => `
              <a href="#/project/${esc(p.id)}" class="drop-item" role="menuitem">
                <span>${esc(p.title)}</span>
                <span class="mono" style="opacity:0.65;">${esc(p.index)}</span>
              </a>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    })
    .join('');

  const rightHomeOrGallery =
    activeRoute === 'home'
      ? `<a href="#/works" class="glass-pill-cta"><span>作品集展厅</span></a>`
      : `<a href="#/" class="glass-pill-cta"><span>← 回首页</span></a>`;

  return `
    <div class="glass-bar">
      <a href="#/" class="glass-brand" aria-label="${esc(o.name)} 首页">
        <img class="glass-avatar" src="${esc(o.portraitBlossom)}" alt="${esc(o.name)}" />
        <span class="glass-brand-name">${esc(o.name)}</span>
      </a>

      <nav class="glass-nav" aria-label="作品分类下拉导航">
        ${navDrops}
        <a href="#/about" class="glass-nav-btn ${activeRoute === 'about' ? 'is-active' : ''}">关于我</a>
      </nav>

      <div class="glass-right">
        ${rightHomeOrGallery}
        <a href="${esc(o.pdfUrl)}" download="${esc(o.pdfFilename)}" class="glass-pill-cta" title="下载 A4 横向 PDF 作品集">
          <span>PDF</span><span class="hide-xs"> ↓</span>
        </a>
        <button type="button" class="menu-toggle" id="menu-toggle" aria-label="打开菜单" aria-expanded="false" aria-controls="mobile-drawer">
          <span></span><span></span>
        </button>
      </div>
    </div>
  `;
}

function renderDiagramCover(project) {
  return `
    <div class="diagram-cover" aria-label="${esc(project.title)} 流程图">
      <div class="diagram-cover-head mono">
        <span>AI 学习箱 · 工作流程</span>
        <span>本地提取 · 防编造核对</span>
      </div>
      <div class="diagram-cover-flow">
        <div class="diagram-node"><strong>01 / 输入</strong><span>B站 · 小红书<br/>抖音 · 本地文件</span></div>
        <div class="diagram-node"><strong>02 / 识别</strong><span>本地 OCR 识图<br/>本地语音转文字</span></div>
        <div class="diagram-node"><strong>03 / 核对</strong><span>标清原话出处<br/>不瞎编数据</span></div>
        <div class="diagram-node"><strong>04 / 归档</strong><span>同步 Notion 卡片<br/>支持后续检索</span></div>
      </div>
      <div class="diagram-cover-foot">
        ${(project.tools || []).map((t) => `<span class="diagram-tag">${esc(t)}</span>`).join('')}
      </div>
    </div>
  `;
}

function renderScriptCover() {
  return `
    <div class="script-cover" aria-label="原创剧本与分镜脚本精选封面">
      <div class="script-cover-top mono">
        <span>SCRIPTS &amp; STORYBOARDS</span>
        <span>SELECTED EXCERPTS</span>
      </div>
      <div class="script-cover-body">
        <div class="script-cover-line"><span class="mono">01</span><strong class="serif">《72小时》</strong><small>舞台剧导演稿</small></div>
        <div class="script-cover-line"><span class="mono">02</span><strong class="serif">《带你过一个中式秋天》</strong><small>实拍执行分镜</small></div>
        <div class="script-cover-line"><span class="mono">03</span><strong class="serif">《另一种时间》</strong><small>双语短视频大纲</small></div>
      </div>
      <div class="script-cover-foot mono">
        <span>SCREENPLAY · SHOTLIST · STORYBOARD</span>
      </div>
    </div>
  `;
}

function renderWorkCard(project, site, extraClass = '') {
  const spanClass =
    extraClass ||
    (project.layoutSpan === 'wide'
      ? 'span-wide'
      : project.layoutSpan === 'tall'
      ? 'span-tall'
      : 'span-half');

  const mediaInner = project.isDiagramCover
    ? renderDiagramCover(project)
    : project.isScriptCover
    ? renderScriptCover()
    : `<img src="${esc(project.cover)}" alt="${esc(project.title)}" loading="lazy" />`;

  return `
    <article class="work-card ${spanClass} reveal">
      <a href="#/project/${esc(project.id)}" class="work-card-link">
        <div class="work-media">${mediaInner}</div>
        <div class="work-info">
          <div class="work-meta-row">
            <div class="work-meta-left mono">
              <span>${esc(project.index)}</span>
              <span>/</span>
              <span>${esc(getCategoryLabel(site, project.category))}</span>
            </div>
            ${renderStatusBadge(project)}
          </div>
          <h3 class="work-title">${esc(project.title)}</h3>
          <p class="work-subtitle">${esc(project.summary)}</p>
        </div>
      </a>
    </article>
  `;
}

export function renderFooter(site) {
  const o = site.owner;
  return `
    <div class="container">
      <div class="footer-top" id="contact-anchor">
        <div>
          <span class="mono" style="color:#9E9990">联系与求职 · CONTACT</span>
          <h2 class="footer-headline">感谢您的阅览，<br/>期待获得实习与面试机会。</h2>
          <p style="color:#9E9990; max-width:46ch; margin:0 0 1.6rem;">
            目前正在寻找 AI 创意、内容策划、视觉设计及新媒体方向的实习机会（Base 北京）。欢迎下载 A4 横向 PDF 作品集，或通过邮件与微信联系我。
          </p>
          <div class="hero-actions">
            <a href="${esc(o.pdfUrl)}" download="${esc(o.pdfFilename)}" class="btn-on-dark">
              下载 PDF 作品集 (A4 横向)
            </a>
            <a href="mailto:${esc(o.email)}" class="btn-on-dark-outline">发送面试 / 联系邮件 ${arrowIcon}</a>
          </div>
        </div>

        <div class="footer-contact-list">
          <div class="footer-contact-row">
            <span class="mono">姓名</span>
            <span>${esc(o.name)}（${esc(o.handle)} · ${esc(o.location)}）</span>
          </div>
          <div class="footer-contact-row">
            <span class="mono">在读院校</span>
            <span>${esc(o.education)}</span>
          </div>
          <div class="footer-contact-row">
            <span class="mono">邮箱</span>
            <a href="mailto:${esc(o.email)}">${esc(o.email)}</a>
          </div>
          <div class="footer-contact-row">
            <span class="mono">微信</span>
            <span>${esc(o.wechat)}</span>
          </div>
          <div class="footer-contact-row">
            <span class="mono">抖音</span>
            <span>${esc(o.douyin)}</span>
          </div>
          <div class="footer-contact-row">
            <span class="mono">GitHub</span>
            <a href="${esc(o.github)}" target="_blank" rel="noopener noreferrer">huongeaw1chinh2639-sys ${externalIcon}</a>
          </div>
        </div>
      </div>

      <div class="footer-bottom mono">
        <span>© 2026 ${esc(o.name)} · ${esc(site.brand)} 作品集 2.0</span>
        <span>LIGHT STUDIO ENTRY × DARK CINEMA SHOWCASE</span>
      </div>
    </div>
  `;
}

export function renderHome(site, projects) {
  const o = site.owner;
  const featured = projects
    .filter((p) => p.featured)
    .sort((a, b) => (a.featuredOrder || 99) - (b.featuredOrder || 99));

  // 10 curated signature works orbiting around Zhang Siyu's circular monochrome portrait
  const orbitIds = [
    'memory-repair-shop',
    'ruhua-gallery',
    'winter-post-toy',
    'campus-bank-card',
    'huian-aigc-music',
    'her-shore',
    'xiaoke-pet',
    'rooting-to-the-sea',
    'eighth-beat-wall',
    'visual-collage-poster',
  ];
  const orbitItems = orbitIds
    .map((id) => projects.find((p) => p.id === id))
    .filter(Boolean);

  return `
    <!-- 01 · 2.0 浅色极简入口 + 旋转轨道目录轮盘 -->
    <section class="orbital-hero">
      <div class="pixel-cluster tl" aria-hidden="true">
        <span></span><span></span><span class="empty"></span>
        <span></span><span class="empty"></span><span></span>
        <span class="empty"></span><span></span><span></span>
      </div>
      <div class="pixel-cluster br" aria-hidden="true">
        <span class="empty"></span><span></span><span></span>
        <span></span><span class="empty"></span><span></span>
        <span></span><span></span><span class="empty"></span>
      </div>

      <div class="container">
        <div class="orbital-grid">
          <!-- Left Identity -->
          <div class="orbital-left">
            <div class="script-eyebrow mono">
              <span class="script-line"></span>
              <span>CONTENTS · 作品集 2.0</span>
            </div>

            <div>
              <h1 class="hero-big-name">${esc(o.name)}</h1>
              <p class="hero-sub-brand">
                <span>${esc(site.brand)} · 2026 · ${esc(o.location)}</span>
                <span class="rgb-accent" aria-hidden="true">
                  <i style="background:#D94B43"></i>
                  <i style="background:#E6B33D"></i>
                  <i style="background:#3A82D9"></i>
                </span>
              </p>
            </div>

            <p class="hero-bio-short">${esc(o.tagline)}</p>
            <div class="hero-edu-tag">${esc(o.education)}</div>

            <div class="hero-actions">
              <a href="#/works" class="btn-primary">进入作品集展厅（${projects.length}） ${arrowIcon}</a>
              <a href="${esc(o.pdfUrl)}" download="${esc(o.pdfFilename)}" class="btn-ghost">PDF 作品集</a>
            </div>

            <div class="social-mini-row">
              <a href="mailto:${esc(o.email)}" class="social-pill">${esc(o.email)}</a>
              <span class="social-pill">WeChat: ${esc(o.wechat)}</span>
              <a href="${esc(o.github)}" target="_blank" rel="noopener noreferrer" class="social-pill">GitHub ${externalIcon}</a>
            </div>
          </div>

          <!-- Center Rotating Orbital Wheel -->
          <div class="orbital-center">
            <div class="orbital-disc" id="orbital-disc" style="--radius: clamp(128px, 16vw, 202px);">
              <!-- Clean concentric circular orbital tracks -->
              <svg class="orbital-wireframe" viewBox="0 0 400 400" fill="none" aria-hidden="true">
                <circle cx="200" cy="200" r="190" stroke="#141312" stroke-width="0.7" stroke-dasharray="3 5"/>
                <circle cx="200" cy="200" r="148" stroke="#141312" stroke-width="0.65"/>
                <circle cx="200" cy="200" r="106" stroke="#141312" stroke-width="0.5" stroke-dasharray="2 4"/>
              </svg>

              <!-- Orbiting 10 Signature Project Cards -->
              <div class="orbital-ring" id="orbital-ring">
                ${orbitItems
                  .map((p, i) => {
                    const deg = Math.round((360 / orbitItems.length) * i);
                    return `
                    <div class="orbit-node" style="--angle:${deg}deg;">
                      <a href="#/project/${esc(p.id)}"
                         class="orbit-card"
                         data-orbit-cat="${esc(p.category)}"
                         data-orbit-title="${esc(p.title)}"
                         data-orbit-meta="${esc(getCategoryLabel(site, p.category))}"
                         aria-label="进入作品：${esc(p.title)}">
                        <img src="${esc(p.cover)}" alt="${esc(p.title)}" />
                      </a>
                    </div>
                  `;
                  })
                  .join('')}
              </div>

              <!-- Center Monochrome → Color Portrait -->
              <a href="#/about" class="orbital-portrait-wrap" title="点击查看个人简介与证件照">
                <img src="${esc(o.portraitBlossom)}" alt="${esc(o.name)}个人照片" />
              </a>
            </div>
            <div class="orbital-caption-pill" id="orbital-caption">悬停暂停 · 点击作品进入作品集展厅</div>
          </div>

          <!-- Right Vertical Category Nav -->
          <nav class="orbital-right" aria-label="六大创作方向">
            ${site.categories
              .map((cat) => {
                const count = projects.filter((p) => p.category === cat.id).length;
                return `
                <a href="#/works?cat=${esc(cat.id)}" class="orb-cat-link" data-orb-hover-cat="${esc(cat.id)}">
                  <strong>${esc(cat.zh)}</strong>
                  <span>${esc(cat.number)} · ${count} 件作品</span>
                </a>
              `;
              })
              .join('')}
          </nav>
        </div>
      </div>
    </section>

    <!-- 02 · 暗黑影院精选展区（Light Entry → Dark Cinema 强氛围对比） -->
    <section class="editorial-section cinema-band" id="selected-works">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="section-eyebrow mono">精选展厅 · SELECTED WORKS 01 — 0${featured.length}</span>
            <h2 class="section-title">重点代表作</h2>
          </div>
          <a href="#/works" class="section-link">进入全部 ${projects.length} 件作品展厅 ${arrowIcon}</a>
        </div>

        <div class="selected-grid">
          ${featured.map((p) => renderWorkCard(p, site)).join('')}
        </div>
      </div>
    </section>

    <!-- 03 · 关于我 & 核心能力（生活照 + 证件照双形象） -->
    <section class="editorial-section" id="about-anchor">
      <div class="container">
        <div class="about-spread">
          <div class="about-sticky">
            <span class="section-eyebrow mono">关于我 · PROFILE</span>
            <h2 class="section-title">${esc(o.name)} · 核心能力</h2>
            <p class="about-bio">${esc(o.bio)}</p>

            <!-- 双照片区：可画生活照 + 正式证件照 -->
            <div class="portrait-pair">
              <figure class="portrait-card" data-lb-single="${esc(o.portraitBlossom)}" data-lb-caption="${esc(o.name)} · 个人生活照">
                <img src="${esc(o.portraitBlossom)}" alt="${esc(o.name)}生活照" loading="lazy" />
                <figcaption><span>个人照</span><span>PORTRAIT</span></figcaption>
              </figure>
              <figure class="portrait-card" data-lb-single="${esc(o.portraitId)}" data-lb-caption="${esc(o.name)} · 正式证件照">
                <img src="${esc(o.portraitId)}" alt="${esc(o.name)}证件照" loading="lazy" />
                <figcaption><span>证件照</span><span>ID PHOTO</span></figcaption>
              </figure>
            </div>

            <div class="about-meta-card">
              <div class="about-meta-row">
                <span class="mono">姓名</span>
                <span>${esc(o.name)}（${esc(o.handle)}）</span>
              </div>
              <div class="about-meta-row">
                <span class="mono">在读院校</span>
                <span>${esc(o.education)}</span>
              </div>
              <div class="about-meta-row">
                <span class="mono">常驻</span>
                <span>${esc(o.location)}</span>
              </div>
            </div>
          </div>

          <div class="cap-list">
            ${site.capabilities
              .map(
                (cap) => `
              <article class="cap-item reveal">
                <span class="cap-index mono">${esc(cap.index)}</span>
                <div>
                  <h3 class="cap-title">${esc(cap.title)}</h3>
                  <span class="cap-en mono">${esc(cap.en)}</span>
                  <p class="cap-summary">${esc(cap.summary)}</p>
                  <div class="tag-row">
                    ${cap.tools.map((t) => `<span class="tag-chip">${esc(t)}</span>`).join('')}
                  </div>
                </div>
              </article>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderWorksArchive(site, projects, activeCat = 'all', activeTier = 'all') {
  const filtered = projects.filter((p) => {
    const matchCat = activeCat === 'all' || p.category === activeCat;
    const matchTier =
      activeTier === 'all' ||
      (activeTier === 'in-progress' ? p.status === 'in-progress' : p.tier === activeTier);
    return matchCat && matchTier;
  });

  const tiers = [
    { id: 'all', label: '全部作品' },
    { id: 'selected', label: '精选推荐' },
    { id: 'project', label: '完整项目' },
    { id: 'in-progress', label: '进行中' },
    { id: 'experiment', label: 'AIGC / 风格练习' },
    { id: 'archive', label: '摄影存档' },
  ];

  return `
    <section class="archive-header">
      <div class="container">
        <span class="section-eyebrow mono">作品集展厅 · ALL WORKS</span>
        <h1 class="section-title">作品总目录</h1>
        <p style="color:var(--ink-secondary); max-width:58ch; margin:0.75rem 0 0;">
          按创作方向或进度筛选，点击任意卡片进入详情页查看完整画面、视频与过程。
        </p>
      </div>
    </section>

    <section class="container">
      <div class="filter-bar">
        <div class="filter-group" role="tablist" aria-label="按作品方向筛选">
          <button type="button" class="filter-btn ${activeCat === 'all' ? 'is-active' : ''}" data-filter-cat="all">
            全部 (${projects.length})
          </button>
          ${site.categories
            .map((cat) => {
              const cnt = projects.filter((p) => p.category === cat.id).length;
              return `
              <button type="button" class="filter-btn ${activeCat === cat.id ? 'is-active' : ''}" data-filter-cat="${esc(cat.id)}">
                ${esc(cat.number)} · ${esc(cat.zh)} (${cnt})
              </button>
            `;
            })
            .join('')}
        </div>

        <div class="filter-group" aria-label="按状态筛选">
          ${tiers
            .map(
              (t) => `
            <button type="button" class="filter-tier-btn ${activeTier === t.id ? 'is-active' : ''}" data-filter-tier="${esc(t.id)}">
              ${esc(t.label)}
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      ${
        filtered.length
          ? `<div class="archive-grid">
              ${filtered.map((p) => renderWorkCard(p, site, 'archive-card')).join('')}
            </div>`
          : `<div style="padding:4rem 0 6rem; color:var(--ink-muted);">这个筛选下暂时没有作品，点上面的「全部」看看吧。</div>`
      }
    </section>
  `;
}

/* ---------- 详情页专属互动模块 ---------- */

function renderVideoBlock(title, poster, src, note = '') {
  return `
    <div style="margin-bottom:2rem;">
      ${title ? `<h3 class="serif" style="margin:0 0 0.7rem; font-size:1.3rem; font-weight:500;">${esc(title)}</h3>` : ''}
      <div class="video-stage" data-video-stage data-src="${esc(src)}">
        <button type="button" class="video-poster-overlay" data-video-play aria-label="点击播放 ${esc(title || '视频')}">
          <img src="${esc(poster)}" alt="${esc(title || '视频封面')}" loading="lazy" />
          <span class="play-circle">${playIcon}</span>
          <span class="play-label">点击播放视频</span>
        </button>
      </div>
      ${note ? `<p class="video-fallback-note">${esc(note)}</p>` : ''}
    </div>
  `;
}

function renderGalleryGrid(images, groupName = 'gallery', cols2 = false, tall = false) {
  return `
    <div class="editorial-gallery ${cols2 ? 'cols-2' : ''}" data-lb-group="${esc(groupName)}">
      ${images
        .map(
          (img, idx) => `
        <figure class="gallery-figure ${tall ? 'tall-img' : ''}" data-lb-trigger="${esc(groupName)}" data-lb-index="${idx}" tabindex="0" role="button" aria-label="放大查看 ${esc(img.caption)}">
          <img src="${esc(img.src)}" alt="${esc(img.caption)}" loading="lazy" />
          <figcaption>${esc(img.caption)}</figcaption>
        </figure>
      `
        )
        .join('')}
    </div>
  `;
}

function renderFilmstrip(images, groupName = 'filmstrip') {
  return `
    <div class="filmstrip-wrap">
      <div class="filmstrip-controls">
        <button type="button" class="switch-tab" data-strip-scroll="-380" aria-label="向左滚动分镜">← 左滑</button>
        <button type="button" class="switch-tab" data-strip-scroll="380" aria-label="向右滚动分镜">右滑 →</button>
      </div>
      <div class="filmstrip-track" data-lb-group="${esc(groupName)}">
        ${images
          .map(
            (img, idx) => `
          <figure class="filmstrip-frame" data-lb-trigger="${esc(groupName)}" data-lb-index="${idx}" tabindex="0" role="button" aria-label="放大查看 ${esc(img.caption)}">
            <img src="${esc(img.src)}" alt="${esc(img.caption)}" loading="lazy" />
            <figcaption>
              <span>${esc(img.caption)}</span>
              <span class="mono" style="opacity:0.65;">${String(idx + 1).padStart(2, '0')}</span>
            </figcaption>
          </figure>
        `
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderBespokeExhibit(project, site) {
  // 1. 记忆修理铺（双世界 + 横向胶片分镜条 + S01 测试视频 + 进度时间线）
  if (project.exhibitType === 'memory-repair-shop') {
    const firstWorld = project.dualWorlds[0];
    const firstAct = project.acts[0];
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">双视觉风格对比</span>
              <h2 class="exhibit-title">现实彩铅 3D × 奇幻手工纸雕</h2>
            </div>
            <div class="switch-tabs" role="tablist">
              ${project.dualWorlds
                .map(
                  (w, i) => `
                <button type="button" class="switch-tab ${i === 0 ? 'is-active' : ''}" data-mrs-world="${esc(w.id)}">
                  ${esc(w.label)}
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <div id="mrs-world-panel">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; margin-bottom:1.4rem;">
              <p style="margin:0; color:var(--ink-secondary); max-width:64ch;">${esc(firstWorld.description)}</p>
              <div class="swatch-row">
                ${firstWorld.palette
                  .map(
                    (hex) => `<span class="swatch-item"><span class="swatch-dot" style="background:${hex}"></span>${hex}</span>`
                  )
                  .join('')}
              </div>
            </div>
            ${renderGalleryGrid(firstWorld.images, 'mrs-world', true)}
          </div>
        </div>
      </section>

      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">横向胶片分镜条 · 悬停浮起 · 点击灯箱放大</span>
              <h2 class="exhibit-title">前三幕 29 镜关键帧</h2>
            </div>
            <div class="switch-tabs" role="tablist">
              ${project.acts
                .map(
                  (act, i) => `
                <button type="button" class="switch-tab ${i === 0 ? 'is-active' : ''}" data-mrs-act="${esc(act.id)}">
                  ${esc(act.title.split('·')[0].trim())} (${act.shots.length} 镜)
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <p id="mrs-act-subtitle" class="mono" style="color:var(--ink-muted); margin:0 0 0.75rem;">${esc(firstAct.title)}</p>
          <div id="mrs-act-gallery">
            ${renderFilmstrip(firstAct.shots, 'mrs-act')}
          </div>

          <div style="margin-top:2.2rem;">
            <span class="mono" style="display:block; color:var(--ink-muted); margin-bottom:0.85rem;">角色设定图（4 张三视图与表情设定）</span>
            ${renderGalleryGrid(project.extraSheets, 'mrs-extra', true)}
          </div>
        </div>
      </section>

      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">制作进度与动态测试</span>
              <h2 class="exhibit-title">进度时间线</h2>
            </div>
            ${renderStatusBadge(project)}
          </div>

          ${project.testVideo ? renderVideoBlock(project.testVideo.title, project.testVideo.poster, project.testVideo.videoUrl, project.testVideo.note) : ''}

          <div class="timeline-grid">
            ${project.timeline
              .map(
                (t) => `
              <div class="timeline-card ${t.state === 'in-progress' ? 'is-progress' : ''}">
                <span class="mono" style="color:${t.state === 'done' ? 'var(--status-live)' : t.state === 'in-progress' ? 'var(--status-progress)' : 'var(--ink-muted)'}">
                  ${t.state === 'done' ? '已完成' : t.state === 'in-progress' ? '进行中' : '待完成'}
                </span>
                <h4>${esc(t.stage)}</h4>
                <p>${esc(t.detail)}</p>
              </div>
            `
              )
              .join('')}
          </div>

          <div class="video-placeholder-slot">
            <div>
              <span class="mono" style="color:var(--status-progress)">成片预留位 · 进行中</span>
              <p style="margin:0.4rem 0 0; color:var(--ink-secondary);">${esc(project.videoSlotNote)}</p>
            </div>
            <span class="tag-chip">16:9 · 24fps</span>
          </div>
        </div>
      </section>
    `;
  }

  // 2. 冬夜来信 七视图
  if (project.exhibitType === 'multi-view') {
    const v0 = project.views[0];
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">7 方位产品视图</span>
              <h2 class="exhibit-title">多角度切换查看</h2>
            </div>
            <div class="switch-tabs" role="tablist">
              ${project.views
                .map(
                  (v, i) => `
                <button type="button" class="switch-tab ${i === 0 ? 'is-active' : ''}" data-view-switch="${i}">
                  ${esc(v.label)}
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="stage-showcase">
            <div class="stage-visual">
              <img id="mv-main-img" src="${esc(v0.src)}" alt="${esc(v0.label)}" data-lb-trigger="mv-views" data-lb-index="0" />
            </div>
            <div class="stage-side">
              <span class="mono" style="color:var(--ink-muted)" id="mv-index-label">视角 01 / 07</span>
              <h3 id="mv-title">${esc(v0.label)}</h3>
              <p id="mv-note">${esc(v0.note)}</p>
              <div>
                <span class="mono" style="display:block; color:var(--ink-muted); margin-bottom:0.55rem;">主要配色</span>
                <div class="swatch-row">
                  ${project.palette
                    .map(
                      (hex) => `<span class="swatch-item"><span class="swatch-dot" style="background:${hex}"></span>${hex}</span>`
                    )
                    .join('')}
                </div>
              </div>
              <p class="mono" style="color:var(--ink-muted); margin-top:0.4rem;">点击主图可以放大看细节</p>
            </div>
          </div>

          <div class="thumb-strip">
            ${project.views
              .map(
                (v, i) => `
              <button type="button" class="thumb-btn ${i === 0 ? 'is-active' : ''}" data-view-switch="${i}">
                <img src="${esc(v.src)}" alt="${esc(v.label)}" loading="lazy" />
                <span>${esc(v.label)}</span>
              </button>
            `
              )
              .join('')}
          </div>

          <div style="margin-top:2.8rem;">
            <span class="mono" style="display:block; color:var(--ink-muted); margin-bottom:1rem;">完整多视图总览与结构图纸</span>
            ${renderGalleryGrid(project.sheets, 'wp-sheets', true)}
          </div>
        </div>
      </section>
    `;
  }

  // 3. 校园银行卡 双版本切换
  if (project.exhibitType === 'version-switcher') {
    const cur = project.versions[0];
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">双版本对比切换</span>
              <h2 class="exhibit-title">浅色插画版 × 深色典藏版</h2>
            </div>
            <div class="switch-tabs" role="tablist">
              ${project.versions
                .map(
                  (v, i) => `
                <button type="button" class="switch-tab ${i === 0 ? 'is-active' : ''}" data-card-ver="${i}">
                  ${esc(v.label)}
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="stage-showcase">
            <div class="stage-visual">
              <img id="cv-main-img" src="${esc(cur.src)}" alt="${esc(cur.label)}" data-lb-trigger="card-versions" data-lb-index="0" />
            </div>
            <div class="stage-side">
              <span class="mono" style="color:var(--ink-muted)" id="cv-tagline">${esc(cur.tagline)}</span>
              <h3 id="cv-title">${esc(cur.label)}</h3>
              <p id="cv-desc">${esc(cur.description)}</p>
              <div>
                <span class="mono" style="display:block; color:var(--ink-muted); margin-bottom:0.55rem;">配色方案</span>
                <div class="swatch-row" id="cv-palette">
                  ${cur.palette
                    .map(
                      (hex) => `<span class="swatch-item"><span class="swatch-dot" style="background:${hex}"></span>${hex}</span>`
                    )
                    .join('')}
                </div>
              </div>
              <p class="mono" style="color:var(--ink-muted);">标准银行卡尺寸：85.60 × 53.98 mm · ≥300 dpi</p>
            </div>
          </div>

          <div style="margin-top:2.4rem;">
            <span class="mono" style="display:block; color:var(--ink-muted); margin-bottom:1rem;">两版并列展示</span>
            ${renderGalleryGrid(
              project.versions.map((v) => ({ src: v.src, caption: `${v.label} — ${v.tagline}` })),
              'card-versions',
              true
            )}
          </div>
        </div>
      </section>
    `;
  }

  // 4. 入画（含 AI 口令说明）
  if (project.exhibitType === 'ruhua-gallery') {
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="live-banner">
            <div>
              <span class="mono" style="color:var(--status-live)">线上可访问 · V17</span>
              <h3>直接打开「入画 · 私人美术馆」体验</h3>
              <p>可以逛 360° 虚拟画廊、浏览 45 幅世界名画，以及上传照片体验配色预览与 AI 重绘。</p>
            </div>
            <div class="hero-actions">
              <a href="${esc(project.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-on-dark">
                打开线上网站 ${externalIcon}
              </a>
              <a href="${esc(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-on-dark-outline">
                GitHub 代码 ${externalIcon}
              </a>
            </div>
          </div>

          ${
            project.passcodeNote
              ? `<div style="padding:1.3rem 1.55rem; background:var(--bg-surface); border:1px solid var(--border-hairline); border-left:3px solid var(--accent); border-radius:6px; margin-bottom:2.4rem;">
                  <span class="mono" style="color:var(--accent); display:block; margin-bottom:0.45rem;">关于网站「AI 重绘口令」的说明</span>
                  <p style="margin:0; color:var(--ink-secondary); font-size:0.92rem; line-height:1.78;">${esc(project.passcodeNote)}</p>
                </div>`
              : ''
          }

          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">UI 界面设计</span>
              <h2 class="exhibit-title">主要页面设计稿（6 版）</h2>
            </div>
          </div>
          ${renderGalleryGrid(project.uiGallery, 'rh-ui', false)}

          <div style="margin-top:3.2rem;">
            <div class="exhibit-head">
              <div>
                <span class="mono" style="color:var(--ink-muted)">Seedream 4.0 实测效果</span>
                <h2 class="exhibit-title">名画参考原作 × AI 重绘成品对照</h2>
              </div>
            </div>
            ${project.comparisons
              .map(
                (cmp, idx) => `
              <div style="margin-bottom:1.8rem;">
                <p class="mono" style="color:var(--ink-muted); margin:0 0 0.7rem;">${esc(cmp.title)}</p>
                <div class="compare-card">
                  <figure data-lb-trigger="rh-cmp" data-lb-index="${idx * 2}">
                    <img src="${esc(cmp.refSrc)}" alt="馆藏原作" loading="lazy" />
                    <figcaption>参考名画原作</figcaption>
                  </figure>
                  <figure data-lb-trigger="rh-cmp" data-lb-index="${idx * 2 + 1}">
                    <img src="${esc(cmp.resultSrc)}" alt="AI 重绘成品" loading="lazy" />
                    <figcaption>Seedream 4.0 重绘成品</figcaption>
                  </figure>
                </div>
              </div>
            `
              )
              .join('')}
          </div>

          <div style="margin-top:2.8rem;">
            <span class="mono" style="display:block; color:var(--ink-muted); margin-bottom:1rem;">更多生活习作样张</span>
            ${renderGalleryGrid(project.studies, 'rh-studies', true)}
          </div>
        </div>
      </section>
    `;
  }

  // 5. 惠安女 AIGC 原创音乐（纯 AIGC 音乐专场，特稿已移至内容与脚本）
  if (project.exhibitType === 'audio-showcase' || project.exhibitType === 'audio-editorial') {
    const t0 = project.tracks[0];
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">AIGC 原创音乐试听</span>
              <h2 class="exhibit-title">三首惠安女主题 AIGC 原声</h2>
            </div>
            ${
              project.relatedWritingId
                ? `<a href="#/project/${esc(project.relatedWritingId)}" class="switch-tab">阅读同主题人物特稿《头巾之外》 ${arrowIcon}</a>`
                : ''
            }
          </div>

          <div class="audio-editorial-grid">
            <div class="vinyl-player">
              <div class="vinyl-now">
                <div>
                  <span class="mono" style="color:#9E9990">正在播放 · AIGC 原创音乐</span>
                  <h3 id="audio-now-title">${esc(t0.title)}</h3>
                  <small id="audio-now-sub" style="color:#9E9990">${esc(t0.zhTitle)} — ${esc(t0.note)}</small>
                </div>
              </div>

              <div class="track-list">
                ${project.tracks
                  .map(
                    (tr, i) => `
                  <button type="button" class="track-row ${i === 0 ? 'is-active' : ''}" data-audio-track="${i}">
                    <div>
                      <strong>${esc(tr.num)} · ${esc(tr.title)}</strong>
                      <small>${esc(tr.zhTitle)} · ${esc(tr.note)}</small>
                    </div>
                    <span class="mono" style="color:#9E9990">播放</span>
                  </button>
                `
                  )
                  .join('')}
              </div>

              <audio id="editorial-audio" controls preload="none" src="${esc(t0.src)}">
                浏览器暂不支持音频播放。
              </audio>
            </div>

            <article class="article-card">
              <span class="mono" style="color:var(--ink-muted)">声音概念 · SOUND CONCEPT</span>
              <h3>石头 · 纸鹤 · 海潮</h3>
              <p>三首作品围绕惠安女田野采写中提取的三组核心意象独立创作：第一首《Folding the Stone》以低沉击打感呼应海边花岗岩劳作；第二首《Paper Cranes in Stone》用轻盈旋律对比坚硬石材，表现克制而坚定的自我选择；第三首《Tides of Jade》以潮汐推进收束，展现向海而生的开阔感。</p>
              <p style="color:var(--ink-muted); font-size:0.86rem;">注：同主题深度人物特稿《头巾之外》已独立收录至「05 · 内容与脚本 → 原创文字与深度文案精选」板块。</p>
              ${
                project.relatedWritingId
                  ? `<div style="margin-top:1.25rem;"><a href="#/project/${esc(project.relatedWritingId)}" class="btn-on-dark-outline">前往阅读《头巾之外》人物特稿 ${arrowIcon}</a></div>`
                  : ''
              }
            </article>
          </div>
        </div>
      </section>
    `;
  }

  // 6. AI 学习箱
  if (project.exhibitType === 'architecture') {
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">工作流程与支持平台</span>
              <h2 class="exhibit-title">怎么把视频和图文变成笔记？</h2>
            </div>
          </div>

          <div class="timeline-grid" style="grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); margin-bottom:2.4rem;">
            ${project.pipelineSteps
              .map(
                (s) => `
              <div class="timeline-card">
                <span class="mono" style="color:var(--accent)">${esc(s.step)}</span>
                <h4>${esc(s.title)}</h4>
                <p>${esc(s.desc)}</p>
              </div>
            `
              )
              .join('')}
          </div>

          <div class="discipline-list">
            ${project.platformMatrix
              .map(
                (m) => `
              <div class="discipline-row" style="grid-template-columns:minmax(0,1fr) 100px minmax(0,1.6fr); padding-inline:0;">
                <strong class="serif" style="font-size:1.15rem; font-weight:500;">${esc(m.platform)}</strong>
                <span class="status-badge is-live"><span class="status-dot"></span>${esc(m.status)}</span>
                <p style="margin:0; font-size:0.86rem; color:var(--ink-secondary);">${esc(m.detail)}</p>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </section>
    `;
  }

  // 7. 小可互动试玩 + 真实桌面实拍
  if (project.exhibitType === 'pet-playground') {
    const s0 = project.petStates[0];
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">真实程序素材试玩</span>
              <h2 class="exhibit-title">点下面按钮，看小可 9 种真实表情状态</h2>
            </div>
          </div>

          <div class="pet-stage">
            <div class="pet-preview-box">
              <img id="pet-img" src="${esc(s0.src)}" alt="${esc(s0.label)}" />
              <div class="pet-bubble" id="pet-bubble">${esc(s0.bubble)}</div>
              <span class="mono" style="color:#7F7970" id="pet-state-name">当前状态：${esc(s0.label)}</span>
            </div>

            <div>
              <p style="margin:0 0 1.2rem; color:var(--ink-secondary); font-size:0.92rem;">
                这里调用的是桌面程序里真实的透明 PNG 素材，还原平时在 Windows 桌面戳它、拖动和开番茄钟的效果。
              </p>
              <div class="pet-btn-grid">
                ${project.petStates
                  .map(
                    (st, i) => `
                  <button type="button" class="switch-tab ${i === 0 ? 'is-active' : ''}" data-pet-state="${i}">
                    ${esc(st.label)}
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <div style="margin-top:2.4rem;">
            <span class="mono" style="display:block; color:var(--ink-muted); margin-bottom:1rem;">真实桌面运行截图与程序动作帧表</span>
            ${renderGalleryGrid(project.gallery, 'xk-refs', false, true)}
          </div>
        </div>
      </section>
    `;
  }

  // 8. B 站内嵌播放（Her shore）
  if (project.exhibitType === 'bilibili-video') {
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="live-banner">
            <div>
              <span class="mono" style="color:var(--status-live)">哔哩哔哩在线观看 · BV1xbtW6UED9</span>
              <h3>观看《Her shore》她的海岸（完整成片）</h3>
              <p>2026“外研社·国才杯”短视频赛项“数说中国”参赛作品，时长 2 分 58 秒。</p>
            </div>
            <div class="hero-actions">
              <a href="${esc(project.bilibiliUrl)}" target="_blank" rel="noopener noreferrer" class="btn-on-dark">
                前往 B 站观看 ${externalIcon}
              </a>
            </div>
          </div>

          <div class="video-stage">
            <iframe
              src="https://player.bilibili.com/player.html?bvid=${esc(project.bvid)}&high_quality=1&danmaku=0&autoplay=0"
              title="${esc(project.title)}"
              style="width:100%; height:100%; border:0;"
              allowfullscreen="true"
              loading="lazy">
            </iframe>
          </div>
          <p class="video-fallback-note">如浏览器拦截第三方内嵌播放器，点上方「前往 B 站观看」即可直达原视频。</p>
        </div>
      </section>
    `;
  }

  // 9A. 原创脚本表格截图精选（按时间排序，完整表格截全）
  if (project.exhibitType === 'script-tables') {
    let runningIdx = 0;
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">按时间排序 · 完整表格截图（点击任意页灯箱放大细读）</span>
              <h2 class="exhibit-title">4 部实拍与竞赛分镜脚本表格</h2>
            </div>
            <div class="switch-tabs">
              ${project.scriptGroups
                .map((g) => {
                  const shortName =
                    g.id === 'one-crane'
                      ? '一鹤一程'
                      : g.id === 'chinese-autumn'
                        ? '中式秋天'
                        : g.id === 'eighth-beat'
                          ? '隔墙的第八拍'
                          : '三方联合团日活动';
                  return `<a href="#script-${esc(g.id)}" class="switch-tab" data-scroll-target="script-${esc(g.id)}">${esc(g.date)} · ${shortName}</a>`;
                })
                .join('')}
            </div>
          </div>

          <div class="script-timeline-stack">
            ${project.scriptGroups
              .map((g) => {
                const pagesHtml = g.pages
                  .map((pg) => {
                    const idx = runningIdx++;
                    return `
                      <figure class="script-sheet-card" data-lb-trigger="script-all" data-lb-index="${idx}" tabindex="0" role="button" aria-label="放大查看 ${esc(pg.caption)}">
                        <div class="script-sheet-frame">
                          <img src="${esc(pg.src)}" alt="${esc(pg.caption)}" loading="lazy" />
                        </div>
                        <figcaption>
                          <span>${esc(pg.caption)}</span>
                          <span class="mono" style="opacity:0.65;">点击放大</span>
                        </figcaption>
                      </figure>
                    `;
                  })
                  .join('');
                return `
                  <div class="script-group-block" id="script-${esc(g.id)}">
                    <div class="script-group-head">
                      <span class="script-date-pill mono">${esc(g.date)}</span>
                      <div>
                        <span class="mono" style="color:var(--accent)">${esc(g.tag)}</span>
                        <h3>${esc(g.title)}</h3>
                        <p class="script-group-meta">${esc(g.meta)}</p>
                      </div>
                    </div>
                    <p class="script-group-note">${esc(g.note)}</p>
                    <div class="script-sheets-grid ${g.pages.length === 2 ? 'cols-2' : ''}">
                      ${pagesHtml}
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      </section>
    `;
  }

  // 9B. 原创文字与深度文案精选（长文节选+展开/外链 + 个人公众号二维码 + 标注文案放大精读）
  if (project.exhibitType === 'writing-anthology') {
    const gzh = project.gzhCard;
    let copyImgIdx = 0;
    return `
      <section class="exhibit-section">
        <div class="container">
          <!-- 个人公众号名片与二维码 -->
          <div class="gzh-spotlight-card">
            <div class="gzh-info">
              <span class="mono" style="color:var(--accent)">个人原创微信公众号 · OFFICIAL ACCOUNT</span>
              <h3>${esc(gzh.name)}</h3>
              <p class="gzh-sub">${esc(gzh.tagline)}</p>
              <p class="gzh-desc">${esc(gzh.desc)}</p>
              <div class="hero-actions" style="margin-top:1.1rem;">
                <a href="${esc(gzh.articleUrl)}" target="_blank" rel="noopener noreferrer" class="btn-on-dark">
                  ${esc(gzh.articleTitle)} ${externalIcon}
                </a>
                <a href="#/project/editorial-douyin-ops" class="btn-on-dark-outline">
                  查看公众号视觉排版与运营数据 ${arrowIcon}
                </a>
              </div>
            </div>
            <figure class="gzh-qr-box" data-lb-single="${esc(gzh.qrSrc)}" data-lb-caption="个人原创公众号「${esc(gzh.name)}」二维码">
              <img src="${esc(gzh.qrSrc)}" alt="公众号波粒二象鲨二维码" loading="lazy" />
              <figcaption class="mono">微信扫码关注 · ${esc(gzh.name)}</figcaption>
            </figure>
          </div>

          <!-- 深度文字创作（散文 / 人物特稿 / 非虚构随笔） -->
          <div class="exhibit-head" style="margin-top:3rem;">
            <div>
              <span class="mono" style="color:var(--ink-muted)">原创文字作品 · 节选 + 完整版阅读 / 微信直达</span>
              <h2 class="exhibit-title">散文 · 深度人物特稿 · 人文随笔</h2>
            </div>
          </div>

          <div class="writing-articles-stack">
            ${project.articles
              .map(
                (art) => `
              <article class="article-card writing-piece-card">
                <div class="writing-piece-top">
                  <span class="mono" style="color:var(--accent)">${esc(art.genre)} · ${esc(art.date)}</span>
                  <span class="mono" style="color:var(--ink-muted)">${esc(art.meta)}</span>
                </div>
                <h3>${esc(art.title)}</h3>
                <blockquote class="writing-quote">${esc(art.quote)}</blockquote>
                <div class="writing-excerpt">
                  ${art.excerpt.map((para) => `<p>${esc(para)}</p>`).join('')}
                </div>
                ${
                  art.fullParagraphs && art.fullParagraphs.length
                    ? `<div class="writing-full-panel" id="full-${esc(art.id)}" hidden>
                        <div class="writing-full-divider mono">以下为完整深度节选 / 原文核心段落</div>
                        ${art.fullParagraphs.map((para) => `<p>${esc(para)}</p>`).join('')}
                      </div>`
                    : ''
                }
                <div class="writing-actions">
                  ${
                    art.fullParagraphs && art.fullParagraphs.length
                      ? `<button type="button" class="switch-tab" data-article-toggle="full-${esc(art.id)}" aria-expanded="false">展开阅读更多段落 ↓</button>`
                      : ''
                  }
                  ${
                    art.externalUrl
                      ? `<a href="${esc(art.externalUrl)}" target="_blank" rel="noopener noreferrer" class="btn-on-dark" style="padding:0.46rem 1.05rem; font-size:0.8rem;">${esc(art.externalLabel || '跳转阅读完整版')} ${externalIcon}</a>`
                      : ''
                  }
                </div>
              </article>
            `
              )
              .join('')}
          </div>

          <!-- 标注文案作品：放大文字片段精读（与视觉排版分离） -->
          <div class="exhibit-head" style="margin-top:3.4rem;">
            <div>
              <span class="mono" style="color:var(--ink-muted)">文案与排版分离展示 · 点击放大细读</span>
              <h2 class="exhibit-title">公众号与新闻原创文案 · 放大精读</h2>
            </div>
          </div>

          <div class="copy-highlights-stack">
            ${project.copyHighlights
              .map((item) => {
                const imgsHtml = item.images
                  .map((im) => {
                    const idx = copyImgIdx++;
                    return `
                      <figure class="copy-zoom-fig" data-lb-trigger="copy-all" data-lb-index="${idx}" tabindex="0" role="button" aria-label="放大查看 ${esc(im.caption)}">
                        <img src="${esc(im.src)}" alt="${esc(im.caption)}" loading="lazy" />
                        <figcaption>${esc(im.caption)}</figcaption>
                      </figure>
                    `;
                  })
                  .join('');
                return `
                  <div class="copy-highlight-row">
                    <div class="copy-highlight-text">
                      <span class="mono" style="color:var(--accent)">${esc(item.tag)}</span>
                      <h3>${esc(item.title)}</h3>
                      <p class="mono" style="color:var(--ink-muted); margin:0 0 1rem;">${esc(item.meta)}</p>
                      <blockquote class="writing-quote">${esc(item.quote)}</blockquote>
                      <p style="color:var(--ink-secondary); font-size:0.9rem; line-height:1.8;">${esc(item.note)}</p>
                    </div>
                    <div class="copy-zoom-grid ${item.images.length === 1 ? 'is-single' : ''}">
                      ${imgsHtml}
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      </section>
    `;
  }

  // 9C. 旧版脚本文字回退
  if (project.exhibitType === 'scripts-reader') {
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">剧本与执行分镜节选</span>
              <h2 class="exhibit-title">三份代表性脚本节选</h2>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr; gap:1.4rem;">
            ${project.scripts
              .map(
                (sc) => `
              <article class="article-card">
                <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.5rem;">
                  <span class="mono" style="color:var(--accent)">${esc(sc.tag)}</span>
                  <span class="mono" style="color:var(--ink-muted)">${esc(sc.meta)}</span>
                </div>
                <h3 style="margin-top:0.5rem;">${esc(sc.title)}</h3>
                <blockquote style="margin:0 0 1rem; padding:0.8rem 1.05rem; background:var(--bg-stone); border-left:2px solid var(--accent); color:var(--ink-primary); font-size:0.94rem;">
                  ${esc(sc.highlight)}
                </blockquote>
                <p style="margin:0;">${esc(sc.body)}</p>
              </article>
            `
              )
              .join('')}
          </div>
        </div>
      </section>
    `;
  }

  // 10. 单视频 / 多视频 / 拼贴动态 / 自媒体运营 / 横向分镜练习
  if (project.exhibitType === 'video') {
    const src = resolveVideoSrc(project, site);
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">影院播放</span>
              <h2 class="exhibit-title">点击观看完整成片</h2>
            </div>
          </div>
          ${renderVideoBlock('', project.poster || project.cover, src, '支持点击播放与拖动进度条。')}
          ${project.gallery ? `<div style="margin-top:2.4rem;"><span class="mono" style="display:block; color:var(--ink-muted); margin-bottom:1rem;">封面与片中剧照</span>${renderGalleryGrid(project.gallery, 'vid-gal', false)}</div>` : ''}
        </div>
      </section>
    `;
  }

  if (project.exhibitType === 'video-multi') {
    const alice = project.aliceStudy;
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">AIGC 动态视频练习 · 5 支可播</span>
              <h2 class="exhibit-title">多风格动态视频练习（点击播放）</h2>
            </div>
          </div>
          ${project.videos
            .map((v) => renderVideoBlock(v.title, v.poster, resolveVideoSrc(v, site), v.note))
            .join('')}

          ${
            alice
              ? `<div style="margin-top:3.4rem; padding-top:2.4rem; border-top:1px solid var(--border-hairline);">
                  <div class="exhibit-head">
                    <div>
                      <span class="mono" style="color:var(--accent)">${esc(alice.subtitle)}</span>
                      <h2 class="exhibit-title">${esc(alice.title)}</h2>
                    </div>
                  </div>
                  <p style="color:var(--ink-secondary); max-width:68ch; margin:0 0 1.4rem;">${esc(alice.description)}</p>
                  ${renderFilmstrip(alice.frames, 'alice-frames')}
                </div>`
              : ''
          }
        </div>
      </section>
    `;
  }

  if (project.exhibitType === 'collage-motion') {
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">动态与静态拼贴</span>
              <h2 class="exhibit-title">动态拼贴 × 静态拼贴和海报</h2>
            </div>
          </div>
          ${renderVideoBlock(project.motionVideo.caption, project.motionVideo.poster, project.motionVideo.videoUrl, '点击即可播放动态拼贴效果。')}
          <div style="margin-top:2.4rem;">
            ${renderGalleryGrid(project.gallery, 'collage-gal', false)}
          </div>
        </div>
      </section>
    `;
  }

  if (project.exhibitType === 'ops-editorial') {
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">账号数据复盘与视觉排版（纯文字与文案作品见「原创文字与深度文案精选」）</span>
              <h2 class="exhibit-title">抖音 / 小红书运营数据 × 公众号视觉排版</h2>
            </div>
            <a href="#/project/writing-editorial" class="switch-tab">查看原创文字与文案精选 ${arrowIcon}</a>
          </div>
          <div class="metrics-grid">
            ${project.metrics
              .map(
                (m) => `
              <div class="metric-card">
                <div class="metric-value">${esc(m.value)}</div>
                <div class="metric-label">${esc(m.label)}</div>
              </div>
            `
              )
              .join('')}
          </div>
          ${renderGalleryGrid(project.gallery, 'ops-gal', false, true)}
        </div>
      </section>
    `;
  }

  if (project.gallery && project.gallery.length) {
    // Use horizontal pop-out filmstrip for Memory Deletion Service & Alice 10s storyboard exercises!
    if (project.id === 'memory-deletion-service' || project.id === 'alice-style-rd') {
      return `
        <section class="exhibit-section">
          <div class="container">
            <div class="exhibit-head">
              <div>
                <span class="mono" style="color:var(--ink-muted)">横向胶片分镜条 · 悬停浮起 · 点击灯箱放大</span>
                <h2 class="exhibit-title">关键帧与设定序列（${project.gallery.length} 张）</h2>
              </div>
            </div>
            ${renderFilmstrip(project.gallery, 'proj-gal')}
          </div>
        </section>
      `;
    }
    const isTall = project.id === 'hiv-science-comics';
    return `
      <section class="exhibit-section">
        <div class="container">
          <div class="exhibit-head">
            <div>
              <span class="mono" style="color:var(--ink-muted)">图片画廊 · 点击可放大</span>
              <h2 class="exhibit-title">全部图片（${project.gallery.length} 张）</h2>
            </div>
          </div>
          ${renderGalleryGrid(project.gallery, 'proj-gal', project.gallery.length <= 4, isTall)}
        </div>
      </section>
    `;
  }

  return '';
}

export function renderProjectDetail(site, projects, project) {
  const idx = projects.findIndex((p) => p.id === project.id);
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];

  // Ambient muted looping video in hero for selected motion projects (like Xiaohongshu 2.0!)
  const ambientVideoMap = {
    'memory-repair-shop': './assets/media/memory-shop-s01-test.mp4',
    'aigc-motion-reel': './assets/media/aigc-ancient-moon.mp4',
    'visual-collage-poster': './assets/media/dynamic-collage-01.mp4',
  };
  const ambientSrc = ambientVideoMap[project.id] || '';
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let heroBg = '';
  let heroControls = '';
  if (ambientSrc && !prefersReduced) {
    heroBg = `<video id="cinema-ambient-video" src="${esc(ambientSrc)}" poster="${esc(project.cover)}" autoplay loop muted playsinline></video>`;
    heroControls = `
      <div class="cinema-hero-controls">
        <button type="button" class="cinema-glass-btn" id="hero-mute-btn">已静音 · 点击开声</button>
        <button type="button" class="cinema-glass-btn" id="hero-fs-btn">全屏观看</button>
      </div>
    `;
  } else if (!project.isDiagramCover && !project.isScriptCover) {
    heroBg = `<img src="${esc(project.cover)}" alt="${esc(project.title)}" />`;
    heroControls = `
      <div class="cinema-hero-controls">
        <button type="button" class="cinema-glass-btn" data-lb-single="${esc(project.cover)}" data-lb-caption="${esc(project.heroCaption || project.title)}">放大头图</button>
      </div>
    `;
  }

  return `
    <article>
      <!-- 2.0 Full-Bleed Dark Cinema Hero -->
      <section class="cinema-hero">
        <div class="cinema-hero-media">${heroBg}</div>
        <div class="cinema-hero-scrim"></div>
        ${heroControls}

        <div class="container">
          <div class="cinema-hero-content">
            <a href="#/works" class="back-link">← 返回作品集展厅</a>
            <div class="work-meta-row" style="justify-content:flex-start; gap:0.85rem;">
              <span class="mono" style="color:#B9B4AA">${esc(project.index)} / ${esc(getCategoryLabel(site, project.category))}</span>
              ${renderStatusBadge(project)}
            </div>

            <h1 class="detail-title">${esc(project.title)}</h1>
            <p class="detail-subtitle">${esc(project.subtitle)}</p>
            ${project.id === 'scent-of-moods' ? `<a class="btn-on-dark" style="margin-top:1rem" href="${esc(project.liveUrl)}" target="_blank" rel="noopener noreferrer">体验情绪气味台 ${externalIcon}</a>` : ''}

            <div class="cinema-tools-row">
              ${(project.tools || []).map((t) => `<span class="cinema-tool-pill">${esc(t)}</span>`).join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- Meta Strip + Narrative -->
      <section class="container">
        <div class="detail-meta-strip">
          <div>
            <span class="meta-cell-label mono">时间</span>
            <div class="meta-cell-value">${esc(project.year)}</div>
          </div>
          <div>
            <span class="meta-cell-label mono">我的职责</span>
            <div class="meta-cell-value">${esc(project.role)}</div>
          </div>
          <div>
            <span class="meta-cell-label mono">使用工具</span>
            <div class="meta-cell-value">${(project.tools || []).map(esc).join(' · ')}</div>
          </div>
          <div>
            <span class="meta-cell-label mono">状态</span>
            <div class="meta-cell-value">${esc(project.statusLabel)}</div>
          </div>
        </div>

        <div class="detail-body-grid">
          <div class="narrative-block">
            <h2>01 · 为什么做这个项目</h2>
            <p>${esc(project.background)}</p>
          </div>
          <div class="narrative-block">
            <h2>02 · 我负责的部分</h2>
            <p>${esc(project.role)}</p>
          </div>
          <div class="narrative-block">
            <h2>03 · 大致制作过程</h2>
            <p>${esc(project.process)}</p>
          </div>
          <div class="narrative-block">
            <h2>04 · 现在的成果与进度</h2>
            <p>${esc(project.outcome)}</p>
          </div>
        </div>
      </section>

      ${renderBespokeExhibit(project, site)}

      <!-- 上下项目切换 -->
      <nav class="container project-pager" aria-label="上下项目导航">
        <a href="#/project/${esc(prev.id)}" class="pager-link">
          <span class="mono" style="color:var(--ink-muted)">← 上一个作品</span>
          <strong>${esc(prev.title)}</strong>
        </a>
        <a href="#/project/${esc(next.id)}" class="pager-link is-next">
          <span class="mono" style="color:var(--ink-muted)">下一个作品 →</span>
          <strong>${esc(next.title)}</strong>
        </a>
      </nav>
    </article>
  `;
}
