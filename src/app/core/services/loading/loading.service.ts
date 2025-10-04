import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  // Global loading state
  public isLoading = signal<boolean>(false);
  
  // Loading states for different operations
  public authLoading = signal<boolean>(false);
  public productsLoading = signal<boolean>(false);
  public cartLoading = signal<boolean>(false);
  public wishlistLoading = signal<boolean>(false);
  public checkoutLoading = signal<boolean>(false);

  // Loading counter to handle multiple simultaneous requests
  private loadingCounter = 0;

  show(): void {
    this.loadingCounter++;
    this.isLoading.set(true);
  }

  hide(): void {
    this.loadingCounter = Math.max(0, this.loadingCounter - 1);
    if (this.loadingCounter === 0) {
      this.isLoading.set(false);
    }
  }

  // Specific loading states
  setAuthLoading(loading: boolean): void {
    this.authLoading.set(loading);
    if (loading) {
      this.show();
    } else {
      this.hide();
    }
  }

  setProductsLoading(loading: boolean): void {
    this.productsLoading.set(loading);
    if (loading) {
      this.show();
    } else {
      this.hide();
    }
  }

  setCartLoading(loading: boolean): void {
    this.cartLoading.set(loading);
    if (loading) {
      this.show();
    } else {
      this.hide();
    }
  }

  setWishlistLoading(loading: boolean): void {
    this.wishlistLoading.set(loading);
    if (loading) {
      this.show();
    } else {
      this.hide();
    }
  }

  setCheckoutLoading(loading: boolean): void {
    this.checkoutLoading.set(loading);
    if (loading) {
      this.show();
    } else {
      this.hide();
    }
  }

  // Reset all loading states
  reset(): void {
    this.loadingCounter = 0;
    this.isLoading.set(false);
    this.authLoading.set(false);
    this.productsLoading.set(false);
    this.cartLoading.set(false);
    this.wishlistLoading.set(false);
    this.checkoutLoading.set(false);
  }
}
