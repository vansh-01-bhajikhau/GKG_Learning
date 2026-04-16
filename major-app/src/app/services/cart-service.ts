import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  api = "http://localhost:3000/api/cart";

  constructor(private http: HttpClient) { }

  addToCart(data: any): Observable<any> {
    return this.http.post(this.api + "/add", data);
  }

  getCart(userId: any): Observable<any> {
    return this.http.get(this.api + "/" + userId);
  }

  removeFromCart(data: any): Observable<any> {
    return this.http.post(this.api + "/remove", data);
  }

  clearCart(uid: any) {
    return this.http.delete("http://localhost:3000/api/cart/clear/" + uid);
  }
}