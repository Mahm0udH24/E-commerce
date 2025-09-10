import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { Observable } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly httpClient = inject(HttpClient);
  private readonly cookieService = inject(CookieService);
  private readonly router = inject(Router);

  rejisterForm(data:object):Observable<any>{
    return this.httpClient.post(environment.baseUrl + 'auth/signup', data)
  }
 loginForm(data:object):Observable<any>{
    return this.httpClient.post(environment.baseUrl + 'auth/signin', data)

  }


  logOut():void{
     this.cookieService.delete('token')
     this.router.navigate(['/login'])
  }

  decodeToken(): any {

    let token ;

    try{
      token =  jwtDecode ( this.cookieService.get('token'))

}catch(err){
  this.logOut()

}
    return token

}

  // Forgot password flow
  requestPasswordReset(email: string): Observable<any> {
    return this.httpClient.post(environment.baseUrl + 'auth/forgotPasswords', { email });
  }

  verifyResetCode(resetCode: string): Observable<any> {
    return this.httpClient.post(environment.baseUrl + 'auth/verifyResetCode', { resetCode });
  }

  resetPassword(email: string, newPassword: string): Observable<any> {
    return this.httpClient.put(environment.baseUrl + 'auth/resetPassword', { email, newPassword });
  }
}
