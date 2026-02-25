import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableauReportComponent } from './tableau-report.component';

describe('TableauReportComponent', () => {
  let component: TableauReportComponent;
  let fixture: ComponentFixture<TableauReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TableauReportComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TableauReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
