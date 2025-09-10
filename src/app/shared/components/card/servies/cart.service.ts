import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';
import { CartResponse, CheckoutResponse } from '../../../../features/cart/models/cart.interface';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly httpClient = inject(HttpClient);
  private readonly cookieService = inject(CookieService);

  getLoggedUserCart(): Observable<CartResponse> {
    return this.httpClient.get<CartResponse>(environment.baseUrl + 'cart');
  }

  addToCart(id: string): Observable<CartResponse> {
    return this.httpClient.post<CartResponse>(
      environment.baseUrl + 'cart',
      { productId: id }
    );
  }

  updateProductQuantity(id: string, count: number): Observable<CartResponse> {
    return this.httpClient.put<CartResponse>(
      environment.baseUrl + `cart/${id}`,
      { count },
      {
        headers: { token: this.cookieService.get('token') }
      }
    );
  }

  removeProductFromCart(id: string): Observable<CartResponse> {
    return this.httpClient.delete<CartResponse>(
      environment.baseUrl + `cart/${id}`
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
}