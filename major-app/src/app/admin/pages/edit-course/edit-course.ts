import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgFor, NgIf, CommonModule } from '@angular/common';

import { CourseService } from '../../../services/course-service';
import { CategoryService } from '../../../services/category-servics';
import { UserService } from '../../../services/user-service';
import { CustomValidation } from '../../../custom-validation/custom-validation';

@Component({
  selector: 'app-edit-course',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgFor, NgIf, CustomValidation],
  templateUrl: './edit-course.html',
  styleUrls: ['./edit-course.css'],
})
export class EditCourse implements OnInit {

  courseForm!: FormGroup;
  id!: string;

  selectedImage: File | null = null;
  selectedVideo: File | null = null;

  oldImage!: string;
  oldVideo!: string;

  imagePreview: string | null = null;
  videoName: string | null = null;

  categories: any[] = [];
  users: any[] = [];

  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private courseSer: CourseService,
    private catSer: CategoryService,
    private userSer: UserService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id')!;
    this.loadInitialData();
  }

  // ✅ Form
  private initForm() {
    this.courseForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5)]],
      description: ['', [Validators.required]],
      price: [0, [Validators.required, Validators.min(0)]],
      category: ['', Validators.required],
      instructor: ['', Validators.required],
      level: ['', Validators.required]
    });
  }

  // ✅ Load all data
  loadInitialData() {
    this.loadCategories();
    this.loadUsers();
    this.loadCourse();
  }

  // ✅ Load course
  loadCourse() {
    this.courseSer.getById(this.id).subscribe({
      next: (res: any) => {
        const course = res.data || res;

        this.oldImage = course.image;
        this.oldVideo = course.video;

        this.courseForm.patchValue({
          title: course.title,
          price: course.price,
          description: course.description,
          category: course.category?._id || course.category,
          instructor: course.instructor?._id || course.instructor,
          level: course.level
        });
      }
    });
  }

  // ✅ Categories
loadCategories() {
  this.catSer.getAll().subscribe({
    next: (res: any) => {
      console.log("CATEGORY RESPONSE =>", res);

      if (res && res.data) {
        this.categories = res.data;
      } else if (Array.isArray(res)) {
        this.categories = res;
      } else {
        this.categories = [];
      }
    },
    error: (err) => {
      console.error("Category Error:", err);
      this.categories = [];
    }
  });
}

  // ✅ Users
loadUsers() {
  this.userSer.getAllUser().subscribe({
    next: (res: any) => {
      console.log("USER RESPONSE =>", res);

      if (res && res.data) {
        this.users = res.data;
      } else if (Array.isArray(res)) {
        this.users = res;
      } else {
        this.users = [];
      }
    },
    error: (err) => {
      console.error("User Error:", err);
      this.users = [];
    }
  });
}

  // ✅ Image change
  onImageChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedImage = file;

      const reader = new FileReader();
      reader.onload = () => this.imagePreview = reader.result as string;
      reader.readAsDataURL(file);
    }
  }

  // ✅ Video change
  onVideoChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedVideo = file;
      this.videoName = file.name;
    }
  }

  // ✅ Submit
  onSubmit() {
    if (this.courseForm.invalid) {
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

    this.courseSer.update(formData, this.id).subscribe({
      next: () => {
        this.isSubmitting = false;
        alert("Course Updated Successfully");
        this.router.navigate(['/admin/showcourse']);
      },
      error: (err) => {
        console.error(err);
        this.isSubmitting = false;
        alert("Update Failed");
      }
    });
  }
}