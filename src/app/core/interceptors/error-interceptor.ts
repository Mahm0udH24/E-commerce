import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, retry, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastrService = inject(ToastrService);

  return next(req).pipe(
    retry(1), // Retry the request once in case of failure
    catchError((err) => {
      console.error('Error intercepted:', err); // Optional: Log the error
      toastrService.error(err.error?.message || 'An error occurred'); // Safe navigation and fallback
      return throwError(() => err); // Re-throw the error for further handling
    })
  );
};
