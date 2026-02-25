import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardReportManagementComponent } from './dashboard-report-management.component';

describe('DashboardReportManagementComponent', () => {
  let component: DashboardReportManagementComponent;
  let fixture: ComponentFixture<DashboardReportManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DashboardReportManagementComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardReportManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
