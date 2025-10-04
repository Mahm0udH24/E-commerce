import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonComponent } from './skeleton.component';

@Component({
  selector: 'app-product-card-skeleton',
  standalone: true,
  imports: [CommonModule, SkeletonComponent],
  template: `
    <div class="card-product p-4 space-y-4">
      <!-- Image skeleton -->
      <div class="relative">
        <app-skeleton 
          width="100%" 
          height="200px" 
          borderRadius="12px"
          containerClass="w-full">
        </app-skeleton>
      </div>
      
      <!-- Content skeleton -->
      <div class="space-y-3">
        <!-- Title skeleton -->
        <app-skeleton 
          width="80%" 
          height="20px" 
          borderRadius="4px">
        </app-skeleton>
        
        <!-- Description skeleton -->
        <div class="space-y-2">
          <app-skeleton 
            width="100%" 
            height="16px" 
            borderRadius="4px">
          </app-skeleton>
          <app-skeleton 
            width="60%" 
            height="16px" 
            borderRadius="4px">
          </app-skeleton>
        </div>
        
        <!-- Price and rating skeleton -->
        <div class="flex justify-between items-center">
          <app-skeleton 
            width="80px" 
            height="24px" 
            borderRadius="4px">
          </app-skeleton>
          <app-skeleton 
            width="60px" 
            height="16px" 
            borderRadius="4px">
          </app-skeleton>
        </div>
        
        <!-- Button skeleton -->
        <app-skeleton 
          width="100%" 
          height="40px" 
          borderRadius="8px">
        </app-skeleton>
      </div>
    </div>
  `,
  styles: [`
    .card-product {
      @apply bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700;
    }
  `]
})
export class ProductCardSkeletonComponent {}