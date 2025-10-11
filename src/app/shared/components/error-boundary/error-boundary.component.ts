import { Component, ErrorHandler, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-error-boundary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div class="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
        <!-- Error Icon -->
        <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/20 mb-4">
          <svg class="h-6 w-6 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>

        <!-- Error Title -->
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {{ errorTitle() }}
        </h1>

        <!-- Error Message -->
        <p class="text-gray-600 dark:text-gray-400 mb-6">
          {{ errorMessage() }}
        </p>

        <!-- Error Details (Development Only) -->
        <div *ngIf="showDetails()" class="mb-6 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg text-left">
          <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-2">Error Details:</h3>
          <pre class="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{{ errorDetails() }}</pre>
        </div>

        <!-- Action Buttons -->
        <div class="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            (click)="retry()"
            class="btn bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg transition-colors duration-200"
          >
            <i class="fas fa-redo mr-2"></i>
            Try Again
          </button>
          
          <button
            (click)="goHome()"
            class="btn-outline border-emerald-600 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 px-6 py-2 rounded-lg transition-colors duration-200"
          >
            <i class="fas fa-home mr-2"></i>
            Go Home
          </button>
        </div>

        <!-- Additional Help -->
        <div class="mt-6 text-sm text-gray-500 dark:text-gray-400">
          <p>If this problem persists, please contact our support team.</p>
          <button
            (click)="reportError()"
            class="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 underline"
          >
            Report this error
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .btn {
      @apply inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500;
    }
    
    .btn-outline {
      @apply inline-flex items-center justify-center font-medium border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500;
    }
  `]
})
export class ErrorBoundaryComponent {
  private readonly router = inject(Router);
  private readonly errorHandler = inject(ErrorHandler);

  // Error state
  errorTitle = signal<string>('Something went wrong');
  errorMessage = signal<string>('We encountered an unexpected error. Please try again.');
  errorDetails = signal<string>('');
  showDetails = signal<boolean>(false);
  retryCount = signal<number>(0);

  constructor() {
    // Check if we're in development mode
    this.showDetails.set(!environment.production);
  }

  /**
   * Set error information
   */
  setError(error: Error, context?: string): void {
    this.errorTitle.set('Application Error');
    this.errorMessage.set(this.getUserFriendlyMessage(error));
    this.errorDetails.set(this.getErrorDetails(error, context));
    
    // Log error for debugging
    console.error('Error Boundary caught error:', error);
    
    // Report to error tracking service
    this.reportToErrorService(error, context);
  }

  /**
   * Retry the failed operation
   */
  retry(): void {
    const currentRetryCount = this.retryCount();
    
    if (currentRetryCount < 3) {
      this.retryCount.set(currentRetryCount + 1);
      
      // Reset error state
      this.errorTitle.set('Retrying...');
      this.errorMessage.set('Please wait while we try to fix the issue.');
      
      // Simulate retry delay
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } else {
      this.errorMessage.set('Maximum retry attempts reached. Please refresh the page or contact support.');
    }
  }

  /**
   * Navigate to home page
   */
  goHome(): void {
    this.router.navigate(['/home']);
  }

  /**
   * Report error to support
   */
  reportError(): void {
    const errorReport = {
      title: this.errorTitle(),
      message: this.errorMessage(),
      details: this.errorDetails(),
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      retryCount: this.retryCount()
    };

    // In a real application, send this to your error reporting service
    console.log('Error Report:', errorReport);
    
    // Show success message
    this.errorMessage.set('Thank you! Your error report has been submitted.');
  }

  /**
   * Get user-friendly error message
   */
  private getUserFriendlyMessage(error: Error): string {
    const errorMessages: { [key: string]: string } = {
      'ChunkLoadError': 'The application is being updated. Please refresh the page.',
      'TypeError': 'Something went wrong with the data. Please try again.',
      'ReferenceError': 'A configuration error occurred. Please contact support.',
      'NetworkError': 'Please check your internet connection and try again.',
      'TimeoutError': 'The request timed out. Please try again.',
      'HttpErrorResponse': 'Server error occurred. Please try again later.'
    };

    // Check for specific error types
    for (const [errorType, message] of Object.entries(errorMessages)) {
      if (error.name.includes(errorType) || error.message.includes(errorType)) {
        return message;
      }
    }

    // Default message
    return 'An unexpected error occurred. Please try again or contact support if the problem persists.';
  }

  /**
   * Get detailed error information
   */
  private getErrorDetails(error: Error, context?: string): string {
    let details = `Error: ${error.name}\n`;
    details += `Message: ${error.message}\n`;
    details += `Stack: ${error.stack}\n`;
    
    if (context) {
      details += `Context: ${context}\n`;
    }
    
    details += `URL: ${window.location.href}\n`;
    details += `User Agent: ${navigator.userAgent}\n`;
    details += `Timestamp: ${new Date().toISOString()}`;
    
    return details;
  }

  /**
   * Report error to error tracking service
   */
  private reportToErrorService(error: Error, context?: string): void {
    // In a real application, integrate with services like Sentry, LogRocket, etc.
    const errorData = {
      name: error.name,
      message: error.message,
      stack: error.stack,
      context,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString()
    };

    // Example: Send to error tracking service
    // this.errorTrackingService.captureException(error, { extra: errorData });
    
    console.error('Error reported to tracking service:', errorData);
  }
}

// Import environment for production check
import { environment } from '../../../../environments/environment';
