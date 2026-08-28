import React, { useState } from 'react';
import { UserProfile } from '../../types/user';
import { Users, X, Check, Shield, Image } from 'lucide-react';
import { storageService } from '../../services/storage';
import { Conversation } from '../../types/message';

interface GroupManagerModalProps {
  currentUser: UserProfile;
  onClose: () => void;
  onGroupCreated: (newConv: Conversation) => void;
}

export const GroupManagerModal: React.FC<GroupManagerModalProps> = ({
  currentUser,
  onClose,
  onGroupCreated,
}) => {
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const allUsers = storageService.getAllUsers().filter((u) => u.id !== currentUser.id);

  const toggleUser = (userId: string) => {
    if (selectedUserIds.includes(userId)) {
      setSelectedUserIds(selectedUserIds.filter((id) => id !== userId));
    } else {
      setSelectedUserIds([...selectedUserIds, userId]);
    }
  };

  const handleCreate = () => {
    if (!groupName.trim()) return;

    const participantIds = [currentUser.id, ...selectedUserIds];
    const participantNames: Record<string, string> = {
      [currentUser.id]: currentUser.displayName,
    };
    const participantAvatars: Record<string, string> = {
      [currentUser.id]: currentUser.avatarUrl,
    };

    allUsers.forEach((u) => {
      if (selectedUserIds.includes(u.id)) {
        participantNames[u.id] = u.displayName;
        participantAvatars[u.id] = u.avatarUrl;
      }
    });

    const newGroup: Conversation = {
      id: `conv_group_${Date.now()}`,
      type: 'group',
      participantIds,
      participantNames,
      participantAvatars,
      title: groupName.trim(),
      avatarUrl: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=200&auto=format&fit=crop&q=80',
      unreadCount: 0,
      updatedAt: Date.now(),
      preferredTransport: 'nearby_p2p',
      activeRoute: 'nearby_p2p',
      groupMeta: {
        adminIds: [currentUser.id],
        description: groupDesc.trim() || 'گروه گفتگوی امن و بدون مرز',
        inviteCode: `GFT-GRP-${Math.floor(1000 + Math.random() * 9000)}`,
      },
    };

    storageService.saveConversation(newGroup);
    onGroupCreated(newGroup);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-400" />
            <span>ایجاد گروه جدید در گفتگو</span>
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Group Name & Desc */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">نام گروه</label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="مثال: همکاران کابل، تیم فنی..."
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500/50 text-right"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">توضیحات (اختیاری)</label>
            <input
              type="text"
              value={groupDesc}
              onChange={(e) => setGroupDesc(e.target.value)}
              placeholder="هدف یا قوانین این گروه..."
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500/50 text-right"
            />
          </div>
        </div>

        {/* Member Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-300">
            انتخاب اعضای گروه ({selectedUserIds.length} نفر انتخاب شده)
          </label>
          <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
            {allUsers.map((user) => {
              const isSelected = selectedUserIds.includes(user.id);
              return (
                <div
                  key={user.id}
                  onClick={() => toggleUser(user.id)}
                  className={`flex items-center justify-between p-2.5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={user.avatarUrl}
                      alt={user.displayName}
                      className="w-8 h-8 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="text-right">
                      <p className="text-xs font-bold">{user.displayName}</p>
                      <p className="text-[10px] text-slate-400 font-mono">@{user.username}</p>
                    </div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      isSelected ? 'bg-amber-500 border-amber-500 text-slate-950' : 'border-slate-700'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Create Button */}
        <button
          onClick={handleCreate}
          disabled={!groupName.trim()}
          className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all"
        >
          ایجاد گروه گفتگو
        </button>
      </div>
    </div>
  );
};
