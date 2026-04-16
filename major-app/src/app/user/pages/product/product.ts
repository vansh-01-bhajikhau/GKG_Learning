import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core'; // Added OnInit
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CourseService } from '../../../services/course-service';
import { CartService } from '../../../services/cart-service';
import { FormsModule } from '@angular/forms'; // Import FormsModule for ngModel
import { OrderService } from '../../../services/order-service';

@Component({
  selector: 'app-product',
  standalone: true, // Assuming your component is standalone
  imports: [CommonModule, RouterLink, FormsModule], // Added FormsModule
  templateUrl: './product.html',
  styleUrl: './product.css',
})
export class Product implements OnInit {

  // Original data from API
  course: any[] = [];

  // Filtered data for search
  filteredCourses: any[] = [];

  // Search text
  searchText: string = '';
  orders: any[] = [];
  purchasedCourses: string[] = [];
  userId: string | null = "";

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private courseService: CourseService,
    private cartService: CartService,
    private cdr: ChangeDetectorRef,
    private orderServices: OrderService
  ) { }

  ngOnInit(): void {
    this.userId = sessionStorage.getItem("id");

    const id = this.route.snapshot.paramMap.get('id');

    this.courseService.getCatById(id).subscribe((res: any) => {
      this.course = Array.isArray(res.data) ? res.data : [res.data];

      this.filteredCourses = this.course;

      this.cdr.detectChanges();
    });

    // 🔥 LOAD PURCHASED COURSES
    this.loadOrders();
  }

  // --- Search function identical to Courses component ---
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
        alert("Course added to cart successfully!!");
      },
      error: (err: any) => {
        console.log(err);
        alert("Failed to add course");
      }
    });
  }

  loadOrders() {

    if (!this.userId) return;

    this.orderServices.getUserOrders(this.userId).subscribe({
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

  startLearning(courseId: string) {
    this.router.navigate(['/learning', courseId]);
  }

  
  isPurchased(courseId: string): boolean {
    return this.purchasedCourses.includes(courseId);
  }

}