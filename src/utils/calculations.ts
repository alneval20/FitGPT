import { Gender, Goal } from '../types';

export function calculateBMR(weight: number, height: number, age: number, gender: Gender): number {
  if (gender === 'male') {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
}

export function calculateDailyCalories(
  weight: number,
  height: number,
  age: number,
  gender: Gender,
  goal: Goal
): number {
  const bmr = calculateBMR(weight, height, age, gender);
  
  const activityMultipliers = {
    lose: 0.8,
    maintain: 1.0,
    gain: 1.15,
    muscle: 1.2,
  };
  
  return Math.round(bmr * activityMultipliers[goal]);
}

export function calculateDailyProtein(weight: number, goal: Goal): number {
  const proteinPerKg = {
    lose: 2.0,
    maintain: 1.6,
    gain: 1.8,
    muscle: 2.2,
  };
  
  return Math.round(weight * proteinPerKg[goal]);
}

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function getMealEmoji(mealType: string): string {
  const emojis: Record<string, string> = {
    breakfast: '🌅',
    lunch: '☀️',
    dinner: '🌙',
    snack: '🍿',
  };
  return emojis[mealType] || '🍽️';
}
