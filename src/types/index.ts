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
  useManualTargets: boolean;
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

export interface TranslationKeys {
  common: {
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    confirm: string;
    loading: string;
    error: string;
    success: string;
    retry: string;
    close: string;
  };
  onboarding: {
    welcome: string;
    subtitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    getStarted: string;
    selectLanguage: string;
    turkish: string;
    english: string;
  };
  tabs: {
    home: string;
    reports: string;
    history: string;
    settings: string;
  };
  home: {
    todaySummary: string;
    calories: string;
    protein: string;
    remaining: string;
    consumed: string;
    target: string;
    addMeal: string;
    noMeals: string;
    todayMeals: string;
  };
  camera: {
    takePhoto: string;
    chooseFromGallery: string;
    analyzing: string;
    error: string;
    internetRequired: string;
  };
  analysis: {
    title: string;
    detectedFoods: string;
    editValues: string;
    saveMeal: string;
    mealType: string;
    breakfast: string;
    lunch: string;
    dinner: string;
    snack: string;
  };
  profile: {
    title: string;
    height: string;
    weight: string;
    age: string;
    gender: string;
    male: string;
    female: string;
    goal: string;
    loseWeight: string;
    maintainWeight: string;
    gainWeight: string;
    buildMuscle: string;
    calculatedTargets: string;
    dailyTargets: string;
    dailyCalorie: string;
    dailyProtein: string;
    saveProfile: string;
    profileSaved: string;
    saveError: string;
    bodyMeasurements: string;
    yourGoal: string;
    carbs: string;
    fat: string;
    defaultName: string;
    heightError: string;
    weightError: string;
    ageError: string;
    manualTargets: string;
    manualTargetsHint: string;
    manualTargetsDescription: string;
    manualCaloriesError: string;
    manualProteinError: string;
    auto: string;
  };
  reports: {
    daily: string;
    weekly: string;
    noData: string;
    average: string;
    kcal: string;
    gram: string;
    weeklyCalories: string;
    weeklyProtein: string;
    weeklyCarbs: string;
    weeklyFat: string;
  };
  history: {
    title: string;
    noHistory: string;
    deleteConfirm: string;
    today: string;
    yesterday: string;
    weekday0: string;
    weekday1: string;
    weekday2: string;
    weekday3: string;
    weekday4: string;
    weekday5: string;
    weekday6: string;
    meal: string;
    meals: string;
    startTracking: string;
  };
  settings: {
    title: string;
    language: string;
    editProfile: string;
    about: string;
    version: string;
    aboutText: string;
  };
  units: {
    kcal: string;
    gram: string;
    cm: string;
    kg: string;
  };
}
