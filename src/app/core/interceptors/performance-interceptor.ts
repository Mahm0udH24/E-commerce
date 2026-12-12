import { HttpInterceptorFn, HttpEvent } from '@angular/common/http';
import { inject } from '@angular/core';
import { PerformanceService } from '../services/performance/performance.service';
import { CachingService } from '../services/caching/caching.service';
import { tap, catchError } from 'rxjs/operators';
import { throwError, of, Observable } from 'rxjs';

export const performanceInterceptor: HttpInterceptorFn = (req, next): Observable<HttpEvent<any>> => {
  const performanceService = inject(PerformanceService);
  const cachingService = inject(CachingService);

  // Skip performance monitoring for certain requests
  if (req.headers.get('skip-performance')) {
    return next(req);
  }

  // Never cache per-user or mutable endpoints: a cached empty cart would hide a fresh add.
  const noCachePaths = ['/cart', '/orders', '/auth', '/wishlist'];
  const isCacheable = req.method === 'GET'
    && !req.headers.get('skip-cache')
    && !noCachePaths.some(path => req.url.includes(path));

  const startTime = performance.now();
  const cacheKey = cachingService.generateApiKey(req.url, req.body);

  // Check cache first for GET requests
  if (isCacheable) {
    const cachedData = cachingService.get(cacheKey);
    if (cachedData) {
      console.log(`Cache hit for ${req.url}`);
      return of(cachedData as HttpEvent<any>);
    }
  }

  return next(req).pipe(
    tap(response => {
      const endTime = performance.now();
      const duration = endTime - startTime;

      // Measure API performance
      performanceService.measureApiCall(req.url, startTime, endTime);

      // Cache successful GET responses
      if (isCacheable && response) {
        const ttl = getCacheTTL(req.url);
        cachingService.set(cacheKey, response, ttl);
      }

      // Log slow requests
      if (duration > 1000) {
        console.warn(`Slow API request: ${req.url} took ${duration.toFixed(2)}ms`);
      }
    }),
    catchError(error => {
      const endTime = performance.now();
      const duration = endTime - startTime;

      // Log failed requests
      console.error(`API request failed: ${req.url} after ${duration.toFixed(2)}ms`, error);

      // Report error to performance service
      performanceService.measureApiCall(req.url, startTime, endTime);

      return throwError(() => error);
    })
  );
};

// Helper function to determine cache TTL based on endpoint
function getCacheTTL(url: string): number {
  if (url.includes('/products') || url.includes('/categories') || url.includes('/brands')) {
    return 5 * 60 * 1000; // 5 minutes for product data
  }
  
  if (url.includes('/cart') || url.includes('/wishlist')) {
    return 1 * 60 * 1000; // 1 minute for user-specific data
  }
  
  if (url.includes('/orders')) {
    return 30 * 1000; // 30 seconds for order data
  }
  
  return 2 * 60 * 1000; // 2 minutes default
}
