import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AppState {
  hasCompletedOnboarding: boolean;
  isConnected: boolean;
  setOnboardingComplete: (value: boolean) => void;
  setConnectionStatus: (value: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      hasCompletedOnboarding: false,
      isConnected: true,

      setOnboardingComplete: (value) => {
        set({ hasCompletedOnboarding: value });
      },

      setConnectionStatus: (value) => {
        set({ isConnected: value });
      },
    }),
    {
      name: 'fitgpt-app-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
