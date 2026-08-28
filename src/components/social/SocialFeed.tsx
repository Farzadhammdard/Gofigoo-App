import React, { useState } from 'react';
import { SocialPost } from '../../types/social';
import { UserProfile } from '../../types/user';
import { CreatePostModal } from './CreatePostModal';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  Plus,
  MapPin,
  Sparkles,
  Send,
  MoreHorizontal,
} from 'lucide-react';
import { storageService } from '../../services/storage';

interface SocialFeedProps {
  posts: SocialPost[];
  currentUser: UserProfile;
  onRefresh: () => void;
}

export const SocialFeed: React.FC<SocialFeedProps> = ({
  posts,
  currentUser,
  onRefresh,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');

  const handleToggleLike = (post: SocialPost) => {
    const isLiked = post.likedByCurrentUser;
    post.likedByCurrentUser = !isLiked;
    post.likesCount += isLiked ? -1 : 1;
    storageService.saveSocialPost(post);
    onRefresh();
  };

  const handleToggleSave = (post: SocialPost) => {
    post.savedByCurrentUser = !post.savedByCurrentUser;
    storageService.saveSocialPost(post);
    onRefresh();
  };

  const handleAddComment = (post: SocialPost) => {
    if (!commentInput.trim()) return;
    post.commentsCount += 1;
    post.comments = post.comments || [];
    post.comments.push({
      id: `comment_${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.displayName,
      authorAvatar: currentUser.avatarUrl,
      text: commentInput.trim(),
      timestamp: Date.now(),
    });
    storageService.saveSocialPost(post);
    setCommentInput('');
    onRefresh();
  };

  const formatTime = (ts: number) => {
    return new Intl.DateTimeFormat('fa-AF', {
      month: 'short',
      day: 'numeric',
    }).format(new Date(ts));
  };

  return (
    <div className="space-y-6 pb-24 max-w-xl mx-auto">
      {/* Top Banner with Create Trigger */}
      <div className="flex items-center justify-between bg-slate-900/80 border border-slate-800 rounded-3xl p-4 shadow-lg">
        <div className="flex items-center gap-3">
          <img
            src={currentUser.avatarUrl}
            alt={currentUser.displayName}
            className="w-10 h-10 rounded-2xl object-cover border border-amber-400/60"
            referrerPolicy="no-referrer"
          />
          <div>
            <h3 className="text-xs font-bold text-slate-200">جامعه و داستان‌های گفتگو</h3>
            <p className="text-[11px] text-slate-400">عکس‌ها و روایت‌های زیبای افغانستان</p>
          </div>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-3.5 py-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>پست جدید</span>
        </button>
      </div>

      {/* Posts Stream */}
      <div className="space-y-5">
        {posts.map((post) => (
          <article
            key={post.id}
            className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-xl"
          >
            {/* Post Header: Author info */}
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={post.authorAvatar}
                  alt={post.authorName}
                  className="w-10 h-10 rounded-2xl object-cover border border-slate-700"
                  referrerPolicy="no-referrer"
                />
                <div className="text-right">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-100">{post.authorName}</h4>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-400">
                      {post.authorGftId}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                    <span className="font-mono">@{post.authorUsername}</span>
                    {post.locationName && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-0.5 text-amber-400 text-[11px]">
                          <MapPin className="w-3 h-3" />
                          {post.locationName}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <span className="text-[11px] font-mono text-slate-500">
                {formatTime(post.timestamp)}
              </span>
            </div>

            {/* Post Media: Full-width responsive photo */}
            <div className="relative bg-slate-950 aspect-[4/3] overflow-hidden">
              <img
                src={post.mediaUrl}
                alt={post.caption}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Interaction Action Bar */}
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {/* Like Button */}
                  <button
                    onClick={() => handleToggleLike(post)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-red-400 transition-colors"
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        post.likedByCurrentUser ? 'fill-red-500 text-red-500 animate-scaleIn' : ''
                      }`}
                    />
                    <span className="font-mono">{post.likesCount}</span>
                  </button>

                  {/* Comment Button */}
                  <button
                    onClick={() =>
                      setActiveCommentPostId(
                        activeCommentPostId === post.id ? null : post.id
                      )
                    }
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-amber-400 transition-colors"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span className="font-mono">{post.commentsCount}</span>
                  </button>

                  {/* Share */}
                  <button
                    onClick={() => navigator.clipboard?.writeText(window.location.href)}
                    className="p-1 text-slate-400 hover:text-slate-200"
                    title="اشتراک‌گذاری"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Bookmark / Save */}
                <button
                  onClick={() => handleToggleSave(post)}
                  className="p-1 text-slate-400 hover:text-amber-400 transition-colors"
                >
                  <Bookmark
                    className={`w-5 h-5 ${
                      post.savedByCurrentUser ? 'fill-amber-400 text-amber-400' : ''
                    }`}
                  />
                </button>
              </div>

              {/* Caption */}
              <p className="text-sm font-sans text-slate-200 leading-relaxed text-right select-text">
                <span className="font-bold text-slate-100 ml-1.5">{post.authorName}:</span>
                {post.caption}
              </p>

              {/* Comments Section Drawer */}
              {activeCommentPostId === post.id && (
                <div className="pt-3 border-t border-slate-800/80 space-y-3 animate-fadeIn">
                  {post.comments && post.comments.length > 0 && (
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {post.comments.map((c) => (
                        <div key={c.id} className="p-2.5 rounded-2xl bg-slate-950/60 text-xs flex gap-2">
                          <img
                            src={c.authorAvatar}
                            alt={c.authorName}
                            className="w-6 h-6 rounded-full object-cover shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="text-right">
                            <span className="font-bold text-slate-300">{c.authorName}: </span>
                            <span className="text-slate-400">{c.text}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Comment Input */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post)}
                      placeholder="نظر خود را بنویسید..."
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500/50 text-right"
                    />
                    <button
                      onClick={() => handleAddComment(post)}
                      className="p-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreatePostModal
          currentUser={currentUser}
          onClose={() => setShowCreateModal(false)}
          onPostCreated={() => {
            onRefresh();
          }}
        />
      )}
    </div>
  );
};
