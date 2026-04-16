import { Component, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomValidation } from '../../../custom-validation/custom-validation';
import { Router, RouterLink } from '@angular/router';
import { CategoryService } from '../../../services/category-servics';
import { CommonModule, NgIf } from '@angular/common';

@Component({
  selector: 'app-add-category',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CustomValidation, RouterLink, NgIf],
  templateUrl: './addcategory.html',
  styleUrl: './addcategory.css'
})
export class AddCategoryComponent {

  categoryForm: FormGroup;
  selectedFile: File | null = null;
  newImagePreview: string | ArrayBuffer | null = null;
  isSubmitting = false;

  constructor(
    private categoryService: CategoryService,
    private fb: FormBuilder,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.categoryForm = this.fb.group({
      cat_name: ['', [Validators.required, Validators.minLength(3)]],
      cat_pic: [null, Validators.required], // ✅ IMPORTANT FIX
    });
  }

  // ✅ FILE SELECT HANDLER
  onFileChange(event: any) {
    const file = event.target.files?.[0];

    if (!file) return;

    // ✅ FILE VALIDATION (OPTIONAL BUT BEST PRACTICE)
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type)) {
      alert('Only PNG, JPG, JPEG, SVG allowed');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('File size must be less than 2MB');
      return;
    }

    this.selectedFile = file;

    // ✅ FIX: update form control value
    this.categoryForm.patchValue({
      cat_pic: file
    });

    this.categoryForm.get('cat_pic')?.updateValueAndValidity();

    // ✅ IMAGE PREVIEW
    const reader = new FileReader();
    reader.onload = () => {
      this.newImagePreview = reader.result;
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);
  }

  // ✅ REMOVE FILE
  removeFile() {
    this.selectedFile = null;
    this.newImagePreview = null;

    this.categoryForm.patchValue({
      cat_pic: null
    });

    this.categoryForm.get('cat_pic')?.updateValueAndValidity();
  }

  // ✅ SUBMIT FORM
  onSubmit() {

    this.categoryForm.markAllAsTouched();

    // ❌ DEBUG (you can remove later)
    console.log('FORM VALID:', this.categoryForm.valid);
    console.log('FORM VALUE:', this.categoryForm.value);
    console.log('FILE:', this.selectedFile);

    if (this.categoryForm.invalid || !this.selectedFile) {
      alert('Please fill all fields correctly');
      return;
    }

    this.isSubmitting = true;

    const formData = new FormData();
    formData.append('cat_name', this.categoryForm.get('cat_name')?.value);
    formData.append('cat_pic', this.selectedFile);

    this.categoryService.add(formData).subscribe({
      next: (res: any) => {
        console.log('SUCCESS:', res);

        this.isSubmitting = false;

        // ✅ NAVIGATE AFTER SUCCESS
        this.router.navigate(['/admin/showcategory']);
      },
      error: (err: any) => {
        console.error('ERROR:', err);

        this.isSubmitting = false;

        alert(
          err?.error?.message ||
          err?.message ||
          'Category creation failed. Please try again.'
        );
      }
    });
  }
}