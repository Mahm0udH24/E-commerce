import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ImageOptimizationService {
  
  /**
   * Generate optimized image URL with size parameters
   * @param originalUrl - The original image URL
   * @param width - Desired width
   * @param height - Desired height (optional)
   * @param quality - Image quality (1-100, default: 80)
   * @returns Optimized image URL
   */
  getOptimizedImageUrl(
    originalUrl: string, 
    width: number, 
    height?: number, 
    quality: number = 80
  ): string {
    if (!originalUrl) return '';
    
    // If it's already an optimized URL, return as is
    if (originalUrl.includes('w_') || originalUrl.includes('h_')) {
      return originalUrl;
    }
    
    // For external URLs, you might want to use a service like Cloudinary or similar
    // For now, we'll return the original URL
    return originalUrl;
  }

  /**
   * Generate responsive image sources for different screen sizes
   * @param baseUrl - Base image URL
   * @param alt - Alt text for the image
   * @returns Object with srcset and sizes
   */
  getResponsiveImageSources(baseUrl: string, alt: string = ''): {
    src: string;
    srcset: string;
    sizes: string;
    alt: string;
  } {
    const breakpoints = [
      { width: 320, suffix: 'sm' },
      { width: 640, suffix: 'md' },
      { width: 768, suffix: 'lg' },
      { width: 1024, suffix: 'xl' },
      { width: 1280, suffix: '2xl' }
    ];

    const srcset = breakpoints
      .map(bp => `${this.getOptimizedImageUrl(baseUrl, bp.width)} ${bp.width}w`)
      .join(', ');

    const sizes = '(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw';

    return {
      src: this.getOptimizedImageUrl(baseUrl, 400),
      srcset,
      sizes,
      alt
    };
  }

  /**
   * Generate placeholder image URL
   * @param width - Width of placeholder
   * @param height - Height of placeholder
   * @param text - Text to display on placeholder
   * @returns Placeholder image URL
   */
  getPlaceholderImage(width: number, height: number, text: string = 'Loading...'): string {
    // Using a placeholder service like placeholder.com or similar
    return `https://via.placeholder.com/${width}x${height}/f3f4f6/6b7280?text=${encodeURIComponent(text)}`;
  }

  /**
   * Check if image is loaded successfully
   * @param src - Image source URL
   * @returns Promise that resolves when image is loaded
   */
  preloadImage(src: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
      img.src = src;
    });
  }

  /**
   * Generate lazy loading attributes for images
   * @param src - Image source URL
   * @param alt - Alt text
   * @param placeholder - Placeholder image URL
   * @returns Object with lazy loading attributes
   */
  getLazyLoadingAttributes(
    src: string, 
    alt: string = '', 
    placeholder?: string
  ): {
    src: string;
    alt: string;
    loading: 'lazy';
    decoding: 'async';
    dataSrc?: string;
    placeholder?: string;
  } {
    return {
      src: placeholder || this.getPlaceholderImage(300, 200),
      alt,
      loading: 'lazy',
      decoding: 'async',
      dataSrc: src,
      placeholder
    };
  }

  /**
   * Convert image to base64 for small images
   * @param file - Image file
   * @param maxSize - Maximum file size in bytes (default: 100KB)
   * @returns Promise with base64 string
   */
  async convertToBase64(file: File, maxSize: number = 100000): Promise<string> {
    if (file.size > maxSize) {
      throw new Error('File size too large for base64 conversion');
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to convert file to base64'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Compress image file
   * @param file - Image file
   * @param quality - Compression quality (0-1)
   * @param maxWidth - Maximum width
   * @param maxHeight - Maximum height
   * @returns Promise with compressed file
   */
  async compressImage(
    file: File, 
    quality: number = 0.8, 
    maxWidth: number = 800, 
    maxHeight: number = 600
  ): Promise<File> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        // Draw and compress
        ctx?.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now()
              });
              resolve(compressedFile);
            } else {
              reject(new Error('Failed to compress image'));
            }
          },
          file.type,
          quality
        );
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }
}
