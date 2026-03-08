import { VoteStats } from '@shared/types';
import MovieSearch from './MovieSearch';

interface VoteDisplayProps {
  member: { id: string; name: string; avatar: string };
  session: { id: string };
  activeTab: 'next_movie' | 'next_series';
  setActiveTab: (tab: 'next_movie' | 'next_series') => void;
  voteStats: VoteStats[];
  loadVoteStats: () => void;
}

export default function VoteDisplay({ 
  member, 
  session, 
  activeTab, 
  setActiveTab, 
  voteStats, 
  loadVoteStats 
}: VoteDisplayProps) {
  const hasVoted = voteStats.some(s => 
    s.movie.votes?.some(v => v.memberId === member.id && v.category === activeTab)
  );

  const totalVotes = voteStats.reduce((sum, s) => sum + s.count, 0);
  const maxVotes = Math.max(...voteStats.map(s => s.count), 1);

  const handleVoteSubmitted = () => {
    loadVoteStats();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-center">
        <div className="bg-gray-200 rounded-full w-16 h-16 flex items-center justify-center text-3xl">
          {member.avatar}
        </div>
      </div>
      <p className="text-center text-gray-600">
        Voting as <strong>{member.name}</strong>
      </p>

      <div className="flex gap-2 justify-center">
        <button
          onClick={() => setActiveTab('next_movie')}
          className={`px-6 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'next_movie'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          🎬 Next Movie
        </button>
        <button
          onClick={() => setActiveTab('next_series')}
          className={`px-6 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'next_series'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          📺 Next Series
        </button>
      </div>

      {hasVoted && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg">
          ✓ You have already voted for {activeTab === 'next_movie' ? 'next movie' : 'next series'}
        </div>
      )}

      <div className="space-y-3">
        <h3 className="font-semibold text-gray-700">
          Current Votes ({totalVotes} total)
        </h3>
        
        {voteStats.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            No votes yet. Be the first to vote!
          </p>
        ) : (
          voteStats
            .sort((a, b) => b.count - a.count)
            .slice(0, 10)
            .map((stat) => (
              <div key={stat.movie.tmdbId} className="card hover:bg-gray-50 transition-colors">
                <div className="flex gap-3 items-center">
                  {stat.movie.poster && (
                    <img
                      src={stat.movie.poster}
                      alt={stat.movie.title}
                      className="w-16 h-24 object-cover rounded-lg flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium truncate">{stat.movie.title}</h4>
                      <span className="text-sm bg-gray-200 px-2 py-0.5 rounded">
                        {stat.count} vote{stat.count !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${(stat.count / maxVotes) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-600 w-12 text-right">
                        {stat.percentage}%
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {stat.movie.year} • {stat.movie.rating.toFixed(1)}/10
                    </p>
                  </div>
                  {!hasVoted && (
                    <button
                      onClick={() => loadVoteStats()}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Vote
                    </button>
                  )}
                </div>
              </div>
            ))
        )}
      </div>

      {!hasVoted && (
        <MovieSearch
          session={session}
          member={member}
          activeTab={activeTab}
          onVoteSubmitted={handleVoteSubmitted}
        />
      )}
    </div>
  );
}