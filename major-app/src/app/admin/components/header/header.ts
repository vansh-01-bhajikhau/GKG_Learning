import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit {
  // Logic for profile dropdowns or notifications could go here
  isProfileOpen: boolean = false;

  constructor() {}

  ngOnInit(): void {
    // Initial data fetch for admin profile could be added here
  }

  toggleProfileMenu(): void {
    this.isProfileOpen = !this.isProfileOpen;
    console.log('Profile menu toggled:', this.isProfileOpen);
  }
}