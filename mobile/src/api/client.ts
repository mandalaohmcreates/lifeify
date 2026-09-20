/**
 * LIFEIFY MOBILE API CLIENT (Android & iOS)
 * 
 * Shared cross-platform networking client with automatic Bearer token injection,
 * token persistence, and offline queue synchronization.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

export const API_BASE_URL = "http://localhost:3001"; // In production: https://api.lifeify.app

const TOKEN_KEY = "@lifeify_auth_token";

export class LifeifyMobileClient {
  private static token: string | null = null;

  static async setAuthToken(token: string) {
    this.token = token;
    await AsyncStorage.setItem(TOKEN_KEY, token);
  }

  static async getAuthToken(): Promise<string | null> {
    if (this.token) return this.token;
    this.token = await AsyncStorage.getItem(TOKEN_KEY);
    return this.token;
  }

  static async clearAuthToken() {
    this.token = null;
    await AsyncStorage.removeItem(TOKEN_KEY);
  }

  private static async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = await this.getAuthToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: "Network response error" }));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // 1. Unified Today Closed Loop
  static async fetchTodayLoop() {
    return this.request<any>("/api/cross-domain/today-loop");
  }

  // 2. Multi-device Delta Sync
  static async sync(pendingActions: any[], lastSyncTimestamp: number, platform: "ANDROID" | "IOS") {
    return this.request<any>("/api/sync", {
      method: "POST",
      body: JSON.stringify({
        pendingActions,
        lastSyncTimestamp,
        sourceDevice: platform,
      }),
    });
  }

  // 3. Register Native Device (Push tokens, Model, OS)
  static async registerDevice(deviceData: {
    platform: "ANDROID" | "IOS";
    deviceName: string;
    osVersion: string;
    appVersion: string;
    pushToken?: string;
  }) {
    return this.request<any>("/api/devices", {
      method: "POST",
      body: JSON.stringify(deviceData),
    });
  }

  // 4. Fitness Plan & Execution
  static async generateFitnessPlan(params: any) {
    return this.request<any>("/api/fitness/generate-plan", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  // 5. Food & Nutrition Logging
  static async logFood(foodItem: any) {
    return this.request<any>("/api/nutrition/log", {
      method: "POST",
      body: JSON.stringify(foodItem),
    });
  }
}
