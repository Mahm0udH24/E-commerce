import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../../core/models/product.interface';
import { ProductsService } from '../../../../core/services/products/products.service';
import { CardComponent } from '../../../../shared/components/card/card.component';

@Component({
  selector: 'app-popular-products',
  imports: [CardComponent, RouterLink],
  templateUrl: './popular-products.component.html',
  styleUrl: './popular-products.component.css'
})
export class PopularProductsComponent implements OnInit {
  private readonly productsService = inject(ProductsService);

  productlist: Product[] = [];

  ngOnInit(): void {
    this.getAllProductsData();
  }

  getAllProductsData(): void {
    this.productsService.getAllProuducts().subscribe({
      next: (res) => {
        this.productlist = res.data;
      },
      error: (err) => {
        console.error('Error fetching products:', err);
      }
    });
  }
}
