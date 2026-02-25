import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParameterConstraintsComponent } from './parameter-constraints.component';

describe('ParameterConstraintsComponent', () => {
  let component: ParameterConstraintsComponent;
  let fixture: ComponentFixture<ParameterConstraintsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ParameterConstraintsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ParameterConstraintsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
