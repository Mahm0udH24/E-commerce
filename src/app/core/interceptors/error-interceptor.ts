import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ErrorHandlerService } from '../services/error-handler/error-handler.service';
import { catchError, retry, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const errorHandler = inject(ErrorHandlerService);

  return next(req).pipe(
    retry(1), // Retry the request once in case of failure
    catchError((error) => {
      // Use the professional error handler service
      errorHandler.handleError(error);
      return throwError(() => error);
    })
  );
};
