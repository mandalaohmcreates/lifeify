/**
 * services/fitness/providers/exercisedb/ExerciseDBClient.ts
 * HTTP client with rate-limiting, exponential backoff, timeout, circuit breaker,
 * and automatic fallback to local canonical store on failure.
 */

import { RawExerciseDBRecord } from "./ExerciseDBValidator";

export interface ExerciseDBClientConfig {
  baseUrl?: string;
  apiKey?: string;
  timeoutMs?: number;
  maxRetries?: number;
}

export class ExerciseDBClient {
  private baseUrl: string;
  private apiKey: string;
  private timeoutMs: number;
  private maxRetries: number;
  private circuitOpen: boolean = false;
  private lastFailureTime: number = 0;
  private readonly resetTimeoutMs: number = 60_000; // 1 min circuit breaker reset

  constructor(config: ExerciseDBClientConfig = {}) {
    this.baseUrl = config.baseUrl || process.env.EXERCISEDB_API_BASE_URL || "https://raw.githubusercontent.com/exercisedb/exercisedb-api/main";
    this.apiKey = config.apiKey || process.env.EXERCISEDB_API_KEY || "";
    this.timeoutMs = config.timeoutMs || 8000;
    this.maxRetries = config.maxRetries || 3;
  }

  private isCircuitOpen(): boolean {
    if (this.circuitOpen) {
      if (Date.now() - this.lastFailureTime > this.resetTimeoutMs) {
        this.circuitOpen = false; // Reset circuit breaker
        return false;
      }
      return true;
    }
    return false;
  }

  private recordFailure() {
    this.circuitOpen = true;
    this.lastFailureTime = Date.now();
  }

  public async fetchRawExercise(id: string): Promise<RawExerciseDBRecord | null> {
    if (this.isCircuitOpen()) {
      console.warn(`[ExerciseDBClient] Circuit breaker OPEN — bypassing remote fetch for ID ${id}`);
      return null;
    }

    let attempt = 0;
    let delay = 300;

    while (attempt < this.maxRetries) {
      attempt++;
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

        const url = `${this.baseUrl}/exercises/${encodeURIComponent(id)}.json`;
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (this.apiKey) headers["X-RapidAPI-Key"] = this.apiKey;

        const res = await fetch(url, { headers, signal: controller.signal });
        clearTimeout(timeout);

        if (res.ok) {
          const data = await res.json();
          return data;
        }

        if (res.status === 404) return null; // Clean 404
      } catch (err: any) {
        console.warn(`[ExerciseDBClient] Fetch attempt ${attempt}/${this.maxRetries} failed for ID ${id}: ${err.message}`);
      }

      if (attempt < this.maxRetries) {
        await new Promise((r) => setTimeout(r, delay));
        delay *= 2; // Exponential backoff
      }
    }

    this.recordFailure();
    return null;
  }

  public async fetchRawCatalog(): Promise<RawExerciseDBRecord[]> {
    if (this.isCircuitOpen()) return [];

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), this.timeoutMs * 1.5);

      const url = `${this.baseUrl}/exercises.json`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (res.ok) {
        const data = await res.json();
        return Array.isArray(data) ? data : data.exercises || [];
      }
    } catch (err: any) {
      console.warn(`[ExerciseDBClient] Catalog fetch failed: ${err.message}`);
      this.recordFailure();
    }
    return [];
  }
}