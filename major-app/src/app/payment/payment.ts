import { Component } from '@angular/core';


declare var Razorpay: any;

@Component({
  selector: 'app-payment',
  templateUrl: './payment.html'
})
export class PaymentComponent {

amount=0;
  payNow(){

  

      const options = {
        key: "rzp_test_SNZaIMXvc66D0t",
        amount: this.amount,
        currency: "INR",
        name: "My Store",
        description: "Test Payment",

        handler: function (response:any){
          alert("Payment Successful");
          console.log(response);
        },

        prefill: {
          name: "Customer Name",
          email: "test@test.com",
          contact: "9999999999"
        },

        theme: {
          color: "#3399cc"
        }
      };

      const rzp = new Razorpay(options);
      rzp.open();

    

  }

}