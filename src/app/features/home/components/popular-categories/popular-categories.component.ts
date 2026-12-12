import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoriesService } from '../../../../core/services/categories/categories.service';
import { Categories } from '../../../../core/models/categories.interface';

@Component({
  selector: 'app-popular-categories',
  imports: [RouterLink],
  styleUrls: ['./popular-categories.component.css'],
  templateUrl: './popular-categories.component.html'
})
export class PopularCategoriesComponent implements OnInit {

  private readonly categoriesService = inject(CategoriesService);

  categoriesList: Categories[] = [];

  ngOnInit(): void {
    this.getAllCategories();
  }

  getAllCategories(): void {
    this.categoriesService.getAllCategories().subscribe({
      next: (res) => {
        this.categoriesList = res.data;
      },
      error: (err) => {
        console.error('Error fetching categories:', err);
      }
    });
  }
}
