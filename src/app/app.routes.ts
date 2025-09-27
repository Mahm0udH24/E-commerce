import { Routes } from '@angular/router';
import { AuthLayoutComponent } from './core/layout/auth-layout/auth-layout.component';
import { BlankLayoutComponent } from './core/layout/blank-layout/blank-layout.component';
import { HomeComponent } from './features/home/home.component';
import { CartComponent } from './features/cart/cart.component';
import { ProductsComponent } from './features/products/products.component';
import { BrandsComponent } from './features/brands/brands.component';
import { CategoriesComponent } from './features/categories/categories.component';
import { DetailsComponent } from './features/details/details.component';
import { CheckoutComponent } from './features/checkout/checkout.component';
import { LoginComponent } from './core/auth/login/login.component';
import { RejesterComponent } from './core/auth/rejester/rejester.component';
import { ForgotPasswordComponent } from './core/auth/forgot-password/forgot-password.component';
import { VerifyCodeComponent } from './core/auth/verify-code/verify-code.component';
import { ResetPasswordComponent } from './core/auth/reset-password/reset-password.component';
import { NotfoundComponent } from './features/notfound/notfound.component';
import { authGuard } from './core/guards/auth-guard';
import { isLoggedGuard } from './core/guards/is-logged-guard';
import { AllorderComponent } from './features/allorder/allorder.component';


export const routes: Routes = [
  {path:'', redirectTo:'home', pathMatch:'full'},
  {
    path: '',
    component: AuthLayoutComponent, canActivate: [isLoggedGuard],
    children: [
      { path: 'login', component: LoginComponent, title: 'Login Page' },
      { path: 'register', component:RejesterComponent, title: 'Register Page' },
      { path: 'forgot-password', component: ForgotPasswordComponent, title: 'Forgot Password' },
      { path: 'verify-code', component: VerifyCodeComponent, title: 'Verify Reset Code' },
      { path: 'reset-password', component: ResetPasswordComponent, title: 'Reset Password' }
    ]
  },
  {
    path: '',
    component: BlankLayoutComponent, canActivate: [authGuard],
    children: [
      { path: 'home', loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent), title: 'Home Page' },
      { path: 'cart', loadComponent: () => import('./features/cart/cart.component').then(m => m.CartComponent), title: 'Cart Page' },
      { path: 'products', loadComponent: () => import('./features/products/products.component').then(m => m.ProductsComponent), title: 'Products Page' },
      { path: 'brands', loadComponent: () => import('./features/brands/brands.component').then(m => m.BrandsComponent), title: 'Brands Page' },
      { path: 'categories', loadComponent: () => import('./features/categories/categories.component').then(m => m.CategoriesComponent), title: 'Categories Page' },
      { path: 'wishlist', loadComponent: () => import('./features/wishlist/wishlist.component').then(m => m.WishlistComponent), title: 'Wishlist Page' },
      { path: 'allorders', component: AllorderComponent, title: 'allorders Page' },
      {
        path: 'details/:id/:slug',
        loadComponent: () => import('./features/details/details.component').then(m => m.DetailsComponent),
        title: 'Details Page'
      },
      { path: 'checkout/:id', loadComponent: () => import('./features/checkout/checkout.component').then(m => m.CheckoutComponent), title: 'Checkout Page' },
      { path: '**', component: NotfoundComponent, title: 'NotFound Page' }

    ]
  },
  { path: '**', component: NotfoundComponent, title: 'NotFound Page' }
];