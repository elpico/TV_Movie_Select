const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const api = {
  // Sessions
  createSession: async () => {
    const res = await fetch(`${API_URL}/api/sessions`, {
      method: 'POST'
    });
    if (!res.ok) throw new Error('Failed to create session');
    return res.json();
  },

  getSession: async (sessionId: string) => {
    const res = await fetch(`${API_URL}/api/sessions/${sessionId}`);
    if (!res.ok) throw new Error('Failed to fetch session');
    return res.json();
  },

  // Members
  registerMember: async (name: string, avatar: string) => {
    const res = await fetch(`${API_URL}/api/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, avatar })
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to register member');
    }
    return res.json();
  },

  getGlobalMembers: async () => {
    const res = await fetch(`${API_URL}/api/members`);
    if (!res.ok) throw new Error('Failed to fetch members');
    return res.json();
  },

  getMembers: async (sessionId: string) => {
    const res = await fetch(`${API_URL}/api/members/session/${sessionId}`);
    if (!res.ok) throw new Error('Failed to fetch members');
    return res.json();
  },

  joinSession: async (sessionId: string, memberId: string) => {
    const res = await fetch(`${API_URL}/api/members/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, memberId })
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to join session');
    }
    return res.json();
  },

  // Movies
  searchMovies: async (query: string) => {
    const res = await fetch(`${API_URL}/api/movies/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error('Failed to search movies');
    return res.json();
  },

  getMovieDetails: async (tmdbId: string) => {
    const res = await fetch(`${API_URL}/api/movies/${tmdbId}`);
    if (!res.ok) throw new Error('Failed to fetch movie details');
    return res.json();
  },

  getPopularMovies: async (type?: 'movie' | 'series') => {
    const res = await fetch(`${API_URL}/api/movies/popular${type ? `?type=${type}` : ''}`);
    if (!res.ok) throw new Error('Failed to fetch popular movies');
    return res.json();
  },

  // Votes
  submitVote: async (sessionId: string, memberId: string, movieId: string, category: 'next_movie' | 'next_series') => {
    const res = await fetch(`${API_URL}/api/votes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, memberId, movieId, category })
    });
    if (!res.ok) throw new Error('Failed to submit vote');
    return res.json();
  },

  getVotes: async (sessionId: string) => {
    const res = await fetch(`${API_URL}/api/votes/session/${sessionId}`);
    if (!res.ok) throw new Error('Failed to fetch votes');
    return res.json();
  },

  getVoteStats: async (sessionId: string, category: 'next_movie' | 'next_series') => {
    const res = await fetch(`${API_URL}/api/votes/stats/${sessionId}/${category}`);
    if (!res.ok) throw new Error('Failed to fetch vote stats');
    return res.json();
  }
};