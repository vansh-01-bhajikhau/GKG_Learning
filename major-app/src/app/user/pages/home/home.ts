import { AfterViewInit, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { CategoryService } from '../../../services/category-servics';
import { CourseService } from '../../../services/course-service';
import { CartService } from '../../../services/cart-service';
import { OrderService } from '../../../services/order-service';

import { ChatbotComponent } from "../chatbot/chatbot";
import { SearchPipe } from '../../../search-pipe-pipe';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    ChatbotComponent,
    SearchPipe
  ],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit, AfterViewInit {

  category: any[] = [];
  course: any[] = [];

  // ✅ PURCHASE LOGIC
  orders: any[] = [];
  purchasedCourses: string[] = [];

  userId: string | null = "";
  searchText: string = '';

  constructor(
    private catService: CategoryService,
    private courseService: CourseService,
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {

    this.userId = sessionStorage.getItem("id");

    this.loadCategory();
    this.loadCourse();

    // ✅ LOAD PURCHASED COURSES
    this.loadOrders();
  }

  // ================= CATEGORY =================
  loadCategory() {
    this.catService.getAll().subscribe({
      next: (res: any) => {

        this.category = res?.data?.category || res?.data || res || [];
        this.cd.detectChanges();

      },
      error: (err) => console.log(err)
    });
  }

  // ================= COURSE =================
  loadCourse() {
    this.courseService.get().subscribe({
      next: (res: any) => {

        this.course = Array.isArray(res) ? res : res.data || [];
        this.cd.detectChanges();

      },
      error: (err: any) => console.log(err)
    });
  }

  // ================= ADD TO CART =================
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
        alert("Course added to cart successfully!");
      },
      error: (err: any) => {
        console.log(err);
        alert("Failed to add course");
      }
    });
  }

  // ================= LOAD ORDERS =================
  loadOrders() {

    if (!this.userId) return;

    this.orderService.getUserOrders(this.userId).subscribe({

      next: (res: any) => {

        console.log("Orders Response:", res);

        this.orders = res.orders || [];

        // ✅ EXTRACT PURCHASED COURSE IDS
        this.purchasedCourses = this.orders.flatMap((order: any) =>
          order.courses.map((course: any) => course._id)
        );

        console.log("Purchased Courses:", this.purchasedCourses);

      },

      error: (err: any) => {
        console.log(err);
      }

    });
  }

  // ================= CHECK PURCHASE =================
  isPurchased(courseId: string): boolean {
    return this.purchasedCourses.includes(courseId);
  }

  // ================= START LEARNING =================
  startLearning(courseId: string) {
    this.router.navigate(['/learning', courseId]);
  }

  // ================= SCROLL ANIMATION =================
  ngAfterViewInit() {

    const observer = new IntersectionObserver((entries) => {

      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });

    }, { threshold: 0.2 });

    const elements = document.querySelectorAll('.reveal-on-scroll');
    elements.forEach(el => observer.observe(el));
  }
}