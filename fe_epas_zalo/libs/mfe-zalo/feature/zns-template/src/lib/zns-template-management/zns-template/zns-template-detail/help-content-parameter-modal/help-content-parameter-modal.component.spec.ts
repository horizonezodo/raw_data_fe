import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HelpContentParameterModalComponent } from './help-content-parameter-modal.component';

describe('HelpContentParameterModalComponent', () => {
  let component: HelpContentParameterModalComponent;
  let fixture: ComponentFixture<HelpContentParameterModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HelpContentParameterModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HelpContentParameterModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
