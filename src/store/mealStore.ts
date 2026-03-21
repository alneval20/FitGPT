import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Meal, DailySummary, MealType, FoodItem } from '../types';
import { generateId, formatDate } from '../utils/calculations';

interface MealState {
  meals: Meal[];
  dailySummaries: DailySummary[];
  addMeal: (meal: Omit<Meal, 'id' | 'createdAt'>) => Meal;
  deleteMeal: (mealId: string) => void;
  updateMeal: (mealId: string, updates: Partial<Meal>) => void;
  getMealsByDate: (date: string) => Meal[];
  getTodayMeals: () => Meal[];
  getDailySummary: (date: string) => DailySummary | undefined;
  updateDailySummary: (date: string) => void;
  getWeeklySummary: () => DailySummary[];
}

export const useMealStore = create<MealState>()(
  persist(
    (set, get) => ({
      meals: [],
      dailySummaries: [],

      addMeal: (mealData) => {
        const newMeal: Meal = {
          ...mealData,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          meals: [newMeal, ...state.meals],
        }));

        const mealDate = new Date(newMeal.createdAt).toISOString().split('T')[0];
        get().updateDailySummary(mealDate);

        return newMeal;
      },

      deleteMeal: (mealId) => {
        const meal = get().meals.find((m) => m.id === mealId);
        if (!meal) return;

        set((state) => ({
          meals: state.meals.filter((m) => m.id !== mealId),
        }));

        const mealDate = new Date(meal.createdAt).toISOString().split('T')[0];
        get().updateDailySummary(mealDate);
      },

      updateMeal: (mealId, updates) => {
        set((state) => ({
          meals: state.meals.map((m) =>
            m.id === mealId ? { ...m, ...updates } : m
          ),
        }));

        const meal = get().meals.find((m) => m.id === mealId);
        if (meal) {
          const mealDate = new Date(meal.createdAt).toISOString().split('T')[0];
          get().updateDailySummary(mealDate);
        }
      },

      getMealsByDate: (date) => {
        return get().meals.filter((meal) => {
          const mealDate = new Date(meal.createdAt).toISOString().split('T')[0];
          return mealDate === date;
        });
      },

      getTodayMeals: () => {
        const today = formatDate(new Date());
        return get().getMealsByDate(today);
      },

      getDailySummary: (date) => {
        return get().dailySummaries.find((s) => s.date === date);
      },

      updateDailySummary: (date) => {
        const meals = get().getMealsByDate(date);
        const totalCalories = meals.reduce((sum, m) => sum + m.calories, 0);
        const totalProtein = meals.reduce((sum, m) => sum + m.protein, 0);
        const totalCarbs = meals.reduce((sum, m) => sum + (m.carbs || 0), 0);
        const totalFat = meals.reduce((sum, m) => sum + (m.fat || 0), 0);

        const existingSummary = get().dailySummaries.find((s) => s.date === date);
        const summary: DailySummary = {
          id: existingSummary?.id || generateId(),
          userId: 'default',
          date,
          totalCalories,
          totalProtein,
          totalCarbs,
          totalFat,
          mealCount: meals.length,
        };

        set((state) => ({
          dailySummaries: [
            ...state.dailySummaries.filter((s) => s.date !== date),
            summary,
          ],
        }));
      },

      getWeeklySummary: () => {
        const summaries: DailySummary[] = [];
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const dateStr = formatDate(date);
          const summary = get().getDailySummary(dateStr);
          summaries.push(
            summary || {
              id: '',
              userId: 'default',
              date: dateStr,
              totalCalories: 0,
              totalProtein: 0,
              mealCount: 0,
            }
          );
        }

        return summaries;
      },
    }),
    {
      name: 'fitgpt-meals-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
