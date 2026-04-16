// 1. Import the specific Pipes from @angular/common
import { NgFor, NgClass, SlicePipe, UpperCasePipe } from '@angular/common'; 
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { UserService } from '../../../services/user-service';

@Component({
  selector: 'app-show-user',
  standalone: true,
  // 2. Add them to the imports array
  imports: [NgFor, NgClass, SlicePipe, UpperCasePipe], 
  templateUrl: './show-user.html',
  styleUrl: './show-user.css',
})
export class ShowUser implements OnInit {
  users: any[] = [];

  constructor(private userService: UserService, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.loadUser();
  }

  loadUser() {
    this.userService.getAllUser().subscribe({
      next: (res: any) => {
        // Industry tip: Always add a fallback empty array to prevent 
        // "cannot read property of undefined" errors in HTML
        this.users = res?.data || [];
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('Failed to load users', err)
    });
  }
}