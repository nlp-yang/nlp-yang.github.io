(() => {
  const $ = selector => document.querySelector(selector);
  const html = document.documentElement;
  const theme = $('.theme');
  const preference = matchMedia('(prefers-color-scheme: dark)');
  function setTheme(dark) {
    html.dataset.theme = dark ? 'dark' : 'light';
    theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  setTheme(html.dataset.theme ? html.dataset.theme === 'dark' : preference.matches);
  theme.hidden = false;
  theme.addEventListener('click', () => {
    setTheme(html.dataset.theme !== 'dark');
    try { localStorage.setItem('yang-theme', html.dataset.theme); } catch {}
  });

  const sections = [...document.querySelectorAll('nav a')].map(link => ({
    link, section: $(link.hash)
  }));
  let current = sections[0];
  function markSection() {
    const end = window.scrollY + window.innerHeight >= html.scrollHeight - 3;
    const active = end ? sections[sections.length - 1] :
      sections.reduce((match, entry) => entry.section.getBoundingClientRect().top <= 135 ? entry : match, sections[0]);
    if (current === active) return;
    current.link.removeAttribute('aria-current');
    active.link.setAttribute('aria-current', 'location');
    current = active;
  }
  window.addEventListener('scroll', markSection, {passive: true});
  window.addEventListener('resize', markSection);
  window.addEventListener('load', markSection);

  const older = $('.older');
  const archive = $('#older-news');
  function showArchive(open) {
    archive.hidden = !open;
    older.setAttribute('aria-expanded', String(open));
    older.querySelector('span').textContent = open ? 'Recent news' : 'All news';
  }
  showArchive(location.hash === '#older-news');
  older.hidden = false;
  older.addEventListener('click', () => showArchive(archive.hidden));

  const paperList = [...document.querySelectorAll('.papers > li')];
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const search = $('.search input');
  const more = $('.more');
  const feedback = $('.feedback');
  const normalize = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const index = paperList.map(li => {
    const venue = normalize(li.querySelector('.venue').textContent);
    const text = normalize([venue, li.querySelector('h3').textContent, li.querySelector('p').textContent, li.dataset.keyword || ''].join(' '));
    return {venue: venue.split(' '), text, compact: text.replaceAll(' ', '')};
  });
  const venues = new Set(index.flatMap(entry => entry.venue.filter(token => /^[a-z]+$/.test(token))));
  $('.switch span').textContent = '(' + paperList.length + ')';
  $('.tools').hidden = false;
  let filter = 'highlights';
  function updatePapers() {
    const query = normalize(search.value);
    const terms = query.split(' ');
    const mode = query ? 'all' : filter;
    let count = 0;
    paperList.forEach((li, i) => {
      const entry = index[i];
      li.hidden = mode === 'highlights' ? !li.hasAttribute('data-highlight') :
        !terms.every(term => venues.has(term) ? entry.venue.includes(term) :
          entry.text.includes(term) || entry.compact.includes(term));
      if (!li.hidden) count++;
    });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(mode === button.dataset.filter)));
    feedback.textContent = !query ? '' : count ? count + (count === 1 ? ' matching paper' : ' matching papers') :
      'No matches. Try an author, a year, or a different title.';
    more.hidden = mode === 'all';
  }
  search.addEventListener('input', updatePapers);
  buttons.forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.filter;
    search.value = '';
    updatePapers();
  }));
  more.addEventListener('click', () => {
    filter = 'all';
    updatePapers();
    buttons[1].focus({preventScroll: true});
    $('#publications').scrollIntoView();
  });
  updatePapers();
})();
