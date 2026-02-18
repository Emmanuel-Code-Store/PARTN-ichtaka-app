import apiClient from "@/lib/api-client";
import { CreatePostFormValues } from "@/schemas/post-schemas/create-post.schema";
import { APIResponse } from "@/types/api";
import { FeedResponse, IAllPostOptions, PostResponse } from "@/types/post";
import { AxiosError } from "axios";
import { useCallback } from "react";
import { toast } from "sonner";

const usePostEndpoints = () => {
  const createPost = useCallback(
    async (createPostData: CreatePostFormValues) => {
      try {
        const { data } = await apiClient.post<APIResponse<PostResponse>>(
          "/api/posts/create",
          createPostData,
        );
        toast.success(data.message);
        return data.data;
      } catch (error) {
        const err = (error as AxiosError<APIResponse>).response;
        toast.error(err?.data.message || "Failed to create post");
        return null;
      }
    },
    [],
  );
  const fetchPosts = useCallback(async (options: IAllPostOptions) => {
    try {
      const { page = 1, limit = 5, pseudonym } = options;
      const { data } = await apiClient.get<APIResponse<FeedResponse>>(
        "/api/posts",
        {
          params: {
            page,
            limit,
            pseudonym,
          },
        },
      );
      return data.data;
    } catch (error) {
      const err = (error as AxiosError<APIResponse>).response;
      toast.error(err?.data.message || "Failed to fetch posts");
      toast.error(err?.data.message || "Failed to fetch posts");
      throw error;
    }
  }, []);
  return { createPost, fetchPosts };
};

export default usePostEndpoints;
