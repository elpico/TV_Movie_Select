export default function AvatarSelector({ onSelect }: { onSelect: (avatar: string) => void }) {
  const avatars = ['🎭', '🎬', '🎮', '⚽', '🏀', '🚀', '🐱', '🦊', '🌟', '💎', '🎨', '🎸', '🏆', '🍕', '🎯', '🎪'];

  return (
    <div className="flex flex-wrap gap-4 justify-center">
      {avatars.map((avatar) => (
        <button
          key={avatar}
          onClick={() => onSelect(avatar)}
          className="text-4xl hover:scale-125 transition-transform p-2 rounded-lg hover:bg-gray-100"
          type="button"
        >
          {avatar}
        </button>
      ))}
    </div>
  );
}