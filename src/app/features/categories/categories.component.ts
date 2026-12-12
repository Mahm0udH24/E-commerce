import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CategoriesService } from '../../core/services/categories/categories.service';
import { Categories } from '../../core/models/categories.interface';

@Component({
  selector: 'app-categories',
  imports: [CommonModule, RouterLink],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css'
})
export class CategoriesComponent implements OnInit {
  private readonly categoriesService = inject(CategoriesService);

  isLoading = false;
  isError = false;
  errorMessage = '';
  categories: Categories[] = [];

  ngOnInit(): void {
    this.loadCategories();
  }

  private loadCategories(): void {
    this.isLoading = true;
    this.isError = false;
    this.errorMessage = '';

    this.categoriesService.getAllCategories().subscribe({
      next: (response: any) => {
        this.categories = response?.data ?? [];
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.isError = true;
        this.errorMessage = error?.error?.message || 'Failed to load categories.';
      }
    });
  }
}
