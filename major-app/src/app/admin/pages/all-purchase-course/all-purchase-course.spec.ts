import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllPurchaseCourse } from './all-purchase-course';

describe('AllPurchaseCourse', () => {
  let component: AllPurchaseCourse;
  let fixture: ComponentFixture<AllPurchaseCourse>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllPurchaseCourse]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AllPurchaseCourse);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
