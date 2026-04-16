import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule, NgFor } from '@angular/common'; // Import this!
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { CategoryService } from '../../../services/category-servics';


@Component({
  selector: 'app-category',
  standalone: true,
  imports: [ RouterLink,NgFor], // Use CommonModule for pipes and directives
  templateUrl: './category.html',
  styleUrl: './category.css',
})
export class Category implements OnInit {
  // 1. Define as an Observable (using the $ convention)
  categories: any[] = [];

// 2. Inject it in constructor
  constructor(
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef 
  ) {}
  ngOnInit(): void {
    this.loadCategories();
  }

   loadCategories() {
    this.categoryService.getAll().subscribe({
      next: (res: any) => {
        this.categories = res;
        // 3. Force the UI to refresh
        this.cdr.detectChanges(); 
        console.log('Data arrived:', this.categories);
      },
      error: (err) => console.error(err)
    });
  }

  deleteCategory(id: string) {
    if(confirm("Are you sure?")) {
      this.categoryService.delete(id).subscribe({
        next: () => {
          this.loadCategories(); // Refresh the stream after deletion
        }
      });
    }
  }
}