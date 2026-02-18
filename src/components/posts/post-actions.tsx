import { ArrowBigDown, ArrowBigUp, MessageCircle, Share } from "lucide-react";

interface PostActionsProps {
  onComment: () => void;
  onUpvote: () => void;
  onDownvote: () => void;
  isLiked?: boolean;
  isDisliked?: boolean;
}
export function PostActions({
  onComment,
  onUpvote,
  onDownvote,
  isLiked,
  isDisliked,
}: PostActionsProps) {
  return (
    <div className="flex justify-between text-muted-foreground w-full">
      <button
        onClick={onUpvote}
        className={`flex items-center gap-2 group transition-colors cursor-pointer ${isLiked ? "text-green-500" : "hover:text-green-500"}`}
      >
        <div className="p-2 rounded-full group-hover:bg-green-500/10">
          <ArrowBigUp className={`w-6 h-6 ${isLiked ? "fill-current" : ""}`} />
        </div>
      </button>
      <button
        onClick={onDownvote}
        className={`flex items-center gap-2 group transition-colors  cursor-pointer ${isDisliked ? "text-red-500" : "hover:text-red-500"}`}
      >
        <div className="p-2 rounded-full group-hover:bg-red-500/10">
          <ArrowBigDown
            className={`w-6 h-6 ${isDisliked ? "fill-current" : ""}`}
          />
        </div>
      </button>
      <button
        onClick={onComment}
        className={`flex items-center gap-2 group transition-colors cursor-pointer`}
      >
        <div className="p-2 rounded-full group-hover:bg-red-500/10">
          <MessageCircle className={`w-6 h-6`} />
        </div>
      </button>
      <button className="flex items-center gap-2 group hover:text-primary transition-colors ">
        <div className="p-2 rounded-full group-hover:bg-primary/10">
          <Share className="w-6 h-6" />
        </div>
      </button>
    </div>
  );
}
