/* ============================================================
   CURRICULO INTERATIVO
   Todo o conteudo exibido vem de fontes reais e verificaveis:
   - API publica do GitHub (perfil, estatisticas, repositorios)
   - LinkedIn (fonte de verdade do historico profissional)
   Nenhum depoimento, cliente ou experiencia ficticia.
   ============================================================ */
'use strict';

let LANG = localStorage.getItem('lang') || 'pt';
let CURRENT_FILTER = 'all';
let GITHUB_REPOS = [];
let GITHUB_USER = null;
let LAST_ERROR = false;

const CATEGORY_KEYS = ['all', 'web', 'backend', 'data', 'games', 'other'];

/* ---------- i18n ---------- */
function t(path) {
  const parts = path.split('.');
  let cur = window.I18N?.[LANG];
  for (const p of parts) {
    if (cur == null) return path;
    cur = cur[p];
  }
  return cur ?? path;
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  buildShell();
  applyLanguage();
  bindEvents();
  loadGitHubData();
});

/* ---------- Shell ---------- */
function buildShell() {
  document.body.innerHTML = `
    <main>
      <aside class="sidebar" data-sidebar>
        <div class="sidebar-info">
          <figure class="avatar-box">
            <img src="${PROFILE.avatar}" alt="${PROFILE.name}" width="80">
          </figure>
          <div class="info-content">
            <h1 class="name" title="${PROFILE.name}">${PROFILE.name}</h1>
            <p class="title" data-i18n="sidebar.role"></p>
          </div>
          <button class="info_more-btn" data-sidebar-btn>
            <span data-i18n="sidebar.showContacts"></span>
            <ion-icon name="chevron-down"></ion-icon>
          </button>
        </div>
        <div class="sidebar-info_more">
          <div class="separator"></div>
          <ul class="contacts-list" id="contactsList"></ul>
          <div class="separator"></div>
          <ul class="social-list" id="socialList"></ul>
        </div>
      </aside>

      <div class="main-content">
        <nav class="navbar">
          <ul class="navbar-list" id="navbarList"></ul>
        </nav>

        <article class="about active" data-page="sobre">
          <header><h2 class="h2 article-title" data-i18n="about.title"></h2></header>
          <section class="about-text"><p data-i18n="about.text"></p></section>
          <section class="service">
            <h3 class="h3 service-title" data-i18n="about.githubTitle"></h3>
            <p class="section-hint" data-i18n="about.githubSubtitle"></p>
            <ul class="stats-grid" id="githubStats"></ul>
            <a class="inline-link" id="githubProfileLink" target="_blank" rel="noopener">
              <ion-icon name="logo-github"></ion-icon>
              <span data-i18n="about.viewProfile"></span>
            </a>
          </section>
          <section class="service">
            <h3 class="h3 service-title" data-i18n="about.languagesTitle"></h3>
            <ul class="skills-list content-card" id="languageStats"></ul>
          </section>
        </article>

        <article class="resume" data-page="curriculo">
          <header><h2 class="h2 article-title" data-i18n="resume.title"></h2></header>
          <p class="source-note" data-i18n="resume.sourceNote"></p>
          <section class="timeline">
            <div class="title-wrapper">
              <div class="icon-box"><ion-icon name="logo-linkedin"></ion-icon></div>
              <h3 class="h3" data-i18n="resume.linkedinTitle"></h3>
            </div>
            <p class="timeline-text" data-i18n="resume.linkedinText"></p>
            <a class="cv-btn" id="linkedinResumeLink" target="_blank" rel="noopener">
              <span data-i18n="resume.openLinkedin"></span>
            </a>
          </section>
          <section class="skill">
            <h3 class="h3 skills-title" data-i18n="resume.technologiesTitle"></h3>
            <p class="section-hint" data-i18n="resume.technologiesText"></p>
            <ul class="skills-list content-card" id="resumeLanguages"></ul>
          </section>
        </article>

        <article class="portfolio" data-page="portifólio">
          <header><h2 class="h2 article-title" data-i18n="portfolio.title"></h2></header>
          <section class="projects">
            <ul class="filter-list" id="filterList"></ul>
            <div class="filter-select-box">
              <button class="filter-select" data-select>
                <div class="select-value" data-selecct-value></div>
                <div class="select-icon"><ion-icon name="chevron-down"></ion-icon></div>
              </button>
              <ul class="select-list" id="selectList"></ul>
            </div>
            <p class="projects-msg" id="projectsMsg"></p>
            <ul class="project-list" id="projectList"></ul>
            <p class="source-note center" data-i18n="portfolio.source"></p>
          </section>
        </article>

        <article class="blog" data-page="blog">
          <header><h2 class="h2 article-title" data-i18n="blog.title"></h2></header>
          <section class="blog-card content-card">
            <p data-i18n="blog.intro"></p>
            <a class="cv-btn" id="linkedinActivityLink" target="_blank" rel="noopener">
              <ion-icon name="logo-linkedin"></ion-icon>
              <span data-i18n="blog.openActivity"></span>
            </a>
            <p class="source-note" data-i18n="blog.note"></p>
          </section>
        </article>

        <article class="contact" data-page="contact">
          <header><h2 class="h2 article-title" data-i18n="contact.title"></h2></header>
          <section class="contact-content">
            <p data-i18n="contact.subtitle"></p>
            <ul class="contact-list" id="contactList"></ul>
          </section>
        </article>
      </div>
    </main>
  `;
}

/* ---------- Idioma ---------- */
function applyLanguage() {
  document.documentElement.lang = LANG === 'pt' ? 'pt-BR' : 'en';
  document.title = t('documentTitle');

  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });

  renderNavbar();
  renderSidebar();
  renderFilters();
  renderContact();
  renderStaticLinks();
  renderProfileLinks();
  renderGitHubStats();
  renderLanguageStats();
  renderResumeLanguages();
  renderProjects();
}

function renderNavbar() {
  const items = [
    { key: 'nav.about', page: 'sobre' },
    { key: 'nav.resume', page: 'curriculo' },
    { key: 'nav.portfolio', page: 'portifólio' },
    { key: 'nav.blog', page: 'blog' },
    { key: 'nav.contact', page: 'contact' }
  ];
  const active = document.querySelector('[data-page].active')?.dataset.page || 'sobre';

  document.getElementById('navbarList').innerHTML = items.map(n => `
    <li class="navbar-item">
      <button class="navbar-link ${n.page === active ? 'active' : ''}"
              data-nav-link data-page-target="${n.page}">${t(n.key)}</button>
    </li>`).join('') + `
    <li class="navbar-item lang-item">
      <button class="navbar-link lang-btn" id="langBtn" title="${t('language.label')}">
        <span id="langLabel">${LANG === 'pt' ? 'PT' : 'EN'}</span>
        <ion-icon name="swap-outline"></ion-icon>
      </button>
    </li>`;
}

/* ---------- Sidebar ---------- */
function renderSidebar() {
  const birth = new Date(PROFILE.birthdate + 'T00:00:00');
  const dateStr = birth.toLocaleDateString(LANG === 'pt' ? 'pt-BR' : 'en-US', {
    day: 'numeric', month: 'long', year: 'numeric'
  });

  document.getElementById('contactsList').innerHTML = `
    <li class="contact-item">
      <div class="icon-box"><ion-icon name="mail-outline"></ion-icon></div>
      <div class="contact-info">
        <p class="contact-title">${t('sidebar.email')}</p>
        <a href="mailto:${PROFILE.email}" class="contact-link">${PROFILE.email}</a>
      </div>
    </li>
    <li class="contact-item">
      <div class="icon-box"><ion-icon name="phone-portrait-outline"></ion-icon></div>
      <div class="contact-info">
        <p class="contact-title">${t('sidebar.phone')}</p>
        <a href="tel:${PROFILE.phone.replace(/[^+\d]/g, '')}" class="contact-link">${PROFILE.phone}</a>
      </div>
    </li>
    <li class="contact-item">
      <div class="icon-box"><ion-icon name="calendar-outline"></ion-icon></div>
      <div class="contact-info">
        <p class="contact-title">${t('sidebar.birthdate')}</p>
        <time datetime="${PROFILE.birthdate}">${dateStr}</time>
      </div>
    </li>
    <li class="contact-item">
      <div class="icon-box"><ion-icon name="location-outline"></ion-icon></div>
      <div class="contact-info">
        <p class="contact-title">${t('sidebar.location')}</p>
        <address>${t('sidebar.locationValue')}</address>
      </div>
    </li>`;

  document.getElementById('socialList').innerHTML = (PROFILE.socials || []).map(s => `
    <li class="social-item">
      <a target="_blank" rel="noopener" href="${s.url}" class="social-link" title="${s.key}" aria-label="${s.key}">
        <ion-icon name="${s.icon}"></ion-icon>
      </a>
    </li>`).join('');
}

/* ---------- Links fixos ---------- */
function renderStaticLinks() {
  const gh = PROFILE.integrations.github;
  const li = PROFILE.integrations.linkedin;

  const ghLink = document.getElementById('githubProfileLink');
  if (ghLink) ghLink.href = gh.profileUrl;

  const resumeLink = document.getElementById('linkedinResumeLink');
  if (resumeLink) resumeLink.href = li.profileUrl;

  const activityLink = document.getElementById('linkedinActivityLink');
  if (activityLink) activityLink.href = li.activityUrl;
}

/* ---------- Links dinâmicos do perfil GitHub ---------- */
function renderProfileLinks() {
  if (!GITHUB_USER) return;
  const link = document.getElementById('githubProfileLink');
  if (link && GITHUB_USER.html_url) link.href = GITHUB_USER.html_url;
}

/* ---------- GitHub: carregamento ---------- */
async function loadGitHubData() {
  setProjectsMessage(t('portfolio.loading'));
  LAST_ERROR = false;

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(PROFILE.integrations.github.userApiUrl),
      fetch(PROFILE.integrations.github.reposApiUrl)
    ]);

    if (!userRes.ok || !reposRes.ok) throw new Error('GitHub API respondeu ' + userRes.status + '/' + reposRes.status);

    GITHUB_USER = await userRes.json();
    const repos = await reposRes.json();

    const own = repos.filter(r => !r.fork && r.owner?.login?.toLowerCase() === PROFILE.integrations.github.user.toLowerCase());

    GITHUB_REPOS = own.map(r => ({
      name: r.name,
      description: r.description || '',
      html_url: r.html_url,
      homepage: r.homepage || '',
      language: r.language || '',
      topics: r.topics || [],
      stars: r.stargazers_count || 0,
      forks: r.forks_count || 0,
      updated_at: r.updated_at,
      has_pages: !!r.has_pages,
      category: categorize(r)
    }));

    setProjectsMessage('');
  } catch (err) {
    console.error(err);
    LAST_ERROR = true;
    GITHUB_REPOS = [];
    GITHUB_USER = null;
    setProjectsMessage(t('portfolio.error'), true);
  }

  renderGitHubStats();
  renderLanguageStats();
  renderResumeLanguages();
  renderProjects();
  renderProfileLinks();
}

function categorize(repo) {
  const text = `${repo.name} ${repo.description || ''} ${(repo.topics || []).join(' ')} ${repo.language || ''}`.toLowerCase();

  if (/game|jogo|play|unity|godot|phaser|pixel|arcade/.test(text)) return 'games';
  if (/ai\b|llm|openai|gpt|agent|ml\b|machine|data|etl|scrap|python/.test(text)) return 'data';
  if (/api|backend|server|micro|auth|database|sql|php|java\b|node|express|nest/.test(text)) return 'backend';
  if (/site|web|landing|portfolio|html|css|front|react|svelte|vue|next|astro/.test(text)) return 'web';
  return 'other';
}

/* ---------- GitHub: estatísticas reais ---------- */
function renderGitHubStats() {
  const el = document.getElementById('githubStats');
  if (!el) return;

  if (!GITHUB_USER) {
    el.innerHTML = '';
    return;
  }

  const stats = [
    { icon: 'folder-outline', value: GITHUB_USER.public_repos, label: LANG === 'pt' ? 'Repositorios publicos' : 'Public repositories' },
    { icon: 'people-outline', value: GITHUB_USER.followers, label: LANG === 'pt' ? 'Seguidores' : 'Followers' },
    { icon: 'git-branch-outline', value: GITHUB_USER.public_gists, label: 'Gists' },
    { icon: 'calendar-outline', value: new Date(GITHUB_USER.created_at).getFullYear(), label: LANG === 'pt' ? 'No GitHub desde' : 'On GitHub since' }
  ];

  el.innerHTML = stats.map(s => `
    <li class="stat-card">
      <ion-icon name="${s.icon}"></ion-icon>
      <strong>${s.value}</strong>
      <span>${s.label}</span>
    </li>`).join('');
}

function computeLanguages(repos) {
  const counter = {};
  repos.forEach(r => {
    if (!r.language) return;
    counter[r.language] = (counter[r.language] || 0) + 1;
  });

  const total = Object.values(counter).reduce((a, b) => a + b, 0);
  if (!total) return [];

  return Object.entries(counter)
    .map(([name, count]) => ({ name, count, pct: Math.round((count / total) * 100) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
}

function languageListHTML(list, emptyText) {
  if (!list.length) return `<li class="empty-state">${emptyText}</li>`;
  return list.map(l => `
    <li class="skills-item">
      <div class="title-wrapper">
        <h5 class="h5">${l.name}</h5>
        <data value="${l.pct}">${l.pct}%</data>
      </div>
      <div class="skill-progress-bg">
        <div class="skill-progress-fill" style="width:${l.pct}%;"></div>
      </div>
    </li>`).join('');
}

function renderLanguageStats() {
  const el = document.getElementById('languageStats');
  if (!el) return;
  el.innerHTML = languageListHTML(computeLanguages(GITHUB_REPOS), t('resume.empty'));
}

function renderResumeLanguages() {
  const el = document.getElementById('resumeLanguages');
  if (!el) return;
  el.innerHTML = languageListHTML(computeLanguages(GITHUB_REPOS), t('resume.empty'));
}

/* ---------- Portfolio ---------- */
function renderFilters() {
  const f = t('portfolio.filters');
  document.getElementById('filterList').innerHTML = CATEGORY_KEYS.map((k, i) => `
    <li class="filter-item">
      <button data-filter-btn data-filter-key="${k}" class="${i === 0 ? 'active' : ''}">${f[k]}</button>
    </li>`).join('');

  document.getElementById('selectList').innerHTML = CATEGORY_KEYS.map(k => `
    <li class="select-item">
      <button data-select-item data-filter-key="${k}">${f[k]}</button>
    </li>`).join('');

  const val = document.querySelector('[data-selecct-value]');
  if (val) val.textContent = t('portfolio.selectCategory');
}

function setProjectsMessage(text, isError) {
  const msg = document.getElementById('projectsMsg');
  if (!msg) return;
  msg.textContent = text;
  msg.style.display = text ? 'block' : 'none';
  msg.classList.toggle('is-error', !!isError);
  msg.innerHTML = isError
    ? `${text} <button class="retry-btn" data-retry>${t('portfolio.retry')}</button>`
    : text;
}

function renderProjects() {
  const list = document.getElementById('projectList');
  if (!list) return;

  const filtered = CURRENT_FILTER === 'all'
    ? GITHUB_REPOS
    : GITHUB_REPOS.filter(r => r.category === CURRENT_FILTER);

  if (!filtered.length) {
    list.innerHTML = '';
    if (!LAST_ERROR) setProjectsMessage(t('portfolio.empty'));
    return;
  }

  setProjectsMessage('');

  list.innerHTML = filtered.map(r => {
    const demo = r.has_pages
      ? `${PROFILE.integrations.github.pagesBase}/${r.name}/`
      : (r.homepage || '');

    const demoBtn = demo
      ? `<span class="project-action demo" data-demo-url="${demo}">
           <ion-icon name="play-outline"></ion-icon>${t('portfolio.viewDemo')}
         </span>`
      : '';

    const meta = [
      r.language ? `<span class="project-tag">${r.language}</span>` : '',
      r.stars ? `<span class="project-tag">★ ${r.stars}</span>` : ''
    ].join('');

    return `
      <li class="project-item active" data-filter-item data-category="${r.category}">
        <div class="project-card">
          <h3 class="project-title">${r.name}</h3>
          <p class="project-category">${r.description || '&nbsp;'}</p>
          <div class="project-meta">${meta}</div>
          <div class="project-actions">
            <a class="project-action" href="${r.html_url}" target="_blank" rel="noopener">
              <ion-icon name="logo-github"></ion-icon>${t('portfolio.viewRepo')}
            </a>
            ${demoBtn}
          </div>
        </div>
      </li>`;
  }).join('');
}

/* ---------- Contato ---------- */
function renderContact() {
  const gh = PROFILE.integrations.github;
  const li = PROFILE.integrations.linkedin;

  document.getElementById('contactList').innerHTML = `
    <li class="contact-item">
      <ion-icon name="mail-outline"></ion-icon>
      <div>
        <p class="contact-title">${t('contact.email')}</p>
        <a href="mailto:${PROFILE.email}">${PROFILE.email}</a>
      </div>
    </li>
    <li class="contact-item">
      <ion-icon name="logo-linkedin"></ion-icon>
      <div>
        <p class="contact-title">${t('contact.linkedin')}</p>
        <a href="${li.profileUrl}" target="_blank" rel="noopener">linkedin.com/in/sulivan-leite</a>
      </div>
    </li>
    <li class="contact-item">
      <ion-icon name="logo-github"></ion-icon>
      <div>
        <p class="contact-title">${t('contact.github')}</p>
        <a href="${gh.profileUrl}" target="_blank" rel="noopener">github.com/${gh.user}</a>
      </div>
    </li>
    <li class="contact-item">
      <ion-icon name="globe-outline"></ion-icon>
      <div>
        <p class="contact-title">${t('contact.site')}</p>
        <a href="${PROFILE.site}" target="_blank" rel="noopener">jogatinando.com.br</a>
      </div>
    </li>`;
}

/* ---------- Eventos (delegacao) ---------- */
function bindEvents() {
  document.body.addEventListener('click', (e) => {
    const navLink = e.target.closest('[data-nav-link]');
    if (navLink) {
      const target = navLink.dataset.pageTarget;
      document.querySelectorAll('[data-page]').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('[data-nav-link]').forEach(l => l.classList.remove('active'));
      document.querySelector(`[data-page="${target}"]`)?.classList.add('active');
      navLink.classList.add('active');
      window.scrollTo(0, 0);
      return;
    }

    if (e.target.closest('[data-sidebar-btn]')) {
      document.querySelector('[data-sidebar]')?.classList.toggle('active');
      return;
    }

    if (e.target.closest('#langBtn')) {
      LANG = LANG === 'pt' ? 'en' : 'pt';
      localStorage.setItem('lang', LANG);
      applyLanguage();
      return;
    }

    const filterBtn = e.target.closest('[data-filter-btn]');
    if (filterBtn) {
      CURRENT_FILTER = filterBtn.dataset.filterKey;
      document.querySelectorAll('[data-filter-btn]').forEach(b => b.classList.remove('active'));
      filterBtn.classList.add('active');
      renderProjects();
      return;
    }

    const selectItem = e.target.closest('[data-select-item]');
    if (selectItem) {
      CURRENT_FILTER = selectItem.dataset.filterKey;
      const val = document.querySelector('[data-selecct-value]');
      if (val) val.textContent = selectItem.textContent;
      document.querySelector('[data-select]')?.classList.remove('active');
      renderProjects();
      return;
    }

    if (e.target.closest('[data-select]')) {
      document.querySelector('[data-select]')?.classList.toggle('active');
      return;
    }

    const retry = e.target.closest('[data-retry]');
    if (retry) {
      loadGitHubData();
      return;
    }

    const demo = e.target.closest('[data-demo-url]');
    if (demo) {
      window.open(demo.dataset.demoUrl, '_blank', 'noopener');
      return;
    }
  });
}
