const BASE_URL = 'https://api.github.com';

export async function getUser(username, signal) {
  const trimmedUsername = username?.trim();
  if (!trimmedUsername) {
    throw new Error('Please enter a username');
  }

  if (!navigator.onLine) {
    throw new Error('You are offline. Please check your network connection.');
  }

  try {
    const response = await fetch(`${BASE_URL}/users/${encodeURIComponent(trimmedUsername)}`, { signal });

    if (response.status === 404) {
      throw new Error('User Not Found');
    }

    if (response.status === 403) {
      throw new Error('API rate limit exceeded. Please try again later.');
    }

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    if (error.message === 'User Not Found' || error.message === 'Please enter a username' || error.message === 'API rate limit exceeded. Please try again later.') {
      throw error;
    }
    

    if (error instanceof TypeError || error.message?.includes('Failed to fetch')) {
      if (!navigator.onLine) {
        throw new Error('You are offline. Please check your network connection.');
      }
      throw new Error('Network error. Unable to connect to GitHub.');
    }
    
    throw new Error(error.message || 'An unexpected error occurred');
  }
}

export async function getUserRepos(reposUrl, signal) {
  if (!reposUrl) return [];

  if (!navigator.onLine) {
    throw new Error('You are offline. Please check your network connection.');
  }

  try {
    const response = await fetch(reposUrl, { signal });

    if (response.status === 403) {
      throw new Error('API rate limit exceeded. Please try again later.');
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch repositories: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    if (error.message === 'API rate limit exceeded. Please try again later.') {
      throw error;
    }
    if (error instanceof TypeError || error.message?.includes('Failed to fetch')) {
      if (!navigator.onLine) {
        throw new Error('You are offline. Please check your network connection.');
      }
      throw new Error('Network error while retrieving repositories.');
    }
    throw error;
  }
}
