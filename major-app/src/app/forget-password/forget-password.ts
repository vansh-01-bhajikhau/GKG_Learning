import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../services/user-service';

@Component({
  selector: 'app-forget-password',
  standalone: true,
  // Ensure ReactiveFormsModule is imported for the [formGroup] directive
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './forget-password.html',
  styleUrls: ['./forget-password.css']
})
export class ForgotPasswordComponent implements OnInit {
  
  forgotForm!: FormGroup;
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Initialize form with academic validation rules
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  /**
   * Main logic to transmit the OTP
   */
  sendOTP(): void {
    // 1. Prevent action if form is invalid or already loading
    if (this.forgotForm.invalid || this.isLoading) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const emailValue = this.forgotForm.value.email;

    // 2. Call the GKG User Service
    this.userService.sendOtp({ email: emailValue }).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        
        if (res.status) {
          // Success: Persist email for the verification step
          localStorage.setItem("resetEmail", emailValue);
          this.router.navigate(['/verify-otp']);
        } else {
          // Handle specific backend errors (e.g., user not found)
          alert(res.message || "Email address not recognized in GKG records.");
        }
      },
      error: (err) => {
        this.isLoading = false;
        alert("Network Error: Could not reach GKG servers. Please try again.");
        console.error("GKG Auth Error:", err);
      }
    });
  }
}