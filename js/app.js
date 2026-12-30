(() => {
  'use strict';

  const config = window.PORTFOLIO_CONFIG || {
    githubUsername: 'Gert-Steyn',
    displayName: 'Gert Steyn',
    initials: 'GS',
    role: 'Software Developer',
    tagline: 'Building software and open-source projects.',
    featuredProjects: [],
  };

  const CACHE_KEY = `portfolio_gh_${config.githubUsername}_v1`;
  const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

  const ACCENT_PALETTE = [
    { name: 'coral',  grad: 'linear-gradient(180deg, #ff6282, #ff315c)', solid: '#ff4b72', glow: 'rgba(255, 58, 100, 0.42)', cls: 'glow-coral' },
    { name: 'amber',  grad: 'linear-gradient(180deg, #ffc132, #ff8614)', solid: '#ff9d22', glow: 'rgba(255, 148, 30, 0.42)', cls: 'glow-amber' },
    { name: 'yellow', grad: 'linear-gradient(180deg, #ffe94d, #ffc414)', solid: '#ffd629', glow: 'rgba(255, 214, 41, 0.38)', cls: 'glow-amber' },
    { name: 'lime',   grad: 'linear-gradient(180deg, #a9ff3f, #3ee567)', solid: '#5ae85c', glow: 'rgba(84, 232, 102, 0.4)',  cls: 'glow-lime' },
    { name: 'cyan',   grad: 'linear-gradient(180deg, #00e8ff, #00b8d9)', solid: '#00d2eb', glow: 'rgba(0, 218, 240, 0.4)',   cls: 'glow-cyan' },
    { name: 'blue',   grad: 'linear-gradient(180deg, #3ec0ff, #3868ff)', solid: '#3b8bff', glow: 'rgba(58, 134, 255, 0.42)', cls: 'glow-blue' },
    { name: 'purple', grad: 'linear-gradient(180deg, #a464ff, #6445ff)', solid: '#8956ff', glow: 'rgba(126, 82, 255, 0.42)', cls: 'glow-purple' },
  ];

  const LANG_COLORS = {
    JavaScript: '#ffd629',
    TypeScript: '#3b8bff',
    Python: '#00d2eb',
    Go: '#00e8ff',
    Rust: '#ff8614',
    HTML: '#ff4b72',
    CSS: '#a464ff',
    Shell: '#5ae85c',
    C: '#8b95a8',
    'C++': '#ff6282',
    'C#': '#9f64ff',
    Java: '#ffb020',
    Kotlin: '#a464ff',
    Swift: '#ff6e40',
    Dart: '#00c8ff',
    Vue: '#48e565',
    Svelte: '#ff5233',
  };

  const state = {
    profile: null,
    items: [],
    search: '',
    language: 'All',
    sort: 'updated',
    chartMode: 'recent',
    hideForks: true,
    featuredOnly: false,
    apiStatus: 'loading',
  };

  const $ = (id) => document.getElementById(id);

  /* ==========================================================================
     Theme & Accent Persistence
     ========================================================================== */
  function initThemeAndAccent() {
    const savedTheme = localStorage.getItem('portfolio_theme') || 'dark';
    const savedAccent = localStorage.getItem('portfolio_accent') || 'cyan';
    applyTheme(savedTheme, false);
    applyAccent(savedAccent, false);
  }

  function applyTheme(theme, notify = true) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('portfolio_theme', theme);
    const toggle = $('darkModeToggle');
    if (toggle) toggle.checked = theme === 'dark';

    const icon = $('themeIconSvg');
    if (icon) {
      icon.innerHTML =
        theme === 'dark'
          ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />'
          : '<circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />';
    }

    if (notify) {
      showToast(
        theme === 'dark' ? 'Dark Mode' : 'Light Mode',
        `Switched to ${theme} neumorphic theme.`,
        'lime'
      );
    }
  }

  function applyAccent(accent, notify = true) {
    document.documentElement.setAttribute('data-accent', accent);
    localStorage.setItem('portfolio_accent', accent);
    document.querySelectorAll('[data-accent-pick]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.accentPick === accent);
    });
    if (notify) {
      showToast('Accent Updated', `Active highlight set to ${accent}.`, 'lime');
    }
  }

  /* ==========================================================================
     Toast Notifications
     ========================================================================== */
  function showToast(title, message, variant = 'lime') {
    const stack = $('toastStack');
    if (!stack) return;

    const toast = document.createElement('div');
    toast.className = 'toast';

    const iconClass = variant === 'amber' ? 'glow-amber' : 'glow-lime';
    const iconSvg =
      variant === 'amber'
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

    toast.innerHTML = `
      <div class="toast-icon ${iconClass}">${iconSvg}</div>
      <div>
        <div class="toast-title">${escapeHtml(title)}</div>
        <div class="toast-msg">${escapeHtml(message)}</div>
      </div>
    `;

    stack.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'opacity 200ms ease, transform 200ms ease';
      setTimeout(() => toast.remove(), 220);
    }, 3000);
  }

  /* ==========================================================================
     GitHub API Fetch + Hybrid Merge with Curated Featured Projects
     ========================================================================== */
  async function loadGitHubData(forceRefresh = false) {
    renderSkeletons();

    let cached = null;
    if (!forceRefresh) {
      try {
        const raw = sessionStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Date.now() - parsed.ts < CACHE_TTL_MS) {
            cached = parsed;
          }
        }
      } catch (_) {}
    }

    if (cached) {
      state.profile = cached.profile;
      state.items = mergeProjects(cached.repos);
      state.apiStatus = 'live';
      renderAll();
      return;
    }

    try {
      const userUrl = `https://api.github.com/users/${encodeURIComponent(config.githubUsername)}`;
      const reposUrl = `https://api.github.com/users/${encodeURIComponent(config.githubUsername)}/repos?sort=updated&per_page=100`;

      const [userRes, reposRes] = await Promise.all([
        fetch(userUrl, { headers: { Accept: 'application/vnd.github+json' } }),
        fetch(reposUrl, { headers: { Accept: 'application/vnd.github+json' } }),
      ]);

      if (!userRes.ok || !reposRes.ok) {
        throw new Error(`GitHub API returned ${userRes.status}/${reposRes.status}`);
      }

      const [profile, repos] = await Promise.all([userRes.json(), reposRes.json()]);
      state.profile = profile;
      state.items = mergeProjects(Array.isArray(repos) ? repos : []);
      state.apiStatus = 'live';

      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), profile, repos }));
      } catch (_) {}

      renderAll();
      if (forceRefresh) {
        showToast('Synced with GitHub', `Loaded ${state.items.length} projects for @${config.githubUsername}.`, 'lime');
      }
    } catch (err) {
      console.warn('GitHub API fetch failed, using curated config:', err);
      state.profile = null;
      state.items = mergeProjects([]);
      state.apiStatus = 'fallback';
      renderAll();
      if (forceRefresh) {
        showToast('Offline / Rate-limited', 'Showing curated projects from config.js.', 'amber');
      }
    }
  }

  function mergeProjects(apiRepos) {
    const featuredList = Array.isArray(config.featuredProjects) ? config.featuredProjects : [];
    const byName = new Map();

    // Index GitHub repos by lowercase name
    const repoMap = new Map();
    apiRepos.forEach((r) => {
      if (r && r.name) repoMap.set(r.name.toLowerCase(), r);
    });

    // 1. Add curated featured projects first (enriched with live GitHub stats if matched)
    featuredList.forEach((feat, idx) => {
      const key = (feat.repo || feat.title || `featured-${idx}`).toLowerCase();
      const gh = feat.repo ? repoMap.get(feat.repo.toLowerCase()) : null;

      byName.set(key, {
        id: key,
        name: feat.title || (gh ? gh.name : 'Untitled Project'),
        repoName: feat.repo || (gh ? gh.name : ''),
        tagline: feat.tagline || '',
        description: feat.description || (gh && gh.description) || 'Featured project in my portfolio.',
        language: feat.language || (gh && gh.language) || 'Other',
        topics: (feat.topics && feat.topics.length ? feat.topics : (gh && gh.topics)) || [],
        stars: gh ? gh.stargazers_count || 0 : feat.stars || 0,
        forks: gh ? gh.forks_count || 0 : feat.forks || 0,
        updatedAt: gh ? gh.pushed_at || gh.updated_at : new Date().toISOString(),
        isFork: gh ? Boolean(gh.fork) : false,
        isFeatured: true,
        status: feat.status || 'Featured',
        accent: feat.accent || ACCENT_PALETTE[idx % ACCENT_PALETTE.length].name,
        repoUrl: feat.repoUrl || (gh ? gh.html_url : `https://github.com/${config.githubUsername}`),
        demoUrl: feat.demoUrl || (gh && gh.homepage ? gh.homepage : ''),
        openIssues: gh ? gh.open_issues_count || 0 : 0,
        license: gh && gh.license ? gh.license.spdx_id : '',
      });
    });

    // 2. Add remaining GitHub repos
    apiRepos.forEach((gh, idx) => {
      const key = gh.name.toLowerCase();
      if (byName.has(key)) return;

      byName.set(key, {
        id: key,
        name: gh.name,
        repoName: gh.name,
        tagline: '',
        description: gh.description || 'No description provided yet — explore the source code on GitHub.',
        language: gh.language || 'Other',
        topics: Array.isArray(gh.topics) ? gh.topics : [],
        stars: gh.stargazers_count || 0,
        forks: gh.forks_count || 0,
        updatedAt: gh.pushed_at || gh.updated_at || new Date().toISOString(),
        isFork: Boolean(gh.fork),
        isFeatured: false,
        status: gh.archived ? 'Archived' : gh.fork ? 'Fork' : 'Active',
        accent: ACCENT_PALETTE[(idx + featuredList.length) % ACCENT_PALETTE.length].name,
        repoUrl: gh.html_url,
        demoUrl: gh.homepage || '',
        openIssues: gh.open_issues_count || 0,
        license: gh.license ? gh.license.spdx_id : '',
      });
    });

    return Array.from(byName.values());
  }

  /* ==========================================================================
     Renderers
     ========================================================================== */
  function renderSkeletons() {
    const grid = $('repoGrid');
    if (!grid) return;
    grid.innerHTML = Array.from({ length: 6 })
      .map(
        () => `
      <div class="repo-card" style="pointer-events:none;">
        <div class="skeleton" style="height:26px; width:65%;"></div>
        <div class="skeleton" style="height:48px; width:100%;"></div>
        <div class="skeleton" style="height:22px; width:45%;"></div>
      </div>`
      )
      .join('');
  }

  function renderAll() {
    renderProfile();
    renderKPIs();
    renderFocusRing();
    renderBarChart();
    renderDonut();
    renderFeaturedList();
    renderSpotlight();
    renderLanguageChips();
    renderRepoGrid();
  }

  function renderProfile() {
    const gh = state.profile;
    const name = (gh && gh.name) || config.displayName || config.githubUsername;
    $('profileHeading').textContent = name;
    $('profileRole').textContent = config.role || 'Software Developer';
    $('profileStatus').textContent =
      gh && gh.location ? `${gh.location} · ${config.statusText || 'Building'}` : config.statusText || 'Building on GitHub';

    const avatarBadge = $('avatarBadge');
    avatarBadge.href = (gh && gh.html_url) || config.links.github;
    if (gh && gh.avatar_url) {
      avatarBadge.innerHTML = `<img src="${gh.avatar_url}" alt="${escapeHtml(name)}" />`;
    } else {
      $('avatarInitials').textContent = config.initials || name.slice(0, 2).toUpperCase();
    }

    const bio = (gh && gh.bio) || config.tagline;
    $('connectBio').textContent = bio;

    // Connect action buttons
    const actions = $('connectActions');
    const btns = [];
    btns.push(
      `<a href="${escapeAttr((gh && gh.html_url) || config.links.github)}" target="_blank" rel="noopener noreferrer" class="btn-glow btn-glow-accent">GitHub Profile</a>`
    );
    if (config.links && config.links.linkedin) {
      btns.push(
        `<a href="${escapeAttr(config.links.linkedin)}" target="_blank" rel="noopener noreferrer" class="btn-neu">LinkedIn</a>`
      );
    }
    if (config.email) {
      btns.push(
        `<button type="button" class="btn-neu" id="copyEmailBtn">Copy Email</button>`
      );
    }
    actions.innerHTML = btns.join('');

    const copyBtn = $('copyEmailBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(config.email);
          showToast('Email Copied', config.email, 'lime');
        } catch (_) {
          showToast('Email', config.email, 'lime');
        }
      });
    }
  }

  function renderKPIs() {
    const visibleItems = state.items.filter((r) => !state.hideForks || !r.isFork);
    const totalRepos = state.profile && typeof state.profile.public_repos === 'number'
      ? Math.max(state.profile.public_repos, state.items.length)
      : state.items.length;
    const totalStars = visibleItems.reduce((sum, r) => sum + r.stars, 0);
    const langs = new Set(visibleItems.map((r) => r.language).filter((l) => l && l !== 'Other'));
    const featuredCount = state.items.filter((r) => r.isFeatured).length;

    $('kpiRepos').textContent = totalRepos;
    $('kpiStars').textContent = totalStars;
    $('kpiLanguages').textContent = langs.size || 1;
    $('kpiFeatured').textContent = featuredCount;
  }

  function renderFocusRing() {
    const items = state.items;
    const originalCount = items.filter((r) => !r.isFork).length;
    const pct = items.length ? Math.round((originalCount / items.length) * 100) : 100;

    const circumference = 2 * Math.PI * 72; // r=72 -> 452.39
    const offset = circumference - (pct / 100) * circumference;

    $('ringValue').textContent = `${pct}%`;
    $('ringCaption').textContent = `${originalCount} original`;
    requestAnimationFrame(() => {
      $('ringProgress').style.strokeDashoffset = offset.toFixed(2);
    });
  }

  function renderBarChart() {
    const container = $('barChart');
    if (!container) return;

    const baseItems = state.items.filter((r) => !state.hideForks || !r.isFork);
    let bars = [];

    if (state.chartMode === 'languages') {
      const counts = {};
      baseItems.forEach((r) => {
        const l = r.language || 'Other';
        counts[l] = (counts[l] || 0) + 1;
      });
      bars = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 7)
        .map(([lang, count]) => ({
          label: lang.slice(0, 5),
          fullLabel: lang,
          value: count,
          display: `${count} repo${count === 1 ? '' : 's'}`,
          onClick: () => {
            state.language = lang;
            renderLanguageChips();
            renderRepoGrid();
            $('projects').scrollIntoView({ behavior: 'smooth' });
          },
        }));
    } else if (state.chartMode === 'stars') {
      bars = [...baseItems]
        .sort((a, b) => b.stars - a.stars || new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 7)
        .map((r) => ({
          label: shortName(r.name),
          fullLabel: r.name,
          value: Math.max(r.stars, 1),
          display: `★ ${r.stars}`,
          onClick: () => openProjectModal(r),
        }));
    } else {
      // Recent activity: score by recency across latest 7 repos
      bars = [...baseItems]
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 7)
        .reverse()
        .map((r, i, arr) => ({
          label: shortName(r.name),
          fullLabel: r.name,
          value: Math.max(25, Math.round(((i + 1) / arr.length) * 100) + Math.min(r.stars * 5, 25)),
          display: formatRelativeDate(r.updatedAt),
          onClick: () => openProjectModal(r),
        }));
    }

    if (!bars.length) {
      container.innerHTML = `<div style="grid-column:1/-1; text-align:center; color:var(--text-muted); font-size:0.85rem; padding-bottom:40px;">No repositories to display</div>`;
      return;
    }

    const maxVal = Math.max(...bars.map((b) => b.value), 1);
    container.style.gridTemplateColumns = `repeat(${bars.length}, minmax(0, 1fr))`;
    container.innerHTML = '';

    bars.forEach((bar, idx) => {
      const palette = ACCENT_PALETTE[idx % ACCENT_PALETTE.length];
      const heightPct = Math.max(16, Math.round((bar.value / maxVal) * 100));

      const col = document.createElement('div');
      col.className = 'bar-col';
      col.title = `${bar.fullLabel}: ${bar.display}`;
      col.innerHTML = `
        <span class="bar-value-tip">${escapeHtml(bar.display)}</span>
        <div class="bar-track">
          <div class="bar-pill" style="height: ${heightPct}%; background: ${palette.grad}; box-shadow: 0 4px 16px ${palette.glow};"></div>
        </div>
        <span class="bar-label">${escapeHtml(bar.label)}</span>
      `;
      col.addEventListener('click', bar.onClick);
      container.appendChild(col);
    });
  }

  function renderDonut() {
    const svg = $('donutSvg');
    const legend = $('donutLegend');
    const baseItems = state.items.filter((r) => !state.hideForks || !r.isFork);

    const counts = {};
    baseItems.forEach((r) => {
      const lang = r.language || 'Other';
      counts[lang] = (counts[lang] || 0) + 1;
    });

    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const top = entries.slice(0, 5);
    const total = top.reduce((s, [, c]) => s + c, 0) || 1;

    $('donutTotal').textContent = entries.length || 0;
    $('donutSub').textContent = top[0] ? top[0][0] : 'languages';

    const radius = 62;
    const circumference = 2 * Math.PI * radius;
    const gap = top.length > 1 ? 6 : 0;
    let offset = 0;

    const paletteOrder = ['#8956ff', '#ff4b72', '#ffd629', '#00d2eb', '#5ae85c'];

    svg.innerHTML = top
      .map(([lang, count], i) => {
        const segLen = Math.max(4, (count / total) * circumference - gap);
        const color = LANG_COLORS[lang] || paletteOrder[i % paletteOrder.length];
        const circle = `
          <circle
            cx="80" cy="80" r="${radius}"
            fill="none"
            stroke="${color}"
            stroke-width="14"
            stroke-dasharray="${segLen.toFixed(2)} ${(circumference - segLen).toFixed(2)}"
            stroke-dashoffset="${(-offset).toFixed(2)}"
            stroke-linecap="butt"
          />`;
        offset += segLen + gap;
        return circle;
      })
      .join('');

    legend.innerHTML = top
      .map(([lang, count], i) => {
        const color = LANG_COLORS[lang] || paletteOrder[i % paletteOrder.length];
        return `
          <button type="button" class="legend-item" data-lang-filter="${escapeAttr(lang)}">
            <span class="legend-dot" style="background:${color};"></span>
            <span>${escapeHtml(lang)} (${count})</span>
          </button>`;
      })
      .join('');

    legend.querySelectorAll('[data-lang-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.language = btn.dataset.langFilter;
        renderLanguageChips();
        renderRepoGrid();
        $('projects').scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  function renderFeaturedList() {
    const list = $('featuredList');
    const featured = state.items.filter((r) => r.isFeatured);
    const others = state.items
      .filter((r) => !r.isFeatured && !r.isFork)
      .sort((a, b) => b.stars - a.stars || new Date(b.updatedAt) - new Date(a.updatedAt));
    const displayItems = [...featured, ...others].slice(0, 3);

    if (!displayItems.length) {
      list.innerHTML = `<div style="color:var(--text-muted); font-size:0.88rem; padding:12px 0;">Add projects in <code>js/config.js</code> to highlight them here.</div>`;
      return;
    }

    list.innerHTML = '';
    displayItems.forEach((item, idx) => {
      const iconCls = getGlowClass(item.accent, idx);
      const row = document.createElement('div');
      row.className = 'featured-row';
      row.innerHTML = `
        <div class="featured-row-left">
          <div class="glow-icon ${iconCls}" style="width:40px; height:40px; border-radius:12px; font-weight:800; font-size:0.85rem;">
            ${escapeHtml(item.name.slice(0, 2).toUpperCase())}
          </div>
          <div class="featured-row-info">
            <div class="featured-row-title">${escapeHtml(item.name)}</div>
            <div class="featured-row-meta">${escapeHtml(item.language)} · ${escapeHtml(formatRelativeDate(item.updatedAt))}</div>
          </div>
        </div>
        <div class="featured-row-stat">${item.stars > 0 ? `★ ${item.stars}` : escapeHtml(item.status)}</div>
      `;
      row.addEventListener('click', () => openProjectModal(item));
      list.appendChild(row);
    });
  }

  function renderSpotlight() {
    const sp = config.spotlight || {};
    let matchedRepo = null;
    if (sp.repo) {
      matchedRepo = state.items.find((r) => r.repoName.toLowerCase() === sp.repo.toLowerCase());
    } else if (state.items.length > 1) {
      // Auto-pick highest-starred non-portfolio repo if available
      const sorted = [...state.items]
        .filter((r) => !r.isFork && r.repoName.toLowerCase() !== `${config.githubUsername}.github.io`.toLowerCase())
        .sort((a, b) => b.stars - a.stars || new Date(b.updatedAt) - new Date(a.updatedAt));
      if (sorted[0]) matchedRepo = sorted[0];
    }

    if (matchedRepo) {
      $('spotlightKicker').textContent = sp.kicker || 'Featured Spotlight';
      $('spotlightTitle').textContent = matchedRepo.name;
      $('spotlightDesc').textContent = matchedRepo.description;
      $('spotlightBarFill').style.width = `${Math.min(100, Math.max(45, 55 + matchedRepo.stars * 5))}%`;
      $('spotlightProgressLabel').textContent = `${matchedRepo.language} · ★ ${matchedRepo.stars} · ${formatRelativeDate(matchedRepo.updatedAt)}`;
      const link = $('spotlightLink');
      link.href = matchedRepo.demoUrl || matchedRepo.repoUrl;
      link.textContent = matchedRepo.demoUrl ? 'Live Demo →' : 'View Code →';
    } else {
      $('spotlightKicker').textContent = sp.kicker || 'Featured Spotlight';
      $('spotlightTitle').textContent = sp.title || 'Project Portfolio';
      $('spotlightDesc').textContent = sp.description || '';
      $('spotlightBarFill').style.width = `${sp.progressPercent || 80}%`;
      $('spotlightProgressLabel').textContent = sp.progressLabel || 'Live GitHub Sync';
      const link = $('spotlightLink');
      link.href = sp.ctaUrl || config.links.github;
      link.textContent = `${sp.ctaLabel || 'Explore'} →`;
    }
  }

  function renderLanguageChips() {
    const container = $('languageChips');
    const counts = {};
    state.items
      .filter((r) => !state.hideForks || !r.isFork)
      .forEach((r) => {
        if (r.language && r.language !== 'Other') {
          counts[r.language] = (counts[r.language] || 0) + 1;
        }
      });

    const langs = ['All', ...Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 8)];
    if (!langs.includes(state.language)) state.language = 'All';

    container.innerHTML = langs
      .map(
        (lang) => `
        <button type="button" class="filter-chip ${state.language === lang ? 'is-active' : ''}" data-chip-lang="${escapeAttr(lang)}">
          ${escapeHtml(lang)}${lang !== 'All' && counts[lang] ? ` · ${counts[lang]}` : ''}
        </button>`
      )
      .join('');

    container.querySelectorAll('[data-chip-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.language = btn.dataset.chipLang;
        renderLanguageChips();
        renderRepoGrid();
      });
    });
  }

  function renderRepoGrid() {
    const grid = $('repoGrid');
    const query = state.search.trim().toLowerCase();

    let list = state.items.filter((item) => {
      if (state.hideForks && item.isFork) return false;
      if (state.featuredOnly && !item.isFeatured) return false;
      if (state.language !== 'All' && item.language !== state.language) return false;
      if (query) {
        const hay = `${item.name} ${item.description} ${item.language} ${item.topics.join(' ')}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (state.sort === 'stars') return b.stars - a.stars || new Date(b.updatedAt) - new Date(a.updatedAt);
      if (state.sort === 'name') return a.name.localeCompare(b.name);
      // Featured pinned slightly ahead when sorting by updated
      if (a.isFeatured !== b.isFeatured && !query) return a.isFeatured ? -1 : 1;
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });

    $('repoCountPill').textContent = `${list.length} shown`;

    if (!list.length) {
      grid.innerHTML = `
        <div class="neu-card empty-state">
          <h3>No matching projects</h3>
          <p>Try clearing your search query or switching off a filter toggle.</p>
        </div>`;
      return;
    }

    grid.innerHTML = '';
    list.forEach((item, idx) => {
      const card = document.createElement('article');
      card.className = 'repo-card';

      const iconCls = getGlowClass(item.accent, idx);
      const chipCls = item.isFeatured ? 'chip-lime' : item.status === 'Active' ? 'chip-cyan' : 'chip-subtle';
      const langColor = LANG_COLORS[item.language] || '#9aa3b2';

      const topicsHtml = item.topics
        .slice(0, 4)
        .map((t) => `<span class="topic-tag">#${escapeHtml(t)}</span>`)
        .join('');

      card.innerHTML = `
        <div>
          <div class="repo-card-top">
            <div class="repo-title-group">
              <div class="repo-icon ${iconCls}">${escapeHtml(item.name.slice(0, 2).toUpperCase())}</div>
              <h3 class="repo-name">${escapeHtml(item.name)}</h3>
            </div>
            <span class="status-chip ${chipCls}">${escapeHtml(item.status)}</span>
          </div>
          <p class="repo-desc" style="margin-top:12px;">${escapeHtml(item.description)}</p>
        </div>

        <div>
          ${topicsHtml ? `<div class="repo-topics" style="margin-bottom:12px;">${topicsHtml}</div>` : ''}
          <div class="repo-footer">
            <div class="repo-metrics">
              <span class="repo-metric">
                <span class="lang-dot" style="background:${langColor};"></span>
                ${escapeHtml(item.language)}
              </span>
              <span class="repo-metric" title="Stars">★ ${item.stars}</span>
              ${item.forks > 0 ? `<span class="repo-metric" title="Forks">⑂ ${item.forks}</span>` : ''}
            </div>
            <div class="repo-actions">
              ${item.demoUrl ? `<a href="${escapeAttr(item.demoUrl)}" target="_blank" rel="noopener noreferrer" class="mini-link mini-link-accent" data-stop-modal>Demo</a>` : ''}
              <a href="${escapeAttr(item.repoUrl)}" target="_blank" rel="noopener noreferrer" class="mini-link" data-stop-modal>Code</a>
            </div>
          </div>
        </div>
      `;

      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-stop-modal]')) return;
        openProjectModal(item);
      });

      grid.appendChild(card);
    });
  }

  /* ==========================================================================
     Project Detail Modal
     ========================================================================== */
  function openProjectModal(item) {
    $('modalKicker').textContent = item.isFeatured ? 'Featured Project' : 'GitHub Repository';
    $('modalTitle').textContent = item.name;
    $('modalDesc').textContent = item.description;

    const meta = [
      `<span class="status-chip ${item.isFeatured ? 'chip-lime' : 'chip-cyan'}">${escapeHtml(item.status)}</span>`,
      `<span class="status-chip chip-subtle">${escapeHtml(item.language)}</span>`,
      `<span class="status-chip chip-subtle">★ ${item.stars} stars</span>`,
      `<span class="status-chip chip-subtle">⑂ ${item.forks} forks</span>`,
      `<span class="status-chip chip-subtle">Updated ${escapeHtml(formatRelativeDate(item.updatedAt))}</span>`,
    ];
    if (item.license && item.license !== 'NOASSERTION') {
      meta.push(`<span class="status-chip chip-subtle">${escapeHtml(item.license)}</span>`);
    }
    $('modalMeta').innerHTML = meta.join('');

    $('modalTopics').innerHTML = item.topics.length
      ? item.topics.map((t) => `<span class="topic-tag">#${escapeHtml(t)}</span>`).join('')
      : '';

    const footerBtns = [
      `<button type="button" class="btn-neu" id="modalCancelBtn">Close</button>`,
      `<a href="${escapeAttr(item.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-neu">View on GitHub</a>`,
    ];
    if (item.demoUrl) {
      footerBtns.push(
        `<a href="${escapeAttr(item.demoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-glow btn-glow-accent">Open Live Demo</a>`
      );
    }
    $('modalFooter').innerHTML = footerBtns.join('');
    $('modalCancelBtn').addEventListener('click', closeProjectModal);

    $('projectModal').classList.add('is-open');
  }

  function closeProjectModal() {
    $('projectModal').classList.remove('is-open');
  }

  /* ==========================================================================
     Event Listeners
     ========================================================================== */
  function bindEvents() {
    // Theme toggles
    const toggleTheme = () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    };
    $('headerThemeBtn').addEventListener('click', toggleTheme);
    $('railThemeBtn').addEventListener('click', toggleTheme);
    $('darkModeToggle').addEventListener('change', (e) => {
      applyTheme(e.target.checked ? 'dark' : 'light');
    });

    // Preference toggles
    $('hideForksToggle').addEventListener('change', (e) => {
      state.hideForks = e.target.checked;
      renderKPIs();
      renderBarChart();
      renderDonut();
      renderLanguageChips();
      renderRepoGrid();
    });

    $('featuredOnlyToggle').addEventListener('change', (e) => {
      state.featuredOnly = e.target.checked;
      renderRepoGrid();
    });

    // Accent swatches
    document.querySelectorAll('[data-accent-pick]').forEach((btn) => {
      btn.addEventListener('click', () => applyAccent(btn.dataset.accentPick));
    });

    // Search
    const searchInput = $('searchInput');
    const searchClear = $('searchClear');
    searchInput.addEventListener('input', () => {
      state.search = searchInput.value;
      searchClear.classList.toggle('is-visible', Boolean(state.search));
      renderRepoGrid();
    });
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      state.search = '';
      searchClear.classList.remove('is-visible');
      renderRepoGrid();
      searchInput.focus();
    });

    // Refresh GitHub data
    $('refreshBtn').addEventListener('click', () => loadGitHubData(true));

    // Chart mode tabs
    document.querySelectorAll('[data-chart-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.chartMode = btn.dataset.chartMode;
        document.querySelectorAll('[data-chart-mode]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderBarChart();
      });
    });

    // Sort tabs
    document.querySelectorAll('[data-sort]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.sort = btn.dataset.sort;
        document.querySelectorAll('[data-sort]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderRepoGrid();
      });
    });

    // Rail active highlight on click & scroll
    const navLinks = document.querySelectorAll('.nav-btn[data-section]');
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.forEach((l) => l.classList.remove('is-active'));
        link.classList.add('is-active');
      });
    });

    // Modal close handlers
    $('modalCloseBtn').addEventListener('click', closeProjectModal);
    $('projectModal').addEventListener('click', (e) => {
      if (e.target === $('projectModal')) closeProjectModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeProjectModal();
    });
  }

  /* ==========================================================================
     Helpers
     ========================================================================== */
  function getGlowClass(accent, idx) {
    const map = {
      coral: 'glow-coral',
      amber: 'glow-amber',
      cyan: 'glow-cyan',
      purple: 'glow-purple',
      lime: 'glow-lime',
      blue: 'glow-blue',
    };
    return map[accent] || ACCENT_PALETTE[idx % ACCENT_PALETTE.length].cls;
  }

  function shortName(name) {
    if (!name) return '';
    return name.length <= 7 ? name : `${name.slice(0, 6)}…`;
  }

  function formatRelativeDate(iso) {
    if (!iso) return 'Recently';
    const diffDays = Math.floor((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 30) return `${diffDays}d ago`;
    const months = Math.floor(diffDays / 30);
    if (months < 12) return `${months}mo ago`;
    return `${Math.floor(months / 12)}y ago`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  /* ==========================================================================
     Boot
     ========================================================================== */
  initThemeAndAccent();
  bindEvents();
  loadGitHubData(false);
})();
