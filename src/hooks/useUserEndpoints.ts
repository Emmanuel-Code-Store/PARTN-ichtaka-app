import apiClient from "@/lib/api-client";
import { APIResponse } from "@/types/api";
import {
  UserListResponse,
  NotificationResponse,
  SearchResults,
  UserProfile,
} from "@/types/user";
import { PostResponse } from "@/types/post";
import { AxiosError } from "axios";
import { useCallback } from "react";
import { toast } from "sonner";

const useUserEndpoints = () => {
  const fetchProfile = useCallback(async (pseudonym: string) => {
    try {
      const { data } = await apiClient.get<APIResponse<UserProfile>>(
        `/api/users/${pseudonym}`,
      );
      return data.data;
    } catch (error) {
      return null;
    }
  }, []);

  const toggleFollow = useCallback(async (pseudonym: string) => {
    try {
      const { data } = await apiClient.post<APIResponse<any>>(
        `/api/users/${pseudonym}/follow`,
      );
      toast.success(data.message);
      return data.data; // { is_following: boolean }
    } catch (error) {
      const err = (error as AxiosError<APIResponse>).response;
      toast.error(err?.data.message || "Failed to follow user");
      return null;
    }
  }, []);

  const fetchFollowers = useCallback(async (pseudonym: string) => {
    try {
      const { data } = await apiClient.get<APIResponse<UserListResponse[]>>(
        `/api/users/${pseudonym}/followers`,
      );
      return data.data;
    } catch (error) {
      return [];
    }
  }, []);

  const fetchFollowing = useCallback(async (pseudonym: string) => {
    try {
      const { data } = await apiClient.get<APIResponse<UserListResponse[]>>(
        `/api/users/${pseudonym}/following`,
      );
      return data.data;
    } catch (error) {
      return [];
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const { data } =
        await apiClient.get<APIResponse<NotificationResponse[]>>(
          "/api/notifications",
        );
      return data.data;
    } catch (error) {
      return [];
    }
  }, []);

  const markNotificationRead = useCallback(async (id: number) => {
    try {
      await apiClient.post(`/api/notifications/${id}/read`);
    } catch (error) {
      console.error("Failed to mark notification as read", error);
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    try {
      await apiClient.post("/api/notifications/read-all");
    } catch (error) {
      console.error("Failed to mark all notifications as read", error);
    }
  }, []);

  const search = useCallback(async (q: string) => {
    try {
      const { data } = await apiClient.get<APIResponse<SearchResults>>(
        "/api/search",
        { params: { q } },
      );
      return data.data;
    } catch (error) {
      return { posts: [], users: [] };
    }
  }, []);

  const fetchTrending = useCallback(async () => {
    try {
      const { data } = await apiClient.get<APIResponse<PostResponse[]>>(
        "/api/search/trending",
      );
      return data.data;
    } catch (error) {
      return [];
    }
  }, []);

  return {
    fetchProfile,
    toggleFollow,
    fetchFollowers,
    fetchFollowing,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    search,
    fetchTrending,
  };
};

export default useUserEndpoints;
