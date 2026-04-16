import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, ValueChangeEvent } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { Router, RouterModule } from '@angular/router';
import { UserService } from '../services/user-service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, CommonModule, RouterModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  submitted = false;
  registerForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router
  ) {

    this.registerForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      role: ['',[Validators.required,Validators.required]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]

    }, {
      validators: this.passwordMatchValidator
    });
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;

    if (password !== confirmPassword) {
      form.get('confirmPassword')?.setErrors({ mismatch: true });
    } else {
      form.get('confirmPassword')?.setErrors(null);
    }
    return null;
  }

  onSubmit() {
    this.submitted = true; 
    this.registerForm.markAllAsTouched();

    if (this.registerForm.valid) {

      const userData = {
        username: this.registerForm.value.username,
        email: this.registerForm.value.email,
        mobileno: this.registerForm.value.mobile,
        password: this.registerForm.value.password,
        role: this.registerForm.value.role
      };

      this.userService.register(userData).subscribe({
        next: (res: any) => {
          alert(res.message);
          this.router.navigate(['/login']);
        },
        error: (err: any) => {
          alert(err.error?.message || "Registration Failed");
        }
      });
    }
  }
}