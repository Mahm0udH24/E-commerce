import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

export interface SEOData {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
  siteName?: string;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  tags?: string[];
}

@Injectable({
  providedIn: 'root'
})
export class SEOService {
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly router = inject(Router);

  private readonly defaultSEO: SEOData = {
    title: 'E-Commerce Store - Your Online Shopping Destination',
    description: 'Discover amazing products at our e-commerce store. Shop for electronics, fashion, home goods, and more with fast shipping and great prices.',
    keywords: 'e-commerce, online shopping, electronics, fashion, home goods, deals, discounts',
    image: '/assets/images/og-image.jpg',
    url: 'https://your-ecommerce-store.com',
    type: 'website',
    siteName: 'E-Commerce Store',
    author: 'E-Commerce Store Team'
  };

  constructor() {
    this.initializeSEO();
  }

  private initializeSEO(): void {
    // Set default SEO data
    this.setSEOData(this.defaultSEO);

    // Update SEO on route changes
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.updateSEOForRoute(event.url);
      });
  }

  /**
   * Set comprehensive SEO data
   */
  setSEOData(data: SEOData): void {
    // Basic meta tags
    this.title.setTitle(data.title);
    this.meta.updateTag({ name: 'description', content: data.description });
    
    if (data.keywords) {
      this.meta.updateTag({ name: 'keywords', content: data.keywords });
    }

    // Open Graph tags
    this.meta.updateTag({ property: 'og:title', content: data.title });
    this.meta.updateTag({ property: 'og:description', content: data.description });
    this.meta.updateTag({ property: 'og:type', content: data.type || 'website' });
    this.meta.updateTag({ property: 'og:url', content: data.url || this.getCurrentUrl() });
    this.meta.updateTag({ property: 'og:site_name', content: data.siteName || this.defaultSEO.siteName! });
    
    if (data.image) {
      this.meta.updateTag({ property: 'og:image', content: data.image });
      this.meta.updateTag({ property: 'og:image:alt', content: data.title });
    }

    // Twitter Card tags
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: data.title });
    this.meta.updateTag({ name: 'twitter:description', content: data.description });
    
    if (data.image) {
      this.meta.updateTag({ name: 'twitter:image', content: data.image });
    }

    // Additional meta tags
    if (data.author) {
      this.meta.updateTag({ name: 'author', content: data.author });
    }

    if (data.publishedTime) {
      this.meta.updateTag({ property: 'article:published_time', content: data.publishedTime });
    }

    if (data.modifiedTime) {
      this.meta.updateTag({ property: 'article:modified_time', content: data.modifiedTime });
    }

    if (data.section) {
      this.meta.updateTag({ property: 'article:section', content: data.section });
    }

    if (data.tags && data.tags.length > 0) {
      data.tags.forEach(tag => {
        this.meta.updateTag({ property: 'article:tag', content: tag });
      });
    }

    // Canonical URL
    this.setCanonicalUrl(data.url || this.getCurrentUrl());
  }

  /**
   * Set page title
   */
  setTitle(title: string): void {
    this.title.setTitle(`${title} - ${this.defaultSEO.siteName}`);
  }

  /**
   * Set meta description
   */
  setDescription(description: string): void {
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ name: 'twitter:description', content: description });
  }

  /**
   * Set meta keywords
   */
  setKeywords(keywords: string): void {
    this.meta.updateTag({ name: 'keywords', content: keywords });
  }

  /**
   * Set Open Graph image
   */
  setImage(imageUrl: string, altText?: string): void {
    this.meta.updateTag({ property: 'og:image', content: imageUrl });
    this.meta.updateTag({ name: 'twitter:image', content: imageUrl });
    
    if (altText) {
      this.meta.updateTag({ property: 'og:image:alt', content: altText });
    }
  }

  /**
   * Set canonical URL
   */
  setCanonicalUrl(url: string): void {
    // Remove existing canonical link
    const existingCanonical = document.querySelector('link[rel="canonical"]');
    if (existingCanonical) {
      existingCanonical.remove();
    }

    // Add new canonical link
    const link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', url);
    document.head.appendChild(link);
  }

  /**
   * Generate structured data for products
   */
  generateProductStructuredData(product: any): void {
    const structuredData = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": product.title,
      "description": product.description,
      "image": product.imageCover,
      "brand": {
        "@type": "Brand",
        "name": product.brand?.name || "Unknown Brand"
      },
      "offers": {
        "@type": "Offer",
        "price": product.price,
        "priceCurrency": "USD",
        "availability": product.quantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
      },
      "aggregateRating": product.ratingsAverage ? {
        "@type": "AggregateRating",
        "ratingValue": product.ratingsAverage,
        "reviewCount": product.ratingsQuantity
      } : undefined
    };

    this.addStructuredData(structuredData);
  }

  /**
   * Generate structured data for organization
   */
  generateOrganizationStructuredData(): void {
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "E-Commerce Store",
      "url": "https://your-ecommerce-store.com",
      "logo": "https://your-ecommerce-store.com/assets/images/logo.png",
      "description": "Your trusted online shopping destination",
      "sameAs": [
        "https://facebook.com/yourstore",
        "https://twitter.com/yourstore",
        "https://instagram.com/yourstore"
      ]
    };

    this.addStructuredData(structuredData);
  }

  /**
   * Generate breadcrumb structured data
   */
  generateBreadcrumbStructuredData(breadcrumbs: Array<{name: string, url: string}>): void {
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": breadcrumbs.map((crumb, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": crumb.name,
        "item": crumb.url
      }))
    };

    this.addStructuredData(structuredData);
  }

  /**
   * Add structured data to page
   */
  private addStructuredData(data: any): void {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(data);
    document.head.appendChild(script);
  }

  /**
   * Update SEO for specific routes
   */
  private updateSEOForRoute(url: string): void {
    const routeData = this.getRouteSEOData(url);
    if (routeData) {
      this.setSEOData(routeData);
    }
  }

  /**
   * Get SEO data for specific routes
   */
  private getRouteSEOData(url: string): SEOData | null {
    const routeMap: { [key: string]: SEOData } = {
      '/home': {
        title: 'Home - E-Commerce Store',
        description: 'Welcome to our e-commerce store. Discover amazing products and great deals.',
        keywords: 'home, e-commerce, online shopping, deals, discounts'
      },
      '/products': {
        title: 'Products - E-Commerce Store',
        description: 'Browse our wide selection of products. Find the perfect items for your needs.',
        keywords: 'products, shopping, electronics, fashion, home goods'
      },
      '/cart': {
        title: 'Shopping Cart - E-Commerce Store',
        description: 'Review your selected items and proceed to checkout.',
        keywords: 'cart, shopping cart, checkout, order'
      },
      '/wishlist': {
        title: 'Wishlist - E-Commerce Store',
        description: 'Your saved items and favorite products.',
        keywords: 'wishlist, favorites, saved items'
      }
    };

    return routeMap[url] || null;
  }

  /**
   * Get current URL
   */
  private getCurrentUrl(): string {
    return window.location.href;
  }

  /**
   * Generate sitemap data
   */
  generateSitemapData(): any[] {
    return [
      {
        url: '/home',
        lastmod: new Date().toISOString(),
        changefreq: 'daily',
        priority: 1.0
      },
      {
        url: '/products',
        lastmod: new Date().toISOString(),
        changefreq: 'daily',
        priority: 0.9
      },
      {
        url: '/cart',
        lastmod: new Date().toISOString(),
        changefreq: 'weekly',
        priority: 0.5
      },
      {
        url: '/wishlist',
        lastmod: new Date().toISOString(),
        changefreq: 'weekly',
        priority: 0.5
      }
    ];
  }
}
