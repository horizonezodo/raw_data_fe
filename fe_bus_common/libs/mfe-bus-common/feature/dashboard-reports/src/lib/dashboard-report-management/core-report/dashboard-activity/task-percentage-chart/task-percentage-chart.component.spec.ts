import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskPercentageChartComponent } from './task-percentage-chart.component';

describe('TaskPercentageChartComponent', () => {
  let component: TaskPercentageChartComponent;
  let fixture: ComponentFixture<TaskPercentageChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TaskPercentageChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskPercentageChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
