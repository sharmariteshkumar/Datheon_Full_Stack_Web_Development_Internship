const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme) root.dataset.theme = savedTheme;
updateThemeIcon();

themeToggle.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  localStorage.setItem('portfolio-theme', next);
  updateThemeIcon();
});
function updateThemeIcon() {
  themeIcon.textContent = root.dataset.theme === 'light' ? '☀' : '☾';
  themeToggle.setAttribute('aria-label', root.dataset.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
}

const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
menuToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navLinks.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

const projects = {
  dashboard: {
    type: 'WEB APPLICATION / FRONTEND',
    title: 'Insight Dashboard',
    description: 'A responsive analytics dashboard concept focused on making key metrics easy to scan. Expand this description with the problem, your role, the implementation details, and measurable results from your real project.',
    tags: ['React', 'CSS', 'Charts', 'Responsive UI']
  },
  commerce: {
    type: 'E-COMMERCE / FULL STACK',
    title: 'Forma Commerce',
    description: 'A minimal online store concept with a considered product browsing experience. Add details about authentication, product APIs, cart functionality, payment integration, and your actual backend.',
    tags: ['JavaScript', 'Node.js', 'MongoDB', 'REST API']
  },
  focus: {
    type: 'PRODUCTIVITY / FRONTEND',
    title: 'FocusFlow',
    description: 'A lightweight productivity interface for planning tasks and keeping attention on the next priority. Describe the features you implemented and link to the live demo and source repository.',
    tags: ['HTML5', 'CSS3', 'JavaScript', 'Local Storage']
  }
};
const modal = document.getElementById('projectModal');
const modalTitle = document.getElementById('modalTitle');
const modalType = document.getElementById('modalType');
const modalDescription = document.getElementById('modalDescription');
const modalTags = document.getElementById('modalTags');
document.querySelectorAll('[data-project]').forEach(button => {
  button.addEventListener('click', () => {
    const project = projects[button.dataset.project];
    modalType.textContent = project.type;
    modalTitle.textContent = project.title;
    modalDescription.textContent = project.description;
    modalTags.replaceChildren(...project.tags.map(tag => {
      const item = document.createElement('span');
      item.textContent = tag;
      return item;
    }));
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    document.getElementById('modalClose').focus();
  });
});
function closeModal() {
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
}
document.getElementById('modalClose').addEventListener('click', closeModal);
modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });

document.getElementById('year').textContent = new Date().getFullYear();
window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  document.getElementById('scrollProgress').style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
}, { passive: true });
