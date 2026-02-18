"use client";

import { generateAvatar } from "@/lib/utils";
import { PostResponse, Comment } from "@/types/post";
import {
  Heart,
  MessageCircle,
  Repeat2,
  Share,
  AlertTriangle,
  ArrowBigUp,
  ArrowBigDown,
  MessageSquare,
} from "lucide-react";
import { useState, useEffect } from "react";
import { TimeAgo } from "../ui/time-ago";
import usePostActionsEndpoints from "@/hooks/usePostActionsEndpoints";
import { VoteType } from "@/types/enums/post.enum";
import { CommentSection } from "../posts/CommentSection";
import { useWebSocket } from "@/components/providers/WebSocketContext";
import { useAuthStore } from "@/store/auth-store";
import { PostOptions } from "../posts/PostOptions";
import { PostStats } from "../posts/post-stats";
import { PostActions } from "../posts/post-actions";

const severityColors = {
  critical: "bg-red-500/10 text-red-400 border-red-500/20",
  high: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  medium: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  low: "bg-blue-500/10 text-blue-400 border-blue-500/20",
};

export function Post({
  id,
  title,
  description,
  upvotes_count,
  downvotes_count,
  comments_count,
  file_url,
  file_type,
  location,
  severity,
  pseudonym,
  created_at,
  updated_at,
  user_id,
  comments,
  user_vote_status,
}: PostResponse) {
  const [liked, setLiked] = useState(user_vote_status === "upvote");
  const [disliked, setDisliked] = useState(user_vote_status === "downvote");
  const [reposted, setReposted] = useState(false);
  const [showComments, setShowComments] = useState(false);

  // Initialize with empty comments from lazy loading props but type it correctly
  const [fetchedComments, setFetchedComments] = useState<Comment[]>(comments);
  const [isFetchingComments, setIsFetchingComments] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);

  const { castVote, getComments } = usePostActionsEndpoints();

  const handleToggleComments = async () => {
    const newShowComments = !showComments;
    setShowComments(newShowComments);

    if (newShowComments && !hasFetched && comments_count > 0) {
      setIsFetchingComments(true);
      try {
        const data = await getComments(id);
        // Ensure data is array
        setFetchedComments(Array.isArray(data) ? data : []);
        setHasFetched(true);
      } catch (e) {
        console.error(e);
      } finally {
        setIsFetchingComments(false);
      }
    }
  };

  const [upvotes, setUpvotes] = useState(upvotes_count);
  const [downvotes, setDownvotes] = useState(downvotes_count);

  const [currentTitle, setCurrentTitle] = useState(title);
  const [currentDescription, setCurrentDescription] = useState(description);
  const [isDeleted, setIsDeleted] = useState(false);

  const { lastMessage } = useWebSocket();
  const user = useAuthStore((state) => state.user);
  const isOwner = user?.id === user_id;

  if (isDeleted) return null;

  // Update local state when prop changes (e.g. from real-time update)
  useEffect(() => {
    setLiked(user_vote_status === "upvote");
    setDisliked(user_vote_status === "downvote");
  }, [user_vote_status]);

  useEffect(() => {
    if (lastMessage) {
      if (
        lastMessage.event === "vote_update" &&
        lastMessage.data.post_id === id
      ) {
        const data = lastMessage.data;
        setUpvotes(data.upvotes);
        setDownvotes(data.downvotes);
      } else if (
        lastMessage.event === "delete_post" &&
        lastMessage.data.id === id
      ) {
        setIsDeleted(true);
      } else if (
        lastMessage.event === "update_post" &&
        lastMessage.data.id === id
      ) {
        // Basic status update handled here, but title/desc update might need richer payload.
        // Ideally we should refetch or payload should include changed fields.
        // For now, edit dialog updates local state on success.
      }
    }
  }, [lastMessage, id]);

  const handleUpvote = () => {
    // Current state
    const wasLiked = liked;
    const wasDisliked = disliked;

    // Optimistic UI updates
    setLiked(!wasLiked);
    if (!wasLiked) {
      setUpvotes((prev) => prev + 1);
      if (wasDisliked) {
        setDisliked(false);
        setDownvotes((prev) => Math.max(0, prev - 1));
      }
    } else {
      // Untoggle upvote
      setUpvotes((prev) => Math.max(0, prev - 1));
    }

    castVote(id, VoteType.UPVOTE);
  };

  const handleDownvote = () => {
    // Current state
    const wasLiked = liked;
    const wasDisliked = disliked;

    // Optimistic UI updates
    setDisliked(!wasDisliked);
    if (!wasDisliked) {
      setDownvotes((prev) => prev + 1);
      if (wasLiked) {
        setLiked(false);
        setUpvotes((prev) => Math.max(0, prev - 1));
      }
    } else {
      // Untoggle downvote
      setDownvotes((prev) => Math.max(0, prev - 1));
    }

    castVote(id, VoteType.DOWNVOTE);
  };

  return (
    <div className="border-b border-border hover:bg-secondary/30 transition-colors cursor-pointer p-4">
      <div className="flex gap-4">
        <div className="shrink-0">
          <div className="w-12 h-12 rounded-full bg-linear-to-br from-primary to-accent flex items-center justify-center">
            <span className="text-sm font-bold text-foreground">
              {generateAvatar(pseudonym)}
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-foreground hover:underline">
                  {pseudonym}
                </span>
                <span className="text-muted-foreground">·</span>
                <TimeAgo
                  date={created_at}
                  className="text-muted-foreground text-sm"
                />
              </div>

              <h3 className="text-base font-bold text-foreground mb-2 wrap-break-word">
                {currentTitle}
              </h3>
            </div>
            {isOwner && (
              <PostOptions
                postId={id}
                currentTitle={currentTitle}
                currentDescription={currentDescription}
                onDeleteSuccess={() => setIsDeleted(true)}
                onEditSuccess={(newData) => {
                  setCurrentTitle(newData.title);
                  setCurrentDescription(newData.description);
                }}
              />
            )}
          </div>

          <div className="flex gap-2 mb-3">
            <div
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${severityColors[severity]}`}
            >
              <AlertTriangle className="w-3 h-3" />
              {severity.charAt(0).toUpperCase() + severity.slice(1)}
            </div>
            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
              {location}
            </div>
          </div>

          <p className="text-foreground mb-3 wrap-break-word">
            {currentDescription}
          </p>

          <div className="mb-3 rounded-2xl overflow-hidden bg-secondary/30 border border-border">
            {file_type === "image" ? (
              <img
                src={file_url || "/placeholder.svg"}
                alt={title || "Incident media"}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center relative group">
                <video
                  src={file_url}
                  className="w-full h-full object-cover"
                  controls
                />
              </div>
            )}
          </div>

          <PostStats
            upvotes={upvotes}
            downvotes={downvotes}
            comments={comments_count}
          />

          <PostActions
            onComment={handleToggleComments}
            onUpvote={handleUpvote}
            onDownvote={handleDownvote}
            isLiked={liked}
            isDisliked={disliked}
          />

          {showComments && (
            <CommentSection
              postId={id}
              comments={fetchedComments}
              isLoading={isFetchingComments}
            />
          )}
        </div>
      </div>
    </div>
  );
}
