import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../../services/cart-service';
import { Router, RouterLink } from '@angular/router';
import { OrderService } from '../../../services/order-service';

declare var Razorpay: any;

@Component({
  selector: 'app-show-cart',
  standalone: true,
  imports: [NgFor, FormsModule, RouterLink,NgIf],
  templateUrl: './show-cart.html',
  styleUrl: './show-cart.css',
})
export class ShowCart implements OnInit {

  uid: string | null = "";
  payment_mode: string = "Cash on Delivery";
  cart: any[] = [];
  total = 0;

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit() {

    this.uid = sessionStorage.getItem('id');

    if (!this.uid) {
      alert("Please login first");
      this.router.navigate(['/login']);
      return;
    }

    this.loadCart();
  }

  // Load cart
loadCart() {
  this.cartService.getCart(this.uid).subscribe({
    next: (res: any) => {

      this.cart = (res?.course || []).filter(
        (item: any) => item.courseId !== null
      );

      this.calculateTotal();
      console.log(this.cart);
    },
    error: (err: any) => {
      console.log(err);
      alert("Failed to load cart");
    }
  });
}
  // Remove from cart
  removeFromCart(courseId: string) {

    const data = {
      userId: this.uid,
      courseId: courseId
    };

    this.cartService.removeFromCart(data).subscribe({
      next: () => {
        alert("Course removed");
        this.loadCart();
      },
      error: () => {
        alert("Remove failed");
      }
    });
  }

  // Calculate total
  calculateTotal() {
    this.total = 0;

    this.cart.forEach((item: any) => {
      this.total += item.courseId?.price || 0;
    });
  }

  getTotalAmount(): number {
    return this.total;
  }

  // ✅ COD Order
  placeorder() {

    if (this.cart.length === 0) {
      alert("Cart is empty");
      return;
    }

    const orderData = {
      userId: this.uid,
      courses: this.cart.map((item: any) => item.courseId._id),
      totalAmount: this.getTotalAmount(),
      paymentMode: "Cash on Delivery"
    };

    this.orderService.placeOrder(orderData).subscribe({
      next: () => {
        alert("Order placed successfully 🎉");

        this.cartService.clearCart(this.uid).subscribe(() => {
          this.router.navigate(['/my-orders']);
        });
      },
      error: () => {
        alert("Order failed ❌");
      }
    });
  }

  // ✅ Razorpay Payment
  payNow() {

    if (this.cart.length === 0) {
      alert("Cart is empty");
      return;
    }

    const options: any = {
      key: "rzp_test_SNZaIMXvc66D0t",
      amount: this.getTotalAmount() * 100,
      currency: "INR",
      name: "GKG Courses",
      description: "Course Purchase",

      handler: (response: any) => {

        alert("Payment Successful ✅");

        const orderData = {
          userId: this.uid,
          courses: this.cart.map((item: any) => item.courseId._id),
          totalAmount: this.getTotalAmount(),
          paymentMode: "Online Payment",
          paymentId: response.razorpay_payment_id
        };

        this.orderService.placeOrder(orderData).subscribe({
          next: () => {

            alert("Order placed successfully 🎉");

            this.cartService.clearCart(this.uid).subscribe(() => {
              this.router.navigate(['/my-orders']);
            });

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
}