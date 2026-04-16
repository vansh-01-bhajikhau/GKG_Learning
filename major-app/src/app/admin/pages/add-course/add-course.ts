import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CourseService } from '../../../services/course-service';
import { CategoryService } from '../../../services/category-servics';
import { UserService } from '../../../services/user-service';
import { CustomValidation } from '../../../custom-validation/custom-validation';

@Component({
  selector: 'app-add-course',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CustomValidation, RouterLink],
  templateUrl: './add-course.html',
  styleUrls: ['./add-course.css'],
})
export class AddCourseComponent implements OnInit {
  courseForm!: FormGroup;
  selectedImage: File | null = null;
  selectedVideo: File | null = null;

  // Previews
  imagePreview: string | null = null;
  videoName: string | null = null;

  categories: any[] = [];
  users: any[] = [];
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private courseService: CourseService,
    private categoryService: CategoryService,
    private userService: UserService,
    private router: Router
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  private initForm() {
    this.courseForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5)]],
      description: ['', [Validators.required, Validators.maxLength(500)]],
      price: [0, [Validators.required, Validators.min(0)]],
      category: ['', Validators.required],
      instructor: ['', Validators.required],
      level: ['beginner', Validators.required],
      image: [null, Validators.required],
      video: [null, Validators.required]
    });
  }

  loadInitialData() {
    // 1. Fetch Categories
    this.categoryService.getAll().subscribe({
      next: (res: any) => {
        // Check if categories are in res.data or just res
        this.categories = res.data || res || [];
        console.log('Categories loaded:', this.categories);
      },
      error: (err) => console.error('Category load error:', err)
    });

    // 2. Fetch Instructors
    this.userService.getAllIns().subscribe({
      next: (res: any) => {
        this.users = res.data || res || [];
        console.log('Users loaded:', this.users);
      },
      error: (err) => console.error('User load error:', err)
    });
  }

  onImageChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedImage = file;

      this.courseForm.controls['image'].setValue(file);
      this.courseForm.controls['image'].markAsDirty();
      this.courseForm.controls['image'].updateValueAndValidity();

      const reader = new FileReader();
      reader.onload = () => this.imagePreview = reader.result as string;
      reader.readAsDataURL(file);
    }
  }
  onVideoChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedVideo = file;

      this.courseForm.controls['video'].setValue(file);
      this.courseForm.controls['video'].markAsDirty();
      this.courseForm.controls['video'].updateValueAndValidity();

      this.videoName = file.name;
    }
  }
onSubmit() {
  console.log("Form Status:", this.courseForm.status);
  console.log("Form Values:", this.courseForm.value);

  if (this.courseForm.invalid) {
    Object.keys(this.courseForm.controls).forEach(key => {
      const controlErrors = this.courseForm.get(key)?.errors;
      if (controlErrors != null) {
        console.error('Key:', key, 'Errors:', controlErrors);
      }
    });
    this.courseForm.markAllAsTouched();
    return;
  }

  this.isSubmitting = true;

  const formData = new FormData();
  formData.append('title', this.courseForm.value.title);
  formData.append('description', this.courseForm.value.description);
  formData.append('price', this.courseForm.value.price);
  formData.append('category', this.courseForm.value.category);
  formData.append('instructor', this.courseForm.value.instructor);
  formData.append('level', this.courseForm.value.level);

  if (this.selectedImage) {
    formData.append('image', this.selectedImage);
  }

  if (this.selectedVideo) {
    formData.append('video', this.selectedVideo);
  }

  this.courseService.add(formData).subscribe({
    next: (res: any) => {
      console.log('Course Added:', res);
      this.isSubmitting = false;
      alert('Course created successfully!');
      this.router.navigate(['/admin/showcourse']);
    },
    error: (err) => {
      console.error('Error:', err);
      this.isSubmitting = false;
      alert('Something went wrong!');
    }
  });
}
}