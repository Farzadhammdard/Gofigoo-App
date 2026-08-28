import React, { useState } from 'react';
import { UserProfile } from '../../types/user';
import { SocialPost } from '../../types/social';
import { X, Image, MapPin, Sparkles, Send } from 'lucide-react';
import { storageService } from '../../services/storage';

interface CreatePostModalProps {
  currentUser: UserProfile;
  onClose: () => void;
  onPostCreated: (post: SocialPost) => void;
}

const SAMPLE_POST_IMAGES = [
  'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=1000&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=1000&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1000&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1000&auto=format&fit=crop&q=80',
];

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  currentUser,
  onClose,
  onPostCreated,
}) => {
  const [caption, setCaption] = useState('');
  const [locationName, setLocationName] = useState('کابل، افغانستان');
  const [selectedImage, setSelectedImage] = useState(SAMPLE_POST_IMAGES[0]);

  const handleCreate = () => {
    if (!caption.trim()) return;

    const newPost: SocialPost = {
      id: `post_${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.displayName,
      authorUsername: currentUser.username,
      authorAvatar: currentUser.avatarUrl,
      authorGftId: currentUser.gftId,
      mediaUrl: selectedImage,
      mediaType: 'image',
      caption: caption.trim(),
      timestamp: Date.now(),
      likesCount: 1,
      likedByCurrentUser: true,
      commentsCount: 0,
      savedByCurrentUser: false,
      locationName: locationName.trim() || undefined,
      transportOrigin: 'online',
    };

    storageService.saveSocialPost(newPost);
    onPostCreated(newPost);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>انتشار تصویر جدید در جامعه گفتگو</span>
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Selected Image Preview */}
        <div className="space-y-2">
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 h-48 border border-slate-800">
            <img
              src={selectedImage}
              alt="Post preview"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Quick Image Picker from Curated Gallery */}
          <div className="flex gap-2">
            {SAMPLE_POST_IMAGES.map((img, idx) => (
              <img
                key={idx}
                src={img}
                onClick={() => setSelectedImage(img)}
                className={`w-16 h-12 rounded-xl object-cover cursor-pointer border-2 transition-all ${
                  selectedImage === img ? 'border-amber-400 scale-105' : 'border-transparent opacity-60'
                }`}
                referrerPolicy="no-referrer"
              />
            ))}
          </div>
        </div>

        {/* Caption Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">متن و داستان تصویر</label>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={3}
            placeholder="درباره این لحظه به زبان دری یا پښتو بنویسید..."
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500/50 text-right resize-none font-sans"
          />
        </div>

        {/* Location Tag */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-amber-400" />
            <span>مکان (Location)</span>
          </label>
          <input
            type="text"
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            placeholder="مثال: هرات باستان، بند امیر، بلخ..."
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500/50 text-right"
          />
        </div>

        {/* Action Button */}
        <button
          onClick={handleCreate}
          disabled={!caption.trim()}
          className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
        >
          <Send className="w-4 h-4" />
          <span>انتشار پست</span>
        </button>
      </div>
    </div>
  );
};
