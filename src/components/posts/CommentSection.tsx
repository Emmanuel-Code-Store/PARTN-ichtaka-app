"use client";

import { useState, useEffect } from "react";
import { Comment } from "@/types/post";
import { generateAvatar } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import usePostActionsEndpoints from "@/hooks/usePostActionsEndpoints";
import { TimeAgo } from "@/components/ui/time-ago";
import { Loader2, Reply } from "lucide-react";
import { useWebSocket } from "@/components/providers/WebSocketContext";

interface CommentSectionProps {
  postId: string;
  comments: Comment[];
  onCommentAdded?: (newComment: Comment) => void;
  isLoading?: boolean;
}

export function CommentSection({
  postId,
  comments: initialComments,
  onCommentAdded,
  isLoading,
}: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments);

  useEffect(() => {
    if (initialComments.length > 0 || !isLoading) {
      setComments(initialComments);
    }
  }, [initialComments, isLoading]);

  const { addComment } = usePostActionsEndpoints();
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const handleAddComment = async (content: string, parentId?: string) => {
    try {
      // Use string IDs for parentId.
      // Note: Backend might expect string parentId if id is string.
      // Type def says id is string.
      const savedComment = await addComment(postId, content, parentId);
      if (savedComment) {
        if (!parentId) {
          // Add to root
          setComments((prev) => [savedComment, ...prev]);
        } else {
          // Add to nested
          const addReplyRecursively = (list: Comment[]): Comment[] => {
            return list.map((c) => {
              if (c.id === parentId) {
                return { ...c, replies: [savedComment, ...(c.replies || [])] };
              }
              if (c.replies && c.replies.length > 0) {
                return { ...c, replies: addReplyRecursively(c.replies) };
              }
              return c;
            });
          };
          setComments((prev) => addReplyRecursively(prev));
          setReplyingTo(null);
        }
        if (onCommentAdded) onCommentAdded(savedComment);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const { lastMessage } = useWebSocket();
  useEffect(() => {
    if (lastMessage && lastMessage.event === "new_comment") {
      const data = lastMessage.data;
      if (data.post_id === postId) {
        // Construct the new comment object
        const newCommentMsg: Comment = {
          id: data.comment_id,
          post_id: data.post_id,
          user_id: "",
          content: data.content,
          created_at: data.created_at,
          updated_at: data.created_at,
          pseudonym: data.pseudonym,
          replies: [],
          votes: [],
        };

        setComments((prev) => {
          // Avoid dupes if added optimistically
          const existsRecursively = (list: Comment[], id: string): boolean => {
            for (const c of list) {
              if (c.id === id) return true;
              if (c.replies && existsRecursively(c.replies, id)) return true;
            }
            return false;
          };
          if (existsRecursively(prev, newCommentMsg.id)) return prev;

          if (!data.parent_id) {
            return [newCommentMsg, ...prev];
          } else {
            const addReplyRecursively = (list: Comment[]): Comment[] => {
              return list.map((c) => {
                if (c.id === data.parent_id) {
                  return {
                    ...c,
                    replies: [newCommentMsg, ...(c.replies || [])],
                  };
                }
                if (c.replies) {
                  return { ...c, replies: addReplyRecursively(c.replies) };
                }
                return c;
              });
            };
            return addReplyRecursively(prev);
          }
        });
      }
    }
  }, [lastMessage, postId]);

  return (
    <div className="pt-4 border-t border-border/50">
      <h4 className="text-sm font-semibold mb-3">
        Comments ({comments.length})
      </h4>

      {/* Root Comment Input */}
      <div className="mb-6 flex gap-3">
        <div className="w-8 h-8 rounded-full bg-linear-to-br from-primary to-accent flex items-center justify-center shrink-0">
          <span className="text-xs font-bold text-foreground">ME</span>
        </div>
        <div className="flex-1">
          <CommentInput onSubmit={(content) => handleAddComment(content)} />
        </div>
      </div>

      {/* Comment List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onReply={(parentId, content) =>
                handleAddComment(content, parentId)
              }
              replyingTo={replyingTo}
              setReplyingTo={setReplyingTo}
            />
          ))
        )}
      </div>
    </div>
  );
}

function CommentItem({
  comment,
  onReply,
  replyingTo,
  setReplyingTo,
}: {
  comment: Comment;
  onReply: (parentId: string, content: string) => void;
  replyingTo: string | null;
  setReplyingTo: (id: string | null) => void;
}) {
  const isReplying = replyingTo === comment.id;

  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0 text-xs font-bold">
        {generateAvatar(comment.pseudonym || "User")}
      </div>
      <div className="flex-1">
        <div className="bg-secondary/20 p-3 rounded-2xl rounded-tl-none">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-sm hover:underline cursor-pointer">
              {comment.pseudonym || "User"}
            </span>
            <span className="text-muted-foreground text-xs">·</span>
            <TimeAgo
              date={comment.created_at}
              className="text-muted-foreground text-xs"
            />
          </div>
          <p className="text-sm">{comment.content}</p>
        </div>

        <div className="flex gap-4 mt-1 ml-2 mb-2">
          <button
            onClick={() => setReplyingTo(isReplying ? null : comment.id)}
            className="text-xs text-muted-foreground hover:text-foreground font-medium flex items-center gap-1"
          >
            <Reply className="w-3 h-3" /> Reply
          </button>
          {/* Could add Like count for comments here if backend supports it */}
        </div>

        {isReplying && (
          <div className="mt-2 mb-4">
            <CommentInput
              onSubmit={(content) => onReply(comment.id, content)}
              autoFocus
              onCancel={() => setReplyingTo(null)}
            />
          </div>
        )}

        {/* Nested Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="pl-4 border-l-2 border-border/50 space-y-4 mt-2">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                onReply={onReply}
                replyingTo={replyingTo}
                setReplyingTo={setReplyingTo}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CommentInput({
  onSubmit,
  autoFocus,
  onCancel,
}: {
  onSubmit: (content: string) => Promise<void> | void;
  autoFocus?: boolean;
  onCancel?: () => void;
}) {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    await onSubmit(content);
    setIsSubmitting(false);
    setContent("");
    if (onCancel) onCancel(); // Close reply box on success? Or keep open? Usually close.
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex gap-2 items-start"
    >
      <Input
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Write a reply..."
        className="bg-transparent border-dashed flex-1 text-sm h-9"
        autoFocus={autoFocus}
      />
      <Button
        type="submit"
        size="sm"
        disabled={isSubmitting || !content.trim()}
        className="h-9 px-3"
      >
        {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : "Post"}
      </Button>
      {onCancel && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCancel}
          className="h-9 px-3"
        >
          Cancel
        </Button>
      )}
    </form>
  );
}
