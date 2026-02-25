import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HelpSettingParameterModalComponent } from './help-setting-parameter-modal.component';

describe('HelpSettingParameterModalComponent', () => {
  let component: HelpSettingParameterModalComponent;
  let fixture: ComponentFixture<HelpSettingParameterModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HelpSettingParameterModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HelpSettingParameterModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
