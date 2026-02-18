"use client";

import { useParams } from "next/navigation";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import useUserEndpoints from "@/hooks/useUserEndpoints";
import usePostEndpoints from "@/hooks/usePostEndpoints";
import { ProfileHeader } from "@/components/user/ProfileHeader";
import { Post } from "@/components/user/Post";
import { Spinner, Loader } from "@/components/ui/spinner";
import { useEffect } from "react";
import { useInView } from "react-intersection-observer";

export default function UserProfilePage() {
  const { pseudonym } = useParams() as { pseudonym: string };
  const { fetchProfile } = useUserEndpoints();
  const { fetchPosts } = usePostEndpoints();
  const { ref, inView } = useInView();

  const {
    data: profile,
    isLoading: profileLoading,
    error: profileError,
  } = useQuery({
    queryKey: ["user", pseudonym, "profile"],
    queryFn: () => fetchProfile(pseudonym),
    enabled: !!pseudonym,
  });

  const {
    data: postPages,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status: postsStatus,
  } = useInfiniteQuery({
    queryKey: ["user", pseudonym, "posts"],
    queryFn: ({ pageParam = 1 }) =>
      fetchPosts({ page: pageParam, limit: 10, pseudonym }),
    getNextPageParam: (lastPage) => {
      if (!lastPage || lastPage.page >= lastPage.totalPages) return undefined;
      return lastPage.page + 1;
    },
    initialPageParam: 1,
    enabled: !!pseudonym,
  });

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

  const posts = postPages?.pages.flatMap((page) => page?.posts || []) || [];

  if (profileLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (profileError || !profile) {
    return (
      <div className="flex flex-col items-center justify-center h-screen space-y-4">
        <h2 className="text-xl font-bold">User Not Found</h2>
        <p className="text-muted-foreground">
          The profile you are looking for does not exist.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <ProfileHeader profile={profile} />

      <div className="divide-y divide-border">
        {posts.map((post) => (
          <Post
            key={post.id}
            {...post}
          />
        ))}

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
          ) : posts.length > 0 ? (
            <div className="text-center text-muted-foreground text-sm pb-2">
              End of posts
            </div>
          ) : (
            <div className="text-center text-muted-foreground text-sm py-10">
              No posts yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
