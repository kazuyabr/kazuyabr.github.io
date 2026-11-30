/* ============================================================
   CURRÍCULO INTERATIVO — renderização 100% dinâmica
   Todo o conteúdo vem de window.PROFILE (data.js) + window.I18N
   ============================================================ */
'use strict';

/* ---------- Estado ---------- */
let LANG = localStorage.getItem('lang') || 'pt';
let CURRENT_FILTER = 'all';
let GITHUB_REPOS = [];

const CATEGORY_KEYS = ['all', 'ecommerce', 'financeiro', 'games', 'ia', 'backend', 'seguranca', 'plataformas'];

/* ---------- i18n helper ---------- */
function t(path) {
  const parts = path.split('.');
  let cur = window.I18N?.[LANG];
  for (const p of parts) {
    if (cur == null) return path;
    if (p.endsWith(']')) {
      const idx = p.match(/\[(\d+)\]/);
      cur = idx ? cur[parseInt(idx[1], 10)] : cur[p];
    } else {
      cur = cur[p];
    }
  }
  return cur ?? path;
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  buildShell();
  applyLanguage();
  bindEvents();
  loadGithubRepos();
});

/* ---------- Constrói o HTML base ---------- */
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
            <h3 class="h3 service-title" data-i18n="about.serviceTitle"></h3>
            <ul class="service-list" id="serviceList"></ul>
          </section>
          <section class="testimonials">
            <h3 class="h3 testimonials-title" data-i18n="about.testimonialsTitle"></h3>
            <ul class="testimonials-list has-scrollbar" id="testimonialsList"></ul>
          </section>
          <section class="clients">
            <h3 class="h3 clients-title" data-i18n="about.clientsTitle"></h3>
            <ul class="clients-list has-scrollbar" id="clientsList"></ul>
          </section>
        </article>

        <article class="resume" data-page="curriculo">
          <header><h2 class="h2 article-title" data-i18n="resume.title"></h2></header>
          <section class="timeline">
            <div class="title-wrapper">
              <div class="icon-box"><ion-icon name="book-outline"></ion-icon></div>
              <h3 class="h3" data-i18n="resume.educationTitle"></h3>
            </div>
            <ol class="timeline-list" id="eduList"></ol>
          </section>
          <section class="timeline">
            <div class="title-wrapper">
              <div class="icon-box"><ion-icon name="briefcase-outline"></ion-icon></div>
              <h3 class="h3" data-i18n="resume.experienceTitle"></h3>
            </div>
            <ol class="timeline-list" id="expList"></ol>
          </section>
          <section class="skill">
            <h3 class="h3 skills-title" data-i18n="resume.skillsTitle"></h3>
            <ul class="skills-list content-card" id="skillsList"></ul>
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
            <p class="projects-msg" id="projectsMsg" style="display:none;"></p>
            <ul class="project-list" id="projectList"></ul>
          </section>
        </article>

        <article class="blog" data-page="blog">
          <header><h2 class="h2 article-title" data-i18n="blog.title"></h2></header>
          <div id="blogContent"></div>
        </article>

        <article class="contact" data-page="contact">
          <header><h2 class="h2 article-title" data-i18n="contact.title"></h2></header>
          <section class="contact-content">
            <div id="contactInfo"></div>
            <form class="contact-form" id="contactForm">
              <ul class="form-list">
                <li class="form-item"><input type="text" name="fullname" required></li>
                <li class="form-item"><input type="email" name="email" required></li>
                <li class="form-item"><textarea name="message" required></textarea></li>
                <li class="form-item"><button type="submit" disabled data-form-btn></button></li>
              </ul>
            </form>
          </section>
        </article>
      </div>
    </main>
  `;
}

/* ---------- Aplica idioma + conteúdo dinâmico ---------- */
function applyLanguage() {
  document.documentElement.lang = LANG === 'pt' ? 'pt-BR' : 'en';
  document.title = t('documentTitle');

  // Traduções com data-i18n
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.innerHTML = t(el.dataset.i18n);
  });

  renderSidebar();
  renderNavbar();
  renderServices();
  renderTestimonials();
  renderClients();
  renderContact();
  renderResume();
  renderFilters();
  renderBlog();

  // Reaplica i18n gerado dinamicamente
  document.querySelectorAll('[data-i18n]').forEach(el => {
    if (!el.innerHTML.trim()) el.innerHTML = t(el.dataset.i18n);
  });
}

/* ---------- Sidebar ---------- */
function renderSidebar() {
  const dateStr = new Date(PROFILE.birthdate).toLocaleDateString(
    LANG === 'pt' ? 'pt-BR' : 'en-US',
    { day: 'numeric', month: 'long', year: 'numeric' }
  );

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
      <a target="_blank" href="${s.url}" class="social-link" title="${s.key}">
        <ion-icon name="${s.icon}"></ion-icon>
      </a>
    </li>`).join('');
}

/* ---------- Navbar ---------- */
function renderNavbar() {
  const navItems = [
    { key: 'nav.about', page: 'sobre' },
    { key: 'nav.resume', page: 'curriculo' },
    { key: 'nav.portfolio', page: 'portifólio' },
    { key: 'nav.blog', page: 'blog' },
    { key: 'nav.contact', page: 'contact' }
  ];
  document.getElementById('navbarList').innerHTML = navItems.map((n, i) => `
    <li class="navbar-item">
      <button class="navbar-link ${i === 0 ? 'active' : ''}" data-nav-link data-page-target="${n.page}">${t(n.key)}</button>
    </li>`).join('') + `
    <li class="navbar-item lang-item">
      <button class="navbar-link lang-btn" id="langBtn" title="${t('language.label')}">
        <span id="langLabel">${LANG === 'pt' ? 'PT' : 'EN'}</span>
        <ion-icon name="swap-outline"></ion-icon>
      </button>
    </li>`;

  document.getElementById('langBtn').addEventListener('click', () => {
    LANG = LANG === 'pt' ? 'en' : 'pt';
    localStorage.setItem('lang', LANG);
    applyLanguage();
    renderProjects();
  });
}

/* ---------- Serviços ---------- */
function renderServices() {
  document.getElementById('serviceList').innerHTML = t('about.services').map(s => `
    <li class="service-item">
      <div class="service-icon-box">
        <img src="./assets/images/${s.icon}" alt="${s.title}" width="40">
      </div>
      <div class="service-content-box">
        <h4 class="h4 service-item-title">${s.title}</h4>
        <p class="service-item-text">${s.text}</p>
      </div>
    </li>`).join('');
}

/* ---------- Depoimentos ---------- */
function renderTestimonials() {
  const items = t('testimonials') || [];
  document.getElementById('testimonialsList').innerHTML = items.map((item, i) => `
    <li class="testimonials-item">
      <div class="content-card" data-testimonials-item>
        <figure class="testimonials-avatar-box">
          <img src="./assets/images/avatar-${i + 1}.png" alt="${item.name}" width="60" data-testimonials-avatar>
        </figure>
        <h4 class="h4 testimonials-item-title" data-testimonials-title>${item.name}</h4>
        <div class="testimonials-text" data-testimonials-text><p>${item.text}</p></div>
      </div>
    </li>`).join('');
}

/* ---------- Clientes ---------- */
function renderClients() {
  document.getElementById('clientsList').innerHTML = Array.from({ length: 6 }, (_, i) => `
    <li class="clients-item">
      <a href="#"><img src="./assets/images/logo-${i + 1}-color.png" alt="client logo"></a>
    </li>`).join('');
}

/* ---------- Contato ---------- */
function renderContact() {
  const ph = t('contact.form');
  document.getElementById('contactInfo').innerHTML = `
    <p>${t('contact.subtitle')}</p>
    <ul class="contact-list">
      <li class="contact-item">
        <ion-icon name="mail-outline"></ion-icon>
        <a href="mailto:${PROFILE.email}">${PROFILE.email}</a>
      </li>
      <li class="contact-item">
        <ion-icon name="phone-portrait-outline"></ion-icon>
        <a href="tel:${PROFILE.phone.replace(/[^+\d]/g, '')}">${PROFILE.phone}</a>
      </li>
      <li class="contact-item">
        <ion-icon name="logo-linkedin"></ion-icon>
        <a href="${PROFILE.integrations.linkedin.profileUrl}" target="_blank" rel="noopener">LinkedIn</a>
      </li>
      <li class="contact-item">
        <ion-icon name="logo-github"></ion-icon>
        <a href="${PROFILE.integrations.github.profileUrl}" target="_blank" rel="noopener">GitHub</a>
      </li>
    </ul>`;

  const form = document.getElementById('contactForm');
  form.querySelector('input[name="fullname"]').placeholder = ph.fullnamePlaceholder;
  form.querySelector('input[name="email"]').placeholder = ph.emailPlaceholder;
  form.querySelector('textarea[name="message"]').placeholder = ph.messagePlaceholder;
  form.querySelector('[data-form-btn]').textContent = ph.submit;
}

/* ---------- Currículo ---------- */
function renderResume() {
  document.getElementById('eduList').innerHTML = t('resume.education').map(item => `
    <li class="timeline-item">
      <h4 class="h4 timeline-item-title">${item.title}</h4>
      <span>${item.period}</span>
      <p class="timeline-text">${item.description}</p>
    </li>`).join('');

  document.getElementById('expList').innerHTML = t('resume.experience').map(item => `
    <li class="timeline-item">
      <h4 class="h4 timeline-item-title">${item.title}</h4>
      <span>${item.period}</span>
      <p class="timeline-text">${item.description}</p>
    </li>`).join('');

  document.getElementById('skillsList').innerHTML = t('resume.skills').map(s => `
    <li class="skills-item">
      <div class="title-wrapper">
        <h5 class="h5">${s.name}</h5>
        <data value="${s.value}">${s.value}%</data>
      </div>
      <div class="skill-progress-bg">
        <div class="skill-progress-fill" style="width:${s.value}%;"></div>
      </div>
    </li>`).join('');
}

/* ---------- Filtros ---------- */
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

  document.querySelector('[data-selecct-value]').textContent = t('portfolio.selectCategory');
}

/* ---------- GitHub ---------- */
async function loadGithubRepos() {
  const msg = document.getElementById('projectsMsg');
  if (msg) { msg.style.display = 'block'; msg.textContent = t('portfolio.loading'); }

  try {
    const res = await fetch(PROFILE.integrations.github.reposUrl);
    if (!res.ok) throw new Error('GitHub API ' + res.status);
    const data = await res.json();
    GITHUB_REPOS = data.filter(r => !r.fork).map(r => ({
      name: r.name,
      description: r.description || '',
      html_url: r.html_url,
      language: r.language || '',
      topics: r.topics || [],
      category: inferCategory(r),
      has_pages: r.has_pages || false
    }));
  } catch (e) {
    console.warn('GitHub API offline, usando fallback.', e);
    GITHUB_REPOS = PROFILE.fallbackProjects || [];
  }

  if (msg) msg.style.display = 'none';
  renderProjects();
}

function inferCategory(repo) {
  const txt = ((repo.name || '') + ' ' + (repo.description || '') + ' ' + (repo.topics || []).join(' ')).toLowerCase();
  if (/ecommerce|e-commerce|loja|shop|store|marketplace/.test(txt)) return 'ecommerce';
  if (/web3|wallet|blockchain|solidity|defi|financ/.test(txt)) return 'financeiro';
  if (/game|jogo|play|unity|phaser/.test(txt)) return 'games';
  if (/agent|llm|openai|ai-|ia\b|gpt|langchain/.test(txt)) return 'ia';
  if (/api|backend|server|micro|data|etl/.test(txt)) return 'backend';
  if (/security|seguranca|audit|pentest/.test(txt)) return 'seguranca';
  return 'plataformas';
}

function renderProjects() {
  const list = document.getElementById('projectList');
  const msg = document.getElementById('projectsMsg');
  const filtered = CURRENT_FILTER === 'all' ? GITHUB_REPOS : GITHUB_REPOS.filter(r => r.category === CURRENT_FILTER);

  if (!filtered.length) {
    list.innerHTML = '';
    if (msg) { msg.style.display = 'block'; msg.textContent = t('portfolio.empty'); }
    return;
  }
  if (msg) msg.style.display = 'none';

  list.innerHTML = filtered.map(r => {
    const desc = typeof r.description === 'object'
      ? (r.description[LANG] || r.description.pt || '')
      : r.description;
    return `
      <li class="project-item active" data-filter-item data-category="${r.category}">
        <a href="${r.html_url}" target="_blank" rel="noopener">
          <figure class="project-img">
            <div class="project-item-icon-box"><ion-icon name="eye-outline"></ion-icon></div>
            <img src="./assets/images/project-1.jpg" alt="${r.name}" loading="lazy">
          </figure>
          <h3 class="project-title">${r.name}</h3>
          <p class="project-category">${desc}</p>
        </a>
      </li>`;
  }).join('');
}

/* ---------- Blog ---------- */
function renderBlog() {
  const el = document.getElementById('blogContent');
  const posts = PROFILE.blogPosts || [];

  if (!posts.length) {
    el.innerHTML = `<p class="blog-empty">${t('blog.empty')}</p>`;
    return;
  }

  el.innerHTML = posts.map(p => `
    <article class="blog-post">
      <h3 class="h3 blog-title">${p.title[LANG] || p.title.pt}</h3>
      <p class="blog-text">${p.text[LANG] || p.text.pt}</p>
      <a class="blog-link" href="${p.url}" target="_blank" rel="noopener">
        ${LANG === 'pt' ? 'Ler no LinkedIn' : 'Read on LinkedIn'}
      </a>
    </article>`).join('');
}

/* ---------- Eventos ---------- */
function bindEvents() {
  // Sidebar mobile
  document.querySelector('[data-sidebar-btn]')?.addEventListener('click', function () {
    this.closest('[data-sidebar]').classList.toggle('active');
  });

  // Navegação SPA
  document.querySelectorAll('[data-nav-link]').forEach(link => {
    link.addEventListener('click', () => {
      const target = link.dataset.pageTarget;
      document.querySelectorAll('[data-page]').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('[data-nav-link]').forEach(l => l.classList.remove('active'));
      document.querySelector(`[data-page="${target}"]`)?.classList.add('active');
      link.classList.add('active');
      window.scrollTo(0, 0);
    });
  });

  // Filtros (botões)
  document.querySelectorAll('[data-filter-btn]').forEach(btn => {
    btn.addEventListener('click', () => {
      CURRENT_FILTER = btn.dataset.filterKey;
      document.querySelectorAll('[data-filter-btn]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProjects();
    });
  });

  // Filtros (select mobile)
  document.querySelectorAll('[data-select-item]').forEach(item => {
    item.addEventListener('click', () => {
      CURRENT_FILTER = item.dataset.filterKey;
      document.querySelector('[data-selecct-value]').textContent = item.textContent;
      document.querySelector('[data-select]').classList.remove('active');
      renderProjects();
    });
  });
  document.querySelector('[data-select]')?.addEventListener('click', function () {
    this.classList.toggle('active');
  });

  // Formulário
  const form = document.getElementById('contactForm');
  const btn = form?.querySelector('[data-form-btn]');
  form?.querySelectorAll('input,textarea').forEach(inp => {
    inp.addEventListener('input', () => {
      if (form.checkValidity()) btn?.removeAttribute('disabled');
      else btn?.setAttribute('disabled', '');
    });
  });
}