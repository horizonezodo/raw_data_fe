import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HelpSettingTechnicalModalComponent } from './help-setting-technical-modal.component';

describe('HelpSettingTechnicalModalComponent', () => {
  let component: HelpSettingTechnicalModalComponent;
  let fixture: ComponentFixture<HelpSettingTechnicalModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HelpSettingTechnicalModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HelpSettingTechnicalModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
