import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PerformanceService } from '../../../core/services/performance/performance.service';
import { CachingService } from '../../../core/services/caching/caching.service';

@Component({
  selector: 'app-performance-monitor',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="showMonitor()" class="fixed bottom-4 right-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 max-w-sm z-50">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Performance Monitor</h3>
        <button 
          (click)="toggleMonitor()"
          class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="space-y-2 text-xs">
        <!-- Memory Usage -->
        <div class="flex justify-between">
          <span class="text-gray-600 dark:text-gray-400">Memory:</span>
          <span class="text-gray-900 dark:text-white">{{ memoryUsage() }}</span>
        </div>

        <!-- Cache Stats -->
        <div class="flex justify-between">
          <span class="text-gray-600 dark:text-gray-400">Cache Items:</span>
          <span class="text-gray-900 dark:text-white">{{ cacheStats().size }}</span>
        </div>

        <!-- Cache Memory -->
        <div class="flex justify-between">
          <span class="text-gray-600 dark:text-gray-400">Cache Memory:</span>
          <span class="text-gray-900 dark:text-white">{{ getCacheMemoryUsage() }}</span>
        </div>

        <!-- Performance Level -->
        <div class="flex justify-between">
          <span class="text-gray-600 dark:text-gray-400">Performance:</span>
          <span [class]="getPerformanceClass()">{{ performanceLevel() }}</span>
        </div>

        <!-- Actions -->
        <div class="flex gap-2 mt-3">
          <button 
            (click)="clearCache()"
            class="px-2 py-1 bg-red-100 text-red-700 rounded text-xs hover:bg-red-200 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40"
          >
            Clear Cache
          </button>
          <button 
            (click)="checkPerformance()"
            class="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40"
          >
            Check
          </button>
        </div>
      </div>
    </div>

    <!-- Toggle Button -->
    <button 
      *ngIf="!showMonitor()"
      (click)="toggleMonitor()"
      class="fixed bottom-4 right-4 bg-emerald-600 text-white rounded-full w-12 h-12 shadow-lg hover:bg-emerald-700 transition-colors z-50"
      title="Performance Monitor"
    >
      <i class="fas fa-chart-line"></i>
    </button>
  `,
  styles: [`
    .performance-fast { @apply text-green-600 dark:text-green-400; }
    .performance-moderate { @apply text-yellow-600 dark:text-yellow-400; }
    .performance-slow { @apply text-red-600 dark:text-red-400; }
  `]
})
export class PerformanceMonitorComponent implements OnInit, OnDestroy {
  private readonly performanceService = inject(PerformanceService);
  private readonly cachingService = inject(CachingService);

  showMonitor = signal<boolean>(false);
  memoryUsage = signal<string>('0 MB');
  cacheStats = signal<any>({ size: 0, memoryUsage: 0 });
  performanceLevel = signal<string>('Unknown');

  private updateInterval?: number;

  ngOnInit(): void {
    this.updateStats();
    this.startPeriodicUpdate();
  }

  ngOnDestroy(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
  }

  toggleMonitor(): void {
    this.showMonitor.set(!this.showMonitor());
  }

  updateStats(): void {
    // Update memory usage
    const memory = this.performanceService.getMemoryUsage();
    if (memory) {
      const usedMB = (memory.used / 1024 / 1024).toFixed(1);
      const totalMB = (memory.total / 1024 / 1024).toFixed(1);
      this.memoryUsage.set(`${usedMB}/${totalMB} MB`);
    }

    // Update cache stats
    const stats = this.cachingService.getStats();
    this.cacheStats.set(stats);

    // Check performance level
    this.performanceService.checkPerformanceBudget();
  }

  startPeriodicUpdate(): void {
    this.updateInterval = window.setInterval(() => {
      this.updateStats();
    }, 5000); // Update every 5 seconds
  }

  clearCache(): void {
    this.cachingService.clear();
    this.updateStats();
    console.log('Cache cleared');
  }

  checkPerformance(): void {
    this.performanceService.checkPerformanceBudget();
    this.updateStats();
  }

  getPerformanceClass(): string {
    const level = this.performanceLevel();
    switch (level) {
      case 'fast':
        return 'performance-fast';
      case 'moderate':
        return 'performance-moderate';
      case 'slow':
        return 'performance-slow';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  }

  getCacheMemoryUsage(): string {
    const stats = this.cacheStats();
    const memoryKB = (stats.memoryUsage / 1024).toFixed(1);
    return `${memoryKB} KB`;
  }
}
