import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header implements OnInit, OnDestroy {
  isLoggedIn = false;
  userName: string | null = '';
  isScrolled = false;
  isMobileMenuOpen = false;
  private sub?: Subscription;

  constructor(private router: Router) {}

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.isScrolled = window.scrollY > 50;
  }

  ngOnInit(): void {
    this.checkAuth();
    // Listening for route changes to re-verify auth and close mobile menu
    this.sub = this.router.events.subscribe(() => {
      this.checkAuth();
      this.isMobileMenuOpen = false;
    });
  }

  checkAuth() {
    this.isLoggedIn = !!sessionStorage.getItem('role');
    this.userName = sessionStorage.getItem('username');
  }

  logout() {
    sessionStorage.clear();
    this.isLoggedIn = false;
    this.router.navigate(['/login']);
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}