import { useState, useEffect } from 'react';
import { api } from './services/api';
import { FamilyMember, Session, VoteStats } from '@shared/types';
import AvatarSelector from './components/AvatarSelector';
import MemberSetup from './components/MemberSetup';
import MemberList from './components/MemberList';
import VoteDisplay from './components/VoteDisplay';
import MovieSearch from './components/MovieSearch';

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [member, setMember] = useState<FamilyMember | null>(null);
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [view, setView] = useState<'setup' | 'vote'>('setup');
  const [activeTab, setActiveTab] = useState<'next_movie' | 'next_series'>('next_movie');
  const [voteStats, setVoteStats] = useState<VoteStats[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check for existing session
    const savedSession = localStorage.getItem('movieSession');
    const savedMember = localStorage.getItem('movieMember');

    if (savedSession && savedMember) {
      setSession(JSON.parse(savedSession));
      setMember(JSON.parse(savedMember));
      setView('vote');
    }
  }, []);

  const createNewSession = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const newSession = await api.createSession();
      setSession(newSession);
      localStorage.setItem('movieSession', JSON.stringify(newSession));
      localStorage.removeItem('movieMember');
      setMember(null);
      setMembers([]);
      setView('setup');
      setVoteStats([]);
      await loadGlobalMembers();
    } catch (err) {
      setError('Failed to create new session');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMemberRegister = async (name: string, avatar: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const newMember = await api.registerMember(name, avatar);
      await loadGlobalMembers();
      await handleMemberSelect(newMember);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register');
    } finally {
      setIsLoading(false);
    }
  };

  const loadGlobalMembers = async () => {
    try {
      const fetchedMembers = await api.getGlobalMembers();
      setMembers(fetchedMembers);
    } catch (err) {
      console.error('Failed to load members:', err);
    }
  };

  const handleMemberSelect = async (selectedMember: FamilyMember) => {
    if (!session) return;
    
    try {
      await api.joinSession(session.id, selectedMember.id);
      setMember(selectedMember);
      localStorage.setItem('movieMember', JSON.stringify(selectedMember));
      setView('vote');
    } catch (err) {
      console.error('Failed to join session:', err);
      setMember(selectedMember);
      localStorage.setItem('movieMember', JSON.stringify(selectedMember));
      setView('vote');
    }
  };

  const handleAddNew = () => {
    setMember(null);
    setMembers([]);
    setView('setup');
  };

  const loadVoteStats = async () => {
    if (!session) return;
    try {
      const stats = await api.getVoteStats(session.id, activeTab);
      setVoteStats(stats);
    } catch (err) {
      console.error('Failed to load vote stats:', err);
    }
  };

  useEffect(() => {
    if (session) {
      loadGlobalMembers();
    }
  }, [session]);

  useEffect(() => {
    if (view === 'vote' && session) {
      loadVoteStats();
      const interval = setInterval(loadVoteStats, 10000);
      return () => clearInterval(interval);
    }
  }, [view, session, activeTab]);

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">🎬 Family Movie Night</h1>
            <button
              onClick={createNewSession}
              disabled={isLoading}
              className="btn-secondary text-sm"
            >
              New Session
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {view === 'setup' && (
          <>
            <MemberList
              members={members}
              onSelect={handleMemberSelect}
              onAddNew={handleAddNew}
              isLoading={isLoading}
            />
            {members.length === 0 && (
              <MemberSetup
                onRegister={handleMemberRegister}
                isLoading={isLoading}
              />
            )}
          </>
        )}

        {view === 'vote' && member && session && (
          <VoteDisplay
            member={member}
            session={session}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            voteStats={voteStats}
            loadVoteStats={loadVoteStats}
          />
        )}
      </main>
    </div>
  );
}

export default App;