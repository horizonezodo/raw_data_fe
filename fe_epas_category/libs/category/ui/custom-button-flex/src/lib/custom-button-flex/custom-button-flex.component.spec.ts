import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomButtonFlexComponent } from './custom-button-flex.component';

describe('CustomButtonFlexComponent', () => {
  let component: CustomButtonFlexComponent;
  let fixture: ComponentFixture<CustomButtonFlexComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomButtonFlexComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomButtonFlexComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
