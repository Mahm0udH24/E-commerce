import { Component, inject, OnInit, signal } from '@angular/core';
import { WishlistService } from '../../core/services/wishlist/wishlist.service';
import { CartService } from '../../shared/components/card/servies/cart.service';
import { WishlistItem } from '../../core/models/wishlist.interface';
import { ToastrService } from 'ngx-toastr';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-wishlist',
  imports: [RouterLink, CommonModule],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css'
})
export class WishlistComponent implements OnInit {
  private readonly wishlistService = inject(WishlistService);
  private readonly cartService = inject(CartService);
  private readonly toastrService = inject(ToastrService);

  wishlistItems = signal<WishlistItem[]>([]);
  isLoading = signal<boolean>(true);
  removingItems = signal<Set<string>>(new Set());
  addingToCartItems = signal<Set<string>>(new Set());

  ngOnInit(): void {
    this.loadWishlist();
  }

  loadWishlist(): void {
    this.isLoading.set(true);
    this.wishlistService.getWishlist().subscribe({
      next: (response) => {
        this.wishlistItems.set(response.data || []);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading wishlist:', error);
        this.isLoading.set(false);
        this.toastrService.error('Failed to load wishlist', 'Error');
      }
    });
  }

  removeFromWishlist(productId: string): void {
    const removingSet = this.removingItems();
    if (removingSet.has(productId)) return;

    removingSet.add(productId);
    this.removingItems.set(new Set(removingSet));

    this.wishlistService.removeFromWishlist(productId).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          const updatedItems = this.wishlistItems().filter(item => item.product._id !== productId);
          this.wishlistItems.set(updatedItems);
          this.toastrService.success('Product removed from wishlist', '💔 Removed');
        }
        removingSet.delete(productId);
        this.removingItems.set(new Set(removingSet));
      },
      error: (error) => {
        console.error('Error removing from wishlist:', error);
        this.toastrService.error('Failed to remove from wishlist', 'Error');
        removingSet.delete(productId);
        this.removingItems.set(new Set(removingSet));
      }
    });
  }

  addToCart(productId: string): void {
    const addingSet = this.addingToCartItems();
    if (addingSet.has(productId)) return;

    addingSet.add(productId);
    this.addingToCartItems.set(new Set(addingSet));

    this.cartService.addToCart(productId).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          this.toastrService.success('Product added to cart', '🛒 Success');
        }
        addingSet.delete(productId);
        this.addingToCartItems.set(new Set(addingSet));
      },
      error: (error) => {
        console.error('Error adding to cart:', error);
        this.toastrService.error('Failed to add to cart', 'Error');
        addingSet.delete(productId);
        this.addingToCartItems.set(new Set(addingSet));
      }
    });
  }

  moveToCart(item: WishlistItem): void {
    this.addToCart(item.product._id);
    // Optional: Also remove from wishlist
    // this.removeFromWishlist(item.product._id);
  }

  getDiscountPercentage(item: WishlistItem): number {
    if (item.product.priceAfterDiscount && item.product.priceAfterDiscount < item.product.price) {
      return Math.round(((item.product.price - item.product.priceAfterDiscount) / item.product.price) * 100);
    }
    return 0;
  }

  isRemoving(productId: string): boolean {
    return this.removingItems().has(productId);
  }

  isAddingToCart(productId: string): boolean {
    return this.addingToCartItems().has(productId);
  }
}
