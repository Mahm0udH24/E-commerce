import { Routes } from '@angular/router';
import { AuthLayoutComponent } from './core/layout/auth-layout/auth-layout.component';
import { BlankLayoutComponent } from './core/layout/blank-layout/blank-layout.component';
import { NotfoundComponent } from './features/notfound/notfound.component';
import { authGuard } from './core/guards/auth-guard';
import { isLoggedGuard } from './core/guards/is-logged-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },

  // Signed-out only
  {
    path: '',
    component: AuthLayoutComponent,
    canActivate: [isLoggedGuard],
    children: [
      { path: 'login', loadComponent: () => import('./core/auth/login/login.component').then(m => m.LoginComponent), title: 'Log in — FreshCart' },
      { path: 'register', loadComponent: () => import('./core/auth/rejester/rejester.component').then(m => m.RejesterComponent), title: 'Create account — FreshCart' },
      { path: 'forgot-password', loadComponent: () => import('./core/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent), title: 'Forgot password — FreshCart' },
      { path: 'verify-code', loadComponent: () => import('./core/auth/verify-code/verify-code.component').then(m => m.VerifyCodeComponent), title: 'Verify code — FreshCart' },
      { path: 'reset-password', loadComponent: () => import('./core/auth/reset-password/reset-password.component').then(m => m.ResetPasswordComponent), title: 'Reset password — FreshCart' }
    ]
  },

  // Signed in only
  {
    path: '',
    component: BlankLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'cart', loadComponent: () => import('./features/cart/cart.component').then(m => m.CartComponent), title: 'Cart — FreshCart' },
      { path: 'wishlist', loadComponent: () => import('./features/wishlist/wishlist.component').then(m => m.WishlistComponent), title: 'Wishlist — FreshCart' },
      { path: 'allorders', loadComponent: () => import('./features/allorder/allorder.component').then(m => m.AllorderComponent), title: 'My orders — FreshCart' },
      { path: 'checkout/:id', loadComponent: () => import('./features/checkout/checkout.component').then(m => m.CheckoutComponent), title: 'Checkout — FreshCart' },
      { path: 'order-confirmation/:id', loadComponent: () => import('./features/order-confirmation/order-confirmation.component').then(m => m.OrderConfirmationComponent), title: 'Order placed — FreshCart' }
    ]
  },

  // Public
  {
    path: '',
    component: BlankLayoutComponent,
    children: [
      { path: 'home', loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent), title: 'FreshCart — online store' },
      { path: 'products', loadComponent: () => import('./features/products/products.component').then(m => m.ProductsComponent), title: 'All products — FreshCart' },
      { path: 'brands', loadComponent: () => import('./features/brands/brands.component').then(m => m.BrandsComponent), title: 'Brands — FreshCart' },
      { path: 'categories', loadComponent: () => import('./features/categories/categories.component').then(m => m.CategoriesComponent), title: 'Categories — FreshCart' },
      {
        path: 'details/:id/:slug',
        loadComponent: () => import('./features/details/details.component').then(m => m.DetailsComponent),
        title: 'Product — FreshCart'
      },
      { path: '**', component: NotfoundComponent, title: 'Page not found — FreshCart' }
    ]
  }
];
