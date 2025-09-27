import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap, catchError, of } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { WishlistResponse, WishlistActionResponse } from '../../models/wishlist.interface';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private readonly httpClient = inject(HttpClient);
  
  // Wishlist item count signal for reactive updates
  wishlistItemCount = signal<number>(0);
  
  // Wishlist items signal
  wishlistItems = signal<string[]>([]);

  /**
   * Get user's wishlist
   */
  getWishlist(): Observable<WishlistResponse> {
    return this.httpClient.get<WishlistResponse>(environment.baseUrl + 'wishlist').pipe(
      tap(response => {
        if (response.data) {
          const productIds = response.data.map(item => item.product._id);
          this.wishlistItems.set(productIds);
          this.wishlistItemCount.set(response.count || 0);
        }
      }),
      catchError(error => {
        console.error('Error fetching wishlist:', error);
        this.wishlistItemCount.set(0);
        this.wishlistItems.set([]);
        return of({} as WishlistResponse);
      })
    );
  }

  /**
   * Add product to wishlist
   */
  addToWishlist(productId: string): Observable<WishlistActionResponse> {
    return this.httpClient.post<WishlistActionResponse>(
      environment.baseUrl + 'wishlist',
      { productId }
    ).pipe(
      tap(response => {
        if (response.status === 'success') {
          const currentItems = this.wishlistItems();
          if (!currentItems.includes(productId)) {
            this.wishlistItems.set([...currentItems, productId]);
            this.wishlistItemCount.set(this.wishlistItemCount() + 1);
          }
        }
      }),
      catchError(error => {
        console.error('Error adding to wishlist:', error);
        throw error;
      })
    );
  }

  /**
   * Remove product from wishlist
   */
  removeFromWishlist(productId: string): Observable<WishlistActionResponse> {
    return this.httpClient.delete<WishlistActionResponse>(
      environment.baseUrl + `wishlist/${productId}`
    ).pipe(
      tap(response => {
        if (response.status === 'success') {
          const currentItems = this.wishlistItems();
          const updatedItems = currentItems.filter(id => id !== productId);
          this.wishlistItems.set(updatedItems);
          this.wishlistItemCount.set(Math.max(0, this.wishlistItemCount() - 1));
        }
      }),
      catchError(error => {
        console.error('Error removing from wishlist:', error);
        throw error;
      })
    );
  }

  /**
   * Check if product is in wishlist
   */
  isInWishlist(productId: string): boolean {
    return this.wishlistItems().includes(productId);
  }

  /**
   * Initialize wishlist count on app start
   */
  initializeWishlist(): void {
    this.getWishlist().subscribe({
      next: () => {}, // Count is updated in tap operator
      error: () => {
        this.wishlistItemCount.set(0);
        this.wishlistItems.set([]);
      }
    });
  }

  /**
   * Reset wishlist (e.g., on logout)
   */
  resetWishlist(): void {
    this.wishlistItemCount.set(0);
    this.wishlistItems.set([]);
  }

  /**
   * Toggle product in wishlist
   */
  toggleWishlist(productId: string): Observable<WishlistActionResponse> {
    if (this.isInWishlist(productId)) {
      return this.removeFromWishlist(productId);
    } else {
      return this.addToWishlist(productId);
    }
  }
}
