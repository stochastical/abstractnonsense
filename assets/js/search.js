// Progressive enhancement for Hugo's built-in search (site.SearchClient).
// The client module is only fetched the first time the dialog is opened.
const root = document.querySelector('.site-search[data-search-client]');
if (root) {
  const toggle = root.querySelector('.search-toggle');
  const dialog = root.querySelector('dialog');
  const input = dialog.querySelector('input');
  const status = dialog.querySelector('.search-status');
  const list = dialog.querySelector('.search-results');
  const tagBar = dialog.querySelector('.search-tags');
  const selected = new Set(); // active tag filters (OR-ed together by the client)
  const MAX_TAGS = 12;

  // Load the client once; allow a retry if the import or index fetch fails.
  let clientPromise;
  const getClient = () => (clientPromise ??= import(root.dataset.searchClient)
    .then(async ({ createSearch }) => {
      const client = createSearch();
      await client.init();
      return client;
    })
    .catch((err) => { clientPromise = undefined; throw err; }));

  const mark = (text, terms) => {
    const frag = document.createDocumentFragment();
    if (!terms.length) return frag.append(text), frag;
    const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
    text.split(re).forEach((part, i) => {
      if (i % 2) { const m = document.createElement('mark'); m.textContent = part; frag.append(m); }
      else frag.append(part);
    });
    return frag;
  };

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  // Posts are named YYYY-MM-DD-slug, so the date can be read from the URL.
  const dateFromUrl = (url) => url.match(/\/(\d{4})-(\d{2})-(\d{2})-/)?.slice(1).join('.');

  // A group is one page with the sections (hits) that matched within it.
  const renderGroup = (group, terms) => {
    const crumbs = group.hierarchy;
    const best = group.hits[0];
    const li = el('li');
    const a = el('a');
    a.href = best.anchor ? best.url : group.url;
    const title = el('strong');
    title.append(mark(crumbs.at(-1), terms));
    a.append(title);

    const context = [crumbs.length > 1 ? crumbs[0] : null, dateFromUrl(group.url)].filter(Boolean);
    if (context.length) a.append(el('span', 'search-context', context.join(' · ')));

    if (best.localCrumbs?.length) a.append(el('span', 'search-section', `§ ${best.localCrumbs.join(' › ')}`));
    if (best.snippet) {
      const snippet = el('small');
      snippet.append(mark(best.snippet, terms));
      a.append(snippet);
    }
    li.append(a);
    return li;
  };

  let seq = 0;
  const run = async () => {
    const q = input.value.trim();
    const id = ++seq;
    if (!q && !selected.size) { list.replaceChildren(); status.textContent = ''; return; }
    const filters = selected.size ? { tags: [...selected] } : undefined;
    try {
      const { results } = await (await getClient()).search(q, { limit: 30, filters, groupByPage: true });
      if (id !== seq) return; // a newer query superseded this one
      const terms = q.split(/\s+/).filter((t) => t.length >= 2);
      list.replaceChildren(...results.map((g) => renderGroup(g, terms)));
      status.textContent = results.length ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'No results';
    } catch (err) {
      if (id !== seq) return;
      console.error('Search failed', err);
      list.replaceChildren();
      status.textContent = 'Search is unavailable right now. Please try again later.';
    }
  };

  // Tag chips: the most-used tags from client.filters(), toggled as filters.
  const buildTags = async () => {
    try {
      const { tags = {} } = await (await getClient()).filters();
      const top = Object.entries(tags).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, MAX_TAGS);
      tagBar.replaceChildren(...top.map(([name, count]) => {
        const chip = el('button', 'tag-card');
        chip.type = 'button';
        chip.setAttribute('aria-pressed', 'false');
        chip.append(el('span', 'tag-name', name), el('span', 'tag-count', count));
        chip.addEventListener('click', () => {
          const on = !selected.has(name);
          on ? selected.add(name) : selected.delete(name);
          chip.setAttribute('aria-pressed', String(on));
          run();
        });
        return chip;
      }));
      tagBar.hidden = !top.length;
    } catch (err) {
      console.error('Search tags failed', err); // chips are optional; search itself reports errors
    }
  };

  const links = () => [...list.querySelectorAll('a')];

  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 120); });
  toggle.addEventListener('click', () => { dialog.showModal(); input.focus(); if (tagBar.hidden) buildTags(); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); }); // backdrop click

  // Keyboard: ↓ from the input enters the results, ↑/↓ move between them,
  // ↑ from the first result returns to the input, Enter in the input opens the top result.
  dialog.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Enter') return;
    const all = links();
    const i = all.indexOf(document.activeElement);
    if (e.key === 'Enter' && document.activeElement === input) {
      e.preventDefault();
      clearTimeout(timer);
      all[0]?.click();
    } else if (e.key === 'ArrowDown' && all.length) {
      e.preventDefault();
      all[Math.min(i + 1, all.length - 1)].focus();
    } else if (e.key === 'ArrowUp' && i >= 0) {
      e.preventDefault();
      (i === 0 ? input : all[i - 1]).focus();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !e.target.closest('input, textarea, [contenteditable]') && !dialog.open) {
      e.preventDefault(); toggle.click();
    }
  });
  root.hidden = false;
}
