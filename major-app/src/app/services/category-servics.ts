import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  
  private url = "http://localhost:3000/api/category/"; // base URL for backend

  constructor(private http: HttpClient) {}

  // Add new category (with image)
  add(data: any) {
    return this.http.post(this.url + "add", data);
  }

  // Get all categories
  getAll() {
    return this.http.get(this.url + "all");
  }


 

  // Get category by ID
  getById(id: any) {
    return this.http.get(this.url + "get/" + id);
  }

  // Update category (with optional new image)
  update(id: string, data: any) {
    return this.http.put(this.url + "update/" + id, data);
  }

  // Delete category
  delete(id: any) {
    return this.http.delete(this.url + "delete/" + id);
  }
}