import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DetaisService } from './servieces/detais.service';
import { Product } from '../../core/models/product.interface';

@Component({
  selector: 'app-details',
  imports: [],
  templateUrl: './details.component.html',
  styleUrl: './details.component.css'
})
export class DetailsComponent implements OnInit {
private readonly activatedRoute = inject(ActivatedRoute);
private readonly detaisService = inject(DetaisService);

id:string | null = null;
productDetails: Product ={} as Product;

ngOnInit(): void {
  this.activatedRoute.paramMap.subscribe({
    next: (urlparams) => {
      this.id = urlparams.get('id');
      if (this.id) {
        this.getProductDetails();
      }
    },
    error: (err) => console.error('Error fetching product ID:', err)
  });
}

getProductDetails(): void {
  if (this.id) {
    this.detaisService.getProductDetails(this.id).subscribe({
      next: (res) => {
        console.log('Product Details:', res);
        this.productDetails = res.data;
      },
      error: (err) => {
        console.error('Error fetching product details:', err);
      }
    });
  }
}
  }
