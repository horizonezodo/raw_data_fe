import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParameterConstraintDetailsComponent } from './parameter-constraint-details.component';

describe('ParameterConstraintDetailsComponent', () => {
  let component: ParameterConstraintDetailsComponent;
  let fixture: ComponentFixture<ParameterConstraintDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ParameterConstraintDetailsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ParameterConstraintDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
