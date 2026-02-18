export interface Post {
  id: string;
  title: string;
  description: string;
  file_url: string;
  file_type: string;
  location: string;
  source_url: string;
  severity: "low" | "medium" | "high" | "critical";
  status: string;
  upvotes_count: number;
  downvotes_count: number;
  created_at: string;
  updated_at: string;
  author: string;
  comments: Comment[];
  votes: Vote[];
}

export interface PostResponse {
  id: string;
  title: string;
  description: string;
  file_url: string;
  file_type: string;
  location: string | null;
  source_url: string | null;
  severity: "low" | "medium" | "high" | "critical";
  status: string;
  upvotes_count: number;
  downvotes_count: number;
  comments_count: number;
  user_id: number;
  pseudonym: string;
  created_at: string;
  updated_at: string;
  comments: Comment[];
  user_vote_status: "upvote" | "downvote" | "none";
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  pseudonym: string;
  replies: Comment[];
  votes: Vote[];
}

export interface FeedResponse {
  posts: PostResponse[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IAllPostOptions {
  page?: number;
  limit?: number;
  pseudonym?: string;
}
