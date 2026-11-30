/* ============================================================
   CURRÍCULO INTERATIVO — script principal
   - Alternância de idioma (PT-BR padrão / EN)
   - Navegação SPA
   - Integração GitHub API (projetos) + LinkedIn
   - Preview dinâmico do GitHub Pages
   - Blog integrado com artigos do LinkedIn
   ============================================================ */
'use strict';

/* ---------- Estado global ---------- */
let LANG = localStorage.getItem('lang') || 'pt';
let CURRENT_FILTER = 'all';
let GITHUB_REPOS = [];
let BLOG_POSTS = []; // artigos do LinkedIn

/* ---------- Helpers i18n ---------- */
function t(path) {
  const parts = path.split('.');
  let cur = window.I18N[LANG];
  for (const p of parts) {
    if (cur == null) return path;
    cur = p.endsWith(']')
      ? cur[parseInt(p.match(/\[(\d+)\]/)[1], 10)]
      : cur[p];
  }
  return cur ?? path;
}

function applyTranslations() {
  document.documentElement.lang = LANG === 'pt' ? 'pt-BR' : 'en';
  document.title = t('documentTitle');
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.innerHTML = t(key);
  });
  const langLabel = document.getElementById('langLabel');
  if (langLabel) langLabel.textContent = LANG === 'pt' ? 'PT' : 'EN';
}

/* ---------- Alternância de idioma ---------- */
function toggleLang() {
  LANG = LANG === 'pt' ? 'en' : 'pt';
  localStorage.setItem('lang', LANG);
  applyTranslations();
  renderResume();
  renderFilters();
  renderProjects();
  renderBlog();
}

/* ---------- Toggle genérico ---------- */
const elementToggleFunc = (elem) => elem.classList.toggle('active');

/* ---------- Sidebar mobile ---------- */
const sidebar = document.querySelector('[data-sidebar]');
const sidebarBtn = document.querySelector('[data-sidebar-btn]');
sidebarBtn?.addEventListener('click', () => elementToggleFunc(sidebar));

/* ---------- Navegação SPA ---------- */
const NAV_PAGE_MAP = {
  'nav.about': 'sobre',
  'nav.resume': 'curriculo',
  'nav.portfolio': 'portifólio',
  'nav.blog': 'blog',
  'nav.contact': 'contact'
};

const navigationLinks = document.querySelectorAll('[data-nav-link]');
const pages = document.querySelectorAll('[data-page]');

navigationLinks.forEach(link => {
  link.addEventListener('click', () => {
    const navKey = link.getAttribute('data-i18n');
    const pageKey = NAV_PAGE_MAP[navKey];
    pages.forEach(p => p.classList.remove('active'));
    navigationLinks.forEach(l => l.classList.remove('active'));
    const page = document.querySelector(`[data-page="${pageKey}"]`);
    if (page) page.classList.add('active');
    link.classList.add('active');
    window.scrollTo(0, 0);
  });
});

/* ---------- Currículo (dinâmico) ---------- */
function renderResume() {
  const edu = t('resume.education');
  const exp = t('resume.experience');
  const skills = t('resume.skills');

  document.getElementById('eduList').innerHTML = edu.map(item => `
    <li class="timeline-item">
      <h4 class="h4 timeline-item-title">${item.title}</h4>
      <span>${item.period}</span>
      <p class="timeline-text">${item.description}</p>
    </li>`).join('');

  document.getElementById('expList').innerHTML = exp.map(item => `
    <li class="timeline-item">
      <h4 class="h4 timeline-item-title">${item.title}</h4>
      <span>${item.period}</span>
      <p class="timeline-text">${item.description}</p>
    </li>`).join('');

  document.getElementById('skillsList').innerHTML = skills.map(s => `
    <li class="skills-item">
      <div class="title-wrapper">
        <h5 class="h5">${s.name}</h5>
        <data value="${s.value}">${s.value}%</data>
      </div>
      <div class="skill-progress-bg">
        <div class="skill-progress-fill" style="width: ${s.value}%;"></div>
      </div>
    </li>`).join('');
}

/* ---------- Filtros do portfólio ---------- */
const CATEGORY_KEYS = ['all', 'ecommerce', 'financeiro', 'games', 'ia', 'backend', 'seguranca', 'plataformas'];

function renderFilters() {
  const filters = t('portfolio.filters');
  const filterList = document.getElementById('filterList');
  const selectList = document.getElementById('selectList');

  filterList.innerHTML = CATEGORY_KEYS.map((key, i) => `
    <li class="filter-item">
      <button data-filter-btn data-filter-key="${key}" class="${i === 0 ? 'active' : ''}">${filters[key]}</button>
    </li>`).join('');

  selectList.innerHTML = CATEGORY_KEYS.map(key => `
    <li class="select-item">
      <button data-select-item data-filter-key="${key}">${filters[key]}</button>
    </li>`).join('');

  const selectValue = document.querySelector('[data-selecct-value]');
  if (selectValue) selectValue.textContent = t('portfolio.selectCategory');

  bindFilterEvents();
}

function bindFilterEvents() {
  document.querySelectorAll('[data-filter-btn]').forEach(btn => {
    btn.onclick = () => {
      CURRENT_FILTER = btn.dataset.filterKey;
      document.querySelectorAll('[data-filter-btn]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProjects();
    };
  });

  document.querySelectorAll('[data-select-item]').forEach(item => {
    item.onclick = () => {
      CURRENT_FILTER = item.dataset.filterKey;
      document.querySelector('[data Selecct-value]').textContent = item.textContent;
      elementToggleFunc(document.querySelector('[data-select]'));
      renderProjects();
    };
  });

  const select = document.querySelector('[data-select]');
  if (select) select.onclick = () => elementToggleFunc(select);
}

/* ---------- Integração GitHub ---------- */
async function fetchGithubRepos() {
  const msg = document.getElementById('projectsMsg');
  if (msg) { msg.style.display = 'block'; msg.textContent = t('portfolio.empty'); }

  try {
    const res = await fetch(window.PROFILE.integrations.github.reposUrl);
    if (!res.ok) throw new Error('GitHub API ' + res.status);
    const data = await res.json();
    GITHUB_REPOS = data.filter(r => !r.fork).map(r => ({
      name: r.name,
      description: r.description || '',
      html_url: r.html_url,
      language: r.language || '',
      topics: r.topics || [],
      category: inferCategory(r)
    }));
  } catch (err) {
    console.warn('GitHub API indisponível, usando fallback.', err);
    GITHUB_REPOS = window.PROFILE.fallbackProjects;
  }

  if (msg) msg.style.display = 'none';
  renderProjects();
}

function inferCategory(repo) {
  const text = ((repo.name || '') + ' ' + (repo.description || '') + ' ' + (repo.topics || []).join(' ')).toLowerCase();
  if (/ecommerce|e-commerce|loja|shop|store|marketplace/.test(text)) return 'ecommerce';
  if (/web3|wallet|blockchain|solidity|defi|financ/.test(text)) return 'financeiro';
  if (/game|jogo|play|unity|phaser/.test(text)) return 'games';
  if (/agent|llm|openai|ai-|ia\b|gpt|langchain/.test(text)) return 'ia';
  if (/api|backend|server|micro|data|etl/.test(text)) return 'backend';
  if (/security|seguranca|audit|pentest/.test(text)) return 'seguranca';
  return 'plataformas';
}

function renderProjects() {
  const list = document.getElementById('projectList');
  const msg = document.getElementById('projectsMsg');
  if (!list) return;

  const filtered = CURRENT_FILTER === 'all'
    ? GITHUB_REPOS
    : GITHUB_REPOS.filter(r => r.category === CURRENT_FILTER);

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
            <div class="project-item-icon-box">
              <ion-icon name="eye-outline"></ion-icon>
            </div>
            <img src="./assets/images/project-1.jpg" alt="${r.name}" loading="lazy">
          </figure>
          <h3 class="project-title">${r.name}</h3>
          <p class="project-category">${desc}</p>
        </a>
      </li>`;
  }).join('');
}

/* ---------- Blog (LinkedIn articles) ---------- */
function renderBlog() {
  const container = document.getElementById('blog-empty');
  if (!container) return;

  if (BLOG_POSTS.length === 0) {
    container.innerHTML = '<p data-i18n="blog.empty">Em breve novos artigos por aqui!</p>';
    return;
  }

  container.innerHTML = BLOG_POSTS.map(post => `
    <article data-i18n="blog.post" id="${post.id}">
      <header>
        <h2 class="h2 article-title" data-i18n="${post.title}">${post.title}</h2>
      </header>
      <section class="blog-content">
        <p data-i18n="${post.text}">${post.text}</p>
      </section>
    </article>`).join('');
}

/* ---------- Formulário de contato ---------- */
const form = document.querySelector('[data-form]');
const formInputs = document.querySelectorAll('[data-form-input]');
const formBtn = document.querySelector('[data-form-btn]');

formInputs.forEach(inp => {
  inp.addEventListener('input', () => {
    if (form.checkValidity()) formBtn.removeAttribute('disabled');
    else formBtn.setAttribute('disabled', '');
  });
});

/* ---------- Modal de depoimentos ---------- */
const testimonialsItem = document.querySelectorAll('[data-testimonials-item]');
const modalContainer = document.querySelector('[data-modal-container]');
const modalCloseBtn = document.querySelector('[data-modal-close-btn]');
const overlay = document.querySelector('[data-overlay]');
const modalImg = document.querySelector('[data-modal-img]');
const modalTitle = document.querySelector('[data-modal-title]');
const modalText = document.querySelector('[data-modal-text]');

function testimonialsModalFunc() {
  modalContainer?.classList.toggle('active');
  overlay?.classList.toggle('active');
}

testimonialsItem.forEach(item => {
  item.addEventListener('click', () => {
    if (!modalContainer) return;
    modalImg.src = item.querySelector('[data-testimonials-avatar]').src;
    modalImg.alt = item.querySelector('[data-testimonials-avatar]').alt;
    modalTitle.innerHTML = item.querySelector('[data-testimonials-title]').innerHTML;
    modalText.innerHTML = item.querySelector('[data-testimonials-text]').innerHTML;
    testimonialsModalFunc();
  });
});

modalCloseBtn?.addEventListener('click', testimonialsModalFunc);
overlay?.addEventListener('click', testimonialsModalFunc);

/* ---------- Boot ---------- */
document.getElementById('langBtn')?.addEventListener('click', toggleLang);

applyTranslations();
renderResume();
renderFilters();
fetchGithubRepos();
renderBlog();
