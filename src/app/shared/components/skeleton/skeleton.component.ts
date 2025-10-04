import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="skeleton-container" [ngClass]="containerClass">
      <div class="skeleton-item" 
           [ngClass]="itemClass"
           [style.width]="width"
           [style.height]="height"
           [style.border-radius]="borderRadius">
      </div>
    </div>
  `,
  styles: [`
    .skeleton-container {
      @apply animate-pulse;
    }
    
    .skeleton-item {
      @apply bg-gray-200 dark:bg-gray-700;
      background: linear-gradient(90deg, 
        rgba(255, 255, 255, 0) 0%, 
        rgba(255, 255, 255, 0.2) 20%, 
        rgba(255, 255, 255, 0.5) 60%, 
        rgba(255, 255, 255, 0) 100%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
    }
    
    .dark .skeleton-item {
      background: linear-gradient(90deg, 
        rgba(255, 255, 255, 0) 0%, 
        rgba(255, 255, 255, 0.1) 20%, 
        rgba(255, 255, 255, 0.2) 60%, 
        rgba(255, 255, 255, 0) 100%);
    }
    
    @keyframes shimmer {
      0% {
        background-position: -200% 0;
      }
      100% {
        background-position: 200% 0;
      }
    }
  `]
})
export class SkeletonComponent {
  @Input() width: string = '100%';
  @Input() height: string = '20px';
  @Input() borderRadius: string = '4px';
  @Input() containerClass: string = '';
  @Input() itemClass: string = '';
}