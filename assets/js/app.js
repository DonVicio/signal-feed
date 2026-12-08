const state = {
  entries: [],
  activeFilter: 'all',
  searchQuery: '',
  deepDiveMode: false,
  savedIds: new Set(JSON.parse(localStorage.getItem('signal_saved_ids') || '[]'))
};

const feedContainer = document.getElementById('feed-container');
const topicFilters = document.getElementById('topic-filters');
const searchInput = document.getElementById('search-input');
const densityToggle = document.getElementById('density-toggle');
const resultsStatus = document.getElementById('results-status');
const savedCountEl = document.getElementById('saved-count');

async function init() {
  try {
    const response = await fetch('./data/articles.json');
    const data = await response.json();
    state.entries = data.entries;
    renderTopicButtons();
    updateSavedCount();
    renderFeed();
  } catch (err) {
    feedContainer.innerHTML = `<p>Could not load ./data/articles.json. Make sure you are running a local server (e.g., VS Code Live Server).</p>`;
    console.error(err);
  }
}

function renderTopicButtons() {
  const topics = [...new Set(state.entries.map(item => item.taxonomy.primary_topic))];
  topics.forEach(topic => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill';
    btn.dataset.topic = topic;
    btn.setAttribute('aria-pressed', 'false');
    btn.textContent = topic;
    topicFilters.appendChild(btn);
  });
}

function toggleSave(id) {
  if (state.savedIds.has(id)) {
    state.savedIds.delete(id);
  } else {
    state.savedIds.add(id);
  }
  localStorage.setItem('signal_saved_ids', JSON.stringify([...state.savedIds]));
  updateSavedCount();
  renderFeed();
}

function updateSavedCount() {
  savedCountEl.textContent = state.savedIds.size;
}

function getFilteredEntries() {
  return state.entries.filter(entry => {
    // Topic / Special Filter
    if (state.activeFilter === 'must-read' && !entry.triage.must_read) return false;
    if (state.activeFilter === 'saved' && !state.savedIds.has(entry.id)) return false;
    if (!['all', 'must-read', 'saved'].includes(state.activeFilter) && entry.taxonomy.primary_topic !== state.activeFilter) {
      return false;
    }

    // Search Filter
    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      const searchable = [
        entry.title,
        entry.author.name,
        entry.triage.verdict_one_liner,
        entry.ai_synthesis.summary,
        ...entry.taxonomy.tags,
        ...entry.ai_synthesis.key_extracts
      ].join(' ').toLowerCase();
      return searchable.includes(q);
    }

    return true;
  });
}

function renderFeed() {
  const filtered = getFilteredEntries();
  resultsStatus.textContent = `Showing ${filtered.length} of ${state.entries.length} curated items.`;

  if (filtered.length === 0) {
    feedContainer.innerHTML = `<p>No entries match your current filter. Try clearing your search or switching topics.</p>`;
    return;
  }

  feedContainer.innerHTML = filtered.map(entry => {
    const isSaved = state.savedIds.has(entry.id);
    const extractsHtml = entry.ai_synthesis.key_extracts
      .map(quote => `<blockquote class="extract-quote">“${quote}”</blockquote>`)
      .join('');

    const tagsHtml = entry.taxonomy.tags
      .map(tag => `<li class="tag">#${tag}</li>`)
      .join('');

    return `
      <article class="card" aria-labelledby="title-${entry.id}">
        <div class="card-meta-top">
          <div class="badges">
            ${entry.triage.must_read ? `<span class="badge badge-must-read">★ Must-Read</span>` : ''}
            <span class="badge">Signal: ${entry.triage.signal_score}/5</span>
            <span class="badge">${entry.triage.shelf_life}</span>
            <span class="badge">${entry.taxonomy.content_type} · ${entry.taxonomy.estimated_read_mins}m</span>
          </div>
          <button
            type="button"
            class="save-btn"
            data-save-id="${entry.id}"
            aria-pressed="${isSaved}"
            aria-label="${isSaved ? 'Remove from saved' : 'Save'} ${entry.title}">
            ${isSaved ? '♥ Saved' : '♡ Save'}
          </button>
        </div>

        <h2 class="card-title" id="title-${entry.id}">
          <a href="${entry.url}" target="_blank" rel="noopener noreferrer">${entry.title}</a>
        </h2>

        <p class="byline">
          By <strong>${entry.author.name}</strong> (${entry.author.platform}) · Published ${entry.dates.published}
        </p>

        <p class="verdict"><strong>AI Verdict:</strong> ${entry.triage.verdict_one_liner}</p>

        <div class="deep-dive" ${state.deepDiveMode ? '' : 'hidden'}>
          <p><strong>Synthesis:</strong> ${entry.ai_synthesis.summary}</p>
          ${extractsHtml}
          <p><strong>Why it matters:</strong> ${entry.ai_synthesis.why_it_matters}</p>
          ${entry.curation_meta.curator_note ? `
            <aside class="curator-note" aria-label="Human curator note">
              <strong>Curator Note (${entry.curation_meta.curated_by}):</strong> ${entry.curation_meta.curator_note}
            </aside>
          ` : ''}
        </div>

        <footer class="card-footer">
          <ul class="tag-list" aria-label="Topics and tags">${tagsHtml}</ul>
          <button type="button" class="pill expand-card-btn" aria-expanded="${state.deepDiveMode}">
            ${state.deepDiveMode ? 'Hide Details' : 'Expand Synthesis'}
          </button>
        </footer>
      </article>
    `;
  }).join('');
}

// Event Listeners
topicFilters.addEventListener('click', (e) => {
  const btn = e.target.closest('.pill');
  if (!btn) return;
  state.activeFilter = btn.dataset.topic;
  topicFilters.querySelectorAll('.pill').forEach(p => p.setAttribute('aria-pressed', p === btn ? 'true' : 'false'));
  renderFeed();
});

searchInput.addEventListener('input', (e) => {
  state.searchQuery = e.target.value.trim();
  renderFeed();
});

densityToggle.addEventListener('click', () => {
  state.deepDiveMode = !state.deepDiveMode;
  densityToggle.setAttribute('aria-pressed', String(state.deepDiveMode));
  densityToggle.textContent = `Deep Dive Mode: ${state.deepDiveMode ? 'On' : 'Off'}`;
  renderFeed();
});

feedContainer.addEventListener('click', (e) => {
  const saveBtn = e.target.closest('[data-save-id]');
  if (saveBtn) {
    toggleSave(saveBtn.dataset.saveId);
    return;
  }

  const expandBtn = e.target.closest('.expand-card-btn');
  if (expandBtn) {
    const card = expandBtn.closest('.card');
    const deepDive = card.querySelector('.deep-dive');
    const isHidden = deepDive.hasAttribute('hidden');
    if (isHidden) {
      deepDive.removeAttribute('hidden');
      expandBtn.setAttribute('aria-expanded', 'true');
      expandBtn.textContent = 'Hide Details';
    } else {
      deepDive.setAttribute('hidden', '');
      expandBtn.setAttribute('aria-expanded', 'false');
      expandBtn.textContent = 'Expand Synthesis';
    }
  }
});

init();
