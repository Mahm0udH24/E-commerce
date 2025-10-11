import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../../../../environments/environment';

// Interfaces for better type safety
export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  message?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyCodeRequest {
  resetCode: string;
}

export interface ResetPasswordRequest {
  email: string;
  newPassword: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly httpClient = inject(HttpClient);
  private readonly cookieService = inject(CookieService);
  private readonly router = inject(Router);

  // State management
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  
  // Signals for reactive state
  public isAuthenticated = signal<boolean>(false);
  public isLoading = signal<boolean>(false);

  constructor() {
    this.initializeAuth();
  }

  private initializeAuth(): void {
    const token = this.cookieService.get('token');
    if (token) {
      try {
        const decodedToken = jwtDecode(token) as any;
        if (decodedToken && decodedToken.user) {
          this.currentUserSubject.next(decodedToken.user);
          this.isAuthenticated.set(true);
        }
      } catch (error) {
        this.logOut();
      }
    }
  }

  // Registration
  register(data: RegisterRequest): Observable<AuthResponse> {
    this.isLoading.set(true);
    return this.httpClient.post<AuthResponse>(environment.baseUrl + 'auth/signup', data)
      .pipe(
        tap(response => {
          this.handleAuthSuccess(response);
        }),
        catchError(this.handleError),
        tap(() => this.isLoading.set(false))
      );
  }

  // Login
  login(data: LoginRequest): Observable<AuthResponse> {
    this.isLoading.set(true);
    return this.httpClient.post<AuthResponse>(environment.baseUrl + 'auth/signin', data)
      .pipe(
        tap(response => {
          this.handleAuthSuccess(response);
        }),
        catchError(this.handleError),
        tap(() => this.isLoading.set(false))
      );
  }

  // Logout
  logOut(): void {
    this.cookieService.delete('token');
    this.currentUserSubject.next(null);
    this.isAuthenticated.set(false);
    this.router.navigate(['/login']);
  }

  // Get current user
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  // Check if user is authenticated
  isLoggedIn(): boolean {
    return this.isAuthenticated();
  }

  // Decode token with error handling
  decodeToken(): any {
    const token = this.cookieService.get('token');
    if (!token) return null;

    try {
      return jwtDecode(token);
    } catch (error) {
      console.error('Token decode error:', error);
      this.logOut();
      return null;
    }
  }

  // Forgot password flow
  requestPasswordReset(data: ForgotPasswordRequest): Observable<any> {
    this.isLoading.set(true);
    return this.httpClient.post(environment.baseUrl + 'auth/forgotPasswords', data)
      .pipe(
        catchError(this.handleError),
        tap(() => this.isLoading.set(false))
      );
  }

  verifyResetCode(data: VerifyCodeRequest): Observable<any> {
    this.isLoading.set(true);
    return this.httpClient.post(environment.baseUrl + 'auth/verifyResetCode', data)
      .pipe(
        catchError(this.handleError),
        tap(() => this.isLoading.set(false))
      );
  }

  resetPassword(data: ResetPasswordRequest): Observable<any> {
    this.isLoading.set(true);
    return this.httpClient.put(environment.baseUrl + 'auth/resetPassword', data)
      .pipe(
        catchError(this.handleError),
        tap(() => this.isLoading.set(false))
      );
  }

  // Private helper methods
  private handleAuthSuccess(response: AuthResponse): void {
    this.cookieService.set('token', response.token);
    this.currentUserSubject.next(response.user);
    this.isAuthenticated.set(true);
  }

  private handleError = (error: HttpErrorResponse): Observable<never> => {
    let errorMessage = 'An unexpected error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      if (error.error && error.error.message) {
        errorMessage = error.error.message;
      } else {
        errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      }
    }

    console.error('Auth Service Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  };
}
