import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  api = "http://localhost:3000/api/order"

  constructor(private http: HttpClient) { }

  // Place order
  placeOrder(data:any):Observable<any>{
    return this.http.post(this.api + "/place",data)
  }

  // Get orders of user
  getUserOrders(userId:any){
  return this.http.get("http://localhost:3000/api/order/"+userId);
}

  // Get all orders (admin)
  getAllOrders():Observable<any>{
    return this.http.get(this.api)
  }

}