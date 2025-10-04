// Application Constants
export const APP_CONSTANTS = {
  // API Endpoints
  API_ENDPOINTS: {
    AUTH: {
      LOGIN: 'auth/signin',
      REGISTER: 'auth/signup',
      FORGOT_PASSWORD: 'auth/forgotPasswords',
      VERIFY_CODE: 'auth/verifyResetCode',
      RESET_PASSWORD: 'auth/resetPassword'
    },
    PRODUCTS: {
      LIST: 'products',
      DETAILS: 'products',
      SEARCH: 'products/search'
    },
    CATEGORIES: {
      LIST: 'categories',
      DETAILS: 'categories'
    },
    BRANDS: {
      LIST: 'brands',
      DETAILS: 'brands'
    },
    CART: {
      LIST: 'cart',
      ADD: 'cart',
      UPDATE: 'cart',
      DELETE: 'cart'
    },
    WISHLIST: {
      LIST: 'wishlist',
      ADD: 'wishlist',
      DELETE: 'wishlist'
    },
    ORDERS: {
      LIST: 'orders',
      CREATE: 'orders',
      DETAILS: 'orders'
    }
  },

  // Pagination
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 12,
    MAX_PAGE_SIZE: 50,
    DEFAULT_PAGE: 1
  },

  // Validation
  VALIDATION: {
    PASSWORD_MIN_LENGTH: 8,
    NAME_MIN_LENGTH: 2,
    NAME_MAX_LENGTH: 50,
    PHONE_PATTERN: /^(\+20|0)?1[0-9]{9}$/,
    EMAIL_PATTERN: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  },

  // UI Constants
  UI: {
    TOAST_DURATION: 3000,
    LOADING_TIMEOUT: 30000,
    DEBOUNCE_TIME: 300,
    ANIMATION_DURATION: 300
  },

  // Storage Keys
  STORAGE_KEYS: {
    TOKEN: 'token',
    USER: 'user',
    CART: 'cart',
    WISHLIST: 'wishlist',
    THEME: 'theme',
    LANGUAGE: 'language'
  },

  // Routes
  ROUTES: {
    HOME: 'home',
    LOGIN: 'login',
    REGISTER: 'register',
    PRODUCTS: 'products',
    CART: 'cart',
    WISHLIST: 'wishlist',
    CHECKOUT: 'checkout',
    PROFILE: 'profile',
    ORDERS: 'orders'
  },

  // Error Messages
  ERROR_MESSAGES: {
    NETWORK_ERROR: 'Network error. Please check your connection.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
    FORBIDDEN: 'You do not have permission to access this resource.',
    NOT_FOUND: 'The requested resource was not found.',
    SERVER_ERROR: 'Server error. Please try again later.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    GENERIC_ERROR: 'An unexpected error occurred. Please try again.'
  },

  // Success Messages
  SUCCESS_MESSAGES: {
    LOGIN_SUCCESS: 'Welcome back!',
    REGISTER_SUCCESS: 'Account created successfully!',
    LOGOUT_SUCCESS: 'Logged out successfully',
    PASSWORD_RESET_SUCCESS: 'Password reset successfully',
    CART_ADD_SUCCESS: 'Product added to cart',
    CART_REMOVE_SUCCESS: 'Product removed from cart',
    WISHLIST_ADD_SUCCESS: 'Product added to wishlist',
    WISHLIST_REMOVE_SUCCESS: 'Product removed from wishlist',
    ORDER_SUCCESS: 'Order placed successfully'
  },

  // Feature Flags
  FEATURES: {
    DARK_MODE: true,
    WISHLIST: true,
    CART: true,
    REVIEWS: true,
    SEARCH: true,
    FILTERS: true,
    PAGINATION: true,
    LAZY_LOADING: true
  }
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
} as const;

// Regular Expressions
export const REGEX_PATTERNS = {
  EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  PHONE: /^(\+20|0)?1[0-9]{9}$/,
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
  NAME: /^[a-zA-Z\s]+$/,
  SLUG: /^[a-z0-9]+(?:-[a-z0-9]+)*$/
} as const;

// Animation Durations
export const ANIMATION_DURATIONS = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
  VERY_SLOW: 1000
} as const;

// Breakpoints for responsive design
export const BREAKPOINTS = {
  XS: '0px',
  SM: '640px',
  MD: '768px',
  LG: '1024px',
  XL: '1280px',
  '2XL': '1536px'
} as const;
