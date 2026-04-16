import { Component, OnInit } from '@angular/core';
import { DatePipe, NgFor, NgIf } from '@angular/common';
import { OrderService } from '../../../services/order-service';

@Component({
  selector: 'all-purchase-course',
  standalone: true,
  imports: [NgFor, NgIf,DatePipe],
  templateUrl: './all-purchase-course.html',
  styleUrl: './all-purchase-course.css'
})
export class AllPurchaseCourse implements OnInit {

  orders:any[] = [];

  constructor(private orderService:OrderService){}

  ngOnInit(){
    this.loadOrders();
  }

  loadOrders(){

    this.orderService.getAllOrders().subscribe({

      next:(res:any)=>{

        console.log("Orders:",res);

        if(res.orders){
          this.orders = res.orders;
        }else{
          this.orders = [];
        }

      },

      error:(err:any)=>{
        console.log(err);
        alert("Error loading orders");
      }

    });

  }

}