import { Component, inject, input, OnInit, signal, computed, HostListener } from '@angular/core';
import { FlowbiteService } from '../../../core/services/flowbite.service';
import { initFlowbite } from 'flowbite';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService, User } from '../../../core/auth/services/auth.service';
import { CartService } from '../card/servies/cart.service';
import { WishlistService } from '../../../core/services/wishlist/wishlist.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, CommonModule, FormsModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit {

  constructor(private flowbiteService: FlowbiteService) {}

  private readonly authService = inject(AuthService)
  private readonly cartService = inject(CartService)
  private readonly wishlistService = inject(WishlistService)
  private readonly router = inject(Router)

  readonly islogin = input.required<boolean>();
  
  // Dark mode state
  isDarkMode = signal<boolean>(false);
  
  // Mobile menu state
  isMobileMenuOpen = signal<boolean>(false);
  
  // Search state
  searchQuery = signal<string>('');
  isSearchFocused = signal<boolean>(false);
  
  // Current user
  currentUser = computed(() => this.authService.getCurrentUser());
  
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


  goSearch(): void {
    const q = this.searchQuery().trim();
    this.isMobileMenuOpen.set(false);
    this.router.navigate(['/products'], { queryParams: q ? { keyword: q } : {} });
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

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.set(!this.isMobileMenuOpen());
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  onSearchFocus(): void {
    this.isSearchFocused.set(true);
  }

  onSearchBlur(): void {
    this.isSearchFocused.set(false);
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchQuery.set(target.value);
  }

  onSearchSubmit(event: Event): void {
    event.preventDefault();
    if (this.searchQuery().trim()) {
      // Navigate to search results
      console.log('Searching for:', this.searchQuery());
      // TODO: Implement search navigation
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.mobile-menu') && !target.closest('.mobile-menu-button')) {
      this.closeMobileMenu();
    }
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (window.innerWidth >= 768) {
      this.closeMobileMenu();
    }
  }
}
