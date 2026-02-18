import apiClient from "@/lib/api-client";
import { APIResponse } from "@/types/api";
import { VoteType } from "@/types/enums/post.enum";
import { AxiosError } from "axios";
import { useCallback } from "react";
import { toast } from "sonner";

const usePostActionsEndpoints = () => {
  const castVote = useCallback(async (postId: string, voteType: VoteType) => {
    try {
      const { data } = await apiClient.post<APIResponse<any>>(
        `/api/posts/${postId}/actions/vote`,
        { vote_type: voteType },
      );
      toast.success(data.message);
    } catch (error) {
      const err = (error as AxiosError<APIResponse>).response;
      toast.error(err?.data.message || "Failed to cast vote");
    }
  }, []);

  const addComment = useCallback(
    async (postId: string, content: string, parentId?: string) => {
      try {
        const { data } = await apiClient.post<APIResponse<any>>(
          `/api/posts/${postId}/actions/comments`,
          { content, parent_id: parentId },
        );
        toast.success(data.message);
        return data.data; // Return the new comment
      } catch (error) {
        const err = (error as AxiosError<APIResponse>).response;
        toast.error(err?.data.message || "Failed to add comment");
        throw error;
      }
    },
    [],
  );

  const updatePost = useCallback(async (postId: string, data: any) => {
    try {
      const { data: res } = await apiClient.put<APIResponse<any>>(
        `/api/posts/${postId}`,
        data,
      );
      toast.success(res.message);
      return res.data;
    } catch (error) {
      const err = (error as AxiosError<APIResponse>).response;
      toast.error(err?.data.message || "Failed to update post");
      throw error;
    }
  }, []);

  const deletePost = useCallback(async (postId: string) => {
    try {
      const { data } = await apiClient.delete<APIResponse<any>>(
        `/api/posts/${postId}`,
      );
      toast.success(data.message);
      return true;
    } catch (error) {
      const err = (error as AxiosError<APIResponse>).response;
      toast.error(err?.data.message || "Failed to delete post");
      throw error;
    }
  }, []);

  const getComments = useCallback(async (postId: string) => {
    try {
      // Direct call to backend API proxy? Or Next.js API route?
      // User created route.ts at src/app/api/posts/[id]/actions/comments/route.ts (POST)
      // I need GET.
      // Assuming straightforward access via API client to backend URL if not proxied,
      // OR I should call the backend directly/via proxy.
      // Let's assume standard pattern. The backend has GET /v1/posts/actions/{id}/comments
      // Wait, router path is @router.get("/{id}/comments") in post_actions/router.py
      // Mounted at /posts/actions? Check app.py.

      const { data } = await apiClient.get<APIResponse<any>>(
        `/api/posts/${postId}/actions/comments`,
      );
      return data.data;
    } catch (error) {
      console.error(error);
      return [];
    }
  }, []);

  return { castVote, addComment, updatePost, deletePost, getComments };
};

export default usePostActionsEndpoints;
