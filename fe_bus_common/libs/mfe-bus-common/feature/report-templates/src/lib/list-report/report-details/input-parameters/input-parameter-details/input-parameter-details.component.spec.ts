import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InputParameterDetailsComponent } from './input-parameter-details.component';

describe('InputParameterDetailsComponent', () => {
  let component: InputParameterDetailsComponent;
  let fixture: ComponentFixture<InputParameterDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InputParameterDetailsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InputParameterDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
