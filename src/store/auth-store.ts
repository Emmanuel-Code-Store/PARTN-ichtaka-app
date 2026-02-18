import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  deriveKeyPair,
  encryptWithPIN,
  decryptWithPIN,
} from "@/lib/crypto-utils";

interface User {
  id: number;
  pseudonym: string;
}

interface AuthState {
  user: User | null;
  encryptedMnemonic: string | null;
  isAuthenticated: boolean;

  // In-memory only
  mnemonic: string | null;
  keyPair: { publicKey: Uint8Array; privateKey: Uint8Array } | null;

  actions: {
    setAuthData: (user: User) => void;
    setMnemonic: (mnemonic: string) => Promise<void>;
    unlockWithPIN: (pin: string) => Promise<boolean>;
    setupPIN: (pin: string, mnemonic: string) => Promise<void>;
    logout: () => void;
  };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      encryptedMnemonic: null,
      isAuthenticated: false,
      mnemonic: null,
      keyPair: null,

      actions: {
        setAuthData: (user: User) => {
          set({
            user,
            isAuthenticated: true,
          });
        },

        setMnemonic: async (mnemonic: string) => {
          const keyPair = await deriveKeyPair(mnemonic);
          set({ mnemonic, keyPair });
        },

        setupPIN: async (pin: string, mnemonic: string) => {
          const encrypted = await encryptWithPIN(mnemonic, pin);
          set({ encryptedMnemonic: encrypted });
        },

        unlockWithPIN: async (pin: string) => {
          const { encryptedMnemonic } = get();
          if (!encryptedMnemonic) return false;

          try {
            const mnemonic = await decryptWithPIN(encryptedMnemonic, pin);
            await get().actions.setMnemonic(mnemonic);
            return true;
          } catch (e) {
            console.error("PIN unlock failed", e);
            return false;
          }
        },

        logout: () => {
          set({
            user: null,
            encryptedMnemonic: null,
            isAuthenticated: false,
            mnemonic: null,
            keyPair: null,
          });
        },
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      // Only persist these fields
      partialize: (state) => ({
        user: state.user,
        encryptedMnemonic: state.encryptedMnemonic,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
