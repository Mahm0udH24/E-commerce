import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton',
  imports: [CommonModule],
  template: `
    <div 
      [class]="'loading-pulse rounded ' + additionalClasses"
      [style.width]="width"
      [style.height]="height"
    ></div>
  `,
  standalone: true
})
export class SkeletonComponent {
  @Input() width: string = '100%';
  @Input() height: string = '1rem';
  @Input() additionalClasses: string = '';
}
