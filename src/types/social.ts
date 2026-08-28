export interface SocialComment {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername?: string;
  authorAvatar: string;
  text: string;
  timestamp: number;
}

export interface SocialPost {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  authorUserId?: string;
  authorGftId?: string;
  locationTag?: string;
  locationName?: string;
  imageUrl?: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  caption: string;
  timestamp: number;
  likesCount: number;
  hasLiked?: boolean;
  likedByCurrentUser?: boolean;
  commentsCount: number;
  comments?: SocialComment[];
  isSaved?: boolean;
  savedByCurrentUser?: boolean;
  sharesCount?: number;
  tags?: string[];
  transportOrigin?: string;
}
