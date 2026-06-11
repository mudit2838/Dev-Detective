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

  DOM.userCardContainer.innerHTML = '';

  if (!user) {

    const welcomeCard = document.createElement('div');
    welcomeCard.className = 'welcome-card card';

    const welcomeIcon = document.createElement('div');
    welcomeIcon.className = 'welcome-icon';
    welcomeIcon.setAttribute('aria-hidden', 'true');
    welcomeIcon.textContent = '🔍';

    const heading = document.createElement('h2');
    heading.textContent = 'Search GitHub Profile';

    const paragraph = document.createElement('p');
    paragraph.textContent = 'Enter a username above to explore their profile details, statistics, and repositories.';

    welcomeCard.appendChild(welcomeIcon);
    welcomeCard.appendChild(heading);
    welcomeCard.appendChild(paragraph);

    DOM.userCardContainer.appendChild(welcomeCard);
    return;
  }


  const profileCard = document.createElement('article');
  profileCard.className = 'profile-card card fade-in';


  const header = document.createElement('header');
  header.className = 'profile-header';

  const avatar = document.createElement('img');
  avatar.className = 'profile-avatar';
  avatar.src = sanitizeURL(user.avatar_url);
  avatar.alt = (user.name || user.login) + "'s avatar";
  avatar.width = 100;
  avatar.height = 100;

  const titleDiv = document.createElement('div');
  titleDiv.className = 'profile-title';

  const nameHeader = document.createElement('h2');
  nameHeader.className = 'profile-name';
  nameHeader.textContent = user.name || user.login;

  const usernameLink = document.createElement('a');
  usernameLink.className = 'profile-username';
  usernameLink.href = sanitizeURL(user.html_url);
  usernameLink.target = '_blank';
  usernameLink.rel = 'noopener noreferrer';
  usernameLink.textContent = '@' + user.login;

  const joinSpan = document.createElement('span');
  joinSpan.className = 'profile-join';
  joinSpan.textContent = 'Joined ' + formatDate(user.created_at);

  titleDiv.appendChild(nameHeader);
  titleDiv.appendChild(usernameLink);
  titleDiv.appendChild(joinSpan);

  header.appendChild(avatar);
  header.appendChild(titleDiv);
  profileCard.appendChild(header);


  const bioPara = document.createElement('p');
  bioPara.className = 'profile-bio';
  bioPara.textContent = user.bio || 'This profile has no bio';
  profileCard.appendChild(bioPara);

  
  const statsSection = document.createElement('section');
  statsSection.className = 'profile-stats';

  const reposBlock = document.createElement('div');
  reposBlock.className = 'stat-block';
  const reposLabel = document.createElement('span');
  reposLabel.className = 'stat-label';
  reposLabel.textContent = 'Repos';
  const reposValue = document.createElement('span');
  reposValue.className = 'stat-value';
  reposValue.textContent = formatNumber(user.public_repos);
  reposBlock.appendChild(reposLabel);
  reposBlock.appendChild(reposValue);
  statsSection.appendChild(reposBlock);


  const followersBlock = document.createElement('div');
  followersBlock.className = 'stat-block';
  const followersLabel = document.createElement('span');
  followersLabel.className = 'stat-label';
  followersLabel.textContent = 'Followers';
  const followersValue = document.createElement('span');
  followersValue.className = 'stat-value';
  followersValue.textContent = formatNumber(user.followers);
  followersBlock.appendChild(followersLabel);
  followersBlock.appendChild(followersValue);
  statsSection.appendChild(followersBlock);


  const followingBlock = document.createElement('div');
  followingBlock.className = 'stat-block';
  const followingLabel = document.createElement('span');
  followingLabel.className = 'stat-label';
  followingLabel.textContent = 'Following';
  const followingValue = document.createElement('span');
  followingValue.className = 'stat-value';
  followingValue.textContent = formatNumber(user.following);
  followingBlock.appendChild(followingLabel);
  followingBlock.appendChild(followingValue);
  statsSection.appendChild(followingBlock);

  profileCard.appendChild(statsSection);


  const footer = document.createElement('footer');
  footer.className = 'profile-meta';


  const locationDiv = document.createElement('div');
  locationDiv.className = 'meta-item';
  if (!user.location) {
    locationDiv.className = 'meta-item disabled';
  }
  const locationIcon = document.createElement('span');
  locationIcon.className = 'meta-icon';
  locationIcon.textContent = '📍';
  const locationText = document.createElement('span');
  locationText.className = 'meta-text';
  locationText.textContent = user.location || 'Not Available';
  locationDiv.appendChild(locationIcon);
  locationDiv.appendChild(locationText);
  footer.appendChild(locationDiv);


  const blogDiv = document.createElement('div');
  blogDiv.className = 'meta-item';
  if (!user.blog) {
    blogDiv.className = 'meta-item disabled';
  }
  const blogIcon = document.createElement('span');
  blogIcon.className = 'meta-icon';
  blogIcon.textContent = '🔗';
  blogDiv.appendChild(blogIcon);

  if (user.blog && sanitizeURL(user.blog)) {
    const blogLink = document.createElement('a');
    blogLink.className = 'meta-link';
    blogLink.href = sanitizeURL(user.blog);
    blogLink.target = '_blank';
    blogLink.rel = 'noopener noreferrer';
    blogLink.textContent = user.blog;
    blogDiv.appendChild(blogLink);
  } else {
    const blogText = document.createElement('span');
    blogText.className = 'meta-text';
    blogText.textContent = 'Not Available';
    blogDiv.appendChild(blogText);
  }

  footer.appendChild(blogDiv);
  profileCard.appendChild(footer);
  DOM.userCardContainer.appendChild(profileCard);


  const reposCard = document.createElement('section');
  reposCard.className = 'repos-card card fade-in';
  reposCard.setAttribute('aria-label', 'Latest repositories');

  const reposTitle = document.createElement('h3');
  reposTitle.className = 'repos-title';
  reposTitle.textContent = 'Latest Repositories';
  reposCard.appendChild(reposTitle);

  const reposList = document.createElement('div');
  reposList.className = 'repos-list';

  const topRepos = [...repos]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 5);

  if (topRepos.length > 0) {

    const reposFragment = document.createDocumentFragment();

    topRepos.forEach(repo => {
      const repoItem = document.createElement('div');
      repoItem.className = 'repo-item';


      const metaLeft = document.createElement('div');
      metaLeft.className = 'repo-meta-left';

      const repoLink = document.createElement('a');
      repoLink.className = 'repo-link';
      repoLink.href = sanitizeURL(repo.html_url);
      repoLink.target = '_blank';
      repoLink.rel = 'noopener noreferrer';
      repoLink.setAttribute('aria-label', 'Repository ' + repo.name + ' (opens in a new tab)');
      repoLink.textContent = repo.name;

      const repoDetails = document.createElement('div');
      repoDetails.className = 'repo-details';

      if (repo.language) {
        const langColor = LANG_COLORS[repo.language] || '#8b949e';
        const languageBadge = document.createElement('span');
        languageBadge.className = 'repo-lang-badge';

        const langDot = document.createElement('span');
        langDot.className = 'lang-dot';
        langDot.style.backgroundColor = langColor;

        languageBadge.appendChild(langDot);
        languageBadge.appendChild(document.createTextNode(' ' + repo.language));
        repoDetails.appendChild(languageBadge);
      }

      const updatedSpan = document.createElement('span');
      updatedSpan.className = 'repo-updated';
      updatedSpan.textContent = 'Updated ' + formatDate(repo.updated_at);
      repoDetails.appendChild(updatedSpan);

      metaLeft.appendChild(repoLink);
      metaLeft.appendChild(repoDetails);


      const repoStats = document.createElement('div');
      repoStats.className = 'repo-stats';

      const starSpan = document.createElement('span');
      starSpan.className = 'repo-stat-item';
      starSpan.setAttribute('aria-label', repo.stargazers_count + ' stars');
      starSpan.textContent = '⭐ ' + formatNumber(repo.stargazers_count);

      const forkSpan = document.createElement('span');
      forkSpan.className = 'repo-stat-item';
      forkSpan.setAttribute('aria-label', repo.forks_count + ' forks');
      forkSpan.textContent = '🍴 ' + formatNumber(repo.forks_count);

      repoStats.appendChild(starSpan);
      repoStats.appendChild(forkSpan);

      repoItem.appendChild(metaLeft);
      repoItem.appendChild(repoStats);

      reposFragment.appendChild(repoItem);
    });

    reposList.appendChild(reposFragment);
  } else {
    const noReposPara = document.createElement('p');
    noReposPara.className = 'no-repos';
    noReposPara.textContent = 'No public repositories found.';
    reposList.appendChild(noReposPara);
  }

  reposCard.appendChild(reposList);
  DOM.userCardContainer.appendChild(reposCard);
}

function createCombatantCard(combatant, role) {
  if (combatant.error) {
    const card = document.createElement('div');
    card.className = 'battle-card card error-card';

    const icon = document.createElement('div');
    icon.className = 'error-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '⚠️';

    const heading = document.createElement('h3');
    heading.textContent = 'Error loading user';

    const text = document.createElement('p');
    text.textContent = combatant.error;

    card.appendChild(icon);
    card.appendChild(heading);
    card.appendChild(text);
    return card;
  }

  const user = combatant.data;
  if (!user) {
    const card = document.createElement('div');
    card.className = 'battle-card card placeholder-combatant';
    card.textContent = 'Waiting for contestant...';
    return card;
  }

  const isWinner = role === 'Winner';
  const isLoser = role === 'Loser';
  const isTie = role === 'Tie';

  let roleClass = '';
  let roleBadgeText = '';
  let roleBadgeClass = '';

  if (isWinner) {
    roleClass = 'combatant-winner';
    roleBadgeText = 'WINNER';
    roleBadgeClass = 'badge-winner';
  } else if (isLoser) {
    roleClass = 'combatant-loser';
    roleBadgeText = 'LOSER';
    roleBadgeClass = 'badge-loser';
  } else if (isTie) {
    roleClass = 'combatant-tie';
    roleBadgeText = 'TIE';
    roleBadgeClass = 'badge-tie';
  }

  const card = document.createElement('article');
  card.className = 'battle-card card ' + roleClass + ' fade-in';
  card.className = card.className.trim();

  if (roleBadgeText) {
    const badge = document.createElement('span');
    badge.className = 'battle-badge ' + roleBadgeClass;
    badge.textContent = roleBadgeText;
    card.appendChild(badge);
  }


  const header = document.createElement('header');
  header.className = 'combatant-header';

  const avatar = document.createElement('img');
  avatar.className = 'combatant-avatar';
  avatar.src = sanitizeURL(user.avatar_url);
  avatar.alt = (user.name || user.login) + "'s avatar";
  avatar.width = 80;
  avatar.height = 80;

  const titleDiv = document.createElement('div');
  titleDiv.className = 'combatant-title';

  const nameHeader = document.createElement('h3');
  nameHeader.className = 'combatant-name';
  nameHeader.textContent = user.name || user.login;

  const usernameLink = document.createElement('a');
  usernameLink.className = 'combatant-username';
  usernameLink.href = sanitizeURL(user.html_url);
  usernameLink.target = '_blank';
  usernameLink.rel = 'noopener noreferrer';
  usernameLink.textContent = '@' + user.login;

  titleDiv.appendChild(nameHeader);
  titleDiv.appendChild(usernameLink);
  header.appendChild(avatar);
  header.appendChild(titleDiv);
  card.appendChild(header);


  const scoreRow = document.createElement('div');
  scoreRow.className = 'battle-score-row';

  const scoreLabel = document.createElement('span');
  scoreLabel.className = 'battle-score-label';
  scoreLabel.textContent = '⭐ Total Stars';

  const scoreValue = document.createElement('span');
  scoreValue.className = 'battle-score-value';
  scoreValue.textContent = formatNumber(combatant.stars);

  scoreRow.appendChild(scoreLabel);
  scoreRow.appendChild(scoreValue);
  card.appendChild(scoreRow);


  const detailsList = document.createElement('div');
  detailsList.className = 'battle-details-list';


  const reposItem = document.createElement('div');
  reposItem.className = 'battle-detail-item';
  const reposLabel = document.createElement('span');
  reposLabel.className = 'detail-label';
  reposLabel.textContent = 'Public Repositories';
  const reposVal = document.createElement('span');
  reposVal.className = 'detail-value';
  reposVal.textContent = formatNumber(user.public_repos);
  reposItem.appendChild(reposLabel);
  reposItem.appendChild(reposVal);
  detailsList.appendChild(reposItem);


  const followersItem = document.createElement('div');
  followersItem.className = 'battle-detail-item';
  const followersLabel = document.createElement('span');
  followersLabel.className = 'detail-label';
  followersLabel.textContent = 'Followers';
  const followersVal = document.createElement('span');
  followersVal.className = 'detail-value';
  followersVal.textContent = formatNumber(user.followers);
  followersItem.appendChild(followersLabel);
  followersItem.appendChild(followersVal);
  detailsList.appendChild(followersItem);


  const followingItem = document.createElement('div');
  followingItem.className = 'battle-detail-item';
  const followingLabel = document.createElement('span');
  followingLabel.className = 'detail-label';
  followingLabel.textContent = 'Following';
  const followingVal = document.createElement('span');
  followingVal.className = 'detail-value';
  followingVal.textContent = formatNumber(user.following);
  followingItem.appendChild(followingLabel);
  followingItem.appendChild(followingVal);
  detailsList.appendChild(followingItem);


  const createdItem = document.createElement('div');
  createdItem.className = 'battle-detail-item';
  const createdLabel = document.createElement('span');
  createdLabel.className = 'detail-label';
  createdLabel.textContent = 'Account Created';
  const createdVal = document.createElement('span');
  createdVal.className = 'detail-value';
  createdVal.textContent = formatDate(user.created_at);
  createdItem.appendChild(createdLabel);
  createdItem.appendChild(createdVal);
  detailsList.appendChild(createdItem);

  card.appendChild(detailsList);
  return card;
}

function renderBattle(battleState) {
  const { userA, userB, winner, error, loading } = battleState;

  if (loading) {
    DOM.battleResultsContainer.innerHTML = '';
    return;
  }

  if (error) {
    DOM.battleResultsContainer.innerHTML = '';

    const card = document.createElement('div');
    card.className = 'battle-error-card card fade-in';

    const icon = document.createElement('div');
    icon.className = 'error-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '⚠️';

    const heading = document.createElement('h3');
    heading.textContent = 'Battle Failed';

    const text = document.createElement('p');
    text.textContent = error;

    card.appendChild(icon);
    card.appendChild(heading);
    card.appendChild(text);

    DOM.battleResultsContainer.appendChild(card);
    return;
  }

  if (!userA.data && !userB.data && !userA.error && !userB.error) {
    DOM.battleResultsContainer.innerHTML = '';

    const card = document.createElement('div');
    card.className = 'welcome-card card';

    const icon = document.createElement('div');
    icon.className = 'welcome-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '⚔️';

    const heading = document.createElement('h2');
    heading.textContent = 'GitHub Code Battle';

    const text = document.createElement('p');
    text.textContent = 'Enter two GitHub usernames and press "Brawl" to compare their total repository stars and followers.';

    card.appendChild(icon);
    card.appendChild(heading);
    card.appendChild(text);

    DOM.battleResultsContainer.appendChild(card);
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

  const cardA = createCombatantCard(userA, roleA);
  const cardB = createCombatantCard(userB, roleB);

  DOM.battleResultsContainer.innerHTML = '';

  const battleArena = document.createElement('div');
  battleArena.className = 'battle-arena';

  const vsBadge = document.createElement('div');
  vsBadge.className = 'battle-versus-badge';
  vsBadge.textContent = 'VS';

  battleArena.appendChild(cardA);
  battleArena.appendChild(vsBadge);
  battleArena.appendChild(cardB);

  DOM.battleResultsContainer.appendChild(battleArena);
}

function renderError(errorMessage) {
  DOM.userCardContainer.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'error-card card fade-in';

  const icon = document.createElement('div');
  icon.className = 'error-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = '🔍';

  const heading = document.createElement('h3');
  heading.textContent = 'Search Failed';

  const text = document.createElement('p');
  text.className = 'error-message';
  text.textContent = errorMessage;

  card.appendChild(icon);
  card.appendChild(heading);
  card.appendChild(text);

  DOM.userCardContainer.appendChild(card);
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
