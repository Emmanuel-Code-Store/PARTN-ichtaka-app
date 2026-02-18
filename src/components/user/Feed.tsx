"use client";

import { useEffect } from "react";
import { Post } from "./Post";
import { UploadForm } from "@/components/user/UploadForm";
import usePostEndpoints from "@/hooks/usePostEndpoints";
import { Loader, Spinner } from "../ui/spinner";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";

export default function IncidentFeed() {
  const { fetchPosts } = usePostEndpoints();

  const { ref, inView } = useInView();

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ["posts", "feed"],
    queryFn: async ({ pageParam = 1 }) => {
      const res = await fetchPosts({ page: pageParam, limit: 3 });
      return res; // Expecting FeedResponse: { posts: [], total, page, limit, totalPages }
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage) return undefined;
      return lastPage.page < lastPage.totalPages
        ? lastPage.page + 1
        : undefined;
    },
    initialPageParam: 1,
  });

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

  const posts = data?.pages.flatMap((page) => page?.posts || []) || [];

  if (status === "pending") {
    return (
      <div className="flex-1 h-[75vh] flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex-1 h-[75vh] flex items-center justify-center">
        <p className="text-red-500">Failed to load posts.</p>
      </div>
    );
  }

  return (
    <>
      <div>
        <UploadForm />
      </div>

      <div className="divide-y divide-border">
        {posts.map((post) => (
          <Post
            key={post.id}
            {...post}
          />
        ))}

        {/* Infinite Scroll Sentinel */}
        <div
          ref={ref}
          className="py-8 flex justify-center"
        >
          {isFetchingNextPage ? (
            <Loader />
          ) : hasNextPage ? (
            <span className="text-muted-foreground text-sm">
              Loading more...
            </span>
          ) : (
            <div className="text-center text-muted-foreground text-sm pb-2">
              There are no more posts
            </div>
          )}
        </div>
      </div>
    </>
  );
}
