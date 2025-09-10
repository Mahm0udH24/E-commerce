import { Component, inject, Input } from '@angular/core';
import { Product } from '../../../core/models/product.interface';
import { RouterLink } from '@angular/router';
import { CartService } from './servies/cart.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-card',
  imports: [RouterLink],
  templateUrl: './card.component.html',
  styleUrl: './card.component.css'
})
export class CardComponent {

  @Input() product: Product = {} as Product;

  private readonly toastrService = inject(ToastrService)

  private readonly cartService = inject(CartService);


  addProductToCart(id: string): void {
  this.cartService.addToCart(id).subscribe({
    next: (res: any) => {
      console.log(res);

      if (res.status === "success") {
        this.toastrService.success(
          'Product added to cart successfully',
          'Success'
        );
      }
    },
    error: (error: any) => {
      console.log(error);
      this.toastrService.error(
        'Failed to add product to cart',
        'Error'
      );
    }
  });
}
}
