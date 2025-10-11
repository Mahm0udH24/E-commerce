import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

export interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

@Injectable({
  providedIn: 'root'
})
export class CachingService {
  private cache = new Map<string, CacheItem<any>>();
  private readonly DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Get data from cache
   */
  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    
    if (!item) {
      return null;
    }
    
    // Check if expired
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }

  /**
   * Set data in cache
   */
  set<T>(key: string, data: T, ttl: number = this.DEFAULT_TTL): void {
    const now = Date.now();
    const item: CacheItem<T> = {
      data,
      timestamp: now,
      expiresAt: now + ttl
    };
    
    this.cache.set(key, item);
  }

  /**
   * Check if key exists and is not expired
   */
  has(key: string): boolean {
    const item = this.cache.get(key);
    return item ? Date.now() <= item.expiresAt : false;
  }

  /**
   * Delete specific key from cache
   */
  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get cache size
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * Clean expired items
   */
  cleanExpired(): void {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (now > item.expiresAt) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Cache HTTP request result
   */
  cacheRequest<T>(
    key: string,
    request: Observable<T>,
    ttl: number = this.DEFAULT_TTL
  ): Observable<T> {
    // Check cache first
    const cachedData = this.get<T>(key);
    if (cachedData) {
      return of(cachedData);
    }

    // Make request and cache result
    return request.pipe(
      tap(data => this.set(key, data, ttl)),
      catchError(error => {
        console.error(`Cache request failed for key: ${key}`, error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Generate cache key for API requests
   */
  generateApiKey(endpoint: string, params?: any): string {
    const baseKey = `api:${endpoint}`;
    if (params) {
      const paramString = JSON.stringify(params);
      return `${baseKey}:${this.hashString(paramString)}`;
    }
    return baseKey;
  }

  /**
   * Generate cache key for user-specific data
   */
  generateUserKey(userId: string, endpoint: string, params?: any): string {
    const baseKey = `user:${userId}:${endpoint}`;
    if (params) {
      const paramString = JSON.stringify(params);
      return `${baseKey}:${this.hashString(paramString)}`;
    }
    return baseKey;
  }

  /**
   * Cache with different strategies
   */
  cacheWithStrategy<T>(
    key: string,
    data: T,
    strategy: 'memory' | 'session' | 'local' = 'memory',
    ttl: number = this.DEFAULT_TTL
  ): void {
    switch (strategy) {
      case 'memory':
        this.set(key, data, ttl);
        break;
      case 'session':
        this.setSessionStorage(key, data, ttl);
        break;
      case 'local':
        this.setLocalStorage(key, data, ttl);
        break;
    }
  }

  /**
   * Get from different storage strategies
   */
  getWithStrategy<T>(
    key: string,
    strategy: 'memory' | 'session' | 'local' = 'memory'
  ): T | null {
    switch (strategy) {
      case 'memory':
        return this.get<T>(key);
      case 'session':
        return this.getSessionStorage<T>(key);
      case 'local':
        return this.getLocalStorage<T>(key);
      default:
        return null;
    }
  }

  private setSessionStorage<T>(key: string, data: T, ttl: number): void {
    try {
      const item: CacheItem<T> = {
        data,
        timestamp: Date.now(),
        expiresAt: Date.now() + ttl
      };
      sessionStorage.setItem(key, JSON.stringify(item));
    } catch (error) {
      console.error('Failed to set session storage:', error);
    }
  }

  private getSessionStorage<T>(key: string): T | null {
    try {
      const item = sessionStorage.getItem(key);
      if (!item) return null;
      
      const cacheItem: CacheItem<T> = JSON.parse(item);
      
      if (Date.now() > cacheItem.expiresAt) {
        sessionStorage.removeItem(key);
        return null;
      }
      
      return cacheItem.data;
    } catch (error) {
      console.error('Failed to get session storage:', error);
      return null;
    }
  }

  private setLocalStorage<T>(key: string, data: T, ttl: number): void {
    try {
      const item: CacheItem<T> = {
        data,
        timestamp: Date.now(),
        expiresAt: Date.now() + ttl
      };
      localStorage.setItem(key, JSON.stringify(item));
    } catch (error) {
      console.error('Failed to set local storage:', error);
    }
  }

  private getLocalStorage<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      if (!item) return null;
      
      const cacheItem: CacheItem<T> = JSON.parse(item);
      
      if (Date.now() > cacheItem.expiresAt) {
        localStorage.removeItem(key);
        return null;
      }
      
      return cacheItem.data;
    } catch (error) {
      console.error('Failed to get local storage:', error);
      return null;
    }
  }

  private hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    size: number;
    memoryUsage: number;
    oldestItem: number;
    newestItem: number;
  } {
    const items = Array.from(this.cache.values());
    const timestamps = items.map(item => item.timestamp);
    
    return {
      size: this.cache.size,
      memoryUsage: JSON.stringify(Array.from(this.cache.entries())).length,
      oldestItem: timestamps.length ? Math.min(...timestamps) : 0,
      newestItem: timestamps.length ? Math.max(...timestamps) : 0
    };
  }
}
