import { Injectable, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class PerformanceService {
  private readonly router = inject(Router);

  constructor() {
    this.initializePerformanceMonitoring();
  }

  private initializePerformanceMonitoring(): void {
    // Monitor route changes
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.measureRouteChange(event.url);
      });

    // Monitor Core Web Vitals
    this.measureCoreWebVitals();
  }

  private measureRouteChange(url: string): void {
    const startTime = performance.now();
    
    // Use requestAnimationFrame to measure after DOM updates
    requestAnimationFrame(() => {
      const endTime = performance.now();
      const routeChangeTime = endTime - startTime;
      
      console.log(`Route change to ${url} took ${routeChangeTime.toFixed(2)}ms`);
      
      // Send to analytics if needed
      this.sendToAnalytics('route_change', {
        url,
        duration: routeChangeTime
      });
    });
  }

  private measureCoreWebVitals(): void {
    // Largest Contentful Paint (LCP)
    this.measureLCP();
    
    // First Input Delay (FID)
    this.measureFID();
    
    // Cumulative Layout Shift (CLS)
    this.measureCLS();
    
    // First Contentful Paint (FCP)
    this.measureFCP();
  }

  private measureLCP(): void {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        
        console.log('LCP:', lastEntry.startTime);
        this.sendToAnalytics('lcp', { value: lastEntry.startTime });
      });
      
      observer.observe({ entryTypes: ['largest-contentful-paint'] });
    }
  }

  private measureFID(): void {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          console.log('FID:', entry.processingStart - entry.startTime);
          this.sendToAnalytics('fid', { 
            value: entry.processingStart - entry.startTime 
          });
        });
      });
      
      observer.observe({ entryTypes: ['first-input'] });
    }
  }

  private measureCLS(): void {
    if ('PerformanceObserver' in window) {
      let clsValue = 0;
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        });
        
        console.log('CLS:', clsValue);
        this.sendToAnalytics('cls', { value: clsValue });
      });
      
      observer.observe({ entryTypes: ['layout-shift'] });
    }
  }

  private measureFCP(): void {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const fcpEntry = entries.find(entry => entry.name === 'first-contentful-paint');
        
        if (fcpEntry) {
          console.log('FCP:', fcpEntry.startTime);
          this.sendToAnalytics('fcp', { value: fcpEntry.startTime });
        }
      });
      
      observer.observe({ entryTypes: ['paint'] });
    }
  }

  // Measure custom performance metrics
  measureCustomMetric(name: string, startTime: number): number {
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    console.log(`${name}: ${duration.toFixed(2)}ms`);
    this.sendToAnalytics('custom_metric', {
      name,
      duration
    });
    
    return duration;
  }

  // Start a performance measurement
  startMeasurement(name: string): () => number {
    const startTime = performance.now();
    
    return () => this.measureCustomMetric(name, startTime);
  }

  // Measure API response times
  measureApiCall(endpoint: string, startTime: number, endTime: number): void {
    const duration = endTime - startTime;
    
    console.log(`API ${endpoint}: ${duration.toFixed(2)}ms`);
    this.sendToAnalytics('api_performance', {
      endpoint,
      duration
    });
  }

  // Get memory usage (if available)
  getMemoryUsage(): any {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        limit: memory.jsHeapSizeLimit
      };
    }
    return null;
  }

  // Get navigation timing
  getNavigationTiming(): any {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    
    if (navigation) {
      return {
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
        domInteractive: navigation.domInteractive - navigation.fetchStart,
        totalTime: navigation.loadEventEnd - navigation.fetchStart
      };
    }
    return null;
  }

  // Send data to analytics (implement based on your analytics provider)
  private sendToAnalytics(event: string, data: any): void {
    // Example: Google Analytics
    if (typeof (window as any).gtag !== 'undefined') {
      (window as any).gtag('event', event, data);
    }
    
    // Example: Custom analytics endpoint
    // this.httpClient.post('/api/analytics', { event, data }).subscribe();
  }

  // Performance budget monitoring
  checkPerformanceBudget(): void {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    
    if (navigation) {
      const totalTime = navigation.loadEventEnd - navigation.fetchStart;
      
      // Define performance budgets
      const budgets = {
        fast: 1000,    // 1 second
        moderate: 3000, // 3 seconds
        slow: 5000     // 5 seconds
      };
      
      let performanceLevel = 'slow';
      if (totalTime <= budgets.fast) {
        performanceLevel = 'fast';
      } else if (totalTime <= budgets.moderate) {
        performanceLevel = 'moderate';
      }
      
      console.log(`Performance Level: ${performanceLevel} (${totalTime}ms)`);
      this.sendToAnalytics('performance_budget', {
        level: performanceLevel,
        totalTime
      });
    }
  }
}
