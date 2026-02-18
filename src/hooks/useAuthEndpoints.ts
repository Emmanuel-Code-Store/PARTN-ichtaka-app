import { useCallback } from "react";
import apiClient from "@/lib/api-client";
import { base64 } from "@/lib/crypto-utils";
import { APIResponse } from "@/types/api";
import {
  CheckUsernameResponse,
  SignUpResponse,
  VerifyResponse,
} from "@/types/response";
import { AxiosError } from "axios";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { paths } from "@/paths";

export interface SignupRequest {
  pseudonym: string;
  public_key: string;
  recovery_phrase_hashes: string[];
}

export interface VerifyRequest {
  pseudonym: string;
  signature: string;
}

export const useAuthEndpoints = () => {
  const router = useRouter();
  const checkPseudonym = useCallback(async (pseudonym: string) => {
    try {
      const response = await apiClient.get<APIResponse<CheckUsernameResponse>>(
        "/api/auth/check-username",
        {
          params: { pseudonym },
        },
      );
      return response.data.data.is_available;
    } catch (error) {
      const err = (error as AxiosError<APIResponse>).response;
      toast.error(err?.data.message || "Failed to get username availability");
      return false;
    }
  }, []);

  const signup = useCallback(
    async (pseudonym: string, publicKey: Uint8Array, wordHashes: string[]) => {
      try {
        const response = await apiClient.post<APIResponse<SignUpResponse>>(
          "/api/auth/signup",
          {
            pseudonym,
            public_key: base64.encode(publicKey),
            recovery_phrase_hashes: wordHashes,
          },
        );
        return response.data.data.challenge;
      } catch (error) {
        const err = (error as AxiosError<APIResponse>).response;
        toast.error(err?.data.message || "Signup failed");
        return null;
      }
    },
    [],
  );

  const login = useCallback(async (pseudonym: string) => {
    try {
      const response = await apiClient.post("/api/auth/login", { pseudonym });
      return {
        challenge: response.data.data.challenge,
      };
    } catch (error) {
      const err = (error as AxiosError<APIResponse>).response;
      toast.error(err?.data.message || "Login failed");
      return null;
    }
  }, []);

  const verify = useCallback(async (pseudonym: string, signature: string) => {
    try {
      const response = await apiClient.post<APIResponse<VerifyResponse>>(
        "/api/auth/verify",
        {
          pseudonym,
          signature,
        },
      );
      return response.data.data; // contains user_id, pseudonym, and token
    } catch (error) {
      const err = (error as AxiosError<APIResponse>).response;
      toast.error(err?.data.message || "Verification failed");
      return null;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      const response = await apiClient.post("/api/auth/logout");
      toast.success(response.data.message);
      router.push(paths.auth.login);
    } catch (error) {
      const err = (error as AxiosError<APIResponse>).response;
      toast.error(err?.data.message || "Logout failed");
    }
  }, [router]);

  return {
    checkPseudonym,
    signup,
    login,
    verify,
    logout,
  };
};
