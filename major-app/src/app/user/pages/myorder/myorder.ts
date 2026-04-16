import { Component, OnInit } from '@angular/core';
import { DatePipe, NgFor, NgIf } from '@angular/common';
import { OrderService } from '../../../services/order-service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [NgFor, NgIf, DatePipe, RouterLink],
  templateUrl: './myorder.html',
  styleUrl: './myorder.css'
})

export class MyOrders implements OnInit {

  uid: string | null = "";
  orders: any[] = [];

  constructor(
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit() {

    this.uid = sessionStorage.getItem("id");

    if (!this.uid) {
      alert("Please login first");
      window.location.href = "/login";
      return;
    }

    this.loadOrders();

  }

  // LOAD ORDERS
  loadOrders() {

    this.orderService.getUserOrders(this.uid).subscribe({

      next: (res: any) => {

        console.log("Orders Response:", res);

        this.orders = res.orders || [];

      },

      error: (err: any) => {

        console.log(err);
        alert("Failed to load orders");

      }

    });

  }

  // START LEARNING
  goToCourse(courseId: string) {

    this.router.navigate(['/learning', courseId]);

  }

  // DOWNLOAD INVOICE
  downloadInvoice(order: any) {

    const invoiceWindow = window.open('', '_blank');

    const courseRows = order.courses.map((course: any) => `
      <tr>
        <td>${course.title}</td>
        <td style="text-align:right;">₹${course.price || ''}</td>
      </tr>
    `).join('');

    invoiceWindow?.document.write(`

      <html>

      <head>

        <title>Invoice</title>

        <style>

          body{
            font-family: Arial;
            padding:30px;
            color:#111;
          }

          h2{
            margin-bottom:5px;
          }

          table{
            width:100%;
            border-collapse:collapse;
            margin-top:20px;
          }

          table, th, td{
            border:1px solid #ddd;
          }

          th, td{
            padding:12px;
          }

          th{
            background:#f3f4f6;
          }

          .total{
            text-align:right;
            margin-top:20px;
            font-size:18px;
            font-weight:600;
          }

        </style>

      </head>

      <body>

        <h2>Invoice</h2>

        <p><b>Order ID:</b> ${order._id}</p>

        <p><b>Date:</b> ${new Date(order.createdAt).toLocaleDateString()}</p>

        <p><b>Payment Mode:</b> ${order.paymentMode}</p>

        <table>

          <tr>
            <th>Course Name</th>
            <th style="text-align:right;">Price</th>
          </tr>

          ${courseRows}

        </table>

        <div class="total">
          Total Paid: ₹${order.totalAmount}
        </div>

      </body>

      </html>

    `);

    invoiceWindow?.document.close();
    invoiceWindow?.print();

  }

}