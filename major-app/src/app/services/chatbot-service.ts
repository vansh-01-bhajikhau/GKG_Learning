import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {

  private API_URL = 'http://localhost:3000/api/chat';

  constructor(private http: HttpClient) {}

  sendMessage(message: string) {
    return this.http.post<any>(this.API_URL, { message });
  }
}