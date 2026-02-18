"use client";

import { useState } from "react";
import { Input } from "../ui/input";
import { Search, TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import useUserEndpoints from "@/hooks/useUserEndpoints";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";

export default function Trending() {
  const [searchQuery, setSearchQuery] = useState("");
  const { fetchTrending } = useUserEndpoints();
  const router = useRouter();

  const { data: trendingPosts, isLoading } = useQuery({
    queryKey: ["trending"],
    queryFn: fetchTrending,
    refetchInterval: 60000, // Refresh every minute
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/app/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <aside className="w-80 p-4 hidden xl:block sticky top-0 h-full overflow-y-auto scrollbar-hide">
      {/* Search */}
      <form
        onSubmit={handleSearch}
        className="relative mb-6"
      >
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          placeholder="Search incidents..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 rounded-full bg-secondary/50 border-border hover:bg-secondary/70 focus:bg-secondary transition-colors"
        />
      </form>

      {/* Trends */}
      <div className="bg-secondary/30 rounded-2xl p-4 space-y-4">
        <h3 className="text-xl font-bold text-foreground">What's happening</h3>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="animate-pulse space-y-2"
              >
                <div className="h-3 bg-secondary/50 rounded w-1/3"></div>
                <div className="h-4 bg-secondary/50 rounded w-3/4"></div>
                <div className="h-3 bg-secondary/50 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          trendingPosts?.map((post) => (
            <div
              key={post.id}
              onClick={() => router.push(`/app/post/${post.id}`)}
              className="p-3 hover:bg-secondary/50 rounded-lg cursor-pointer transition-colors"
            >
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                Trending Incident
              </div>
              <div className="text-md font-bold text-foreground line-clamp-2">
                {post.title}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {post.upvotes_count} upvotes •{" "}
                {formatDistanceToNow(new Date(post.created_at))} ago
              </div>
            </div>
          ))
        )}

        {!isLoading && (!trendingPosts || trendingPosts.length === 0) && (
          <div className="text-sm text-muted-foreground py-4">
            No trending incidents right now.
          </div>
        )}
      </div>

      <div className="mt-6 px-4 space-y-2">
        <div className="text-xs text-muted-foreground flex flex-wrap gap-x-3 gap-y-1">
          <span className="hover:underline cursor-pointer">
            Terms of Service
          </span>
          <span className="hover:underline cursor-pointer">Privacy Policy</span>
          <span className="hover:underline cursor-pointer">Cookie Policy</span>
          <span className="hover:underline cursor-pointer">Accessibility</span>
          <span className="hover:underline cursor-pointer">Ads info</span>
          <span className="hover:underline cursor-pointer">
            © 2026 Ichtaka Inc.
          </span>
        </div>
      </div>
    </aside>
  );
}
