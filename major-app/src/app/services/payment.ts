import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Payment {
  api = "http://localhost:5000/api/payment";

  constructor(private http: HttpClient) { }

  createOrder(amount: number): Observable<any> {
    return this.http.post(this.api + "/create-order", { amount });
  }
}
