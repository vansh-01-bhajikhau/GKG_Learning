import { Component, OnInit } from '@angular/core';
import { CourseService } from '../../../services/course-service';
import { NgFor, NgIf } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../../services/cart-service';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../../services/order-service';
@Component({
  selector: 'app-courses',
  imports: [NgFor, RouterLink, FormsModule,NgIf],
  templateUrl: './courses.html',
  styleUrl: './courses.css',
})
export class Courses implements OnInit {

  // original data from API
  course: any[] = [];

  // filtered data for search
  filteredCourses: any[] = [];

  // search text
  searchText: string = '';

  orders: any[] = [];
  purchasedCourses: string[] = [];
  userId: string | null = "";

  constructor(
    private courseService: CourseService,
    private router: Router,
    private cartService: CartService,
    private orderSerice: OrderService
  ) { }

  ngOnInit(): void {
    this.userId = sessionStorage.getItem("id");

    this.loadCourse();
    this.loadOrders(); // 🔥 NEW
  }

  loadCourse() {
    this.courseService.get().subscribe({
      next: (res: any) => {
        console.log("Course Response:", res);

        this.course = res.data;

        // show all courses first
        this.filteredCourses = this.course;
      },
      error: (err: any) => console.log(err)
    });
  }

  // search function
  searchCourse() {

    if (!this.searchText) {
      this.filteredCourses = this.course;
      return;
    }

    this.filteredCourses = this.course.filter((c: any) =>
      c.title.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

  addToCart(courseId: any) {

    const userId = sessionStorage.getItem("id");

    if (!userId) {
      alert("Please login first");
      this.router.navigate(['/login']);
      return;
    }

    const data = {
      userId: userId,
      courseId: courseId
    };

    this.cartService.addToCart(data).subscribe({
      next: (res: any) => {
        console.log(res);
        alert("Course added to cart successfully!");
      },
      error: (err: any) => {
        console.log(err);
        alert("Failed to add course");
      }
    });
  }

  loadOrders() {

    if (!this.userId) return;

    this.orderSerice.getUserOrders(this.userId).subscribe({
      next: (res: any) => {

        this.orders = res.orders || [];

        this.purchasedCourses = this.orders.flatMap((order: any) =>
          order.courses.map((course: any) => course._id)
        );

        console.log("Purchased Courses:", this.purchasedCourses);
      },
      error: (err: any) => console.log(err)
    });
  }

  isPurchased(courseId: string): boolean {
    return this.purchasedCourses.includes(courseId);
  }

  startLearning(courseId: string) {
    this.router.navigate(['/learning', courseId]);
  }
}