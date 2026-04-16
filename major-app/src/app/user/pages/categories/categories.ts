import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms'; // Required for search
import { CategoryService } from '../../../services/category-servics';

interface Category {
  _id: string;
  cat_name: string;
  cat_pic: string;
}

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './categories.html',
  styleUrls: ['./categories.css']
})
export class Categories implements OnInit {
  allCategories: Category[] = [];
  filteredCategories: Category[] = [];
  
  isLoading = true;
  searchText = '';
  readonly API_URL = 'http://localhost:3000/upload/';

  constructor(
    private categoryService: CategoryService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (res: any) => {
        const data = res?.data || res || [];
        this.allCategories = Array.isArray(data) ? data : [];
        this.filteredCategories = [...this.allCategories];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Category Error:', err);
        this.isLoading = false;
      }
    });
  }

  filterCategories(): void {
    if (!this.searchText) {
      this.filteredCategories = [...this.allCategories];
    } else {
      this.filteredCategories = this.allCategories.filter(cat => 
        cat.cat_name.toLowerCase().includes(this.searchText.toLowerCase())
      );
    }
  }

  openCategory(catId: string): void {
    // Navigating to the product listing for this category
    this.router.navigate(['/product', catId]);
  }
}