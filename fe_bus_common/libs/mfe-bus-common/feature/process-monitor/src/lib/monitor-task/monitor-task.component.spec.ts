import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MonitorTaskComponent } from './monitor-task.component';

describe('MonitorTaskComponent', () => {
  let component: MonitorTaskComponent;
  let fixture: ComponentFixture<MonitorTaskComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MonitorTaskComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MonitorTaskComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
