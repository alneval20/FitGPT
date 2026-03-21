import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Language, Gender, Goal } from '../types';
import { calculateDailyCalories, calculateDailyProtein, generateId } from '../utils/calculations';

interface UserState {
  user: User | null;
  isProfileComplete: boolean;
  setUser: (user: Partial<User>) => void;
  updateProfile: (data: {
    name?: string;
    height: number;
    weight: number;
    age: number;
    gender: Gender;
    goal: Goal;
  }) => void;
  setLanguage: (language: Language) => void;
  clearUser: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      isProfileComplete: false,

      setUser: (userData) => {
        set((state) => {
          const currentUser = state.user;
          const useManualTargets = userData.useManualTargets ?? currentUser?.useManualTargets ?? false;
          const newUser: User = currentUser
            ? { ...currentUser, ...userData }
            : {
                id: generateId(),
                height: 0,
                weight: 0,
                age: 0,
                gender: 'male',
                goal: 'maintain',
                dailyCalorieTarget: 2000,
                dailyProteinTarget: 100,
                useManualTargets: false,
                language: 'tr',
                createdAt: new Date().toISOString(),
                ...userData,
              };

          newUser.useManualTargets = useManualTargets;

          if (!newUser.useManualTargets && newUser.height > 0 && newUser.weight > 0 && newUser.age > 0) {
            newUser.dailyCalorieTarget = calculateDailyCalories(
              newUser.weight,
              newUser.height,
              newUser.age,
              newUser.gender,
              newUser.goal
            );
            newUser.dailyProteinTarget = calculateDailyProtein(
              newUser.weight,
              newUser.goal
            );
          }

          return {
            user: newUser,
            isProfileComplete:
              newUser.height > 0 &&
              newUser.weight > 0 &&
              newUser.age > 0,
          };
        });
      },

      updateProfile: (data) => {
        const { user } = get();
        if (user) {
          get().setUser(data);
        }
      },

      setLanguage: (language) => {
        set((state) => ({
          user: state.user ? { ...state.user, language } : null,
        }));
      },

      clearUser: () => {
        set({ user: null, isProfileComplete: false });
      },
    }),
    {
      name: 'fitgpt-user-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
