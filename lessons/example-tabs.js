const groups = [];
const languages = ['Python', 'C'];
const initialLanguage = new URL(window.location.href).searchParams.get('language');

function selectLanguage(language) {
  document.querySelectorAll('[data-lesson-language]').forEach((item) => {
    item.hidden = item.dataset.lessonLanguage !== language;
  });
  for (const group of groups) group.selectLanguage(language);

  const url = new URL(window.location.href);
  url.searchParams.set('language', language.toLowerCase());
  window.history.replaceState(null, '', url);
  document.querySelectorAll('[data-language-link]').forEach((link) => {
    const target = new URL(link.href);
    target.searchParams.set('language', language.toLowerCase());
    link.href = target.href;
  });
}

for (const group of document.querySelectorAll('[data-example-group]')) {
  const panels = [...group.querySelectorAll(':scope > [data-example-panel]')];
  if (panels.length < 2) continue;

  const tablist = document.createElement('div');
  tablist.className = 'example-tabs';
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', 'Example language');
  const tabs = panels.map((panel, index) => {
    const tab = document.createElement('button');
    const id = group.dataset.exampleGroup;
    tab.type = 'button';
    tab.id = `${id}-tab-${index}`;
    tab.textContent = panel.dataset.label;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `${id}-panel-${index}`);
    panel.id = `${id}-panel-${index}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.querySelector('h3').hidden = true;
    tablist.append(tab);
    return tab;
  });

  function select(index) {
    tabs.forEach((tab, position) => {
      const active = position === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[position].hidden = !active;
    });
  }

  function choose(index) {
    const language = panels[index].dataset.label;
    if (languages.includes(language)) selectLanguage(language);
    else select(index);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => choose(index));
    tab.addEventListener('keydown', (event) => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) {
        event.preventDefault();
        choose(next);
        tabs[next].focus();
      }
    });
  });
  groups.push({
    selectLanguage(language) {
      const index = panels.findIndex((panel) => panel.dataset.label === language);
      select(index === -1 ? 0 : index);
    },
  });
  group.prepend(tablist);
}

selectLanguage(languages.find((language) => language.toLowerCase() === initialLanguage) || languages[0]);
