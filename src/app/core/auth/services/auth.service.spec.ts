import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CookieService } from 'ngx-cookie-service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService, LoginRequest, RegisterRequest, User } from './auth.service';
import { environment } from '../../../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let cookieService: jasmine.SpyObj<CookieService>;
  let router: jasmine.SpyObj<Router>;

  const mockUser: User = {
    _id: '123',
    name: 'Test User',
    email: 'test@example.com',
    phone: '1234567890',
    role: 'user'
  };

  const mockAuthResponse = {
    token: 'mock-jwt-token',
    user: mockUser
  };

  beforeEach(() => {
    const cookieSpy = jasmine.createSpyObj('CookieService', ['get', 'set', 'delete']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthService,
        { provide: CookieService, useValue: cookieSpy },
        { provide: Router, useValue: routerSpy }
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    cookieService = TestBed.inject(CookieService) as jasmine.SpyObj<CookieService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('register', () => {
    it('should register a new user successfully', () => {
      const registerData: RegisterRequest = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        rePassword: 'password123',
        phone: '1234567890'
      };

      service.register(registerData).subscribe(response => {
        expect(response).toEqual(mockAuthResponse);
        expect(service.isAuthenticated()).toBe(true);
        expect(service.getCurrentUser()).toEqual(mockUser);
      });

      const req = httpMock.expectOne(`${environment.baseUrl}auth/signup`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(registerData);
      req.flush(mockAuthResponse);
    });

    it('should handle registration error', () => {
      const registerData: RegisterRequest = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        rePassword: 'password123',
        phone: '1234567890'
      };

      const errorMessage = 'Email already exists';

      service.register(registerData).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toContain(errorMessage);
          expect(service.isAuthenticated()).toBe(false);
        }
      });

      const req = httpMock.expectOne(`${environment.baseUrl}auth/signup`);
      req.flush({ message: errorMessage }, { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('login', () => {
    it('should login user successfully', () => {
      const loginData: LoginRequest = {
        email: 'test@example.com',
        password: 'password123'
      };

      service.login(loginData).subscribe(response => {
        expect(response).toEqual(mockAuthResponse);
        expect(service.isAuthenticated()).toBe(true);
        expect(service.getCurrentUser()).toEqual(mockUser);
      });

      const req = httpMock.expectOne(`${environment.baseUrl}auth/signin`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(loginData);
      req.flush(mockAuthResponse);
    });

    it('should handle login error', () => {
      const loginData: LoginRequest = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      const errorMessage = 'Invalid credentials';

      service.login(loginData).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toContain(errorMessage);
          expect(service.isAuthenticated()).toBe(false);
        }
      });

      const req = httpMock.expectOne(`${environment.baseUrl}auth/signin`);
      req.flush({ message: errorMessage }, { status: 401, statusText: 'Unauthorized' });
    });
  });

  describe('logOut', () => {
    it('should logout user and clear data', () => {
      // Set up authenticated state
      service['currentUserSubject'].next(mockUser);
      service['isAuthenticated'].set(true);

      service.logOut();

      expect(cookieService.delete).toHaveBeenCalledWith('token');
      expect(service.isAuthenticated()).toBe(false);
      expect(service.getCurrentUser()).toBeNull();
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });
  });

  describe('isLoggedIn', () => {
    it('should return true when user is authenticated', () => {
      service['isAuthenticated'].set(true);
      expect(service.isLoggedIn()).toBe(true);
    });

    it('should return false when user is not authenticated', () => {
      service['isAuthenticated'].set(false);
      expect(service.isLoggedIn()).toBe(false);
    });
  });

  describe('decodeToken', () => {
    it('should decode valid token', () => {
      const mockToken = 'valid.jwt.token';
      const mockDecodedToken = { user: mockUser, exp: Date.now() + 3600000 };
      
      cookieService.get.and.returnValue(mockToken);
      spyOn(service as any, 'jwtDecode').and.returnValue(mockDecodedToken);

      const result = service.decodeToken();
      expect(result).toEqual(mockDecodedToken);
    });

    it('should return null for invalid token', () => {
      cookieService.get.and.returnValue('');
      const result = service.decodeToken();
      expect(result).toBeNull();
    });

    it('should logout on token decode error', () => {
      const invalidToken = 'invalid.token';
      cookieService.get.and.returnValue(invalidToken);
      spyOn(service as any, 'jwtDecode').and.throwError('Invalid token');
      spyOn(service, 'logOut');

      const result = service.decodeToken();
      expect(result).toBeNull();
      expect(service.logOut).toHaveBeenCalled();
    });
  });

  describe('forgot password flow', () => {
    it('should request password reset', () => {
      const email = 'test@example.com';
      const mockResponse = { message: 'Reset code sent to email' };

      service.requestPasswordReset({ email }).subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${environment.baseUrl}auth/forgotPasswords`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ email });
      req.flush(mockResponse);
    });

    it('should verify reset code', () => {
      const resetCode = '123456';
      const mockResponse = { message: 'Code verified' };

      service.verifyResetCode({ resetCode }).subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${environment.baseUrl}auth/verifyResetCode`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ resetCode });
      req.flush(mockResponse);
    });

    it('should reset password', () => {
      const resetData = {
        email: 'test@example.com',
        newPassword: 'newpassword123'
      };
      const mockResponse = { message: 'Password reset successfully' };

      service.resetPassword(resetData).subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${environment.baseUrl}auth/resetPassword`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(resetData);
      req.flush(mockResponse);
    });
  });

  describe('loading state', () => {
    it('should set loading state during requests', () => {
      const loginData: LoginRequest = {
        email: 'test@example.com',
        password: 'password123'
      };

      expect(service.isLoading()).toBe(false);

      service.login(loginData).subscribe();

      // Check loading state is set during request
      expect(service.isLoading()).toBe(true);

      const req = httpMock.expectOne(`${environment.baseUrl}auth/signin`);
      req.flush(mockAuthResponse);

      // Check loading state is cleared after request
      expect(service.isLoading()).toBe(false);
    });
  });

  describe('currentUser$ observable', () => {
    it('should emit current user changes', () => {
      let emittedUser: User | null = null;
      
      service.currentUser$.subscribe(user => {
        emittedUser = user;
      });

      // Initially null
      expect(emittedUser).toBeNull();

      // Set user
      service['currentUserSubject'].next(mockUser);
      expect(emittedUser).toEqual(mockUser);

      // Clear user
      service['currentUserSubject'].next(null);
      expect(emittedUser).toBeNull();
    });
  });
});