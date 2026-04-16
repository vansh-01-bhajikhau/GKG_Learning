import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Register } from './register/register';
import { ForgotPasswordComponent } from './forget-password/forget-password';
import { VerifyOtpComponent } from './verify-otp/verify-otp';
import { ResetPasswordComponent } from './reset-password/reset-password';

export const routes: Routes = [
    {
        path: 'admin',
        loadChildren: () =>
            import('./admin/admin-module').then(m => m.AdminModule)
    },
    {
        path: '',
        loadChildren: () =>
            import('./user/user-module').then(u => u.UserModule)
    },
    {
        path: 'login',
        component: Login
    },
    {
        path: 'register',
        component: Register
    },
    {
        path: 'forget_password', component: ForgotPasswordComponent
    },
    { 
        path: 'verify-otp', component: VerifyOtpComponent 
    },
    { 
        path: 'reset-password', component: ResetPasswordComponent 
    }
];
