import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../services/user-service';
import { CustomValidation } from '../custom-validation/custom-validation';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, CustomValidation, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  loginForm!: FormGroup;
  constructor(private fb: FormBuilder, private userService: UserService, private router: Router) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    })
  }

  onSubmit() {

    this.loginForm.markAllAsTouched();

    if (this.loginForm.valid) {

      const { email, password } = this.loginForm.value;


      if (email === 'admin@gmail.com' && password === 'admin@admin') {

        sessionStorage.setItem('role', 'admin');
        sessionStorage.setItem('name', 'Admin');

        alert('Admin Login Successful');

        window.location.href = '/admin';
        return;
      }


      this.userService.login(this.loginForm.value).subscribe({
        next: (res: any) => {

          console.log("Login Response:", res);

          sessionStorage.setItem("id", res.user.id);   // ✅ FIXED
          sessionStorage.setItem("username", res.user.username);
          sessionStorage.setItem("email", res.user.email);
          sessionStorage.setItem("role", "user");

          alert(res.message);

          this.router.navigate(['/']);
        },

        error: (err: any) => {
          alert(err.error.message);
        }
      });
    }
  }

}
