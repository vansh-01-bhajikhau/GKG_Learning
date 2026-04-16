import { NgIf } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CategoryService } from '../../../services/category-servics';
import { CustomValidation } from '../../../custom-validation/custom-validation';

@Component({
  selector: 'app-edit-category',
  imports:[ReactiveFormsModule,RouterLink,CustomValidation,NgIf],
  templateUrl: './editcategory.html',
  styleUrls: ['./editcategory.css']
})
// ... imports
export class EditCategory implements OnInit {
  frmGrp!: FormGroup;
  selectedFile?: File;
  id!: string;
  oldImage: string = '';
  newImagePreview: string | ArrayBuffer | null = null;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private categoryservice: CategoryService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.frmGrp = this.fb.group({
      cat_name: ['', [Validators.required, Validators.minLength(3)]],
      cat_pic: ['']
    });

    this.id = this.route.snapshot.paramMap.get('id')!;
    this.getSingleCategory();
  }

  getSingleCategory() {
    this.categoryservice.getById(this.id).subscribe({
      next: (res: any) => {
        const data = res.data;
        this.frmGrp.patchValue({ cat_name: data.cat_name });
        this.oldImage = data.cat_pic;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Data Load Error:', err)
    });
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;

      // Real-time Preview Logic
      const reader = new FileReader();
      reader.onload = () => {
        this.newImagePreview = reader.result;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  onUpdate() {
    if (this.frmGrp.invalid) return;
    this.isSubmitting = true;

    const formData = new FormData();
    formData.append('cat_name', this.frmGrp.get('cat_name')?.value);

    if (this.selectedFile) {
      formData.append('cat_pic', this.selectedFile);
    }

    this.categoryservice.update(this.id, formData).subscribe({
      next: () => {
        // Success feedback (using alert for now, but usually a Toast)
        this.router.navigate(['/admin/showcategory']);
      },
      error: (err) => {
        console.error('Update Failed:', err);
        this.isSubmitting = false;
      }
    });
  }
}