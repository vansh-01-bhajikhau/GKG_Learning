import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CourseService {

  constructor(private http: HttpClient) {}

  // Base URL for course API
  private url = "http://localhost:3000/api/course/";

  // Add a new course
  add(data: any) {
    return this.http.post(this.url + "add", data);
  }

  // Get all courses
  get() {
    return this.http.get(this.url + "all");
  }

  

  // Get course by ID
  getById(id: any) {
    return this.http.get(this.url + "get/" + id);
  }

   // Get course by ID
  getCatById(id: any) {
    return this.http.get(this.url + "getcat/" + id);
  }

  // Update course
  update(data: any, id: string) {
    return this.http.put(this.url + "update/" + id, data);
  }

  // Delete course
  delete(id: any) {
    return this.http.delete(this.url + "delete/" + id);
  }

  // Publish / Unpublish course
  togglePublish(id: string, isPublished: boolean) {
    return this.http.patch(this.url + "publish/" + id, { isPublished });
  }
}