import { environment } from './../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class DetaisService {

  private readonly httpClient = inject(HttpClient);

  getProductDetails(id: string): Observable<any> {
    return this.httpClient.get(`${environment.baseUrl}products/${id}`);

  }


}
