/**
 * LIFEIFY MOBILE OFFLINE SYNC ENGINE (Android & iOS)
 * 
 * Local persistence queue with automatic online detection,
 * batch upload, and deterministic server timestamp reconciliation.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { LifeifyMobileClient } from "../api/client";

export interface MobileQueuedAction {
  id: string;
  type: "LOG_FOOD" | "LOG_WORKOUT" | "LOG_WATER" | "LOG_WEIGHT";
  payload: Record<string, any>;
  clientTimestamp: number;
}

const QUEUE_STORAGE_KEY = "@lifeify_mobile_sync_queue";
const LAST_SYNC_KEY = "@lifeify_mobile_last_sync_ts";

export class MobileOfflineSyncEngine {
  static async getQueue(): Promise<MobileQueuedAction[]> {
    try {
      const raw = await AsyncStorage.getItem(QUEUE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  static async enqueueAction(type: MobileQueuedAction["type"], payload: Record<string, any>): Promise<MobileQueuedAction> {
    const action: MobileQueuedAction = {
      id: `mob_act_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type,
      payload,
      clientTimestamp: Date.now(),
    };

    const currentQueue = await this.getQueue();
    currentQueue.push(action);
    await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(currentQueue));
    return action;
  }

  static async getLastSyncTimestamp(): Promise<number> {
    try {
      const ts = await AsyncStorage.getItem(LAST_SYNC_KEY);
      return ts ? parseInt(ts, 10) : 0;
    } catch {
      return 0;
    }
  }

  static async processSync(platform: "ANDROID" | "IOS"): Promise<{
    syncedCount: number;
    deltaEventsCount: number;
  }> {
    const queue = await this.getQueue();
    const lastSyncTs = await this.getLastSyncTimestamp();

    if (queue.length === 0 && Date.now() - lastSyncTs < 30000) {
      return { syncedCount: 0, deltaEventsCount: 0 };
    }

    try {
      const response = await LifeifyMobileClient.sync(queue, lastSyncTs, platform);

      if (response && response.ok) {
        // Remove processed actions from local queue
        const processedSet = new Set(response.processedActionIds || []);
        const remainingQueue = queue.filter((act) => !processedSet.has(act.id));
        await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(remainingQueue));

        // Update last sync timestamp
        if (response.serverTimestamp) {
          await AsyncStorage.setItem(LAST_SYNC_KEY, response.serverTimestamp.toString());
        }

        return {
          syncedCount: response.processedActionIds?.length || 0,
          deltaEventsCount: response.deltaEvents?.length || 0,
        };
      }
    } catch (err) {
      console.warn("Mobile sync paused — will retry on next active cycle:", err);
    }

    return { syncedCount: 0, deltaEventsCount: 0 };
  }
}
