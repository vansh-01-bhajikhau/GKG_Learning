import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShowCourse } from './show-course';

describe('ShowCourse', () => {
  let component: ShowCourse;
  let fixture: ComponentFixture<ShowCourse>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShowCourse]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShowCourse);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
