import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InterestRateDetailComponent } from './interest-rate-detail.component';

describe('InterestRateDetailComponent', () => {
  let component: InterestRateDetailComponent;
  let fixture: ComponentFixture<InterestRateDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InterestRateDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InterestRateDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
