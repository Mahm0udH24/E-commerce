# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is an Angular 20 e-commerce application with Server-Side Rendering (SSR) support, built using standalone components and modern Angular features. The application includes authentication, product catalog, shopping cart, and order management functionality.

## Technology Stack

- **Framework**: Angular 20 with standalone components
- **Styling**: Tailwind CSS with Flowbite components
- **State Management**: RxJS with services pattern
- **Authentication**: JWT with cookie-based session management
- **UI Components**: ngx-owl-carousel-o, ngx-toastr, ngx-spinner, ngx-pagination
- **Icons**: FontAwesome
- **SSR**: Angular Universal with Express server
- **Testing**: Jasmine/Karma for unit tests

## Development Commands

### Development Server
```bash
ng serve
# Runs on http://localhost:4200 with live reload
```

### Building
```bash
# Development build
ng build

# Production build
ng build --configuration production

# Build with file watching
ng build --watch --configuration development
```

### Testing
```bash
# Run all unit tests
ng test

# Run tests with coverage
ng test --code-coverage

# Run tests in CI mode
ng test --browsers ChromeHeadless --watch=false
```

### Code Generation
```bash
# Generate a new component
ng generate component features/feature-name

# Generate a new service
ng generate service core/services/service-name

# Generate a new guard
ng generate guard core/guards/guard-name

# Generate a new interceptor
ng generate interceptor core/interceptors/interceptor-name
```

## Architecture Overview

### Core Architecture Patterns

**Layout-based Routing**: The application uses two main layout components:
- `AuthLayoutComponent`: For authentication pages (login, register, password reset)
- `BlankLayoutComponent`: For main application pages (home, products, cart, etc.)

**Functional Guards & Interceptors**: Uses Angular's functional approach:
- `authGuard`: Protects authenticated routes
- `isLoggedGuard`: Redirects logged-in users away from auth pages
- `headersInterceptor`: Adds JWT token to cart/wishlist/orders requests
- `errorInterceptor`: Global error handling with toast notifications
- `loadingInterceptor`: Shows/hides loading spinner globally

**Feature-based Organization**:
```
src/app/
├── core/           # Singleton services, guards, interceptors, auth
├── features/       # Feature modules (home, cart, products, etc.)
├── shared/         # Reusable components, pipes, utilities
└── layouts/        # Layout components
```

### Authentication Flow

The app implements a complete JWT-based auth system:
- Cookie-based token storage via `ngx-cookie-service`
- Password reset flow: request → verify code → reset password
- Token decoding for user information extraction
- Automatic logout on token expiration

### HTTP Communication

**Base API**: `https://ecommerce.routemisr.com/api/v1/`

**Service Pattern**: Each feature has its own service (products, categories, brands, orders, etc.)

**Interceptor Chain**: Headers → Error Handling → Loading States

### SSR Configuration

The application supports Server-Side Rendering with:
- `main.server.ts`: Server bootstrap
- `server.ts`: Express server with Angular SSR
- Client hydration with event replay
- Static file serving from `/browser` directory

### Component Architecture

**Standalone Components**: All components use Angular's standalone API (no modules)

**Lazy Loading**: Feature components use dynamic imports for code splitting:
```typescript
loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
```

**Shared Components**: Reusable UI components in `shared/components/`
- Card component for product display
- Navbar with cart integration
- Footer component
- Input component for forms

### State Management

**Service-based State**: Uses Angular services with RxJS for state management
- No external state management library
- Services handle HTTP communication and local state
- Cookie service for authentication state persistence

### Styling Approach

**Tailwind CSS**: Primary styling framework with:
- Flowbite component library integration
- Dark mode support (`darkMode: 'class'`)
- PostCSS configuration in `.postcssrc.json`

## Key Development Patterns

### Route Guards
- Use functional guards for route protection
- Guards are composable and injectable

### HTTP Interceptors
- Chain interceptors for cross-cutting concerns
- Use functional interceptors for better tree-shaking

### Error Handling
- Global error interceptor with toast notifications
- Retry logic for failed requests
- Safe navigation in templates

### Component Communication
- Services for cross-component data sharing
- RxJS for reactive data flow
- Cookie service for persistent authentication state

## Environment Configuration

The application uses environment files for API configuration:
- Development and production both point to the same API endpoint
- Environment-specific builds through Angular CLI configurations
- File replacement strategy in `angular.json`

## Testing Strategy

- Unit tests for all components, services, guards, and interceptors
- Jasmine/Karma test setup
- Test files co-located with source files (`*.spec.ts`)
- Coverage reports available

## Build Optimizations

**Production Build Features**:
- Bundle budgets: 1MB initial, 1.5MB max
- Component style budgets: 6kB warning, 10kB max
- Output hashing for cache busting
- Tree shaking through standalone components

**Development Features**:
- Source maps enabled
- File replacement for environment-specific configs
- No optimization for faster builds
