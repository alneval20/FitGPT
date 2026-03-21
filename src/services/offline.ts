import AsyncStorage from '@react-native-async-storage/async-storage';
import { AIAnalysisResult, MealType, FoodItem } from '../types';

const QUEUE_KEY = 'fitgpt-offline-queue';
const CACHE_KEY = 'fitgpt-analysis-cache';
const PENDING_ANALYSIS_KEY = 'fitgpt-pending-analysis';

export interface QueuedRequest {
  id: string;
  type: 'analysis' | 'advice';
  payload: string;
  timestamp: number;
  retryCount: number;
}

export interface CachedAnalysis {
  photoHash: string;
  result: AIAnalysisResult;
  timestamp: number;
}

export interface PendingAnalysis {
  id: string;
  photoUri: string;
  photoBase64: string;
  mealType: MealType;
  timestamp: number;
}

interface OfflineState {
  isOnline: boolean;
  queuedRequests: QueuedRequest[];
  pendingAnalyses: PendingAnalysis[];
}

const commonFoods: Record<string, { calories: number; protein: number }> = {
  'ekmek': { calories: 265, protein: 9 },
  'bread': { calories: 265, protein: 9 },
  'pilav': { calories: 360, protein: 7 },
  'rice': { calories: 360, protein: 7 },
  'makarna': { calories: 350, protein: 12 },
  'pasta': { calories: 350, protein: 12 },
  'tavuk': { calories: 165, protein: 31 },
  'chicken': { calories: 165, protein: 31 },
  'et': { calories: 250, protein: 26 },
  'meat': { calories: 250, protein: 26 },
  'balık': { calories: 206, protein: 22 },
  'fish': { calories: 206, protein: 22 },
  'yumurta': { calories: 155, protein: 13 },
  'egg': { calories: 155, protein: 13 },
  'peynir': { calories: 280, protein: 25 },
  'cheese': { calories: 280, protein: 25 },
  'süt': { calories: 42, protein: 3 },
  'milk': { calories: 42, protein: 3 },
  'yoğurt': { calories: 100, protein: 17 },
  'yogurt': { calories: 100, protein: 17 },
  'elma': { calories: 52, protein: 0 },
  'apple': { calories: 52, protein: 0 },
  'muz': { calories: 89, protein: 1 },
  'banana': { calories: 89, protein: 1 },
  'portakal': { calories: 47, protein: 1 },
  'orange': { calories: 47, protein: 1 },
  'domates': { calories: 18, protein: 1 },
  'tomato': { calories: 18, protein: 1 },
  'salata': { calories: 20, protein: 1 },
  'salad': { calories: 20, protein: 1 },
  'zeytin': { calories: 115, protein: 1 },
  'olive': { calories: 115, protein: 1 },
  'cips': { calories: 536, protein: 7 },
  'chips': { calories: 536, protein: 7 },
  'pizza': { calories: 266, protein: 11 },
  'hamburger': { calories: 295, protein: 17 },
  'burger': { calories: 295, protein: 17 },
  'patates': { calories: 312, protein: 6 },
  'potato': { calories: 312, protein: 6 },
  'fries': { calories: 312, protein: 6 },
  'çorba': { calories: 75, protein: 4 },
  'soup': { calories: 75, protein: 4 },
};

class OfflineService {
  private state: OfflineState = {
    isOnline: true,
    queuedRequests: [],
    pendingAnalyses: [],
  };
  private listeners: Set<(state: OfflineState) => void> = new Set();
  private syncInterval: ReturnType<typeof setInterval> | null = null;
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    
    try {
      await this.loadState();
      this.startSyncMonitor();
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize offline service:', error);
    }
  }

  private async loadState(): Promise<void> {
    try {
      const [queueData, pendingData] = await Promise.all([
        AsyncStorage.getItem(QUEUE_KEY),
        AsyncStorage.getItem(PENDING_ANALYSIS_KEY),
      ]);

      this.state = {
        ...this.state,
        queuedRequests: queueData ? JSON.parse(queueData) : [],
        pendingAnalyses: pendingData ? JSON.parse(pendingData) : [],
      };
    } catch (error) {
      console.error('Failed to load offline state:', error);
    }
  }

  private async saveQueue(): Promise<void> {
    try {
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(this.state.queuedRequests));
    } catch (error) {
      console.error('Failed to save queue:', error);
    }
  }

  private async savePendingAnalyses(): Promise<void> {
    try {
      await AsyncStorage.setItem(PENDING_ANALYSIS_KEY, JSON.stringify(this.state.pendingAnalyses));
    } catch (error) {
      console.error('Failed to save pending analyses:', error);
    }
  }

  private startSyncMonitor(): void {
    if (this.syncInterval) return;

    this.syncInterval = setInterval(async () => {
      await this.checkConnectivity();
      if (this.state.isOnline && this.state.queuedRequests.length > 0) {
        await this.processQueue();
      }
    }, 10000);
  }

  stopSyncMonitor(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  async checkConnectivity(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch('https://www.google.com/generate_204', {
        method: 'HEAD',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      
      const isOnline = response.ok || response.status === 204;
      if (this.state.isOnline !== isOnline) {
        this.state.isOnline = isOnline;
        this.notifyListeners();
        
        if (isOnline) {
          await this.processQueue();
        }
      }
      
      return isOnline;
    } catch {
      if (this.state.isOnline) {
        this.state.isOnline = false;
        this.notifyListeners();
      }
      return false;
    }
  }

  getIsOnline(): boolean {
    return this.state.isOnline;
  }

  async queueRequest(type: 'analysis' | 'advice', payload: string): Promise<string> {
    const request: QueuedRequest = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2),
      type,
      payload,
      timestamp: Date.now(),
      retryCount: 0,
    };

    this.state.queuedRequests.push(request);
    await this.saveQueue();
    
    if (this.state.isOnline) {
      setTimeout(() => this.processQueue(), 1000);
    }

    return request.id;
  }

  async addPendingAnalysis(
    photoUri: string,
    photoBase64: string,
    mealType: MealType
  ): Promise<string> {
    const pending: PendingAnalysis = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2),
      photoUri,
      photoBase64,
      mealType,
      timestamp: Date.now(),
    };

    this.state.pendingAnalyses.push(pending);
    await this.savePendingAnalyses();
    
    return pending.id;
  }

  async removePendingAnalysis(id: string): Promise<void> {
    this.state.pendingAnalyses = this.state.pendingAnalyses.filter(p => p.id !== id);
    await this.savePendingAnalyses();
  }

  getPendingAnalyses(): PendingAnalysis[] {
    return [...this.state.pendingAnalyses];
  }

  private async processQueue(): Promise<void> {
    if (!this.state.isOnline || this.state.queuedRequests.length === 0) return;

    const request = this.state.queuedRequests[0];
    
    try {
      this.state.queuedRequests.shift();
      await this.saveQueue();
    } catch (error) {
      console.error('Failed to process queue:', error);
    }
  }

  async getCachedAnalysis(photoHash: string): Promise<AIAnalysisResult | null> {
    try {
      const cacheData = await AsyncStorage.getItem(CACHE_KEY);
      if (!cacheData) return null;

      const cache: Record<string, CachedAnalysis> = JSON.parse(cacheData);
      const cached = cache[photoHash];

      if (cached && Date.now() - cached.timestamp < 7 * 24 * 60 * 60 * 1000) {
        return cached.result;
      }

      if (cached) {
        delete cache[photoHash];
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cache));
      }

      return null;
    } catch {
      return null;
    }
  }

  async cacheAnalysis(photoHash: string, result: AIAnalysisResult): Promise<void> {
    try {
      const cacheData = await AsyncStorage.getItem(CACHE_KEY);
      const cache: Record<string, CachedAnalysis> = cacheData ? JSON.parse(cacheData) : {};

      cache[photoHash] = {
        photoHash,
        result,
        timestamp: Date.now(),
      };

      const entries = Object.entries(cache);
      if (entries.length > 100) {
        const sortedEntries = entries.sort((a, b) => b[1].timestamp - a[1].timestamp);
        const trimmedEntries = sortedEntries.slice(0, 100);
        const trimmedCache: Record<string, CachedAnalysis> = {};
        trimmedEntries.forEach(([key, value]) => {
          trimmedCache[key] = value;
        });
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(trimmedCache));
      } else {
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cache));
      }
    } catch (error) {
      console.error('Failed to cache analysis:', error);
    }
  }

  getOfflineFallback(mealType: MealType): AIAnalysisResult {
    const portions: Record<MealType, number> = {
      breakfast: 1.2,
      lunch: 1.5,
      dinner: 1.3,
      snack: 0.5,
    };

    const basePortion = portions[mealType] || 1;
    const baseCalories = 300 * basePortion;
    const baseProtein = 15 * basePortion;

    return {
      calories: Math.round(baseCalories * (0.8 + Math.random() * 0.4)),
      protein: Math.round(baseProtein * (0.8 + Math.random() * 0.4)),
      foods: [
        {
          name: mealType === 'breakfast' ? 'Kahvaltılık (Tahmini)' : 
                mealType === 'lunch' ? 'Öğle Yemeği (Tahmini)' :
                mealType === 'dinner' ? 'Akşam Yemeği (Tahmini)' : 'Atıştırmalık (Tahmini)',
          calories: Math.round(baseCalories * (0.8 + Math.random() * 0.4)),
          protein: Math.round(baseProtein * (0.8 + Math.random() * 0.4)),
        },
      ],
    };
  }

  estimateFromKeywords(keywords: string[]): AIAnalysisResult {
    let totalCalories = 0;
    let totalProtein = 0;
    const foods: FoodItem[] = [];

    for (const keyword of keywords) {
      const lowerKeyword = keyword.toLowerCase();
      let found = false;

      for (const [food, nutrition] of Object.entries(commonFoods)) {
        if (lowerKeyword.includes(food)) {
          totalCalories += nutrition.calories;
          totalProtein += nutrition.protein;
          foods.push({
            name: keyword,
            calories: nutrition.calories,
            protein: nutrition.protein,
          });
          found = true;
          break;
        }
      }

      if (!found) {
        const estimated = Math.round(150 + Math.random() * 200);
        totalCalories += estimated;
        totalProtein += Math.round(5 + Math.random() * 15);
        foods.push({
          name: keyword,
          calories: estimated,
          protein: Math.round(5 + Math.random() * 15),
        });
      }
    }

    return {
      calories: totalCalories,
      protein: totalProtein,
      foods,
    };
  }

  async clearQueue(): Promise<void> {
    this.state.queuedRequests = [];
    await AsyncStorage.removeItem(QUEUE_KEY);
  }

  async clearPendingAnalyses(): Promise<void> {
    this.state.pendingAnalyses = [];
    await AsyncStorage.removeItem(PENDING_ANALYSIS_KEY);
  }

  async clearCache(): Promise<void> {
    await AsyncStorage.removeItem(CACHE_KEY);
  }

  async clearAll(): Promise<void> {
    await Promise.all([
      this.clearQueue(),
      this.clearPendingAnalyses(),
      this.clearCache(),
    ]);
  }

  getQueueLength(): number {
    return this.state.queuedRequests.length;
  }

  subscribe(listener: (state: OfflineState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.state));
  }

  getState(): OfflineState {
    return { ...this.state };
  }
}

export const offlineService = new OfflineService();

export function generatePhotoHash(base64: string): string {
  let hash = 0;
  for (let i = 0; i < base64.length; i++) {
    const char = base64.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}
