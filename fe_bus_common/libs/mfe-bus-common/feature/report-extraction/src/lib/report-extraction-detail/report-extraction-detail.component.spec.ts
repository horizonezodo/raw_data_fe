import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReportExtractionDetailComponent } from './report-extraction-detail.component';

describe('ReportExtractionDetailComponent', () => {
  let component: ReportExtractionDetailComponent;
  let fixture: ComponentFixture<ReportExtractionDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportExtractionDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportExtractionDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
