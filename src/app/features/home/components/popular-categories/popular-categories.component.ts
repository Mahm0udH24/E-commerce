import { Component, inject, OnInit } from '@angular/core';
import { CategoriesService } from '../../../../core/services/categories/categories.service';
import { Categories } from '../../../../core/models/categories.interface';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';

@Component({
  selector: 'app-popular-categories',
  imports: [CarouselModule],
  styleUrls: ['./popular-categories.component.css'],
  templateUrl: './popular-categories.component.html'
})
export class PopularCategoriesComponent implements OnInit {

  private readonly categoriesService = inject (CategoriesService);

  categoriesList:Categories[] = [];

   categoriesOptions: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: false,
    dots: true,
    margin: 10,
    autoplay: true,
    autoplayTimeout: 2000,
    autoplayHoverPause: true,
    navSpeed: 700,
    navText: ['', ''],
    responsive: {
      0: {
        items: 1
      },
      500: {
        items: 2
      },
      740: {
        items: 3
      },
      940: {
        items: 6
      }
    },
    nav: false
  }

ngOnInit(): void {
  //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
  //Add 'implements OnInit' to the class.
  this.getAllCategories();
}

  getAllCategories():void {
    this.categoriesService.getAllCategories().subscribe({
      next: (res) => {
      this.categoriesList = res.data;
      },
      error: (err) => {
        this.categoriesList = err.data;
        console.error('Error fetching categories:', err.data);
      }
    });
  }
}
