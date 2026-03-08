import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { VoteStats, SearchResult, Movie } from '@shared/types';

interface MovieSearchProps {
  session: { id: string };
  member: { id: string };
  activeTab: 'next_movie' | 'next_series';
  onVoteSubmitted: () => void;
}

export default function MovieSearch({ session, member, activeTab, onVoteSubmitted }: MovieSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [isVoting, setIsVoting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.length >= 2) {
        performSearch();
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const performSearch = async () => {
    if (searchQuery.length < 2) return;
    
    setIsSearching(true);
    try {
      const data = await api.searchMovies(searchQuery);
      // Filter by category
      const filtered = data.results.filter(r => 
        activeTab === 'next_movie' ? r.type === 'movie' : r.type === 'series'
      );
      setSearchResults(filtered);
      setShowResults(true);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectMovie = async (result: SearchResult) => {
    try {
      const movie = await api.getMovieDetails(result.id.toString());
      setSelectedMovie(movie);
      setShowResults(false);
      setSearchQuery('');
    } catch (err) {
      console.error('Failed to fetch movie details:', err);
    }
  };

  const handleSubmitVote = async () => {
    if (!selectedMovie) return;

    setIsVoting(true);
    try {
      await api.submitVote(session.id, member.id, selectedMovie.tmdbId, activeTab);
      onVoteSubmitted();
      setSelectedMovie(null);
    } catch (err) {
      console.error('Vote failed:', err);
    } finally {
      setIsVoting(false);
    }
  };

  const handleCancelVote = () => {
    setSelectedMovie(null);
  };

  if (selectedMovie) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Your Vote for {activeTab === 'next_movie' ? 'Next Movie' : 'Next Series'}</h3>
        <div className="flex gap-4">
          {selectedMovie.poster && (
            <img 
              src={selectedMovie.poster} 
              alt={selectedMovie.title}
              className="w-24 h-36 object-cover rounded-lg"
            />
          )}
          <div className="flex-1">
            <h4 className="font-semibold text-lg">{selectedMovie.title}</h4>
            <p className="text-sm text-gray-600">{selectedMovie.year} • {selectedMovie.rating.toFixed(1)}/10</p>
            <p className="text-sm text-gray-500 mt-1">{selectedMovie.genres.join(', ')}</p>
            <p className="text-sm text-gray-600 mt-2 line-clamp-3">{selectedMovie.synopsis}</p>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={handleSubmitVote} disabled={isVoting} className="btn-primary flex-1">
            {isVoting ? 'Voting...' : 'Confirm Vote'}
          </button>
          <button onClick={handleCancelVote} className="btn-secondary">
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">
        {activeTab === 'next_movie' ? 'Vote for Next Movie' : 'Vote for Next Series'}
      </h3>
      
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setShowResults(true)}
          placeholder="Search for a movie or series..."
          className="input pr-10"
        />
        {isSearching && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        )}
      </div>

      {showResults && searchResults.length > 0 && (
        <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
          {searchResults.map((result) => (
            <button
              key={result.id}
              onClick={() => handleSelectMovie(result)}
              className="w-full card hover:bg-gray-50 transition-colors text-left"
            >
              <div className="flex gap-3">
                {result.poster_path ? (
                  <img 
                    src={result.poster_path} 
                    alt={result.title || result.name}
                    className="w-16 h-24 object-cover rounded-lg flex-shrink-0"
                  />
                ) : (
                  <div className="w-16 h-24 bg-gray-200 rounded-lg flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium truncate">
                    {result.title || result.name}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {result.release_date?.split('-')[0] || result.first_air_date?.split('-')[0] || 'N/A'} • 
                    {result.vote_average.toFixed(1)}/10
                  </p>
                  <p className="text-xs text-gray-500 truncate mt-1">
                    {result.overview || 'No description available'}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {!searchResults.length && searchQuery && !isSearching && (
        <p className="text-center text-gray-500 mt-4">No results found</p>
      )}
    </div>
  );
}