import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InfIndustryDetailComponent } from './inf-industry-detail.component';

describe('InfIndustryDetailComponent', () => {
  let component: InfIndustryDetailComponent;
  let fixture: ComponentFixture<InfIndustryDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InfIndustryDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InfIndustryDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
