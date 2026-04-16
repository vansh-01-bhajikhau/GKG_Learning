import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common'; // Replaces NgFor for more power
import { CourseService } from '../../../services/course-service';

@Component({
  selector: 'app-show-course',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './show-course.html',
  styleUrl: './show-course.css',
})
export class ShowCourse implements OnInit {
  courses: any[] = [];
  isLoading: boolean = true; // For loading skeletons/spinners

  constructor(private courseService: CourseService) {}

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.isLoading = true;
    this.courseService.get().subscribe({
      next: (res: any) => {
        // Robust check for data structure
        this.courses = Array.isArray(res) ? res : res.data || [];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load courses:', err);
        this.isLoading = false;
      }
    });
  }

  deleteCourse(id: string): void {
    if (!confirm("This action cannot be undone. Delete this course?")) return;

    this.courseService.delete(id).subscribe({
      next: (res: any) => {
        // Success feedback (Industry standard uses Toastr, but alert works for now)
        this.loadCourses(); 
      },
      error: (err) => console.error('Delete failed:', err)
    });
  }

  // Helper to determine badge color based on level
  getLevelClass(level: string) {
    const l = level?.toLowerCase();
    return {
      'badge-beginner': l === 'beginner',
      'badge-intermediate': l === 'intermediate',
      'badge-advanced': l === 'advanced'
    };
  }
}