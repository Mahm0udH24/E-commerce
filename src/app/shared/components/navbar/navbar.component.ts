import { Component, inject, input, OnInit, signal, computed } from '@angular/core';
import { FlowbiteService } from '../../../core/services/flowbite.service';
import { initFlowbite } from 'flowbite';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/auth/services/auth.service';
import { CartService } from '../card/servies/cart.service';
import { WishlistService } from '../../../core/services/wishlist/wishlist.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink , RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit {

  constructor(private flowbiteService: FlowbiteService) {}

  private readonly authService = inject(AuthService)
  private readonly cartService = inject(CartService)
  private readonly wishlistService = inject(WishlistService)

  readonly islogin = input.required<boolean>();
  
  // Dark mode state
  isDarkMode = signal<boolean>(false);
  
  // Cart item count from service
  cartItemCount = computed(() => this.cartService.cartItemCount());
  
  // Wishlist item count from service
  wishlistItemCount = computed(() => this.wishlistService.wishlistItemCount());


  ngOnInit(): void {
    this.flowbiteService.loadFlowbite((flowbite) => {
      initFlowbite();
    });
    
    // Initialize theme
    this.initializeTheme();
    
    // Initialize cart and wishlist count if user is logged in
    if (this.islogin()) {
      this.cartService.initializeCartCount();
      this.wishlistService.initializeWishlist();
    }
  }
  
  private initializeTheme(): void {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const saved = localStorage.getItem('theme');
    const shouldBeDark = saved === 'dark' || (!saved && prefersDark);
    
    if (shouldBeDark) {
      document.documentElement.classList.add('dark');
      this.isDarkMode.set(true);
    } else {
      document.documentElement.classList.remove('dark');
      this.isDarkMode.set(false);
    }
  }


  signOut():void{
    // Reset cart and wishlist count on logout
    this.cartService.resetCartCount();
    this.wishlistService.resetWishlist();
    this.authService.logOut();
  }

  toggleDarkMode(): void {
    const isDark = document.documentElement.classList.toggle('dark');
    this.isDarkMode.set(isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }

}
