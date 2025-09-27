import { Component, inject, Input, signal, computed } from '@angular/core';
import { Product } from '../../../core/models/product.interface';
import { RouterLink } from '@angular/router';
import { CartService } from './servies/cart.service';
import { WishlistService } from '../../../core/services/wishlist/wishlist.service';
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
  private readonly wishlistService = inject(WishlistService);
  
  // Loading states
  isAddingToCart = signal<boolean>(false);
  isTogglingWishlist = signal<boolean>(false);
  
  // Image loading state
  imageLoaded = signal<boolean>(false);
  imageError = signal<boolean>(false);
  
  // Computed property to check if product is in wishlist
  isInWishlist = computed(() => this.wishlistService.isInWishlist(this.product.id));

  addProductToCart(id: string): void {
    if (this.isAddingToCart()) return; // Prevent double clicks
    
    this.isAddingToCart.set(true);
    
    this.cartService.addToCart(id).subscribe({
      next: (res: any) => {
        this.isAddingToCart.set(false);
        
        if (res.status === "success") {
          this.toastrService.success(
            `${this.product.title.split(" ", 3).join(" ")} added to cart!`,
            '🛒 Success',
            {
              timeOut: 3000,
              progressBar: true,
              positionClass: 'toast-bottom-right'
            }
          );
        }
      },
      error: (error: any) => {
        this.isAddingToCart.set(false);
        console.error('Cart error:', error);
        
        const errorMessage = error.error?.message || 'Failed to add product to cart';
        this.toastrService.error(
          errorMessage,
          '❌ Error',
          {
            timeOut: 5000,
            progressBar: true,
            positionClass: 'toast-bottom-right'
          }
        );
      }
    });
  }
  
  onImageLoad(): void {
    this.imageLoaded.set(true);
  }
  
  onImageError(): void {
    this.imageError.set(true);
  }
  
  // Toggle product in wishlist
  toggleWishlist(): void {
    if (this.isTogglingWishlist()) return; // Prevent double clicks
    
    this.isTogglingWishlist.set(true);
    
    this.wishlistService.toggleWishlist(this.product.id).subscribe({
      next: (response) => {
        this.isTogglingWishlist.set(false);
        
        if (response.status === 'success') {
          const isInWishlist = this.isInWishlist();
          const action = isInWishlist ? 'removed from' : 'added to';
          const icon = isInWishlist ? '💔' : '❤️';
          
          this.toastrService.success(
            `${this.product.title.split(" ", 3).join(" ")} ${action} wishlist!`,
            `${icon} Wishlist`,
            {
              timeOut: 3000,
              progressBar: true,
              positionClass: 'toast-bottom-right'
            }
          );
        }
      },
      error: (error) => {
        this.isTogglingWishlist.set(false);
        console.error('Wishlist error:', error);
        
        const errorMessage = error.error?.message || 'Failed to update wishlist';
        this.toastrService.error(
          errorMessage,
          '❌ Error',
          {
            timeOut: 5000,
            progressBar: true,
            positionClass: 'toast-bottom-right'
          }
        );
      }
    });
  }

  // Get discount percentage if available
  get discountPercentage(): number {
    if (this.product.priceAfterDiscount && this.product.priceAfterDiscount < this.product.price) {
      return Math.round(((this.product.price - this.product.priceAfterDiscount) / this.product.price) * 100);
    }
    return 0;
  }
}
