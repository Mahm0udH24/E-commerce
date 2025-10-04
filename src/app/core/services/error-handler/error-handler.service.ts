import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../../environments/environment';

export interface ErrorMessage {
  title: string;
  message: string;
  type: 'error' | 'warning' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  private readonly toastr = inject(ToastrService);

  handleError(error: HttpErrorResponse | Error): ErrorMessage {
    let errorMessage: ErrorMessage;

    if (error instanceof HttpErrorResponse) {
      errorMessage = this.handleHttpError(error);
    } else {
      errorMessage = this.handleGenericError(error);
    }

    // Log error in development
    if (environment.enableLogging) {
      console.error('Application Error:', error);
    }

    // Show user-friendly message
    this.showErrorMessage(errorMessage);

    return errorMessage;
  }

  private handleHttpError(error: HttpErrorResponse): ErrorMessage {
    const status = error.status;
    const errorBody = error.error;

    switch (status) {
      case 400:
        return {
          title: 'Bad Request',
          message: errorBody?.message || 'Invalid request. Please check your input.',
          type: 'error'
        };

      case 401:
        return {
          title: 'Unauthorized',
          message: 'You are not authorized to perform this action. Please log in.',
          type: 'error'
        };

      case 403:
        return {
          title: 'Forbidden',
          message: 'You do not have permission to access this resource.',
          type: 'error'
        };

      case 404:
        return {
          title: 'Not Found',
          message: 'The requested resource was not found.',
          type: 'error'
        };

      case 409:
        return {
          title: 'Conflict',
          message: errorBody?.message || 'A conflict occurred. The resource may already exist.',
          type: 'warning'
        };

      case 422:
        return {
          title: 'Validation Error',
          message: errorBody?.message || 'Please check your input and try again.',
          type: 'error'
        };

      case 429:
        return {
          title: 'Too Many Requests',
          message: 'You have made too many requests. Please try again later.',
          type: 'warning'
        };

      case 500:
        return {
          title: 'Server Error',
          message: 'An internal server error occurred. Please try again later.',
          type: 'error'
        };

      case 503:
        return {
          title: 'Service Unavailable',
          message: 'The service is temporarily unavailable. Please try again later.',
          type: 'warning'
        };

      default:
        return {
          title: 'Network Error',
          message: errorBody?.message || 'An unexpected error occurred. Please try again.',
          type: 'error'
        };
    }
  }

  private handleGenericError(error: Error): ErrorMessage {
    return {
      title: 'Application Error',
      message: error.message || 'An unexpected error occurred.',
      type: 'error'
    };
  }

  private showErrorMessage(errorMessage: ErrorMessage): void {
    switch (errorMessage.type) {
      case 'error':
        this.toastr.error(errorMessage.message, errorMessage.title, {
          timeOut: 5000,
          closeButton: true,
          progressBar: true
        });
        break;

      case 'warning':
        this.toastr.warning(errorMessage.message, errorMessage.title, {
          timeOut: 4000,
          closeButton: true,
          progressBar: true
        });
        break;

      case 'info':
        this.toastr.info(errorMessage.message, errorMessage.title, {
          timeOut: 3000,
          closeButton: true,
          progressBar: true
        });
        break;
    }
  }

  // Utility method to show success messages
  showSuccess(message: string, title: string = 'Success'): void {
    this.toastr.success(message, title, {
      timeOut: 3000,
      closeButton: true,
      progressBar: true
    });
  }

  // Utility method to show info messages
  showInfo(message: string, title: string = 'Information'): void {
    this.toastr.info(message, title, {
      timeOut: 3000,
      closeButton: true,
      progressBar: true
    });
  }
}
