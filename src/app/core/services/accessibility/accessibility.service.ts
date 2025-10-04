import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AccessibilityService {
  // Accessibility state
  public isHighContrast = signal<boolean>(false);
  public isReducedMotion = signal<boolean>(false);
  public fontSize = signal<'small' | 'medium' | 'large'>('medium');
  public isKeyboardNavigation = signal<boolean>(false);

  constructor() {
    this.initializeAccessibilitySettings();
    this.setupEventListeners();
  }

  private initializeAccessibilitySettings(): void {
    // Check for high contrast preference
    if (window.matchMedia('(prefers-contrast: high)').matches) {
      this.isHighContrast.set(true);
    }

    // Check for reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.isReducedMotion.set(true);
    }

    // Load saved font size preference
    const savedFontSize = localStorage.getItem('fontSize') as 'small' | 'medium' | 'large';
    if (savedFontSize) {
      this.fontSize.set(savedFontSize);
    }
  }

  private setupEventListeners(): void {
    // Listen for keyboard navigation
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Tab') {
        this.isKeyboardNavigation.set(true);
      }
    });

    document.addEventListener('mousedown', () => {
      this.isKeyboardNavigation.set(false);
    });

    // Listen for system preference changes
    window.matchMedia('(prefers-contrast: high)').addEventListener('change', (e) => {
      this.isHighContrast.set(e.matches);
    });

    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
      this.isReducedMotion.set(e.matches);
    });
  }

  /**
   * Set font size preference
   */
  setFontSize(size: 'small' | 'medium' | 'large'): void {
    this.fontSize.set(size);
    localStorage.setItem('fontSize', size);
    this.applyFontSize(size);
  }

  private applyFontSize(size: 'small' | 'medium' | 'large'): void {
    const root = document.documentElement;
    root.classList.remove('font-small', 'font-medium', 'font-large');
    root.classList.add(`font-${size}`);
  }

  /**
   * Toggle high contrast mode
   */
  toggleHighContrast(): void {
    const newValue = !this.isHighContrast();
    this.isHighContrast.set(newValue);
    localStorage.setItem('highContrast', newValue.toString());
    this.applyHighContrast(newValue);
  }

  private applyHighContrast(enabled: boolean): void {
    const root = document.documentElement;
    if (enabled) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
  }

  /**
   * Announce message to screen readers
   */
  announce(message: string, priority: 'polite' | 'assertive' = 'polite'): void {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', priority);
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    // Remove after announcement
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }

  /**
   * Focus management
   */
  focusElement(element: HTMLElement | null): void {
    if (element) {
      element.focus();
    }
  }

  /**
   * Trap focus within a container
   */
  trapFocus(container: HTMLElement): () => void {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus();
            e.preventDefault();
          }
        }
      }
    };

    container.addEventListener('keydown', handleTabKey);
    firstElement?.focus();

    // Return cleanup function
    return () => {
      container.removeEventListener('keydown', handleTabKey);
    };
  }

  /**
   * Skip to main content
   */
  skipToMainContent(): void {
    const mainContent = document.querySelector('main') as HTMLElement;
    if (mainContent) {
      mainContent.focus();
      mainContent.scrollIntoView();
    }
  }

  /**
   * Get ARIA label for form field
   */
  getFormFieldAriaLabel(fieldName: string, isRequired: boolean = false, hasError: boolean = false): string {
    let label = fieldName;
    if (isRequired) label += ' (required)';
    if (hasError) label += ' (error)';
    return label;
  }

  /**
   * Get ARIA described by for form field
   */
  getFormFieldAriaDescribedBy(fieldName: string, hasError: boolean = false, hasHelp: boolean = false): string {
    const ids = [];
    if (hasError) ids.push(`${fieldName}-error`);
    if (hasHelp) ids.push(`${fieldName}-help`);
    return ids.join(' ');
  }

  /**
   * Generate unique ID for accessibility
   */
  generateId(prefix: string = 'id'): string {
    return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Check if element is visible to screen readers
   */
  isVisibleToScreenReader(element: HTMLElement): boolean {
    const style = window.getComputedStyle(element);
    return style.display !== 'none' && 
           style.visibility !== 'hidden' && 
           element.getAttribute('aria-hidden') !== 'true';
  }

  /**
   * Get accessible color contrast ratio
   */
  getContrastRatio(color1: string, color2: string): number {
    // This is a simplified version - in a real app, you'd want a more robust implementation
    const getLuminance = (color: string): number => {
      const rgb = this.hexToRgb(color);
      if (!rgb) return 0;
      
      const { r, g, b } = rgb;
      const [rs, gs, bs] = [r, g, b].map(c => {
        c = c / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      
      return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
    };

    const lum1 = getLuminance(color1);
    const lum2 = getLuminance(color2);
    const brightest = Math.max(lum1, lum2);
    const darkest = Math.min(lum1, lum2);
    
    return (brightest + 0.05) / (darkest + 0.05);
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }

  /**
   * Validate accessibility requirements
   */
  validateAccessibility(): { warnings: string[]; errors: string[] } {
    const warnings: string[] = [];
    const errors: string[] = [];

    // Check for missing alt text on images
    const images = document.querySelectorAll('img');
    images.forEach((img, index) => {
      if (!img.alt && !img.getAttribute('aria-label')) {
        errors.push(`Image ${index + 1} is missing alt text`);
      }
    });

    // Check for missing form labels
    const inputs = document.querySelectorAll('input, select, textarea');
    inputs.forEach((input, index) => {
      const id = input.getAttribute('id');
      const label = id ? document.querySelector(`label[for="${id}"]`) : null;
      const ariaLabel = input.getAttribute('aria-label');
      const ariaLabelledBy = input.getAttribute('aria-labelledby');
      
      if (!label && !ariaLabel && !ariaLabelledBy) {
        errors.push(`Form control ${index + 1} is missing a label`);
      }
    });

    // Check for proper heading hierarchy
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    let lastLevel = 0;
    headings.forEach((heading, index) => {
      const level = parseInt(heading.tagName.charAt(1));
      if (level > lastLevel + 1) {
        warnings.push(`Heading hierarchy issue: ${heading.tagName} follows h${lastLevel}`);
      }
      lastLevel = level;
    });

    return { warnings, errors };
  }
}
