import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  
  private baseUrl = 'http://localhost:3000/api/user';

  constructor(private http: HttpClient) {}
  register(data:any){
    return this.http.post(`${this.baseUrl}/register`,data);
  }

  getAllUser(){
    return this.http.get(`${this.baseUrl}/alluser`)
  }
  getAllIns(){
    return this.http.get(`${this.baseUrl}/allins`)
  }

  login(data:any){
    return this.http.post(`${this.baseUrl}/login`, data);
  }
 sendOtp(data:any){
    return this.http.post(this.baseUrl + "/forgot-password",data)
  }

  verifyOtp(data:any){
    return this.http.post(this.baseUrl + "/verify-otp",data)
  }

  resetPassword(data:any){
    return this.http.post(this.baseUrl + "/reset-password",data)
  }

}
