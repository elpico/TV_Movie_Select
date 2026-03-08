import { useState } from 'react';
import AvatarSelector from './AvatarSelector';

interface MemberSetupProps {
  onRegister: (name: string, avatar: string) => void;
  isLoading: boolean;
}

export default function MemberSetup({ onRegister, isLoading }: MemberSetupProps) {
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && avatar) {
      onRegister(name.trim(), avatar);
    }
  };

  return (
    <div className="card max-w-md mx-auto">
      <h2 className="text-xl font-semibold mb-4 text-center">Join as Family Member</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Enter your name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
            placeholder="Your name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Choose your avatar
          </label>
          <AvatarSelector onSelect={setAvatar} />
          {avatar && (
            <p className="text-center text-gray-600 mt-2">Selected: {avatar}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={!name.trim() || !avatar || isLoading}
          className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Joining...' : 'Join Voting'}
        </button>
      </form>
    </div>
  );
}