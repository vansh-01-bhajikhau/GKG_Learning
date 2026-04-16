import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common'; // Required for *ngIf and [ngClass]
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../services/user-service';

@Component({
  selector: 'app-verify-otp',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './verify-otp.html',
  styleUrls: ['./verify-otp.css']
})
export class VerifyOtpComponent implements OnInit {

  otp: string = "";
  displayEmail: string | null = "";
  isLoading: boolean = false;

  constructor(
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Retrieve the email saved in the previous step
    this.displayEmail = localStorage.getItem("resetEmail");

    // Security check: If no email is found, send them back to start
    if (!this.displayEmail) {
      this.router.navigate(['/forget_password']);
    }
  }

  verifyOtp(): void {
    if (!this.otp || this.otp.length < 4) {
      alert("Please enter the complete verification code.");
      return;
    }

    this.isLoading = true;

    const payload = {
      email: this.displayEmail,
      otp: this.otp
    };

    this.userService.verifyOtp(payload).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        alert(res.message);

        if (res.status) {
          // Optional: Store a temporary token if your backend provides one for the next step
          this.router.navigate(['/reset-password']);
        }
      },
      error: (err) => {
        this.isLoading = false;
        alert("Invalid or expired code. Please try again.");
        console.error("Verification Error:", err);
      }
    });
  }

  /**
   * Industry standard: Allow users to request a new code 
   * without leaving the page.
   */
  resendOtp(): void {
    if (!this.displayEmail) return;

    this.userService.sendOtp({ email: this.displayEmail }).subscribe({
      next: (res: any) => {
        alert("A new verification code has been transmitted to your inbox.");
      },
      error: () => alert("Failed to resend code. Please try again later.")
    });
  }
}