import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';
import { CartResponse, CheckoutResponse } from '../../../../features/cart/models/cart.interface';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly httpClient = inject(HttpClient);
  private readonly cookieService = inject(CookieService);
  
  // Cart item count signal for reactive updates
  cartItemCount = signal<number>(0);

  getLoggedUserCart(): Observable<CartResponse> {
    return this.httpClient.get<CartResponse>(environment.baseUrl + 'cart').pipe(
      tap(response => {
        if (response.data?.products) {
          const totalItems = response.data.products.reduce((sum, product) => sum + product.count, 0);
          this.cartItemCount.set(totalItems);
        }
      })
    );
  }

  addToCart(id: string): Observable<CartResponse> {
    return this.httpClient.post<CartResponse>(
      environment.baseUrl + 'cart',
      { productId: id }
    ).pipe(
      tap(response => {
        if (response.data?.products) {
          const totalItems = response.data.products.reduce((sum, product) => sum + product.count, 0);
          this.cartItemCount.set(totalItems);
        }
      })
    );
  }

  updateProductQuantity(id: string, count: number): Observable<CartResponse> {
    return this.httpClient.put<CartResponse>(
      environment.baseUrl + `cart/${id}`,
      { count },
      {
        headers: { token: this.cookieService.get('token') }
      }
    ).pipe(
      tap(response => {
        if (response.data?.products) {
          const totalItems = response.data.products.reduce((sum, product) => sum + product.count, 0);
          this.cartItemCount.set(totalItems);
        }
      })
    );
  }

  removeProductFromCart(id: string): Observable<CartResponse> {
    return this.httpClient.delete<CartResponse>(
      environment.baseUrl + `cart/${id}`
    ).pipe(
      tap(response => {
        if (response.data?.products) {
          const totalItems = response.data.products.reduce((sum, product) => sum + product.count, 0);
          this.cartItemCount.set(totalItems);
        } else {
          this.cartItemCount.set(0);
        }
      })
    );
  }

  checkOutSession(id: string | null, data: object, returnUrl: string): Observable<CheckoutResponse> {
    const urlParam = encodeURIComponent(returnUrl);
    return this.httpClient.post<CheckoutResponse>(
      environment.baseUrl + `orders/checkout-session/${id}?url=${urlParam}`,
      data
    );
  }

  createCashOrder(id: string | null, data: object): Observable<any> {
    return this.httpClient.post(
      environment.baseUrl + `orders/${id}`,
      data
    );
  }
  
  // Initialize cart count on app start
  initializeCartCount(): void {
    if (!!this.cookieService.get('token')) {
      this.getLoggedUserCart().subscribe({
        next: () => {}, // Count is updated in tap operator
        error: () => this.cartItemCount.set(0)
      });
    } else {
      this.cartItemCount.set(0);
    }
  }
  
  // Reset cart count (e.g., on logout)
  resetCartCount(): void {
    this.cartItemCount.set(0);
  }
}
