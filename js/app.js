import { initDOM, getDOM, render } from './ui.js';
import { getState, setState, subscribe, updateState } from './state.js';
import { getUser, getUserRepos } from './api.js';
import { executeBattle } from './battle.js';

function initTheme() {
  const DOM = getDOM();
  const savedTheme = localStorage.getItem('theme') || 'dark';

  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
    if (DOM.themeText) DOM.themeText.textContent = 'DARK';
    if (DOM.themeIcon) DOM.themeIcon.textContent = '🌙';
  } else {
    document.body.classList.remove('light-theme');
    if (DOM.themeText) DOM.themeText.textContent = 'LIGHT';
    if (DOM.themeIcon) DOM.themeIcon.textContent = '☀️';
  }
}

function toggleTheme() {
  const DOM = getDOM();
  const isLightTheme = document.body.classList.toggle('light-theme');
  const nextTheme = isLightTheme ? 'light' : 'dark';
  localStorage.setItem('theme', nextTheme);

  if (isLightTheme) {
    if (DOM.themeText) DOM.themeText.textContent = 'DARK';
    if (DOM.themeIcon) DOM.themeIcon.textContent = '🌙';
  } else {
    if (DOM.themeText) DOM.themeText.textContent = 'LIGHT';
    if (DOM.themeIcon) DOM.themeIcon.textContent = '☀️';
  }
}

let activeSearchController = null;

async function handleSingleSearch(e) {
  e.preventDefault();
  const DOM = getDOM();
  const query = DOM.searchInput.value.trim();

  if (!query) {
    setState({ error: 'Please enter a GitHub username', user: null, repos: [] });
    return;
  }

  if (activeSearchController) {
    activeSearchController.abort();
  }
  activeSearchController = new AbortController();
  const signal = activeSearchController.signal;


  setState({ loading: true, error: null });

  try {
    const user = await getUser(query, signal);
    const repos = await getUserRepos(user.repos_url, signal);
    setState({ user, repos, error: null, loading: false });
    localStorage.setItem('lastUser', user.login);
  } catch (error) {
    if (error.name === 'AbortError') return;
    setState({ error: error.message, user: null, repos: [], loading: false });
  }
}

async function handleBattleSubmit(e) {
  e.preventDefault();
  const DOM = getDOM();
  const userA = DOM.userAInput.value.trim();
  const userB = DOM.userBInput.value.trim();

  await executeBattle(userA, userB);
}

async function loadDefaultUser() {
  if (activeSearchController) {
    activeSearchController.abort();
  }
  activeSearchController = new AbortController();
  const signal = activeSearchController.signal;

  setState({ loading: true, error: null, user: null, repos: [] });
  try {
    const savedUsername = localStorage.getItem('lastUser');
    const username = savedUsername || 'octocat';
    const user = await getUser(username, signal);
    const repos = await getUserRepos(user.repos_url, signal);
    setState({ user, repos, error: null, loading: false });
  } catch (error) {
    if (error.name === 'AbortError') return;
    setState({ error: error.message, user: null, repos: [], loading: false });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initDOM();
  const DOM = getDOM();

  initTheme();

  subscribe((updatedState) => {
    render(updatedState);
  });

  DOM.themeToggleBtn.addEventListener('click', toggleTheme);

  DOM.modeToggleCheckbox.addEventListener('change', (e) => {
    setState({ battleMode: e.target.checked });
  });

  DOM.singleSearchForm.addEventListener('submit', handleSingleSearch);

  DOM.battleForm.addEventListener('submit', handleBattleSubmit);

  const initialState = getState();
  render(initialState);

  loadDefaultUser();
});
