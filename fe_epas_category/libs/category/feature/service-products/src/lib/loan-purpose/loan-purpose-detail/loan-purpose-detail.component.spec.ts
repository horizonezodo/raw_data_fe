import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoanPurposeDetailComponent } from './loan-purpose-detail.component';

describe('LoanPurposeDetailComponent', () => {
  let component: LoanPurposeDetailComponent;
  let fixture: ComponentFixture<LoanPurposeDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LoanPurposeDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoanPurposeDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
