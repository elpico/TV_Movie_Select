import { FamilyMember } from '../types';

interface MemberListProps {
  members: FamilyMember[];
  onSelect: (member: FamilyMember) => void;
  onAddNew: () => void;
  isLoading: boolean;
}

export default function MemberList({ members, onSelect, onAddNew, isLoading }: MemberListProps) {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-gray-500">Loading members...</div>
      </div>
    );
  }

  if (members.length === 0) {
    return (
      <div className="text-center py-8">
        <button
          onClick={onAddNew}
          className="btn-primary"
        >
          Add New Member
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-center text-gray-800">Choose Your Profile</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {members.map((member) => (
          <button
            key={member.id}
            onClick={() => onSelect(member)}
            className="card flex flex-col items-center justify-center py-6 hover:shadow-lg transition-shadow"
          >
            <div className="text-4xl mb-2">{member.avatar}</div>
            <div className="text-sm font-medium text-gray-700">{member.name}</div>
          </button>
        ))}
      </div>
      <div className="text-center">
        <button
          onClick={onAddNew}
          className="btn-secondary"
        >
          + Add New Member
        </button>
      </div>
    </div>
  );
}