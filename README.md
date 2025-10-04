# 🛒 E-Commerce Store

A modern, professional e-commerce application built with Angular 20, featuring a clean architecture, responsive design, and excellent user experience.

## ✨ Features

### 🛍️ Core E-Commerce Features
- **Product Catalog** - Browse products with advanced filtering and search
- **Shopping Cart** - Add, remove, and manage items with real-time updates
- **Wishlist** - Save favorite products for later
- **User Authentication** - Secure login, registration, and password reset
- **Order Management** - Track and manage orders
- **Checkout Process** - Streamlined checkout with validation

### 🎨 UI/UX Features
- **Responsive Design** - Mobile-first approach with Tailwind CSS
- **Dark Mode** - Toggle between light and dark themes
- **Loading States** - Professional skeleton loaders and spinners
- **Animations** - Smooth transitions and micro-interactions
- **Accessibility** - WCAG compliant with screen reader support

### ⚡ Performance & PWA
- **Progressive Web App** - Installable with offline capabilities
- **Image Optimization** - Lazy loading and responsive images
- **Lazy Loading** - Route-based code splitting
- **Caching** - Smart caching strategies
- **Performance Monitoring** - Built-in performance tracking

### 🔧 Developer Experience
- **TypeScript** - Full type safety throughout the application
- **Angular Signals** - Modern reactive state management
- **Standalone Components** - Tree-shakable and modular architecture
- **Error Handling** - Comprehensive error management
- **Form Validation** - Robust form validation with user-friendly messages

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Angular CLI (v20 or higher)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd e-commerce
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:4200/`

### Available Scripts

```bash
# Development
npm start              # Start development server
npm run build          # Build for production
npm run watch          # Build and watch for changes
npm run test           # Run unit tests
npm run e2e            # Run end-to-end tests

# Code Generation
ng generate component  # Generate new component
ng generate service    # Generate new service
ng generate guard      # Generate new guard
```

## 🏗️ Architecture

### Project Structure
```
src/
├── app/
│   ├── core/                 # Core functionality
│   │   ├── auth/            # Authentication
│   │   ├── guards/          # Route guards
│   │   ├── interceptors/    # HTTP interceptors
│   │   ├── services/        # Core services
│   │   └── models/          # TypeScript interfaces
│   ├── features/            # Feature modules
│   │   ├── home/           # Home page
│   │   ├── products/       # Product listing
│   │   ├── cart/           # Shopping cart
│   │   └── checkout/       # Checkout process
│   └── shared/             # Shared components
│       ├── components/     # Reusable components
│       ├── directives/     # Custom directives
│       └── pipes/          # Custom pipes
├── environments/            # Environment configurations
└── styles.css              # Global styles
```

### Key Services
- **AuthService** - User authentication and session management
- **ErrorHandlerService** - Centralized error handling
- **LoadingService** - Loading state management
- **ValidationService** - Form validation utilities
- **AccessibilityService** - Accessibility features
- **ImageOptimizationService** - Image optimization and lazy loading

## 🎨 Styling

The application uses **Tailwind CSS** with custom components and utilities:

- **Design System** - Consistent color palette and typography
- **Responsive Breakpoints** - Mobile-first responsive design
- **Dark Mode** - Complete dark theme support
- **Accessibility** - High contrast and reduced motion support
- **Custom Components** - Reusable UI components

## 🔒 Security

- **JWT Authentication** - Secure token-based authentication
- **HTTP Interceptors** - Automatic token attachment and error handling
- **Input Validation** - Client and server-side validation
- **XSS Protection** - Built-in Angular security features
- **CSRF Protection** - Cross-site request forgery protection

## 📱 PWA Features

- **Offline Support** - Service worker for offline functionality
- **App Manifest** - Installable web app
- **Push Notifications** - Real-time updates
- **Background Sync** - Sync data when connection is restored

## ♿ Accessibility

- **WCAG 2.1 AA Compliant** - Meets accessibility standards
- **Screen Reader Support** - Full screen reader compatibility
- **Keyboard Navigation** - Complete keyboard accessibility
- **High Contrast Mode** - Support for high contrast displays
- **Reduced Motion** - Respects user motion preferences

## 🧪 Testing

The application includes comprehensive testing:

- **Unit Tests** - Component and service testing with Jasmine/Karma
- **Integration Tests** - Feature testing
- **E2E Tests** - End-to-end testing
- **Accessibility Tests** - Automated accessibility testing

## 📦 Deployment

### Production Build
```bash
npm run build
```

### Environment Configuration
Configure your environment variables in:
- `src/environments/environment.ts` (production)
- `src/environments/environment.development.ts` (development)

### Docker Support
```bash
# Build Docker image
docker build -t e-commerce-app .

# Run container
docker run -p 4200:80 e-commerce-app
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Angular](https://angular.io/) - The web framework
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework
- [Flowbite](https://flowbite.com/) - Component library
- [Font Awesome](https://fontawesome.com/) - Icons

## 📞 Support

For support, email support@ecommerce-store.com or create an issue in the repository.

---

**Built with ❤️ using Angular 20**
