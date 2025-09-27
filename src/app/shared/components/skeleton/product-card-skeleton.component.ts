import { Component } from '@angular/core';
import { SkeletonComponent } from './skeleton.component';

@Component({
  selector: 'app-product-card-skeleton',
  imports: [SkeletonComponent],
  template: `
    <div class="card animate-pulse">
      <!-- Product Image Skeleton -->
      <app-skeleton 
        height="200px" 
        additionalClasses="aspect-[4/3] rounded-xl mb-4"
      ></app-skeleton>
      
      <!-- Content Area -->
      <div class="space-y-3">
        <!-- Category Badge -->
        <app-skeleton 
          width="60px" 
          height="24px" 
          additionalClasses="rounded-full"
        ></app-skeleton>
        
        <!-- Product Title -->
        <div class="space-y-2">
          <app-skeleton height="20px" width="90%"></app-skeleton>
          <app-skeleton height="20px" width="70%"></app-skeleton>
        </div>
        
        <!-- Price and Rating -->
        <div class="flex justify-between items-center">
          <app-skeleton width="80px" height="24px"></app-skeleton>
          <app-skeleton width="60px" height="20px"></app-skeleton>
        </div>
        
        <!-- Button -->
        <app-skeleton 
          height="40px" 
          additionalClasses="rounded-xl mt-4"
        ></app-skeleton>
      </div>
    </div>
  `,
  standalone: true
})
export class ProductCardSkeletonComponent {}
