export const environment = {
  production: false,
  baseUrl: 'https://ecommerce.routemisr.com/api/v1/',
  appName: 'E-Commerce Store (Dev)',
  version: '1.0.0-dev',
  apiTimeout: 30000,
  enableLogging: true,
  paymob: {
    // Fill these with Paymob test credentials to switch the card flow from mock to the real
    // sandbox. Keep them out of a public repository: they belong on a server.
    enabled: false,
    baseUrl: 'https://accept.paymob.com/api',
    apiKey: '',
    integrationId: '',
    iframeId: '',
  },
  features: {
    wishlist: true,
    cart: true,
    reviews: true,
    darkMode: true
  }
};
