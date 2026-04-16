import { Component } from '@angular/core';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavItem {
  title: string;
  path: string;
  icon: string;
  exact?: boolean;
}

interface MenuGroup {
  label: string;
  items: NavItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  menuGroups: MenuGroup[] = [
    {
      label: 'Main Overview',
      items: [
        { title: 'Dashboard', path: '/admin', icon: 'bi bi-grid-1x2-fill', exact: true }
      ]
    },
    {
      label: 'Management',
      items: [
        { title: 'Courses', path: '/admin/showcourse', icon: 'bi bi-play-circle-fill' },
        { title: 'Learners', path: '/admin/showuser', icon: 'bi bi-people-fill' },
        { title: 'Categories', path: '/admin/showcategory', icon: 'bi bi-tags-fill' },
        { title: 'Purchased', path: '/admin/pur_course', icon: 'bi bi-credit-card-fill' }
      ]
    }
  ];
}