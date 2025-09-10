import { Component, inject, OnInit } from '@angular/core';
import { CartService } from '../../shared/components/card/servies/cart.service';
import { Cart, CartResponse } from './models/cart.interface';
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
  imports: [RouterLink]
})
export class CartComponent implements OnInit {
  private readonly cartService = inject(CartService);

  cartDetails: Cart = {} as Cart; //  cart Details

  ngOnInit(): void {
    this.getLoggedUserData();
  }

  getLoggedUserData(): void {
    this.cartService.getLoggedUserCart().subscribe({
      next: (res: any) => {
        console.log(res.data);
        this.cartDetails = res.data;
      },
      error: (err: any) => {
        console.log(err);
      }
    });
  }

  removeProduct(id: string): void {
    this.cartService.removeProductFromCart(id).subscribe({
      next: (res: any) => {
        console.log(res);
        this.cartDetails = res.data;
      },
      error: (err: any) => {
        console.log(err);
      }
    });
  }

  updateProductQuantity(id: string, count: number): void {
    if (count < 1) {
      this.removeProduct(id);
      return;
    }

    this.cartService.updateProductQuantity(id, count).subscribe({
      next: (res: any) => {
        console.log(res);
        this.cartDetails = res.data;
      },
      error: (err: any) => {
        console.log(err);
      }
    });
  }

  decreaseQuantity(item: any): void {
  if (item.count > 1) {
    this.updateProductQuantity(item.product._id, item.count - 1);
  } else {
    //
    this.removeProduct(item.product._id);
  }
}

increaseQuantity(item: any): void {
  this.updateProductQuantity(item.product._id, item.count + 1);
}





}
