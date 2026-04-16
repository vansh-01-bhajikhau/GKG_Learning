import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../services/user-service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './reset-password.html',
  styleUrls: ['./reset-password.css']
})
export class ResetPasswordComponent implements OnInit {

  resetForm!: FormGroup;
  isLoading: boolean = false;
  showPassword: boolean = false; // For the eye-toggle feature

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Initialize form with security validations
    this.resetForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    }, { 
      // Custom validator to ensure both passwords match
      validators: this.passwordMatchValidator 
    });

    // Security check: ensure the user didn't bypass the OTP step
    if (!localStorage.getItem("resetEmail")) {
      this.router.navigate(['/forget_password']);
    }
  }

  // Custom validator logic
  passwordMatchValidator(g: FormGroup) {
    return g.get('password')?.value === g.get('confirmPassword')?.value
      ? null : { 'mismatch': true };
  }

  updatePassword(): void {
    if (this.resetForm.invalid || this.isLoading) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const email = localStorage.getItem("resetEmail");

    // Payloads usually expect 'newPassword' or 'password' depending on your API
    const payload = {
      email: email,
      newPassword: this.resetForm.value.password
    };

    this.userService.resetPassword(payload).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        alert(res.message);

        if (res.status) {
          // Cleanup sensitive data from storage
          localStorage.removeItem("resetEmail");
          this.router.navigate(['/login']);
        }
      },
      error: (err) => {
        this.isLoading = false;
        alert("Session expired or network error. Please try again.");
        console.error("GKG Reset Error:", err);
      }
    });
  }
}