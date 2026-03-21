export type Gender = 'male' | 'female';
export type Goal = 'lose' | 'maintain' | 'gain' | 'muscle';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type Language = 'tr' | 'en';

export interface User {
  id: string;
  name?: string;
  height: number;
  weight: number;
  age: number;
  gender: Gender;
  goal: Goal;
  dailyCalorieTarget: number;
  dailyProteinTarget: number;
  language: Language;
  createdAt: string;
}

export interface FoodItem {
  name: string;
  calories: number;
  protein: number;
}

export interface Meal {
  id: string;
  userId: string;
  photoUri: string;
  mealType: MealType;
  calories: number;
  protein: number;
  carbs?: number;
  fat?: number;
  foodItems: FoodItem[];
  aiAnalysis?: string;
  createdAt: string;
}

export interface DailySummary {
  id: string;
  userId: string;
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs?: number;
  totalFat?: number;
  mealCount: number;
}

export interface AIAnalysisResult {
  calories: number;
  protein: number;
  foods: FoodItem[];
}
