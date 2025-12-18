
export interface QuotaState {
  used: number;
  limit: number;
  lastReset: string; // ISO string
  modelName: string;
}

const DEFAULT_LIMITS: Record<string, number> = {
  'gemini-3-flash-preview': 1500,
  'gemini-3-pro-preview': 50,
};

/**
 * Manages API usage quotas with a daily reset at 17:00 KST (08:00 UTC).
 */
export class QuotaManager {
  private key = 'manim_orchestra_quota';

  constructor() {
    this.initialize();
  }

  private initialize() {
    if (!localStorage.getItem(this.key)) {
      const initialState: QuotaState = {
        used: 0,
        limit: 1500,
        lastReset: new Date().toISOString(),
        modelName: 'gemini-3-flash-preview',
      };
      localStorage.setItem(this.key, JSON.stringify(initialState));
    }
    this.checkAndReset();
  }

  /**
   * 17:00 KST is 08:00 UTC. 
   * This logic identifies if the last reset happened before the most recent 08:00 UTC mark.
   */
  private checkAndReset() {
    const state = this.getQuota();
    const now = new Date();
    
    // Calculate the threshold for the most recent 08:00 UTC (17:00 KST)
    const recentResetThreshold = new Date(now);
    recentResetThreshold.setUTCHours(8, 0, 0, 0);

    // If current time is earlier than 08:00 UTC today, the 'most recent' threshold was yesterday.
    if (now < recentResetThreshold) {
      recentResetThreshold.setUTCDate(recentResetThreshold.getUTCDate() - 1);
    }

    const lastResetDate = new Date(state.lastReset);
    if (lastResetDate < recentResetThreshold) {
      state.used = 0;
      state.lastReset = now.toISOString();
      this.save(state);
    }
  }

  public getQuota(): QuotaState {
    const data = localStorage.getItem(this.key);
    return data ? JSON.parse(data) : { used: 0, limit: 1500, lastReset: new Date().toISOString(), modelName: 'gemini-3-flash-preview' };
  }

  private save(state: QuotaState) {
    localStorage.setItem(this.key, JSON.stringify(state));
  }

  public incrementUsage(amount: number = 1) {
    this.checkAndReset();
    const state = this.getQuota();
    state.used += amount;
    this.save(state);
  }

  public setLimit(limit: number) {
    const state = this.getQuota();
    state.limit = limit;
    this.save(state);
  }

  public checkQuota(): boolean {
    const state = this.getQuota();
    if (state.used >= state.limit) {
      throw new Error(`Quota exceeded for ${state.modelName}. Used: ${state.used}/${state.limit}`);
    }
    return true;
  }

  /**
   * Returns human-readable countdown to next 17:00 KST reset.
   */
  public getTimeToReset(): string {
    const now = new Date();
    const nextReset = new Date(now);
    nextReset.setUTCHours(8, 0, 0, 0);
    
    // If we've already passed 08:00 UTC today, the next one is tomorrow.
    if (now >= nextReset) {
      nextReset.setUTCDate(nextReset.getUTCDate() + 1);
    }
    
    const diff = nextReset.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return `${hours}h ${minutes}m ${seconds}s`;
  }
}

export const quotaManager = new QuotaManager();
