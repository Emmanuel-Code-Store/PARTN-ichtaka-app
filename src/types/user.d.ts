export interface UserProfile {
  id: number;
  pseudonym: string;
  followers_count: number;
  following_count: number;
  is_following: boolean;
  posts_count: number;
}

export interface UserListResponse {
  pseudonym: string;
  is_following: boolean;
}

export interface NotificationResponse {
  id: number;
  type: "like" | "comment" | "follow" | "new_post";
  message: string;
  post_id?: string;
  sender_pseudonym?: string;
  is_read: boolean;
  created_at: string;
}

export interface SearchResults {
  posts: any[]; // Use PostResponse if imported
  users: UserListResponse[];
}
