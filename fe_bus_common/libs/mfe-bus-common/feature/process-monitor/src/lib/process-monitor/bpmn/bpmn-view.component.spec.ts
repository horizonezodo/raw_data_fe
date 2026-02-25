import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BpmnViewComponent } from './bpmn-view.component';

describe('BpmnViewComponent', () => {
  let component: BpmnViewComponent;
  let fixture: ComponentFixture<BpmnViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BpmnViewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BpmnViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
