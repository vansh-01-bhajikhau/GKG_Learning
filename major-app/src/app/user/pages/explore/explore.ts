import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CourseService } from '../../../services/course-service';
import { OrderService } from '../../../services/order-service';
import { CommonModule } from '@angular/common';

declare var Razorpay: any;

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './explore.html',
  styleUrl: './explore.css'
})
export class Explore implements OnInit {

  course: any;
  userId: string | null = "";
  purchasedCourses: string[] = [];
  isCoursePurchased: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private courseService: CourseService,
    private orderService: OrderService
  ) { }

  ngOnInit(): void {

    this.userId = sessionStorage.getItem("id");

    const id = this.route.snapshot.paramMap.get('id');

    // 📚 Load course
    this.courseService.getById(id).subscribe((res: any) => {
      this.course = res.data;

      // ✅ After course loads → check purchase
      this.checkIfPurchased();
    });

    // ✅ Load orders
    this.loadOrders();
  }



  // ✅ DIRECT PAYMENT (RAZORPAY)
  payNow() {

    if (!this.userId) {
      alert("Please login first");
      this.router.navigate(['/login']);
      return;
    }

    const options: any = {
      key: "rzp_test_SNZaIMXvc66D0t",
      amount: this.course.price * 100,
      currency: "INR",
      name: "GKG Courses",
      description: this.course.title,

      handler: (response: any) => {

        alert("Payment Successful ✅");

        const orderData = {
          userId: this.userId,
          courses: [this.course._id], // ✅ single course
          totalAmount: this.course.price,
          paymentMode: "Online Payment",
          paymentId: response.razorpay_payment_id
        };

        this.orderService.placeOrder(orderData).subscribe({
          next: () => {

            alert("Course Purchased Successfully 🎉");

            // 👉 Redirect to learning page
            this.router.navigate(['/learning', this.course._id]);

          },
          error: (err) => {
            console.log(err);
            alert("Order failed ❌");
          }
        });

      },

      prefill: {
        name: "Customer",
        email: "test@test.com",
        contact: "9999999999"
      },

      theme: {
        color: "#203333"
      }
    };

    const rzp = new Razorpay(options);
    rzp.open();
  }

  loadOrders() {

    if (!this.userId) return;

    this.orderService.getUserOrders(this.userId).subscribe({
      next: (res: any) => {

        const orders = res.orders || [];

        this.purchasedCourses = orders.flatMap((order: any) =>
          order.courses.map((course: any) => course._id)
        );

        this.checkIfPurchased();
      },
      error: (err: any) => console.log(err)
    });
  }

  checkIfPurchased() {
    if (!this.course) return;

    this.isCoursePurchased = this.purchasedCourses.includes(this.course._id);
  }

  startLearning() {
    this.router.navigate(['/learning', this.course._id]);
  }
}