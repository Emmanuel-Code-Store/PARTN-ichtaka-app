export function PostStats({
  upvotes,
  downvotes,
  comments,
}: {
  upvotes: number;
  downvotes: number;
  comments: number;
}) {
  return (
    <div className="flex gap-6 text-sm text-muted-foreground mb-3 pb-2 border-b border-border/50">
      <div className="hover:text-primary transition-colors">
        <span className="font-bold text-foreground">{upvotes}</span> upvotes
      </div>
      <div className="hover:text-primary transition-colors">
        <span className="font-bold text-foreground">{downvotes}</span> downvotes
      </div>
      <div className="hover:text-primary transition-colors">
        <span className="font-bold text-foreground">{comments}</span> comments
      </div>
    </div>
  );
}
