const categories = new Map([
  ['mobile', ['Applications mobiles', 'Mobile apps']],
  ['desktop', ['Applications desktop', 'Desktop apps']],
  ['games', ['Web et jeux', 'Web and games']],
  ['finit', ['Projets finis', 'Finished projects']],
]);
const mots = {
  fr: {all: 'Tous', runnable: 'Versions web', none: 'Aucun projet trouvé. Essayez un autre mot.', one: 'projet', many: 'projets', open: 'Essayer', sheet: 'Fiche'},
  en: {all: 'All', runnable: 'Web versions', none: 'No project found. Try another word.', one: 'project', many: 'projects', open: 'Try it', sheet: 'Details'},
};

const grid = document.getElementById('projectsGrid');
const search = document.getElementById('mainSearchInput');
const status = document.getElementById('countDisplay');
const tabs = document.getElementById('categoryTabs');
const projects = window.PROJECTS_DATA || [];

function demoUrl(project) {
  return project.runnableUrl || 'projects/demo.html?id=' + encodeURIComponent(project.id);
}

function plainText(value) {
  return String(value || '').normalize('NFD').replace(/\p{Mark}/gu, '').toLowerCase();
}

function launchUrl(project) {
  const url = new URL(demoUrl(project), document.baseURI);
  if (project.runnableUrl) url.searchParams.set('utm_source', 'portfolio');
  return url.href;
}

function link(label, href, className) {
  const anchor = document.createElement('a');
  anchor.textContent = label;
  anchor.href = href;
  if (className) anchor.className = className;
  return anchor;
}

// Une ligne du catalogue. L'interface intercepte le clic pour ouvrir la démo dans son appareil ;
// sans elle, le lien mène à la page de la démo.
function createProject(project, language) {
  const show = window.VITRINE?.[project.id];
  const words = mots[language];
  const card = document.createElement('article');
  card.className = 'project';
  const title = document.createElement('h4');
  title.textContent = show?.nom || project.title;
  const description = document.createElement('p');
  description.textContent = show?.[language] || project.tagline;
  const actions = document.createElement('div');
  actions.className = 'project-actions';
  const primary = link(words.open, show?.demo || launchUrl(project), 'project-launch');
  primary.setAttribute('data-projet', project.id);
  const resources = [primary, link(words.sheet, 'projects/project.html?id=' + encodeURIComponent(project.id))];
  if (project.githubUrl) resources.push(link('GitHub', project.githubUrl));
  if (project.downloadUrl) resources.push(link('ZIP', project.downloadUrl));
  for (const resource of resources) resource.setAttribute('aria-label', resource.textContent + ' : ' + title.textContent);
  actions.append(...resources);
  card.append(title, description, actions);
  if (show) {
    const image = document.createElement('img');
    Object.assign(image, {src: 'assets/captures/' + project.id + '.webp', alt: '', loading: 'lazy', decoding: 'async', className: 'capture-' + show.appareil});
    card.append(image);
  }
  return card;
}

function initCatalogue() {
  const total = document.querySelector('[data-project-total]');
  total.textContent = projects.length;
  const params = new URLSearchParams(window.location.search);
  let selected = params.get('categorie') || 'all';
  let language = window.LANGUE || 'fr';
  let sections, entries, filters;
  search.value = params.get('q') || '';

  function build() {
    const index = language === 'en' ? 1 : 0;
    sections = new Map();
    filters = new Map();
    grid.replaceChildren?.();
    tabs.replaceChildren?.();
    for (const [id, labels] of categories) {
      const section = document.createElement('section');
      section.id = 'categorie-' + id;
      const heading = document.createElement('h3');
      heading.textContent = labels[index];
      const list = document.createElement('div');
      list.className = 'project-list';
      section.append(heading, list);
      grid.append(section);
      sections.set(id, {section, list});
    }
    const name = project => window.VITRINE?.[project.id]?.nom || project.title;
    entries = projects.slice().sort((a, b) => name(a).localeCompare(name(b), 'fr')).map(project => {
      const card = createProject(project, language);
      sections.get(project.category).list.append(card);
      const show = window.VITRINE?.[project.id];
      const keywords = plainText([project.title, project.tagline, project.description, project.categoryLabel, show?.nom, show?.fr, show?.en, ...project.techStack].join(' '));
      return {project, card, keywords};
    });
    for (const [id, label] of [['all', mots[language].all], ['runnable', mots[language].runnable], ...Array.from(categories, ([id, labels]) => [id, labels[index]])]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      filters.set(id, button);
      tabs.append(button);
      button.addEventListener('click', () => {
        selected = id;
        filterProjects();
      });
    }
    if (!filters.has(selected)) selected = 'all';
  }

  function filterProjects() {
    const terms = plainText(search.value).trim().split(/\s+/);
    const visible = new Set();
    let count = 0;
    for (const {project, card, keywords} of entries) {
      const inCategory = selected === 'all' || selected === project.category || (selected === 'runnable' && Boolean(project.runnableUrl));
      card.hidden = !(inCategory && terms.every(term => keywords.includes(term)));
      if (!card.hidden) {
        visible.add(project.category);
        count++;
      }
    }
    for (const [id, {section}] of sections) section.hidden = !visible.has(id);
    for (const [id, button] of filters) button.setAttribute('aria-pressed', String(id === selected));
    const words = mots[language];
    const filtered = count !== projects.length;
    status.textContent = count === 0 ? words.none : filtered ? count + ' ' + (count > 1 ? words.many : words.one) : '';

    const url = new URL(window.location.href);
    if (selected === 'all') url.searchParams.delete('categorie');
    else url.searchParams.set('categorie', selected);
    if (search.value.trim()) url.searchParams.set('q', search.value.trim());
    else url.searchParams.delete('q');
    if (url.href !== window.location.href && url.protocol !== 'file:') history.replaceState(history.state ?? null, '', url);
  }

  search.addEventListener('input', filterProjects);
  document.addEventListener?.('langue', event => {
    language = event.detail;
    build();
    filterProjects();
  });
  build();
  filterProjects();
}

if (grid) initCatalogue();
