import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProcessMonitorDetailComponent } from './process-monitor-detail.component';

describe('ProcessMonitorDetailComponent', () => {
  let component: ProcessMonitorDetailComponent;
  let fixture: ComponentFixture<ProcessMonitorDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProcessMonitorDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProcessMonitorDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
