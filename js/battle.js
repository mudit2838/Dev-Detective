import { getUser, getUserRepos } from './api.js';
import { getState, setState } from './state.js';

let activeBattleController = null;

async function fetchCombatantData(username, signal) {
  const profile = await getUser(username, signal);
  const repos = await getUserRepos(profile.repos_url, signal);
  return { profile, repos };
}

export async function executeBattle(usernameA, usernameB) {
  const trimmedA = usernameA?.trim();
  const trimmedB = usernameB?.trim();

  if (!trimmedA || !trimmedB) {
    setState({
      battle: {
        ...getState().battle,
        error: 'Both usernames are required to start a battle.',
        loading: false
      }
    });
    return;
  }

  if (activeBattleController) {
    activeBattleController.abort();
  }
  activeBattleController = new AbortController();
  const signal = activeBattleController.signal;


  setState({
    battle: {
      loading: true,
      error: null,
      winner: null,
      userA: { username: trimmedA, data: null, repos: [], error: null, stars: 0 },
      userB: { username: trimmedB, data: null, repos: [], error: null, stars: 0 },
      scoreA: 0,
      scoreB: 0
    }
  });

  try {
    const [resultA, resultB] = await Promise.allSettled([
      fetchCombatantData(trimmedA, signal),
      fetchCombatantData(trimmedB, signal)
    ]);

    if (signal.aborted) return;

    let userAData = { username: trimmedA, data: null, repos: [], error: null, stars: 0 };
    let userBData = { username: trimmedB, data: null, repos: [], error: null, stars: 0 };

    if (resultA.status === 'fulfilled') {
      const valA = resultA.value;
      const starsA = valA.repos.reduce((total, repo) => total + (repo.stargazers_count || 0), 0);
      userAData = { username: trimmedA, data: valA.profile, repos: valA.repos, error: null, stars: starsA };
    } else {
      const errA = resultA.reason;
      if (errA.name === 'AbortError') return;
      userAData = { username: trimmedA, data: null, repos: [], error: errA.message || 'Failed to fetch user data', stars: 0 };
    }

    if (resultB.status === 'fulfilled') {
      const valB = resultB.value;
      const starsB = valB.repos.reduce((total, repo) => total + (repo.stargazers_count || 0), 0);
      userBData = { username: trimmedB, data: valB.profile, repos: valB.repos, error: null, stars: starsB };
    } else {
      const errB = resultB.reason;
      if (errB.name === 'AbortError') return;
      userBData = { username: trimmedB, data: null, repos: [], error: errB.message || 'Failed to fetch user data', stars: 0 };
    }

    let winner = null;
    let overallError = null;

    if (resultA.status === 'fulfilled' && resultB.status === 'fulfilled') {
      const starsA = userAData.stars;
      const starsB = userBData.stars;

      if (starsA > starsB) {
        winner = 'userA';
      } else if (starsB > starsA) {
        winner = 'userB';
      } else {

        const followersA = userAData.data.followers || 0;
        const followersB = userBData.data.followers || 0;

        if (followersA > followersB) {
          winner = 'userA';
        } else if (followersB > followersA) {
          winner = 'userB';
        } else {

          const reposCountA = userAData.data.public_repos || 0;
          const reposCountB = userBData.data.public_repos || 0;

          if (reposCountA > reposCountB) {
            winner = 'userA';
          } else if (reposCountB > reposCountA) {
            winner = 'userB';
          } else {
            winner = 'tie';
          }
        }
      }
    } else if (resultA.status !== 'fulfilled' && resultB.status !== 'fulfilled') {
      overallError = `Battle failed: ${userAData.error} | ${userBData.error}`;
    }

    setState({
      battle: {
        loading: false,
        error: overallError,
        userA: userAData,
        userB: userBData,
        winner,
        scoreA: userAData.stars,
        scoreB: userBData.stars
      }
    });
  } catch (error) {
    if (signal.aborted) return;
    console.error('Battle execution failed:', error);
    setState({
      battle: {
        ...getState().battle,
        loading: false,
        error: error.message || 'Failed to complete the battle. Please try again.'
      }
    });
  }
}
