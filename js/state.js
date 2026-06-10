let state = {
  loading: false,
  user: null,
  repos: [],
  error: null,
  battleMode: false,
  battle: {
    loading: false,
    userA: { username: '', data: null, repos: [], error: null },
    userB: { username: '', data: null, repos: [], error: null },
    winner: null, 
    scoreA: 0,
    scoreB: 0,
    error: null
  }
};

const listeners = [];

export function getState() {
  return state;
}

export function subscribe(listener) {
  listeners.push(listener);
  return () => {
    const index = listeners.indexOf(listener);
    if (index > -1) listeners.splice(index, 1);
  };
}

function notify() {
  for (const listener of listeners) {
    try {
      listener(state);
    } catch (err) {
      console.error('State listener failed:', err);
    }
  }
}

export function setState(newState) {
  state = { ...state, ...newState };
  notify();
}

export function updateState(path, value) {
  const keys = path.split('.');
  const newRoot = { ...state };
  let current = newRoot;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    current[key] = { ...current[key] };
    current = current[key];
  }

  current[keys[keys.length - 1]] = value;
  state = newRoot;
  notify();
}
