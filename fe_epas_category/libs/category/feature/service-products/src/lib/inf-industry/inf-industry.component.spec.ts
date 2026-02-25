import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InfIndustryComponent } from './inf-industry.component';

describe('InfIndustryComponent', () => {
  let component: InfIndustryComponent;
  let fixture: ComponentFixture<InfIndustryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InfIndustryComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InfIndustryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
