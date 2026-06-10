import { formatDate, formatNumber } from './utils.js';

let DOM = {};

const LANG_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Python: '#3572a5',
  Java: '#b07219',
  Go: '#00add8',
  C: '#555555',
  'C++': '#f34b7d',
  'C#': '#178600',
  Ruby: '#701516',
  PHP: '#4f5d95',
  Swift: '#f05138',
  Kotlin: '#a97bff',
  Rust: '#dea584',
  Shell: '#89e051'
};

function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

function sanitizeURL(url) {
  if (!url) return '';
  let trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    if (/^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}/i.test(trimmed)) {
      trimmed = 'https://' + trimmed;
    } else if (!trimmed.startsWith('/')) {
      return '';
    }
  }
  return escapeHTML(trimmed);
}

export function initDOM() {
  DOM = {
    themeToggleBtn: document.getElementById('theme-toggle'),
    themeIcon: document.getElementById('theme-icon'),
    themeText: document.getElementById('theme-text'),
    modeToggleCheckbox: document.getElementById('mode-toggle-checkbox'),
    singleSearchView: document.getElementById('single-search-view'),
    battleView: document.getElementById('battle-view'),
    singleSearchForm: document.getElementById('single-search-form'),
    searchInput: document.getElementById('search-input'),
    userCardContainer: document.getElementById('user-card-container'),
    battleForm: document.getElementById('battle-form'),
    userAInput: document.getElementById('user-a-input'),
    userBInput: document.getElementById('user-b-input'),
    battleResultsContainer: document.getElementById('battle-results-container'),
    globalLoader: document.getElementById('global-loader'),
    battleLoader: document.getElementById('battle-loader')
  };
}

export function getDOM() {
  return DOM;
}

function toggleLoader(isLoading, loaderElement = DOM.globalLoader) {
  if (!loaderElement) return;
  if (isLoading) {
    loaderElement.classList.add('active');
    loaderElement.setAttribute('aria-busy', 'true');
  } else {
    loaderElement.classList.remove('active');
    loaderElement.setAttribute('aria-busy', 'false');
  }
}

function renderUserProfile(user, repos) {
  if (!user) {
    DOM.userCardContainer.innerHTML = `
      <div class="welcome-card card">
        <div class="welcome-icon" aria-hidden="true">🔍</div>
        <h2>Search GitHub Profile</h2>
        <p>Enter a username above to explore their profile details, statistics, and repositories.</p>
      </div>
    `;
    return;
  }
  const topRepos = [...repos]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 5);

  const reposHTML = topRepos.length > 0 
    ? topRepos.map(repo => {
        const langColor = LANG_COLORS[repo.language] || '#8b949e';
        const languageBadge = repo.language 
          ? `<span class="repo-lang-badge">
               <span class="lang-dot" style="background-color: ${langColor};"></span>
               ${escapeHTML(repo.language)}
             </span>`
          : '';

        return `
          <div class="repo-item">
            <div class="repo-meta-left">
              <a href="${sanitizeURL(repo.html_url)}" target="_blank" rel="noopener noreferrer" class="repo-link" aria-label="Repository ${escapeHTML(repo.name)} (opens in a new tab)">
                ${escapeHTML(repo.name)}
              </a>
              <div class="repo-details">
                ${languageBadge}
                <span class="repo-updated">Updated ${formatDate(repo.updated_at)}</span>
              </div>
            </div>
            <div class="repo-stats">
              <span class="repo-stat-item" aria-label="${repo.stargazers_count} stars">
                ⭐ ${formatNumber(repo.stargazers_count)}
              </span>
              <span class="repo-stat-item" aria-label="${repo.forks_count} forks">
                🍴 ${formatNumber(repo.forks_count)}
              </span>
            </div>
          </div>
        `;
      }).join('')
    : '<p class="no-repos">No public repositories found.</p>';

  DOM.userCardContainer.innerHTML = `
    <article class="profile-card card fade-in">
      <header class="profile-header">
        <img class="profile-avatar" src="${sanitizeURL(user.avatar_url)}" alt="${escapeHTML(user.name || user.login)}'s avatar" width="100" height="100">
        <div class="profile-title">
          <h2 class="profile-name">${escapeHTML(user.name || user.login)}</h2>
          <a class="profile-username" href="${sanitizeURL(user.html_url)}" target="_blank" rel="noopener noreferrer">@${escapeHTML(user.login)}</a>
          <span class="profile-join">Joined ${formatDate(user.created_at)}</span>
        </div>
      </header>

      <p class="profile-bio">${escapeHTML(user.bio || 'This profile has no bio')}</p>

      <section class="profile-stats">
        <div class="stat-block">
          <span class="stat-label">Repos</span>
          <span class="stat-value">${formatNumber(user.public_repos)}</span>
        </div>
        <div class="stat-block">
          <span class="stat-label">Followers</span>
          <span class="stat-value">${formatNumber(user.followers)}</span>
        </div>
        <div class="stat-block">
          <span class="stat-label">Following</span>
          <span class="stat-value">${formatNumber(user.following)}</span>
        </div>
      </section>

      <footer class="profile-meta">
        <div class="meta-item ${user.location ? '' : 'disabled'}">
          <span class="meta-icon">📍</span>
          <span class="meta-text">${escapeHTML(user.location || 'Not Available')}</span>
        </div>
        <div class="meta-item ${user.blog ? '' : 'disabled'}">
          <span class="meta-icon">🔗</span>
          ${user.blog && sanitizeURL(user.blog)
            ? `<a href="${sanitizeURL(user.blog)}" target="_blank" rel="noopener noreferrer" class="meta-link">${escapeHTML(user.blog)}</a>`
            : '<span class="meta-text">Not Available</span>'
          }
        </div>
      </footer>
    </article>

    <section class="repos-card card fade-in" aria-label="Latest repositories">
      <h3 class="repos-title">Latest Repositories</h3>
      <div class="repos-list">
        ${reposHTML}
      </div>
    </section>
  `;
}

function createCombatantCardHTML(combatant, role) {
  if (combatant.error) {
    return `
      <div class="battle-card card error-card">
        <div class="error-icon" aria-hidden="true">⚠️</div>
        <h3>Error loading user</h3>
        <p>${escapeHTML(combatant.error)}</p>
      </div>
    `;
  }

  const user = combatant.data;
  if (!user) return `<div class="battle-card card placeholder-combatant">Waiting for contestant...</div>`;

  const isWinner = role === 'Winner';
  const isLoser = role === 'Loser';
  const isTie = role === 'Tie';

  let roleClass = '';
  let roleBadge = '';

  if (isWinner) {
    roleClass = 'combatant-winner';
    roleBadge = '<span class="battle-badge badge-winner">WINNER</span>';
  } else if (isLoser) {
    roleClass = 'combatant-loser';
    roleBadge = '<span class="battle-badge badge-loser">LOSER</span>';
  } else if (isTie) {
    roleClass = 'combatant-tie';
    roleBadge = '<span class="battle-badge badge-tie">TIE</span>';
  }

  return `
    <article class="battle-card card ${roleClass} fade-in">
      ${roleBadge}
      <header class="combatant-header">
        <img class="combatant-avatar" src="${sanitizeURL(user.avatar_url)}" alt="${escapeHTML(user.name || user.login)}'s avatar" width="80" height="80">
        <div class="combatant-title">
          <h3 class="combatant-name">${escapeHTML(user.name || user.login)}</h3>
          <a class="combatant-username" href="${sanitizeURL(user.html_url)}" target="_blank" rel="noopener noreferrer">@${escapeHTML(user.login)}</a>
        </div>
      </header>

      <div class="battle-score-row">
        <span class="battle-score-label">⭐ Total Stars</span>
        <span class="battle-score-value">${formatNumber(combatant.stars)}</span>
      </div>

      <div class="battle-details-list">
        <div class="battle-detail-item">
          <span class="detail-label">Public Repositories</span>
          <span class="detail-value">${formatNumber(user.public_repos)}</span>
        </div>
        <div class="battle-detail-item">
          <span class="detail-label">Followers</span>
          <span class="detail-value">${formatNumber(user.followers)}</span>
        </div>
        <div class="battle-detail-item">
          <span class="detail-label">Following</span>
          <span class="detail-value">${formatNumber(user.following)}</span>
        </div>
        <div class="battle-detail-item">
          <span class="detail-label">Account Created</span>
          <span class="detail-value">${formatDate(user.created_at)}</span>
        </div>
      </div>
    </article>
  `;
}

function renderBattle(battleState) {
  const { userA, userB, winner, error, loading } = battleState;

  if (loading) {
    DOM.battleResultsContainer.innerHTML = '';
    return;
  }

  if (error) {
    DOM.battleResultsContainer.innerHTML = `
      <div class="battle-error-card card fade-in">
        <div class="error-icon" aria-hidden="true">⚠️</div>
        <h3>Battle Failed</h3>
        <p>${escapeHTML(error)}</p>
      </div>
    `;
    return;
  }
  if (!userA.data && !userB.data && !userA.error && !userB.error) {
    DOM.battleResultsContainer.innerHTML = `
      <div class="welcome-card card">
        <div class="welcome-icon" aria-hidden="true">⚔️</div>
        <h2>GitHub Code Battle</h2>
        <p>Enter two GitHub usernames and press "Brawl" to compare their total repository stars and followers.</p>
      </div>
    `;
    return;
  }
  let roleA = null;
  let roleB = null;

  if (winner) {
    if (winner === 'userA') {
      roleA = 'Winner';
      roleB = 'Loser';
    } else if (winner === 'userB') {
      roleA = 'Loser';
      roleB = 'Winner';
    } else if (winner === 'tie') {
      roleA = 'Tie';
      roleB = 'Tie';
    }
  }

  const cardA_HTML = createCombatantCardHTML(userA, roleA);
  const cardB_HTML = createCombatantCardHTML(userB, roleB);

  DOM.battleResultsContainer.innerHTML = `
    <div class="battle-arena">
      ${cardA_HTML}
      <div class="battle-versus-badge">VS</div>
      ${cardB_HTML}
    </div>
  `;
}

function renderError(errorMessage) {
  DOM.userCardContainer.innerHTML = `
    <div class="error-card card fade-in">
      <div class="error-icon" aria-hidden="true">🔍</div>
      <h3>Search Failed</h3>
      <p class="error-message">${escapeHTML(errorMessage)}</p>
    </div>
  `;
}

export function render(state) {
  if (state.battleMode) {
    DOM.singleSearchView.style.display = 'none';
    DOM.battleView.style.display = 'block';
    DOM.modeToggleCheckbox.checked = true;
    DOM.modeToggleCheckbox.setAttribute('aria-checked', 'true');
    
    toggleLoader(state.battle.loading, DOM.battleLoader);
    toggleLoader(false, DOM.globalLoader);

    renderBattle(state.battle);
  } else {
    DOM.singleSearchView.style.display = 'block';
    DOM.battleView.style.display = 'none';
    DOM.modeToggleCheckbox.checked = false;
    DOM.modeToggleCheckbox.setAttribute('aria-checked', 'false');

    toggleLoader(state.loading, DOM.globalLoader);
    toggleLoader(false, DOM.battleLoader);

    if (state.error) {
      renderError(state.error);
    } else {
      renderUserProfile(state.user, state.repos);
    }
  }
}
