import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BrandsService } from '../../core/services/brands/brands.service';
import { Brand } from '../../core/models/brand.interface';

@Component({
  selector: 'app-brands',
  imports: [CommonModule, NgIf, NgFor, RouterLink],
  templateUrl: './brands.component.html',
  styleUrl: './brands.component.css'
})
export class BrandsComponent implements OnInit {
  private readonly brandsService = inject(BrandsService);

  isLoading = false;
  isError = false;
  errorMessage = '';
  brands: Brand[] = [];

  ngOnInit(): void {
    this.loadBrands();
  }

  private loadBrands(): void {
    this.isLoading = true;
    this.isError = false;
    this.errorMessage = '';

    this.brandsService.getAllBrands().subscribe({
      next: (response: any) => {
        this.brands = response?.data ?? [];
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.isError = true;
        this.errorMessage = error?.error?.message || 'Failed to load brands.';
      }
    });
  }
}
