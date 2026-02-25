import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskStateChartComponent } from './task-state-chart.component';

describe('TaskStateChartComponent', () => {
  let component: TaskStateChartComponent;
  let fixture: ComponentFixture<TaskStateChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TaskStateChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskStateChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
